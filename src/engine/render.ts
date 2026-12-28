import { createCanvas, releaseCanvas } from "./canvas";
import { fontStack } from "./fonts";
import { pageRect, pictureSize } from "./geometry";
import { drawPicture } from "./picture";
import { fitText, isRtl, outlineReach, type Measure } from "./text";
import type { AssetMap, DrawLayer, ImageLayer, MemeDoc, Stroke, TextLayer, TextStyle } from "./types";

export interface RenderOptions {
  /** Output pixels per doc unit. */
  scale: number;
  /** Text layer being typed in place, to leave out of the drawing. */
  hideLayerId?: string;
}

/** Keeps effect sliders responsive on large screens. */
const PREVIEW_EFFECT_PIXELS = 1_600_000;

/** Sizes ctx.canvas to the page and draws the whole meme. Fonts must be loaded. */
export function renderMeme(ctx: CanvasRenderingContext2D, doc: MemeDoc, assets: AssetMap, options: RenderOptions): void {
  renderPage(ctx, doc, assets, options, PREVIEW_EFFECT_PIXELS);
}

/** renderMeme with a chosen limit on how many pixels the picture effects work on. */
export function renderPage(
  ctx: CanvasRenderingContext2D, doc: MemeDoc, assets: AssetMap, options: RenderOptions, effectPixels: number,
): void {
  const { scale, hideLayerId } = options;
  const page = pageRect(doc);
  const width = Math.max(1, Math.round(page.w * scale));
  const height = Math.max(1, Math.round(page.h * scale));
  const { canvas } = ctx;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = doc.spacing.color;
  ctx.fillRect(0, 0, width, height);

  // Whole pixels, so no line of spacing colour shows along the picture's edge.
  const top = Math.round(-page.y * scale);
  const bottom = Math.min(height, Math.round((pictureSize(doc.picture).h - page.y) * scale));
  drawPicture(ctx, doc.picture, assets, { x: 0, y: top, w: width, h: bottom - top }, scale, effectPixels);

  ctx.setTransform(scale, 0, 0, scale, -page.x * scale, -page.y * scale);
  for (const layer of doc.layers) {
    if (layer.id === hideLayerId) continue;
    if (layer.type === "text") drawTextLayer(ctx, layer, scale);
    else if (layer.type === "image") drawImageLayer(ctx, layer, assets);
    else drawDrawLayer(ctx, layer);
  }
  ctx.restore();
}

/* ---------- layers ---------- */

let scratch: CanvasRenderingContext2D | null = null;
const KEEP_SCRATCH_PIXELS = 4_000_000;

/** Paints on a separate page-sized canvas, then places the result as one flat image. */
function drawAsGroup(ctx: CanvasRenderingContext2D, opacity: number, paint: (group: CanvasRenderingContext2D) => void): void {
  const { width, height } = ctx.canvas;
  scratch ??= createCanvas(width, height);
  const group = scratch;
  // Setting the size also clears the canvas.
  group.canvas.width = width;
  group.canvas.height = height;
  group.setTransform(ctx.getTransform());
  paint(group);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = opacity;
  ctx.drawImage(group.canvas, 0, 0);
  ctx.restore();
  if (width * height > KEEP_SCRATCH_PIXELS) releaseCanvas(group.canvas);
}

