import { describe, expect, it } from "vitest";
import type { Template } from "@/engine";
import { buildSearchIndex, matchesQuery, normalizeText } from "./search";

const entry = (name: string, tags: string[]) =>
  buildSearchIndex([{ name, tags } as unknown as Template])[0];

describe("template search", () => {
  const dog = entry("Café dog can't be bothered", ["tired", "side-eye", "pet"]);

  it("ignores case, accents, punctuation and word order", () => {
    for (const query of ["CAFE", "café", "dog cafe", "tired dog", "side eye", "Side-Eye", "cant", "  "]) {
      expect(matchesQuery(dog, query), query).toBe(true);
    }
  });

  it("needs every word, matched from its start", () => {
    expect(matchesQuery(dog, "dog cat")).toBe(false);
    expect(matchesQuery(dog, "tir")).toBe(true);
    expect(matchesQuery(entry("Party", []), "art")).toBe(false);
  });

  it("forgives a plural s", () => {
    expect(matchesQuery(dog, "dogs")).toBe(true);
    expect(matchesQuery(dog, "pets")).toBe(true);
  });

  it("keeps letters from other scripts", () => {
    expect(normalizeText("قِطّة نائمة!")).toBe("قطه نايمه");
    expect(matchesQuery(entry("قطة نائمة", []), "نائمة")).toBe(true);
  });

  it("finds Arabic words however they are typed", () => {
    const actor = entry("عبد الفتاح القصري", ["إسماعيل ياسين", "سينما"]);
    for (const query of ["القصرى", "قصري", "اسماعيل", "إسمـاعيل", "ياسين القصري", "فتاح"]) {
      expect(matchesQuery(actor, query), query).toBe(true);
    }
    expect(matchesQuery(actor, "صري")).toBe(false);
  });
});
