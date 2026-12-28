import type { DrawableImage } from "./types";

export interface LoadedImage { image: DrawableImage; width: number; height: number }

/** Same-origin image, such as a template or a sticker. */
export async function loadImageUrl(url: string): Promise<LoadedImage> {
  void url;
  throw new Error("not implemented");
}

/** User file: applies photo rotation data and scales very large pictures down. */
export async function loadImageFile(file: Blob): Promise<LoadedImage> {
  void file;
  throw new Error("not implemented");
}
