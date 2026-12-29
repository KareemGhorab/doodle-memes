/**
 * Groups of similar templates. src/data/categories.json holds them in the order
 * they are shown, and the categorize-templates skill writes that file.
 */
import type { Template } from "@/engine/types";

export interface TemplateCategory {
  id: string;
  /** Text on the filter button. */
  label: string;
  /** Slugs, with similar templates next to each other. */
  templates: string[];
}

/** Ids of the other filters in the template picker. */
export const RESERVED_FILTERS: readonly string[] = ["all", "recent", "egyptian", "doodle", "art", "photo", "custom"];

/** Every category's templates end to end, then the ones without a category in their old order. */
export function sortBySimilarity(templates: readonly Template[], categories: readonly TemplateCategory[]): Template[] {
  const place = new Map(categories.flatMap((category) => category.templates).map((slug, index) => [slug, index]));
  const placeOf = ({ slug }: Template) => place.get(slug) ?? place.size;
  return [...templates].sort((a, b) => placeOf(a) - placeOf(b));
}

/** New uploads land here until the skill runs again, so this is not a problem. */
export function uncategorized(templates: readonly Template[], categories: readonly TemplateCategory[]): Template[] {
  const placed = new Set(categories.flatMap((category) => category.templates));
  return templates.filter(({ slug }) => !placed.has(slug));
}

export function categoryProblems(categories: readonly TemplateCategory[], templates: readonly Template[]): string[] {
  const problems: string[] = [];
  const slugs = new Set(templates.map(({ slug }) => slug));
  const ids = new Set<string>();
  const labels = new Set<string>();
  const homes = new Map<string, string>();

  for (const { id, label, templates: members } of categories) {
    const name = `category ${id || label || "(without an id)"}`;
    if (typeof id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
      problems.push(`${name}: id should be lowercase letters, digits and single dashes.`);
    }
    if (RESERVED_FILTERS.includes(id)) problems.push(`${name}: another filter already uses this id.`);
    if (ids.has(id)) problems.push(`${name}: id is used more than once.`);
    ids.add(id);

    if (typeof label !== "string" || !label.trim()) problems.push(`${name}: has no label.`);
    else if (labels.has(label)) problems.push(`${name}: label "${label}" is used more than once.`);
    labels.add(label);

    if (!Array.isArray(members) || members.length === 0) {
      problems.push(`${name}: has no templates.`);
      continue;
    }
    for (const slug of members) {
      const home = homes.get(slug);
      if (!slugs.has(slug)) problems.push(`${name}: there is no template "${slug}".`);
      if (home !== undefined) problems.push(`${name}: "${slug}" is already in ${home}.`);
      else homes.set(slug, id);
    }
  }
  return problems;
}
