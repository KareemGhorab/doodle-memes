import { describe, expect, it } from "vitest";
import {
  applyEffects, blur, brightness, contrast, deepFry, grayscale, hasEffects, invert, posterize, sepia, sharpen, type Pixels,
} from "./effects";
import { NO_EFFECTS } from "./types";

type Rgba = [r: number, g: number, b: number, a: number];

function picture(width: number, height: number, color: (x: number, y: number) => Rgba): Pixels {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set(color(x, y), (y * width + x) * 4);
  return { data, width, height };
}

const pixel = (pixels: Pixels, x = 0, y = 0) => Array.from(pixels.data.slice((y * pixels.width + x) * 4, (y * pixels.width + x) * 4 + 4));
const solid = (color: Rgba, size = 4) => picture(size, size, () => color);
/** Busy test picture with every channel and the alpha changing. */
const noisy = (size = 37) => picture(size, size, (x, y) => [(x * 53 + y * 17) % 256, (x * y * 7) % 256, (x * 5 + y * 91) % 256, 255 - ((x + y) % 40)]);
/** Smooth shapes defined in doc units, sampled at any resolution. */
const scene = (pxPerUnit: number) => picture(64 * pxPerUnit, 64 * pxPerUnit, (px, py) => {
  const x = (px + 0.5) / pxPerUnit;
  const y = (py + 0.5) / pxPerUnit;
  return [128 + 100 * Math.sin(x / 7), 128 + 90 * Math.cos(y / 9), 128 + 80 * Math.sin((x + y) / 11), 255];
});
const halve = (pixels: Pixels) => picture(pixels.width / 2, pixels.height / 2, (x, y) => {
  const corners = [pixel(pixels, 2 * x, 2 * y), pixel(pixels, 2 * x + 1, 2 * y), pixel(pixels, 2 * x, 2 * y + 1), pixel(pixels, 2 * x + 1, 2 * y + 1)];
  return [0, 1, 2, 3].map((c) => corners.reduce((sum, corner) => sum + corner[c], 0) / 4) as Rgba;
});
const meanDifference = (a: Pixels, b: Pixels) => a.data.reduce((sum, value, i) => sum + Math.abs(value - b.data[i]), 0) / a.data.length;

describe("effects at zero", () => {
  it("return the picture itself", () => {
    const source = noisy();
    for (const effect of [grayscale, sepia, invert, brightness, contrast, blur, posterize]) expect(effect(source, 0)).toBe(source);
    expect(sharpen(source, 0, 2)).toBe(source);
    expect(deepFry(source, 0, 8)).toBe(source);
    expect(applyEffects(source, NO_EFFECTS, 2)).toBe(source);
  });

  it("are recognised as inactive", () => {
    expect(hasEffects(NO_EFFECTS)).toBe(false);
    expect(hasEffects({ ...NO_EFFECTS, brightness: -0.1 })).toBe(true);
  });
});

it("never changes the source picture", () => {
  const source = noisy();
  const before = source.data.slice();
  applyEffects(source, { grayscale: 0.5, sepia: 0.5, invert: 0.2, brightness: 0.1, contrast: 0.3, blur: 2, sharpen: 0.5, posterize: 4, deepFry: 0.6 }, 1);
  expect(source.data).toEqual(before);
});

describe("colour effects", () => {
  it("grayscale uses the brightness weights of the eye", () => {
    expect(pixel(grayscale(solid([255, 0, 0, 255]), 1))).toEqual([54, 54, 54, 255]);
    expect(pixel(grayscale(solid([0, 255, 0, 255]), 1))).toEqual([182, 182, 182, 255]);
  });

  it("sepia tints white towards yellow", () => {
    expect(pixel(sepia(solid([255, 255, 255, 255]), 1))).toEqual([255, 255, 239, 255]);
    expect(pixel(sepia(solid([100, 100, 100, 255]), 1))).toEqual([135, 120, 94, 255]);
  });

  it("invert flips colours, keeps alpha, and is grey at half strength", () => {
    expect(pixel(invert(solid([0, 100, 255, 77]), 1))).toEqual([255, 155, 0, 77]);
    const [r, g, b] = pixel(invert(solid([0, 100, 255, 255]), 0.5));
    for (const value of [r, g, b]) expect(Math.abs(value - 127.5)).toBeLessThanOrEqual(0.5);
  });

  it("brightness reaches black and white at its ends", () => {
    expect(pixel(brightness(solid([90, 100, 110, 255]), 1))).toEqual([255, 255, 255, 255]);
    expect(pixel(brightness(solid([90, 100, 110, 255]), -1))).toEqual([0, 0, 0, 255]);
    expect(pixel(brightness(solid([100, 100, 100, 255]), 0.2))).toEqual([151, 151, 151, 255]);
  });

  it("contrast spreads colours from mid grey", () => {
    expect(pixel(contrast(solid([100, 128, 200, 255]), 1))).toEqual([0, 255, 255, 255]);
    const [low, , high] = pixel(contrast(solid([100, 128, 200, 255]), 0.3));
    expect(low).toBeLessThan(100);
    expect(high).toBeGreaterThan(200);
    const [flat] = pixel(contrast(solid([10, 10, 10, 255]), -1));
    expect(Math.abs(flat - 127.5)).toBeLessThanOrEqual(0.5);
  });

  it("posterize leaves the chosen number of levels per channel", () => {
    const ramp = picture(256, 1, (x) => [x, x, x, 255]);
    for (const levels of [2, 3, 8]) {
      const { data } = posterize(ramp, levels);
      const values = new Set(data.filter((_, i) => i % 4 === 0));
      expect(values.size).toBe(levels);
      expect(values).toContain(0);
      expect(values).toContain(255);
    }
  });
});

