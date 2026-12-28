export interface MemeFont {
  id: string;
  label: string;
  /** Full CSS font-family list, usable in CSS and in ctx.font. */
  stack: string;
  group: "Meme" | "Hand-drawn" | "Classic" | "Arabic";
}

// Lalezar ends every stack so Arabic text always has a bold, matching shape.
export const MEME_FONTS: MemeFont[] = [
  { id: "impact", label: "Impact", stack: 'Impact, "Anton", "Lalezar", sans-serif', group: "Meme" },
  { id: "anton", label: "Anton", stack: '"Anton", "Lalezar", sans-serif', group: "Meme" },
  { id: "bebas", label: "Bebas Neue", stack: '"Bebas Neue", "Lalezar", sans-serif', group: "Meme" },
  { id: "oswald", label: "Oswald", stack: '"Oswald", "Lalezar", sans-serif', group: "Meme" },
  { id: "bangers", label: "Bangers", stack: '"Bangers", "Lalezar", sans-serif', group: "Meme" },
  { id: "neucha", label: "Neucha", stack: '"Neucha", "Cairo", sans-serif', group: "Hand-drawn" },
  { id: "cabin-sketch", label: "Cabin Sketch", stack: '"Cabin Sketch", "Cairo", sans-serif', group: "Hand-drawn" },
  { id: "marker", label: "Permanent Marker", stack: '"Permanent Marker", "Cairo", sans-serif', group: "Hand-drawn" },
  { id: "comic-neue", label: "Comic Neue", stack: '"Comic Neue", "Cairo", sans-serif', group: "Hand-drawn" },
  { id: "arial", label: "Arial", stack: 'Arial, Helvetica, "Cairo", sans-serif', group: "Classic" },
  { id: "georgia", label: "Georgia", stack: 'Georgia, "Times New Roman", serif', group: "Classic" },
  { id: "courier", label: "Courier", stack: '"Courier New", Courier, monospace', group: "Classic" },
  { id: "lalezar", label: "Lalezar", stack: '"Lalezar", "Anton", sans-serif', group: "Arabic" },
  { id: "cairo", label: "Cairo", stack: '"Cairo", Arial, sans-serif', group: "Arabic" },
];

/** Font-family list for a MemeFont id or a family name typed by the user. */
export function fontStack(font: string): string {
  const known = MEME_FONTS.find((f) => f.id === font);
  if (known) return known.stack;
  const safe = font.replace(/["\\;{}<>\n]/g, "").trim();
  return safe ? `"${safe}", "Anton", "Lalezar", sans-serif` : MEME_FONTS[0].stack;
}
