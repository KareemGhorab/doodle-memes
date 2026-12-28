import { NO_EFFECTS, type Effects } from "./types";

/** Same shape as ImageData, so these functions also run without a DOM. */
export interface Pixels { data: Uint8ClampedArray; width: number; height: number }

/** Reach of the sharpen filter, in doc units. */
const SHARPEN_RADIUS = 1.2;
/** Side of a deep-fry block, in doc units. */
const FRY_BLOCK = 8;

export function hasEffects(effects: Effects): boolean {
  return Object.values(effects).some((value) => value !== 0);
}

/**
 * Every active effect in a fixed order. pxPerUnit is the number of pixels per
 * doc unit, so the result looks the same at any output size.
 */
export function applyEffects(pixels: Pixels, effects: Effects, pxPerUnit: number): Pixels {
  let result = blur(pixels, effects.blur * pxPerUnit);
  result = sharpen(result, effects.sharpen, SHARPEN_RADIUS * pxPerUnit);
  result = adjustColors(result, effects);
  return deepFry(result, effects.deepFry, FRY_BLOCK * pxPerUnit);
}

/* ---------- colour ---------- */

export const grayscale = (pixels: Pixels, amount: number) => adjustColors(pixels, { ...NO_EFFECTS, grayscale: amount });
export const sepia = (pixels: Pixels, amount: number) => adjustColors(pixels, { ...NO_EFFECTS, sepia: amount });
export const invert = (pixels: Pixels, amount: number) => adjustColors(pixels, { ...NO_EFFECTS, invert: amount });
export const brightness = (pixels: Pixels, amount: number) => adjustColors(pixels, { ...NO_EFFECTS, brightness: amount });
export const contrast = (pixels: Pixels, amount: number) => adjustColors(pixels, { ...NO_EFFECTS, contrast: amount });
export const posterize = (pixels: Pixels, levels: number) => adjustColors(pixels, { ...NO_EFFECTS, posterize: levels });

/** Row-major 3x3 colour matrix. */
type Matrix = readonly number[];

const IDENTITY: Matrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// The same weights as the CSS grayscale() and sepia() filters.
const GRAYSCALE: Matrix = [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722];
const SEPIA: Matrix = [0.393, 0.769, 0.189, 0.349, 0.686, 0.168, 0.272, 0.534, 0.131];

function mixWithIdentity(matrix: Matrix, amount: number): Matrix {
  return matrix.map((value, i) => IDENTITY[i] + (value - IDENTITY[i]) * amount);
}

function multiply(a: Matrix, b: Matrix): Matrix {
  return IDENTITY.map((_, i) => {
    const row = i - (i % 3);
    const col = i % 3;
    return a[row] * b[col] + a[row + 1] * b[col + 3] + a[row + 2] * b[col + 6];
  });
}

/** Per-channel table: brightness, then contrast around mid grey. */
function toneTable(brightnessAmount: number, contrastAmount: number): Uint8ClampedArray {
  const slope = Math.tan(((contrastAmount + 1) * Math.PI) / 4);
  return Uint8ClampedArray.from({ length: 256 }, (_, v) => (v + brightnessAmount * 255 - 127.5) * slope + 127.5);
}

function posterizeTable(levels: number): Uint8ClampedArray {
  if (levels < 2) return Uint8ClampedArray.from({ length: 256 }, (_, v) => v);
  const steps = Math.round(levels) - 1;
  return Uint8ClampedArray.from({ length: 256 }, (_, v) => (Math.round((v / 255) * steps) / steps) * 255);
}

