/**
 * Shared contract for the whole app. Everything that touches a meme agrees on
 * the shapes in this file.
 *
 * COORDINATES ("doc units")
 * When a picture loads it is scaled so its LONG edge is DOC_LONG_EDGE units.
 * Every layer position, font size and stroke width is in those units, measured
 * from the top-left corner of the visible picture (after rotate, flip, crop).
 * Spacing sits outside the picture: a layer in the top spacing has a negative y,
 * one in the bottom spacing has y > pictureSize.h. So changing the spacing never
 * moves a layer relative to the picture. Export multiplies units by a scale.
 */
export const DOC_LONG_EDGE = 600;

export interface Size { w: number; h: number }
export interface Rect { x: number; y: number; w: number; h: number }

export type TextEffect = "shadow" | "outline" | "none";
export type HAlign = "left" | "center" | "right";
export type VAlign = "top" | "middle" | "bottom";

/** Style is separate from content so it can be remembered between memes. */
export interface TextStyle {
  /** A MemeFont id, or any font family name the user typed. */
  font: string;
  color: string;
  outlineColor: string;
  outlineWidth: number;
  effect: TextEffect;
  allCaps: boolean;
  bold: boolean;
  italic: boolean;
  maxSize: number;
  align: HAlign;
  valign: VAlign;
  opacity: number;
}

export const DEFAULT_TEXT_STYLE: TextStyle = {
  font: "impact",
  color: "#ffffff",
  outlineColor: "#000000",
  outlineWidth: 5,
  effect: "shadow",
  allCaps: true,
  bold: false,
  italic: false,
  maxSize: 50,
  align: "center",
  valign: "middle",
  opacity: 1,
};

interface LayerBase {
  id: string;
  /** Unrotated box, in doc units. */
  box: Rect;
  /** Degrees clockwise about the box centre. */
  rotation: number;
}

export interface TextLayer extends LayerBase {
  type: "text";
  text: string;
  style: TextStyle;
}

export interface ImageLayer extends LayerBase {
  type: "image";
  assetId: string;
  opacity: number;
  flipX: boolean;
  /** Accessible name, for example "Crown sticker". */
  label: string;
}

export interface Stroke {
  mode: "draw" | "erase";
  color: string;
  width: number;
  /** Flat list [x0, y0, x1, y1, ...] in doc units. */
  points: number[];
}

/** At most one per document. box and rotation are ignored. */
export interface DrawLayer extends LayerBase {
  type: "draw";
  strokes: Stroke[];
}

export type Layer = TextLayer | ImageLayer | DrawLayer;

/** Zero means off for every field. */
export interface Effects {
  grayscale: number; // 0..1
  sepia: number; // 0..1
  invert: number; // 0..1
  brightness: number; // -1..1
  contrast: number; // -1..1
  blur: number; // 0..20 doc units
  sharpen: number; // 0..1
  posterize: number; // 0, or 2..8 levels per channel
  deepFry: number; // 0..1, JPEG-style block damage
}

export const NO_EFFECTS: Effects = {
  grayscale: 0, sepia: 0, invert: 0, brightness: 0, contrast: 0,
  blur: 0, sharpen: 0, posterize: 0, deepFry: 0,
};

export type QuarterTurn = 0 | 90 | 180 | 270;

export interface Picture {
  /** null means a blank canvas filled with blankColor. */
  assetId: string | null;
  blankColor: string;
  /** Pixel size of the source asset (or of the blank canvas). */
  natural: Size;
  /** Applied in this order: rotate, then flip, then crop. */
  rotation: QuarterTurn;
  flipX: boolean;
  flipY: boolean;
  /** Fractions 0..1 of the rotated and flipped image. null means no crop. */
  crop: Rect | null;
  effects: Effects;
}

export interface Spacing {
  /** Fractions of the visible picture height. */
  top: number;
  bottom: number;
  color: string;
}

export interface MemeDoc {
  /** Used for the download name, for example "surprised-owl". */
  name: string;
  templateSlug: string | null;
  picture: Picture;
  spacing: Spacing;
  /** Bottom to top. */
  layers: Layer[];
}

/** Decoded images by asset id. Kept outside undo history. */
export type DrawableImage = HTMLImageElement | ImageBitmap | HTMLCanvasElement;
export type AssetMap = ReadonlyMap<string, DrawableImage>;

/* ---------- templates and stickers ---------- */

/** Fractions 0..1 of the template image, plus optional style overrides. */
export interface TemplateBox extends Rect {
  rotation?: number;
  style?: Partial<TextStyle>;
}

export type TemplateLicense = "CC0-1.0" | "PDM-1.0" | "MIT" | "owner-supplied";

export interface Template {
  slug: string;
  name: string;
  /** File type when it isn't WebP. Safari can't write WebP, so uploads from there are JPEGs. */
  ext?: "jpg";
  /** Pixel size of /templates/<slug>.webp. Thumb is /templates/thumbs/<slug>.webp. */
  width: number;
  height: number;
  tags: string[];
  kind: "doodle" | "art" | "photo" | "custom";
  boxes: TemplateBox[];
  license: TemplateLicense;
  /** Page the image came from; "" for our own work and owner-supplied files. */
  source: string;
  credit: string;
}

export interface Sticker {
  /** File is /stickers/<id>.svg */
  id: string;
  name: string;
  tags: string[];
  width: number;
  height: number;
}
