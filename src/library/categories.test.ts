import { describe, expect, it } from "vitest";
import type { Template } from "@/engine/types";
import { categoryProblems, sortBySimilarity, uncategorized, type TemplateCategory } from "./categories";

const templates = ["a", "b", "c", "d"].map((slug) => ({ slug }) as Template);
const category = (id: string, ...slugs: string[]): TemplateCategory => ({ id, label: `The ${id}`, templates: slugs });
const slugsOf = (list: Template[]) => list.map(({ slug }) => slug);

describe("order", () => {
  it("follows the categories and keeps the rest at the end", () => {
    const categories = [category("one", "d", "b")];
    expect(slugsOf(sortBySimilarity(templates, categories))).toEqual(["d", "b", "a", "c"]);
    expect(slugsOf(uncategorized(templates, categories))).toEqual(["a", "c"]);
  });

  it("changes nothing without categories, and ignores slugs that are gone", () => {
    expect(slugsOf(sortBySimilarity(templates, []))).toEqual(["a", "b", "c", "d"]);
    expect(slugsOf(sortBySimilarity(templates, [category("one", "gone", "c")]))).toEqual(["c", "a", "b", "d"]);
  });
});

describe("problems", () => {
  const problems = (...categories: TemplateCategory[]) => categoryProblems(categories, templates).join("\n");

  it("accepts good categories, also when some templates have none", () => {
    expect(problems(category("one", "a", "b"), category("two", "c"))).toBe("");
  });

  it("reports slugs that don't exist or are used twice", () => {
    expect(problems(category("one", "a", "nope"))).toContain('no template "nope"');
    expect(problems(category("one", "a"), category("two", "a"))).toContain('"a" is already in one');
    expect(problems(category("one", "a", "a"))).toContain('"a" is already in one');
  });

  it("reports bad, taken and repeated ids, and missing parts", () => {
    expect(problems(category("Not Good", "a"))).toContain("lowercase");
    expect(problems(category("custom", "a"))).toContain("another filter");
    expect(problems(category("one", "a"), category("one", "b"))).toContain("id is used more than once");
    expect(problems({ id: "one", label: " ", templates: ["a"] })).toContain("no label");
    expect(problems(category("one"))).toContain("no templates");
  });
});
