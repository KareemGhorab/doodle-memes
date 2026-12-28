import { describe, expect, it } from "vitest";
import { orientedPixels, pageRect, pictureSize, unitsPerPixel } from "./geometry";
import { testDoc } from "./test-doc";

describe("geometry", () => {
  it("scales the long edge of the picture to 600 units", () => {
    const { picture } = testDoc({ natural: { w: 1200, h: 800 } });
    expect(unitsPerPixel(picture)).toBe(0.5);
    expect(pictureSize(picture)).toEqual({ w: 600, h: 400 });
  });

  it("swaps the sides on a quarter turn only", () => {
    const natural = { w: 1200, h: 800 };
    expect(orientedPixels(testDoc({ natural, rotation: 90 }).picture)).toEqual({ w: 800, h: 1200 });
    expect(orientedPixels(testDoc({ natural, rotation: 180 }).picture)).toEqual(natural);
    expect(pictureSize(testDoc({ natural, rotation: 270 }).picture)).toEqual({ w: 400, h: 600 });
  });

  it("crops the turned picture without changing the unit size", () => {
    const { picture } = testDoc({ natural: { w: 1200, h: 800 }, rotation: 90, crop: { x: 0.5, y: 0, w: 0.5, h: 0.25 } });
    expect(unitsPerPixel(picture)).toBe(0.5);
    expect(pictureSize(picture)).toEqual({ w: 200, h: 150 });
  });

  it("puts spacing outside the picture", () => {
    const doc = testDoc({ natural: { w: 1200, h: 800 } }, { top: 0.25, bottom: 0.5 });
    expect(pageRect(doc)).toEqual({ x: 0, y: -100, w: 600, h: 700 });
  });

  it("measures spacing against the cropped height", () => {
    const doc = testDoc({ natural: { w: 1000, h: 1000 }, crop: { x: 0, y: 0, w: 1, h: 0.5 } }, { top: 0.1 });
    expect(pageRect(doc)).toEqual({ x: 0, y: -30, w: 600, h: 330 });
  });
});
