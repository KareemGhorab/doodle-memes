import { createCanvas, releaseCanvas } from "./canvas";
import { pageRect, unitsPerPixel } from "./geometry";
import { ensureFonts, renderPage } from "./render";
import type { AssetMap, MemeDoc } from "./types";

export interface ExportOptions { originalResolution: boolean }

const DEFAULT_LONG_EDGE = 1200;
const MAX_UPSCALE = 2;
// iOS draws nothing, without an error, on canvases much bigger than this.
const MAX_PIXELS = 16_000_000;
const MAX_EDGE = 8192;

/** Pixels per doc unit for the exported file, kept within safe canvas limits. */
export function exportScale(doc: MemeDoc, options: ExportOptions): number {
  const { w, h } = pageRect(doc);
  const sourceScale = 1 / unitsPerPixel(doc.picture);
  const longEdge = Math.max(w, h);
  let scale = sourceScale;
  if (!options.originalResolution) {
    // A blank canvas has no pixels of its own to blow up.
    const sharpest = doc.picture.assetId === null ? Infinity : sourceScale * MAX_UPSCALE;
    scale = Math.min(DEFAULT_LONG_EDGE / longEdge, sharpest);
  }
  scale = Math.min(scale, MAX_EDGE / longEdge, Math.sqrt(MAX_PIXELS / (w * h)));
  // Rounding both sides up can still land just over the limit.
  while (Math.round(w * scale) * Math.round(h * scale) > MAX_PIXELS) scale *= 0.9999;
  return scale;
}

export async function exportPng(doc: MemeDoc, assets: AssetMap, options: ExportOptions): Promise<Blob> {
  await ensureFonts(doc);
  const ctx = createCanvas(1, 1);
  try {
    renderPage(ctx, doc, assets, { scale: exportScale(doc, options) }, Infinity);
    const blob = await new Promise<Blob | null>((resolve) => ctx.canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The browser could not save this picture. If Original size is on, turn it off and try again.");
    return blob;
  } finally {
    releaseCanvas(ctx.canvas);
  }
}
