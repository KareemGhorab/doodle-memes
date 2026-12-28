import { describe, expect, it } from "vitest";
import { fitCrop, fractionRatio, moveCrop, resizeCrop } from "./crop";

const half = { x: 0.25, y: 0.25, w: 0.5, h: 0.5 };

describe("crop frame", () => {
  it("fits a shape inside the picture", () => {
    const ratio = fractionRatio("square", { w: 600, h: 300 })!;
    expect(ratio).toBe(0.5);
    expect(fitCrop({ x: 0, y: 0, w: 1, h: 1 }, ratio)).toEqual({ x: 0.25, y: 0, w: 0.5, h: 1 });
    expect(fitCrop(half, null)).toBe(half);
  });

  it("moves without leaving the picture", () => {
    expect(moveCrop(half, { x: 0.9, y: -0.9 })).toEqual({ x: 0.5, y: 0, w: 0.5, h: 0.5 });
  });

  it("resizes from the dragged side only", () => {
    const next = resizeCrop(half, "nw", { x: 0.1, y: -0.1 }, null);
    expect(next.x + next.w).toBeCloseTo(0.75);
    expect(next.y).toBeCloseTo(0.15);
    expect(resizeCrop(half, "e", { x: 9, y: 9 }, null)).toEqual({ x: 0.25, y: 0.25, w: 0.75, h: 0.5 });
  });

  it("keeps a locked shape, even at the edge", () => {
    const next = resizeCrop(half, "se", { x: 0.9, y: 0 }, 2);
    expect(next.w / next.h).toBeCloseTo(2);
    expect(next.x + next.w).toBeLessThanOrEqual(1);
    expect(next.y + next.h).toBeLessThanOrEqual(1);
  });

  it("does not collapse", () => {
    const next = resizeCrop(half, "se", { x: -5, y: -5 }, null);
    expect(next.w).toBeGreaterThan(0);
    expect(next.h).toBeGreaterThan(0);
  });
});
