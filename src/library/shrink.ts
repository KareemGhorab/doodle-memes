import { createCanvas, releaseCanvas } from "@/engine/canvas";
import { loadImageFile } from "@/engine/load";
import type { DrawableImage } from "@/engine/types";
import { LIMITS } from "./rules";

export interface ShrunkPicture {
  image: Blob;
  thumb: Blob;
  width: number;
  height: number;
  /** Set when this browser can't write WebP, which is the case in Safari. */
  ext?: "jpg";
}

const QUALITY_STEPS = [0.8, 0.74, 0.68, 0.6, 0.52, 0.44];
const THUMB_QUALITY = 0.75;

/** The browser's version of encodeImage() in scripts/templates/lib.ts: same sizes and limits. */
export async function shrinkPicture(file: Blob): Promise<ShrunkPicture> {
  const loaded = await loadImageFile(file);
  const image = drawAt(loaded.image, loaded.width, loaded.height, LIMITS.longEdge);
  const thumb = drawAt(image, image.width, image.height, LIMITS.thumbEdge);
  try {
    const type = (await encode(thumb, "image/webp", THUMB_QUALITY)).type === "image/webp" ? "image/webp" : "image/jpeg";
    let picture = await encode(image, type, QUALITY_STEPS[0]);
    for (const quality of QUALITY_STEPS.slice(1)) {
      if (picture.size <= LIMITS.fileBytes) break;
      picture = await encode(image, type, quality);
    }
    return {
      image: picture,
      thumb: await encode(thumb, type, THUMB_QUALITY),
      width: image.width,
      height: image.height,
      ...(type === "image/jpeg" && { ext: "jpg" as const }),
    };
  } finally {
    releaseCanvas(image);
    releaseCanvas(thumb);
  }
}

/** Draws on white with the long edge at most `edge`. Halves in steps, because one big jump looks jagged. */
function drawAt(source: DrawableImage, width: number, height: number, edge: number): HTMLCanvasElement {
  const scale = Math.min(1, edge / Math.max(width, height));
  const target = { w: Math.max(1, Math.round(width * scale)), h: Math.max(1, Math.round(height * scale)) };
  let current: DrawableImage = source;
  let size = { w: width, h: height };
  for (;;) {
    const next =
      size.w > target.w * 2 ? { w: Math.round(size.w / 2), h: Math.max(1, Math.round(size.h / 2)) } : target;
    const ctx = createCanvas(next.w, next.h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, next.w, next.h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(current, 0, 0, next.w, next.h);
    if (current !== source) releaseCanvas(current as HTMLCanvasElement);
    if (next === target) return ctx.canvas;
    current = ctx.canvas;
    size = next;
  }
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("This picture could not be prepared. Try a smaller one."))),
      type,
      quality,
    ),
  );
}