/** All per-pixel effects in one pass: tone, grayscale, sepia, invert, posterize. */
function adjustColors(pixels: Pixels, effects: Effects): Pixels {
  const { grayscale: gray, sepia: brown, invert: negative, posterize: levels } = effects;
  if (!gray && !brown && !negative && !effects.brightness && !effects.contrast && levels < 2) return pixels;

  const tone = toneTable(effects.brightness, effects.contrast);
  const last = posterizeTable(levels);
  const slope = 1 - 2 * negative;
  const offset = 255 * negative;
  const [rr, rg, rb, gr, gg, gb, br, bg, bb] = multiply(mixWithIdentity(SEPIA, brown), mixWithIdentity(GRAYSCALE, gray))
    .map((value) => value * slope);

  const source = pixels.data;
  const data = new Uint8ClampedArray(source.length);
  // Clamps and rounds each result so it can index the posterize table.
  const rgb = new Uint8ClampedArray(3);
  for (let i = 0; i < source.length; i += 4) {
    const r = tone[source[i]];
    const g = tone[source[i + 1]];
    const b = tone[source[i + 2]];
    rgb[0] = r * rr + g * rg + b * rb + offset;
    rgb[1] = r * gr + g * gg + b * gb + offset;
    rgb[2] = r * br + g * bg + b * bb + offset;
    data[i] = last[rgb[0]];
    data[i + 1] = last[rgb[1]];
    data[i + 2] = last[rgb[2]];
    data[i + 3] = source[i + 3];
  }
  return { data, width: pixels.width, height: pixels.height };
}

/* ---------- blur and sharpen ---------- */

const BOX_PASSES = 3;

/** Box of 2 * reach + 1 full samples, plus one partly weighted sample at each end. */
interface Box { reach: number; edge: number; total: number }

/** Box whose variance is a third of the gaussian's, so three passes match it. */
function boxFor(sigma: number): Box {
  const variance = (sigma * sigma) / BOX_PASSES;
  const reach = Math.floor((Math.sqrt(12 * variance + 1) - 1) / 2);
  const full = 2 * reach + 1;
  const edge = (full * (variance - (reach * (reach + 1)) / 3)) / (2 * ((reach + 1) ** 2 - variance));
  return { reach, edge, total: full + 2 * edge };
}

/**
 * One box pass over `length` RGBA samples starting at index `pad`. The room
 * before and after them is filled with the end samples, so the loop needs no
 * bounds checks.
 */
function boxLine(from: Float32Array, to: Float32Array, length: number, pad: number, { edge, total }: Box): void {
  const last = pad + (length - 1) * 4;
  for (let p = 0; p < pad; p++) {
    from[p] = from[pad + (p & 3)];
    from[last + 4 + p] = from[last + (p & 3)];
  }
  let r = 0, g = 0, b = 0, a = 0;
  for (let p = 4; p < pad * 2; p += 4) {
    r += from[p];
    g += from[p + 1];
    b += from[p + 2];
    a += from[p + 3];
  }
  const scale = 1 / total;
  for (let p = pad; p <= last; p += 4) {
    const before = p - pad;
    const after = p + pad;
    to[p] = (r + edge * (from[before] + from[after])) * scale;
    to[p + 1] = (g + edge * (from[before + 1] + from[after + 1])) * scale;
    to[p + 2] = (b + edge * (from[before + 2] + from[after + 2])) * scale;
    to[p + 3] = (a + edge * (from[before + 3] + from[after + 3])) * scale;
    r += from[after] - from[before + 4];
    g += from[after + 1] - from[before + 5];
    b += from[after + 2] - from[before + 6];
    a += from[after + 3] - from[before + 7];
  }
}

/** Gaussian blur. radius is the standard deviation in pixels, as in CSS blur(). */
export function blur(pixels: Pixels, radius: number): Pixels {
  if (radius <= 0) return pixels;
  const { data: source, width, height } = pixels;
  const data = new Uint8ClampedArray(source.length);
  const box = boxFor(radius);
  const pad = (box.reach + 1) * 4;
  let line = new Float32Array(Math.max(width, height) * 4 + 2 * pad);
  let next = new Float32Array(line.length);
  const smooth = (length: number) => {
    for (let pass = 0; pass < BOX_PASSES; pass++) {
      boxLine(line, next, length, pad, box);
      [line, next] = [next, line];
    }
  };

  // Colours are weighted by alpha in between, or clear pixels would bleed black.
  const stride = width * 4;
  for (let start = 0; start < source.length; start += stride) {
    for (let p = start, i = pad; p < start + stride; p += 4, i += 4) {
      const alpha = source[p + 3] / 255;
      line[i] = source[p] * alpha;
      line[i + 1] = source[p + 1] * alpha;
      line[i + 2] = source[p + 2] * alpha;
      line[i + 3] = source[p + 3];
    }
    smooth(width);
    for (let p = 0; p < stride; p++) data[start + p] = line[pad + p];
  }
  for (let start = 0; start < stride; start += 4) {
    for (let p = start, i = pad; p < data.length; p += stride, i += 4) {
      line[i] = data[p];
      line[i + 1] = data[p + 1];
      line[i + 2] = data[p + 2];
      line[i + 3] = data[p + 3];
    }
    smooth(height);
    for (let p = start, i = pad; p < data.length; p += stride, i += 4) {
      const weight = line[i + 3] > 0 ? 255 / line[i + 3] : 0;
      data[p] = line[i] * weight;
      data[p + 1] = line[i + 1] * weight;
      data[p + 2] = line[i + 2] * weight;
      data[p + 3] = line[i + 3];
    }
  }
  return { data, width, height };
}

