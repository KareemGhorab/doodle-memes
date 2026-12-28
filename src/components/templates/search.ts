import type { Template } from "@/engine";

/** Lower case, no accents, no punctuation, single spaces. Keeps every script. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export interface SearchEntry {
  template: Template;
  /** Name and tags as one normalised string that starts with a space. */
  haystack: string;
}

export function buildSearchIndex(templates: Template[]): SearchEntry[] {
  return templates.map((template) => ({
    template,
    haystack: ` ${normalizeText([template.name, ...template.tags].join(" "))}`,
  }));
}

/**
 * Every typed word has to start a word in the name or tags, in any order, so
 * "dog tir" finds "Tired dog" but "art" doesn't find "party". A longer word can
 * also match after dropping a plural s: "cats" finds "cat".
 */
export function matchesQuery(entry: SearchEntry, query: string): boolean {
  const words = normalizeText(query).split(" ").filter(Boolean);
  return words.every((word) => {
    if (entry.haystack.includes(` ${word}`)) return true;
    return word.length > 3 && word.endsWith("s") && entry.haystack.includes(` ${word.slice(0, -1)}`);
  });
}
