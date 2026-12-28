import { describe, expect, it } from "vitest";
import type { Template } from "@/engine/types";
import { collectionOf, creditsMarkdown } from "./credits-text";
import { defaultBoxes } from "./rules";

const entry = (overrides: Partial<Template>): Template => ({
  slug: "a",
  name: "A",
  width: 1,
  height: 1,
  tags: [],
  kind: "art",
  boxes: defaultBoxes(),
  license: "CC0-1.0",
  source: "https://www.artic.edu/artworks/1",
  credit: "Someone",
  ...overrides,
});

describe("credits", () => {
  it("groups by collection", () => {
    expect(collectionOf(entry({}))).toBe("Art Institute of Chicago");
    expect(collectionOf(entry({ source: "https://commons.wikimedia.org/wiki/File:A.jpg" }))).toBe("Wikimedia Commons");
    expect(collectionOf(entry({ source: "https://notartic.edu/x" }))).toBe("notartic.edu");
    expect(collectionOf(entry({ kind: "doodle", license: "MIT", source: "" }))).toBe("Doodle Memes originals");
    expect(collectionOf(entry({ kind: "custom", license: "owner-supplied", source: "" }))).toBe("Added by the site owner");
  });

  it("doesn't call the owner's uploads free to reuse", () => {
    const upload = entry({ kind: "custom", license: "owner-supplied", source: "", credit: "" });
    expect(creditsMarkdown([entry({})])).not.toContain("exception");
    expect(creditsMarkdown([entry({}), upload])).toContain("The exception is anything marked");
  });

  it("lists every template with a link and licence, and escapes titles", () => {
    const text = creditsMarkdown([
      entry({ name: "Tired [very] man", credit: "Portrait_1 *study*", source: "https://www.artic.edu/a(b)" }),
      entry({ slug: "b", name: "Doodle", kind: "doodle", license: "MIT", source: "", credit: "Doodle Memes" }),
    ]);
    expect(text).toContain("**Tired \\[very\\] man**: [Portrait\\_1 \\*study\\*](https://www.artic.edu/a%28b%29). [CC0 1.0]");
    expect(text).toContain("**Doodle**: Doodle Memes. [MIT](LICENSE)");
  });
});
