import type { TextStyle } from "@/engine";

export const STYLE_KEY = "doodle-memes:text-style:v1";
export const RECENT_KEY = "doodle-memes:recent";
const RECENT_LIMIT = 12;

/** Storage can be missing, full or blocked. None of that may stop the editor. */
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Remembering is a nicety, so carry on without it.
  }
}

type Checks = { [K in keyof TextStyle]: (value: unknown) => boolean };

const color = (v: unknown) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const flag = (v: unknown) => typeof v === "boolean";
const oneOf = (...allowed: string[]) => (v: unknown) => typeof v === "string" && allowed.includes(v);
const between = (min: number, max: number) => (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

const CHECKS: Checks = {
  font: (v) => typeof v === "string" && v.trim() !== "" && v.length <= 80,
  color,
  outlineColor: color,
  outlineWidth: between(0, 40),
  effect: oneOf("shadow", "outline", "none"),
  allCaps: flag,
  bold: flag,
  italic: flag,
  maxSize: between(5, 400),
  align: oneOf("left", "center", "right"),
  valign: oneOf("top", "middle", "bottom"),
  opacity: between(0, 1),
};

/** Keeps only the fields that are known and make sense. */
export function parseTextStyle(value: unknown): Partial<TextStyle> {
  if (typeof value !== "object" || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(([key, v]) => key in CHECKS && CHECKS[key as keyof TextStyle](v)),
  ) as Partial<TextStyle>;
}

export function readTextStyle(): Partial<TextStyle> {
  return parseTextStyle(read(STYLE_KEY));
}

/** Adds only what was changed, so a template's own colours are not remembered. */
export function rememberTextStyle(patch: Partial<TextStyle>): void {
  write(STYLE_KEY, { ...readTextStyle(), ...patch });
}

export function readRecent(): string[] {
  const value = read(RECENT_KEY);
  return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === "string") : [];
}

export function rememberTemplate(slug: string): void {
  write(RECENT_KEY, [slug, ...readRecent().filter((s) => s !== slug)].slice(0, RECENT_LIMIT));
}