describe("blur", () => {
  it("leaves a flat colour alone, edges included", () => {
    expect(blur(solid([10, 120, 250, 255], 9), 3).data).toEqual(solid([10, 120, 250, 255], 9).data);
  });

  it("spreads a dot like a gaussian of that radius", () => {
    const size = 61;
    const dot = picture(size, size, (x, y) => (x === 30 && y >= 0 ? [255, 255, 255, 255] : [0, 0, 0, 255]));
    for (const radius of [0.6, 1.5, 4, 7]) {
      const blurred = blur(dot, radius);
      let total = 0;
      let variance = 0;
      for (let x = 0; x < size; x++) {
        const [value] = pixel(blurred, x, 30);
        total += value;
        variance += value * (x - 30) ** 2;
      }
      expect(Math.abs(total - 255)).toBeLessThan(12);
      expect(Math.sqrt(variance / total) / radius).toBeGreaterThan(0.9);
      expect(Math.sqrt(variance / total) / radius).toBeLessThan(1.1);
    }
  });

  it("does not bleed black out of transparent pixels", () => {
    const half = picture(20, 20, (x) => (x < 10 ? [200, 100, 50, 255] : [0, 0, 0, 0]));
    const [r, g, b, a] = pixel(blur(half, 2), 10, 10);
    expect(a).toBeGreaterThan(50);
    expect(a).toBeLessThan(200);
    expect(Math.abs(r - 200) + Math.abs(g - 100) + Math.abs(b - 50)).toBeLessThan(8);
  });
});

it("sharpen exaggerates an edge and leaves flat areas alone", () => {
  const edge = picture(20, 20, (x) => (x < 10 ? [80, 80, 80, 255] : [160, 160, 160, 255]));
  const sharp = sharpen(edge, 1, 1.5);
  expect(pixel(sharp, 9, 10)[0]).toBeLessThan(80);
  expect(pixel(sharp, 10, 10)[0]).toBeGreaterThan(160);
  expect(pixel(sharp, 0, 10)[0]).toBe(80);
});

describe("deepFry", () => {
  it("changes the colours but keeps size and alpha", () => {
    const source = noisy();
    for (const block of [0.5, 5, 8, 13.3, 200]) {
      const fried = deepFry(source, 0.7, block);
      expect([fried.width, fried.height, fried.data.length]).toEqual([37, 37, source.data.length]);
      expect(meanDifference(fried, source)).toBeGreaterThan(5);
      expect(fried.data.filter((_, i) => i % 4 === 3)).toEqual(source.data.filter((_, i) => i % 4 === 3));
    }
  });

  it("does more damage as strength rises, starting gently", () => {
    const source = scene(1);
    const damage = [0.02, 0.3, 0.6, 1].map((strength) => meanDifference(deepFry(source, strength, 8), source));
    expect(damage[0]).toBeLessThan(3);
    expect(damage).toEqual([...damage].sort((a, b) => a - b));
  });
});

it("looks the same at preview and export resolution", () => {
  const effects = { ...NO_EFFECTS, blur: 1.5, contrast: 0.2, sharpen: 0.4, deepFry: 0.6 };
  const preview = applyEffects(scene(1), effects, 1);
  const exported = halve(applyEffects(scene(2), effects, 2));
  expect(meanDifference(preview, exported)).toBeLessThan(4);
  expect(meanDifference(preview, scene(1))).toBeGreaterThan(10);
});
