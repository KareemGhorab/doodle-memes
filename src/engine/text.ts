import type { TextLayer } from "./types";

export type Measure = (text: string, fontSize: number) => number;
export interface FittedText { fontSize: number; lineHeight: number; lines: string[] }

/** Largest size (at most style.maxSize) at which the wrapped text fits its box. */
export function fitText(layer: TextLayer, measure: Measure): FittedText {
  void layer; void measure;
  throw new Error("not implemented");
}
