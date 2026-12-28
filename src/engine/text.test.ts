import { describe, expect, it } from "vitest";
import { fitText, isRtl, LINE_HEIGHT, outlineReach, type Measure } from "./text";
import { DEFAULT_TEXT_STYLE, type TextLayer, type TextStyle } from "./types";

/** Every character is half as wide as the font is tall. */
const measure: Measure = (text, fontSize) => Array.from(text).length * fontSize * 0.5;

function layer(text: string, w: number, h: number, style: Partial<TextStyle> = {}): TextLayer {
  return {
    id: "t", type: "text", text, rotation: 0, box: { x: 0, y: 0, w, h },
    style: { ...DEFAULT_TEXT_STYLE, allCaps: false, ...style },
  };
}

function expectToFit(subject: TextLayer) {
  const fitted = fitText(subject, measure);
  const reach = outlineReach(subject.style, fitted.fontSize);
  for (const line of fitted.lines) expect(measure(line, fitted.fontSize) + 2 * reach).toBeLessThanOrEqual(subject.box.w);
  expect(fitted.lines.length * fitted.lineHeight).toBeLessThanOrEqual(subject.box.h);
  return fitted;
}

describe("fitText", () => {
  it("keeps short text at the maximum size on one line", () => {
    const fitted = expectToFit(layer("hi there", 500, 100));
    expect(fitted).toEqual({ fontSize: 50, lineHeight: 50 * LINE_HEIGHT, lines: ["hi there"] });
  });

  it("wraps on spaces and shrinks long text", () => {
    const text = "one does not simply write a very long caption and expect it to stay big";
    const fitted = expectToFit(layer(text, 400, 100));
    expect(fitted.lines.length).toBeGreaterThan(1);
    expect(fitted.fontSize).toBeLessThan(50);
    expect(fitted.fontSize).toBeGreaterThan(6);
    expect(fitted.lines.join(" ")).toBe(text);
  });

  it("finds a size close to the largest possible", () => {
    const subject = layer("abcdefghij", 104, 100, { effect: "none" });
    // 100 usable units / (10 characters * 0.5)
    expect(fitText(subject, measure).fontSize).toBeGreaterThan(19.7);
    expect(fitText(subject, measure).fontSize).toBeLessThanOrEqual(20);
  });

  it("shrinks a long word before splitting it", () => {
    const word = "pneumonoultramicroscopicsilicovolcanoconiosis";
    expect(expectToFit(layer(word, 300, 100)).lines).toEqual([word]);
  });

  it("splits only a word that cannot fit at the smallest size", () => {
    const scream = "A".repeat(400);
    const fitted = expectToFit(layer(`oh ${scream}`, 300, 200));
    expect(fitted.lines.length).toBeGreaterThan(2);
    expect(fitted.lines[0]).toBe("oh");
    expect(fitted.lines.slice(1).join("")).toBe(scream);
  });

  it("does not split emoji made of several code points", () => {
    const family = "👨‍👩‍👧";
    const fitted = fitText(layer(family.repeat(60), 60, 400), measure);
    for (const line of fitted.lines) expect(line.replaceAll(family, "")).toBe("");
  });

  it("keeps explicit line breaks, including empty lines", () => {
    expect(fitText(layer("top\r\n\nbottom text", 500, 300), measure).lines).toEqual(["top", "", "bottom text"]);
  });

  it("keeps repeated spaces inside a line but not where it wraps", () => {
    expect(fitText(layer("a  b", 500, 100), measure).lines).toEqual(["a  b"]);
    const wrapped = fitText(layer("aaaaaaaa   bbbbbbbb", 240, 300), measure);
    expect(wrapped.lines).toEqual(["aaaaaaaa", "bbbbbbbb"]);
  });

  it("wraps Arabic and leaves its letters alone when all caps is on", () => {
    const text = "لما تفتح الكود بعد اسبوع ومش فاهم اي حاجة";
    const fitted = expectToFit(layer(text, 300, 120, { allCaps: true }));
    expect(fitted.lines.join(" ")).toBe(text);
    expect(fitted.lines.length).toBeGreaterThan(1);
  });

  it("applies all caps before measuring", () => {
    expect(fitText(layer("straße i", 500, 100, { allCaps: true }), measure).lines).toEqual(["STRASSE I"]);
  });

  it("returns no lines for empty or blank text", () => {
    expect(fitText(layer("", 100, 100), measure).lines).toEqual([]);
    expect(fitText(layer(" \n ", 100, 100), measure).lines).toEqual([]);
  });

  it("falls back to the smallest size in a box that is too small", () => {
    const fitted = fitText(layer("some words here", 4, 4), measure);
    expect(fitted.fontSize).toBe(6);
    expect(fitted.lines.join("").length).toBe("somewordshere".length);
  });

  it("accepts a maximum below the usual minimum", () => {
    expect(fitText(layer("hello", 500, 100, { maxSize: 4 }), measure).fontSize).toBe(4);
  });

  it("leaves more room for a thicker outline", () => {
    const size = (outlineWidth: number) => fitText(layer("caption text", 200, 60, { outlineWidth }), measure).fontSize;
    expect(size(15)).toBeLessThan(size(2));
  });
});

describe("isRtl", () => {
  it("goes by the first letter", () => {
    expect(isRtl("مرحبا world")).toBe(true);
    expect(isRtl("123 שלום")).toBe(true);
    expect(isRtl("hello مرحبا")).toBe(false);
    expect(isRtl("123 !?")).toBe(false);
  });
});