/** Unsharp mask: pushes each pixel away from its blurred neighbourhood. */
export function sharpen(pixels: Pixels, amount: number, radius: number): Pixels {
  if (amount <= 0) return pixels;
  const { data: source, width, height } = pixels;
  const { data } = blur(pixels, radius);
  const push = amount * 2;
  for (let i = 0; i < source.length; i += 4) {
    for (let c = i; c < i + 3; c++) data[c] = source[c] + (source[c] - data[c]) * push;
    data[i + 3] = source[i + 3];
  }
  return { data, width, height };
}

/* ---------- deep fry ---------- */

/** Quantisation steps from the JPEG standard, lowest frequencies first. */
const LUMA_STEPS = [
  [16, 11, 10, 16, 24, 40, 51, 61],
  [12, 12, 14, 19, 26, 58, 60, 55],
  [14, 13, 16, 24, 40, 57, 69, 56],
  [14, 17, 22, 29, 51, 87, 80, 62],
  [18, 22, 37, 56, 68, 109, 103, 77],
  [24, 35, 55, 64, 81, 104, 113, 92],
  [49, 64, 78, 87, 103, 121, 120, 101],
  [72, 92, 95, 98, 112, 100, 103, 99],
];
const CHROMA_STEPS = [
  [17, 18, 24, 47],
  [18, 21, 26, 66],
  [24, 26, 56, 99],
  [47, 66, 99, 99],
];

interface Basis { forward: Float32Array; inverse: Float32Array }

/**
 * Cosine tables for a block side of `size` pixels, keeping the lowest `count`
 * frequencies. Scaled so coefficients match those of an 8 pixel block, which
 * lets one set of steps give the same look at any resolution.
 */
function cosineBasis(size: number, count: number): Basis {
  const forward = new Float32Array(count * size);
  const inverse = new Float32Array(count * size);
  for (let u = 0; u < count; u++) {
    const norm = Math.sqrt((u === 0 ? 1 : 2) / size);
    for (let n = 0; n < size; n++) {
      const value = norm * Math.cos(((2 * n + 1) * u * Math.PI) / (2 * size));
      forward[u * size + n] = value * Math.sqrt(8 / size);
      inverse[u * size + n] = value * Math.sqrt(size / 8);
    }
  }
  return { forward, inverse };
}

/** Rounds the block frequencies of a plane, as saving a very low quality JPEG does. */
class BlockCrusher {
  private readonly bases = new Map<number, Basis>();
  private readonly count: number;
  private readonly coefficients: Float32Array;
  private rows = new Float32Array(0);

  /** keep is the share of detail finer than the table that survives. */
  constructor(private readonly steps: number[][], private readonly coarseness: number, private readonly keep: number) {
    this.count = steps.length;
    this.coefficients = new Float32Array(this.count * this.count);
  }

  private basis(size: number): Basis {
    let basis = this.bases.get(size);
    if (!basis) {
      basis = cosineBasis(size, Math.min(this.count, size));
      this.bases.set(size, basis);
    }
    return basis;
  }

