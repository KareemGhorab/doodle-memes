import { createCanvas } from "./canvas";
import type { DrawableImage, Size } from "./types";

export interface LoadedImage { image: DrawableImage; width: number; height: number }

const MAX_FILE_EDGE = 4096;
const MAX_FILE_PIXELS = 12_000_000;

const loadedUrls = new Map<string, Promise<LoadedImage>>();

/** Same-origin image, such as a template or a sticker. */
export async function loadImageUrl(url: string): Promise<LoadedImage> {
  let loading = loadedUrls.get(url);
  if (!loading) {
    loading = decodeUrl(url).catch(() => {
      loadedUrls.delete(url);
      throw new Error("This picture could not be loaded. Check your connection and try again.");
    });
    loadedUrls.set(url, loading);
  }
  return loading;
}

async function decodeUrl(url: string): Promise<LoadedImage> {
  const image = new Image();
  image.src = url;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) throw new Error("The picture has no size.");
  return { image, width: image.naturalWidth, height: image.naturalHeight };
}

/** User file: applies photo rotation data and scales very large pictures down. */
export async function loadImageFile(file: Blob): Promise<LoadedImage> {
  // Some systems give no type at all for formats they don't know, so only a wrong type is refused here.
  if (file.type !== "" && !file.type.startsWith("image/")) {
    throw new Error("That file isn't a picture. Try a JPG, PNG, WebP or GIF.");
  }
  const loaded = await decodeFile(file);
  const size = limitSize({ w: loaded.width, h: loaded.height });
  if (size.w === loaded.width && size.h === loaded.height) return loaded;

  const ctx = createCanvas(size.w, size.h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(loaded.image, 0, 0, size.w, size.h);
  if ("close" in loaded.image) loaded.image.close();
  return { image: ctx.canvas, width: size.w, height: size.h };
}

async function decodeFile(file: Blob): Promise<LoadedImage> {
  try {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { image, width: image.width, height: image.height };
  } catch {
    // An <img> also reads SVG files, and covers browsers without these options.
  }
  const url = URL.createObjectURL(file);
  try {
    return await decodeUrl(url);
  } catch {
    throw new Error(undecodableMessage(file));
  } finally {
    URL.revokeObjectURL(url);
  }
}

function undecodableMessage(file: Blob): string {
  const name = file instanceof File ? file.name : "";
  if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(name)) {
    return "This browser can't open HEIC photos. Save the photo as a JPG first, or use Safari.";
  }
  return "This picture can't be opened. The file may be damaged, or in a format this browser doesn't know.";
}

/** Largest size with the same shape that stays within the limits for user files. */
export function limitSize({ w, h }: Size): Size {
  const shrink = Math.min(1, MAX_FILE_EDGE / Math.max(w, h), Math.sqrt(MAX_FILE_PIXELS / (w * h)));
  if (shrink === 1) return { w, h };
  return { w: Math.max(1, Math.floor(w * shrink)), h: Math.max(1, Math.floor(h * shrink)) };
}
