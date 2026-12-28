import { describe, expect, it } from "vitest";
import { DEFAULT_TEXT_STYLE, pageRect, type Template } from "@/engine";
import { blankDoc, carryText, docFromPicture, docFromTemplate, safeName, toTemplateBoxes } from "./documents";
import { setText, textLayers } from "./layers";
import { findFreeSpot } from "./placement";
import { textLayer, wideDoc } from "./test-doc";

const template: Template = {
  slug: "two-ducks",
  name: "Two ducks",
  width: 1000,
  height: 500,
  tags: [],
  kind: "doodle",
  boxes: [
    { x: 0.1, y: 0.2, w: 0.5, h: 0.4 },
    { x: 0, y: 0.5, w: 1, h: 0.5, rotation: -5, style: { color: "#112233" } },
  ],
  license: "MIT",
  source: "",
  credit: "",
};
const load = (remembered = {}) => docFromTemplate(template, "template:two-ducks", { w: 1000, h: 500 }, remembered);

describe("new documents", () => {
  it("turns template fractions into doc units", () => {
    const [first, second] = textLayers(load());
    expect(first.box).toEqual({ x: 60, y: 60, w: 300, h: 120 });
    expect(second.rotation).toBe(-5);
  });

  it("puts the template's own style above the remembered one", () => {
    const [first, second] = textLayers(load({ color: "#ff0000", italic: true }));
    expect(first.style).toMatchObject({ color: "#ff0000", italic: true });
    expect(second.style).toMatchObject({ color: "#112233", italic: true });
  });

  it("uses readable text on a blank canvas", () => {
    const colorOn = (background: string) => textLayers(blankDoc({ w: 100, h: 100 }, background, {}))[0].style.color;
    expect(colorOn("#ffffff")).toBe("#000000");
    expect(colorOn("#222222")).toBe("#ffffff");
  });

  it("makes safe download names", () => {
    expect(safeName("My Holiday (1).final.PNG")).toBe("my-holiday-1-final");
    expect(safeName("صورة جديدة.jpg")).toBe("صورة-جديدة");
    expect(safeName("???.png")).toBe("my-meme");
    expect(docFromPicture("cat.jpg", "a", { w: 10, h: 10 }, {}).name).toBe("cat");
  });

  it("writes boxes back as template fractions", () => {
    expect(toTemplateBoxes(load())).toEqual(template.boxes);
  });
});

describe("carryText", () => {
  it("keeps typed words by position", () => {
    const from = { ...wideDoc(), layers: [textLayer("a", { text: "one" }), textLayer("b", { text: "two" })] };
    expect(textLayers(carryText(from, load())).map((l) => l.text)).toEqual(["one", "two"]);
  });

  it("adds a box for words that would be lost, but not for empty boxes", () => {
    const texts = ["one", "", "three", ""];
    const from = { ...wideDoc(), layers: texts.map((text, i) => textLayer(`l${i}`, { text })) };
    const layers = textLayers(carryText(from, load()));
    expect(layers.map((l) => l.text)).toEqual(["one", "", "three"]);
    expect(new Set(layers.map((l) => l.id)).size).toBe(3);
  });

  it("changes nothing when nothing was typed", () => {
    const to = load();
    expect(carryText(load(), to)).toBe(to);
    const typed = setText(load(), "missing", "x");
    expect(carryText(typed, to)).toBe(to);
  });
});

describe("findFreeSpot", () => {
  it("prefers the middle, then moves out of the way", () => {
    const page = pageRect(wideDoc());
    const size = { w: 200, h: 60 };
    const first = findFreeSpot(size, [], page);
    expect(first).toEqual({ x: 200, y: 120, w: 200, h: 60 });
    const second = findFreeSpot(size, [textLayer("a", { box: first })], page);
    expect(second).not.toEqual(first);
    const overlapsFirst = second.y < first.y + first.h && first.y < second.y + second.h && second.x < 400 && second.x > 0;
    expect(overlapsFirst).toBe(false);
  });

  it("stays on the page even when everything is taken", () => {
    const page = pageRect(wideDoc());
    const spot = findFreeSpot({ w: 420, h: 64 }, [textLayer("a", { box: page })], page);
    expect(spot.x).toBeGreaterThanOrEqual(0);
    expect(spot.y + spot.h).toBeLessThanOrEqual(300);
  });
});

it("keeps the default style untouched", () => {
  expect(DEFAULT_TEXT_STYLE.font).toBe("impact");
});
