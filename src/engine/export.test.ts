import { describe, expect, it } from "vitest";
import { exportScale } from "./export";
import { pageRect } from "./geometry";
import { testDoc } from "./test-doc";
import type { MemeDoc } from "./types";

function outputSize(doc: MemeDoc, originalResolution: boolean) {
  const scale = exportScale(doc, { originalResolution });
  const page = pageRect(doc);
  return { w: Math.round(page.w * scale), h: Math.round(page.h * scale) };
}

describe("exportScale", () => {
  it("makes the long edge of the page 1200 pixels by default", () => {
    expect(outputSize(testDoc({ natural: { w: 3000, h: 2000 } }), false)).toEqual({ w: 1200, h: 800 });
    expect(outputSize(testDoc({ natural: { w: 1000, h: 1000 } }, { top: 0.5, bottom: 0.5 }), false)).toEqual({ w: 600, h: 1200 });
  });

  it("enlarges a small picture at most twice", () => {
    expect(outputSize(testDoc({ natural: { w: 300, h: 200 } }), false)).toEqual({ w: 600, h: 400 });
    expect(outputSize(testDoc({ natural: { w: 4000, h: 4000 }, crop: { x: 0, y: 0, w: 0.1, h: 0.1 } }), false)).toEqual({ w: 800, h: 800 });
  });

  it("does not treat a blank canvas as a small picture", () => {
    expect(outputSize(testDoc({ assetId: null, natural: { w: 300, h: 300 } }), false)).toEqual({ w: 1200, h: 1200 });
  });

  it("uses source pixels one to one at original resolution", () => {
    expect(outputSize(testDoc({ natural: { w: 3000, h: 2000 } }), true)).toEqual({ w: 3000, h: 2000 });
    expect(outputSize(testDoc({ natural: { w: 3000, h: 2000 }, rotation: 90, crop: { x: 0, y: 0, w: 1, h: 0.5 } }), true)).toEqual({ w: 2000, h: 1500 });
  });

  it("never passes 16 million pixels or 8192 pixels a side", () => {
    for (const natural of [{ w: 9000, h: 7001 }, { w: 4096, h: 4096 }, { w: 4003, h: 4001 }, { w: 20000, h: 300 }, { w: 700, h: 30000 }]) {
      for (const bottom of [0, 0.37, 3]) {
        const { w, h } = outputSize(testDoc({ natural }, { bottom }), true);
        expect(w * h).toBeLessThanOrEqual(16_000_000);
        expect(Math.max(w, h)).toBeLessThanOrEqual(8192);
        expect(w * h > 15_900_000 || Math.max(w, h) > 8100 || w === natural.w).toBe(true);
      }
    }
  });
});