  crush(plane: Float32Array, stride: number, x: number, y: number, w: number, h: number): void {
    if (w <= 0 || h <= 0) return;
    const across = this.basis(w);
    const down = this.basis(h);
    const us = Math.min(this.count, w);
    const vs = Math.min(this.count, h);
    if (this.rows.length < h * us) this.rows = new Float32Array(h * us);
    const { rows, coefficients, keep } = this;

    for (let j = 0; j < h; j++) {
      const start = (y + j) * stride + x;
      for (let u = 0; u < us; u++) {
        let sum = 0;
        for (let i = 0; i < w; i++) sum += plane[start + i] * across.forward[u * w + i];
        rows[j * us + u] = sum;
      }
    }
    for (let v = 0; v < vs; v++) {
      for (let u = 0; u < us; u++) {
        let sum = 0;
        for (let j = 0; j < h; j++) sum += rows[j * us + u] * down.forward[v * h + j];
        const step = this.steps[v][u] * this.coarseness;
        coefficients[v * us + u] = Math.round(sum / step) * step - keep * sum;
      }
    }
    for (let j = 0; j < h; j++) {
      for (let u = 0; u < us; u++) {
        let sum = 0;
        for (let v = 0; v < vs; v++) sum += coefficients[v * us + u] * down.inverse[v * h + j];
        rows[j * us + u] = sum;
      }
    }
    for (let j = 0; j < h; j++) {
      const start = (y + j) * stride + x;
      for (let i = 0; i < w; i++) {
        let sum = plane[start + i] * keep;
        for (let u = 0; u < us; u++) sum += rows[j * us + u] * across.inverse[u * w + i];
        plane[start + i] = sum;
      }
    }
  }
}

/**
 * Looks like a picture saved as a bad JPEG many times: loud colours, visible
 * blocks and smeared colour. blockSize is in pixels and may be fractional.
 */
export function deepFry(pixels: Pixels, strength: number, blockSize: number): Pixels {
  if (strength <= 0) return pixels;
  const { data: source, width, height } = pixels;
  const data = new Uint8ClampedArray(source.length);
  const saturation = 1 + 1.6 * strength;
  const contrastPush = 1 + 0.8 * strength;
  const coarseness = 0.3 * 30 ** strength;
  const keep = Math.max(0, 1 - 2 * strength);
  const luma = new BlockCrusher(LUMA_STEPS, coarseness, keep);
  const chroma = new BlockCrusher(CHROMA_STEPS, coarseness, keep);

  // Colour blocks are twice as wide as brightness blocks, as in most JPEGs.
  // Working one row of colour blocks at a time keeps memory use small.
  const half = Math.max(1, blockSize);
  const edge = (index: number, limit: number) => Math.min(limit, Math.round(index * half));
  const planeSize = width * Math.min(height, Math.ceil(2 * half) + 1);
  const luminance = new Float32Array(planeSize);
  const blueness = new Float32Array(planeSize);
  const redness = new Float32Array(planeSize);

  for (let row = 0; edge(row, height) < height; row += 2) {
    const top = edge(row, height);
    const middle = edge(row + 1, height) - top;
    const rows = edge(row + 2, height) - top;
    const offset = top * width * 4;

    for (let i = 0, p = offset; i < rows * width; i++, p += 4) {
      const r = source[p];
      const g = source[p + 1];
      const b = source[p + 2];
      const light = 0.299 * r + 0.587 * g + 0.114 * b;
      luminance[i] = Math.min(127, Math.max(-128, (light - 128) * contrastPush));
      blueness[i] = (b - light) * 0.564 * saturation;
      redness[i] = (r - light) * 0.713 * saturation;
    }

    for (let col = 0; edge(col, width) < width; col += 2) {
      const left = edge(col, width);
      const centre = edge(col + 1, width);
      const right = edge(col + 2, width);
      luma.crush(luminance, width, left, 0, centre - left, middle);
      luma.crush(luminance, width, centre, 0, right - centre, middle);
      luma.crush(luminance, width, left, middle, centre - left, rows - middle);
      luma.crush(luminance, width, centre, middle, right - centre, rows - middle);
      chroma.crush(blueness, width, left, 0, right - left, rows);
      chroma.crush(redness, width, left, 0, right - left, rows);
    }

    for (let i = 0, p = offset; i < rows * width; i++, p += 4) {
      const light = luminance[i] + 128;
      data[p] = light + 1.402 * redness[i];
      data[p + 1] = light - 0.344 * blueness[i] - 0.714 * redness[i];
      data[p + 2] = light + 1.772 * blueness[i];
      data[p + 3] = source[p + 3];
    }
  }
  return { data, width, height };
}
