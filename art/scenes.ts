/** Shared shape of a template drawing. */
import { Art, type P } from "./lib/hand";

export interface BoxStyle {
  color?: string;
  effect?: "shadow" | "outline" | "none";
  font?: string;
  allCaps?: boolean;
  maxSize?: number;
  align?: "left" | "center" | "right";
  valign?: "top" | "middle" | "bottom";
}

export interface Scene {
  slug: string;
  name: string;
  w: number;
  h: number;
  tags: string[];
  /** Pixel boxes: x, y, w, h, style, rotation. */
  boxes: [number, number, number, number, BoxStyle?, number?][];
  draw: (a: Art) => void;
}

/** Ink text for white and pale areas. */
export const INK: BoxStyle = { color: "#333333", effect: "none", font: "neucha", allCaps: false };
/** Ink text for small labels. */
export const TAG: BoxStyle = { ...INK, maxSize: 30 };
/** Small label that keeps the bold meme look. */
export const BOLD: BoxStyle = { maxSize: 34 };

export type { P };
