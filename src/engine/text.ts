import type { TextLayer, TextStyle } from "./types";

/** Width of the text at a font size, both in doc units. */
export type Measure = (text: string, fontSize: number) => number;
/** fontSize and lineHeight are in doc units. lines already have allCaps applied. */
export interface FittedText { fontSize: number; lineHeight: number; lines: string[] }

export const LINE_HEIGHT = 1.15;
const MIN_FONT_SIZE = 6;
const SIZE_PRECISION = 0.25;
/** Room kept free on each side of the box, before the outline is counted. */
const SIDE_PADDING = 2;
/** At LINE_HEIGHT, capitals leave about this much of the font size free above and below. */
const FREE_LEADING = 0.12;

/** How far the outline reaches past the letters. Follows the drawn size, not maxSize. */
export function outlineReach(style: TextStyle, fontSize: number): number {
  return style.effect === "none" ? 0 : style.outlineWidth * 0.75 * (fontSize / 50);
}

/** True when the first letter belongs to a right-to-left script. */
export function isRtl(text: string): boolean {
  const first = text.match(/\p{L}/u)?.[0];
  return first !== undefined && /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u.test(first);
}

interface Word { gap: string; text: string }

function splitWords(paragraph: string): Word[] {
  return Array.from(paragraph.matchAll(/([ \t]*)([^ \t]+)/g), (m) => ({ gap: m[1].replace(/\t/g, " "), text: m[2] }));
}

function splitGraphemes(text: string): string[] {
  if (typeof Intl.Segmenter !== "function") return Array.from(text);
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);
}

/** Largest size (at most style.maxSize) at which the wrapped text fits its box. */
export function fitText(layer: TextLayer, measure: Measure): FittedText {
  const { box, style } = layer;
  const maxSize = Math.max(1, style.maxSize);
  const minSize = Math.min(MIN_FONT_SIZE, maxSize);
  // Not toLocaleUpperCase: the result must not depend on the visitor's language.
  const text = style.allCaps ? layer.text.toUpperCase() : layer.text;
  if (text.trim() === "") return { fontSize: maxSize, lineHeight: maxSize * LINE_HEIGHT, lines: [] };

  const paragraphs = text.split(/\r\n|\r|\n/).map(splitWords);

  const innerWidth = (size: number) => {
    const slant = style.italic ? size * 0.1 : 0;
    return Math.max(1, box.w - 2 * (SIDE_PADDING + outlineReach(style, size) + slant));
  };
  const innerHeight = (size: number) =>
    box.h - 2 * Math.max(0, outlineReach(style, size) - size * FREE_LEADING);

  // Only words too wide even at the smallest size may be split.
  const splittable = new Map<string, string[]>();
  for (const { text: word } of paragraphs.flat()) {
    if (measure(word, minSize) > innerWidth(minSize)) splittable.set(word, splitGraphemes(word));
  }

  /** Lines at this size, or null when a word that must stay whole is too wide. */
  const wrap = (size: number): string[] | null => {
    const width = innerWidth(size);
    const lines: string[] = [];
    for (const words of paragraphs) {
      let line = "";
      for (const word of words) {
        if (line !== "") {
          const longer = line + word.gap + word.text;
          if (measure(longer, size) <= width) {
            line = longer;
            continue;
          }
          lines.push(line);
        }
        line = word.text;
        if (measure(line, size) <= width) continue;
        const graphemes = splittable.get(word.text);
        if (!graphemes) return null;
        const pieces = splitToWidth(graphemes, (piece) => measure(piece, size) <= width);
        line = pieces.pop() ?? "";
        lines.push(...pieces);
      }
      lines.push(line);
    }
    return lines;
  };

  const attempt = (size: number): string[] | null => {
    const lines = wrap(size);
    return lines && lines.length * size * LINE_HEIGHT <= innerHeight(size) ? lines : null;
  };

  let size = maxSize;
  let lines = attempt(maxSize);
  if (!lines) {
    size = minSize;
    // Nothing smaller is allowed, so at this size the text may run past the box.
    lines = wrap(minSize) ?? [];
    let tooBig = maxSize;
    while (tooBig - size > SIZE_PRECISION) {
      const middle = (size + tooBig) / 2;
      const fitting = attempt(middle);
      if (fitting) {
        size = middle;
        lines = fitting;
      } else {
        tooBig = middle;
      }
    }
  }
  return { fontSize: size, lineHeight: size * LINE_HEIGHT, lines };
}

/** Cuts a word into the longest pieces that fit, with at least one character in each. */
function splitToWidth(graphemes: string[], fits: (piece: string) => boolean): string[] {
  const pieces: string[] = [];
  let start = 0;
  while (start < graphemes.length) {
    let count = 1;
    let tooMany = graphemes.length - start + 1;
    while (tooMany - count > 1) {
      const middle = (count + tooMany) >> 1;
      if (fits(graphemes.slice(start, start + middle).join(""))) count = middle;
      else tooMany = middle;
    }
    pieces.push(graphemes.slice(start, start + count).join(""));
    start += count;
  }
  return pieces;
}