function drawImageLayer(ctx: CanvasRenderingContext2D, layer: ImageLayer, assets: AssetMap): void {
  const image = assets.get(layer.assetId);
  if (!image) return;
  const { x, y, w, h } = layer.box;
  ctx.save();
  ctx.globalAlpha = layer.opacity;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  if (layer.flipX) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawDrawLayer(ctx: CanvasRenderingContext2D, layer: DrawLayer): void {
  const paint = (target: CanvasRenderingContext2D) => layer.strokes.forEach((stroke) => drawStroke(target, stroke));
  // The eraser must only reach other strokes, never the picture below.
  if (layer.strokes.some((stroke) => stroke.mode === "erase")) drawAsGroup(ctx, 1, paint);
  else paint(ctx);
}

function drawStroke(ctx: CanvasRenderingContext2D, { mode, color, width, points }: Stroke): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.globalCompositeOperation = mode === "erase" ? "destination-out" : "source-over";
  ctx.strokeStyle = ctx.fillStyle = mode === "erase" ? "#000000" : color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  const [startX, startY] = points;
  if (points.every((value, i) => value === (i % 2 === 0 ? startX : startY))) {
    // Canvas draws nothing for a line that goes nowhere, so a tap needs its own dot.
    ctx.arc(startX, startY, width / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.moveTo(startX, startY);
    for (let i = 2; i + 3 < points.length; i += 2) {
      const [x, y, nextX, nextY] = points.slice(i, i + 4);
      ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
    }
    ctx.lineTo(points[points.length - 2], points[points.length - 1]);
    ctx.stroke();
  }
  ctx.restore();
}

/* ---------- text ---------- */

/** Text is measured once at this size, because widths grow in step with the font size. */
const MEASURE_SIZE = 100;
const GLOW_PASSES = 3;

function cssFont(style: TextStyle, size: number, family = fontStack(style.font)): string {
  return `${style.italic ? "italic" : "normal"} ${style.bold ? 700 : 400} ${size}px ${family}`;
}

function measureWith(ctx: CanvasRenderingContext2D, style: TextStyle): Measure {
  const widths = new Map<string, number>();
  ctx.font = cssFont(style, MEASURE_SIZE);
  return (text, fontSize) => {
    let width = widths.get(text);
    if (width === undefined) {
      width = ctx.measureText(text).width / MEASURE_SIZE;
      widths.set(text, width);
    }
    return width * fontSize;
  };
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer, scale: number): void {
  const { opacity } = layer.style;
  if (opacity <= 0 || layer.text.trim() === "") return;
  if (opacity < 1) drawAsGroup(ctx, opacity, (group) => drawText(group, layer, scale));
  else drawText(ctx, layer, scale);
}

function drawText(ctx: CanvasRenderingContext2D, layer: TextLayer, scale: number): void {
  const { box, style } = layer;
  ctx.save();
  ctx.direction = isRtl(layer.text) ? "rtl" : "ltr";
  const { fontSize, lineHeight, lines } = fitText(layer, measureWith(ctx, style));
  ctx.font = cssFont(style, fontSize);
  // "left" and "right" are physical sides in both text directions.
  ctx.textAlign = style.align;
  ctx.textBaseline = "alphabetic";
  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  ctx.rotate((layer.rotation * Math.PI) / 180);

  const reach = outlineReach(style, fontSize);
  const inset = Math.min(2 + reach, box.w / 2);
  const x = style.align === "center" ? 0 : (style.align === "left" ? -1 : 1) * (box.w / 2 - inset);
  const blockHeight = lines.length * lineHeight;
  const blockTop = { top: -box.h / 2, middle: -blockHeight / 2, bottom: box.h / 2 - blockHeight }[style.valign];
  // The same baseline a CSS line box of this height gives, so a text field can sit exactly on top.
  const { fontBoundingBoxAscent: ascent = fontSize * 0.95, fontBoundingBoxDescent: descent = fontSize * 0.25 } =
    ctx.measureText("M");
  const baseline = blockTop + (lineHeight + ascent - descent) / 2;
  const eachLine = (draw: (text: string, x: number, y: number) => void) =>
    lines.forEach((line, i) => draw(line, x, baseline + i * lineHeight));

  // Every line's outline comes before any fill, so no outline covers a neighbouring line.
  if (reach > 0) {
    ctx.strokeStyle = style.outlineColor;
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    if (style.effect === "outline") {
      ctx.lineWidth = reach * 2;
      eachLine((text, tx, ty) => ctx.strokeText(text, tx, ty));
    } else {
      ctx.lineWidth = reach;
      ctx.shadowColor = style.outlineColor;
      // Shadows ignore the canvas transform.
      ctx.shadowBlur = reach * 1.6 * scale;
      for (let pass = 0; pass < GLOW_PASSES; pass++) eachLine((text, tx, ty) => ctx.strokeText(text, tx, ty));
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
    }
  }
  ctx.fillStyle = style.color;
  eachLine((text, tx, ty) => ctx.fillText(text, tx, ty));
  ctx.restore();
}

/* ---------- fonts ---------- */

const FONT_TIMEOUT_MS = 3000;
/** Characters already loaded, by CSS font. Web fonts arrive in separate files per script. */
const loadedCharacters = new Map<string, Set<string>>();

async function loadFont(font: string, characters: Set<string>): Promise<void> {
  const loaded = loadedCharacters.get(font) ?? new Set<string>();
  loadedCharacters.set(font, loaded);
  const missing = [...characters].filter((character) => !loaded.has(character));
  if (missing.length === 0) return;
  await document.fonts.load(font, missing.join(""));
  missing.forEach((character) => loaded.add(character));
}

/** Loads every web font the document needs. Never rejects. */
export async function ensureFonts(doc: MemeDoc): Promise<void> {
  const wanted = new Map<string, Set<string>>();
  for (const layer of doc.layers) {
    if (layer.type !== "text") continue;
    const text = layer.style.allCaps ? layer.text.toUpperCase() : layer.text;
    for (const family of fontStack(layer.style.font).match(/"[^"]*"|[^\s,][^,]*/g) ?? []) {
      const font = cssFont(layer.style, 16, family);
      const characters = wanted.get(font) ?? new Set<string>();
      for (const character of text) characters.add(character);
      wanted.set(font, characters);
    }
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => { timer = setTimeout(resolve, FONT_TIMEOUT_MS); });
  await Promise.race([Promise.allSettled([...wanted].map(([font, characters]) => loadFont(font, characters))), timeout]);
  clearTimeout(timer);
}
