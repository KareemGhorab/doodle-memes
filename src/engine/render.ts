import type { AssetMap, MemeDoc } from "./types";

export interface RenderOptions {
  /** Output pixels per doc unit. */
  scale: number;
  /** Text layer being typed in place, to leave out of the drawing. */
  hideLayerId?: string;
}

/** Sizes ctx.canvas to the page and draws the whole meme. Fonts must be loaded. */
export function renderMeme(ctx: CanvasRenderingContext2D, doc: MemeDoc, assets: AssetMap, options: RenderOptions): void {
  void ctx; void doc; void assets; void options;
  throw new Error("not implemented");
}

/** Loads every web font the document needs. Never rejects. */
export async function ensureFonts(doc: MemeDoc): Promise<void> {
  void doc;
}
