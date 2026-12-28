import { describe, expect, it } from "vitest";
import {
  centreOf,
  keepInside,
  keepReachable,
  MIN_LAYER_SIZE,
  normaliseAngle,
  resizeBox,
  rotatedBounds,
  rotatePoint,
  snapAngle,
  snapToGuides,
} from "./transform";

const box = { x: 100, y: 100, w: 200, h: 100 };
const page = { x: 0, y: 0, w: 600, h: 400 };

/** Page position of a box corner, given as -1 or 1 on each axis. */
function corner(b: typeof box, rotation: number, x: number, y: number) {
  const centre = centreOf(b);
  const offset = rotatePoint({ x: (x * b.w) / 2, y: (y * b.h) / 2 }, rotation);
  return { x: centre.x + offset.x, y: centre.y + offset.y };
}

describe("resizeBox", () => {
  it("moves only the dragged edges", () => {
    expect(resizeBox(box, 0, "se", { x: 30, y: 20 }, false)).toEqual({ x: 100, y: 100, w: 230, h: 120 });
    expect(resizeBox(box, 0, "nw", { x: 30, y: 20 }, false)).toEqual({ x: 130, y: 120, w: 170, h: 80 });
    expect(resizeBox(box, 0, "e", { x: 30, y: 500 }, false)).toEqual({ x: 100, y: 100, w: 230, h: 100 });
  });

  it("keeps the opposite corner in place on a rotated box", () => {
    const next = resizeBox(box, 37, "se", { x: 40, y: 25 }, false);
    const before = corner(box, 37, -1, -1);
    const after = corner(next, 37, -1, -1);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it("keeps the shape from a corner when asked, but not from an edge", () => {
    const next = resizeBox(box, 0, "se", { x: 100, y: 0 }, true);
    expect(next.w / next.h).toBeCloseTo(2);
    expect(resizeBox(box, 0, "s", { x: 0, y: 50 }, true)).toMatchObject({ w: 200, h: 150 });
  });

  it("never gets smaller than the minimum or turns inside out", () => {
    expect(resizeBox(box, 0, "se", { x: -900, y: -900 }, false)).toMatchObject({
      x: 100,
      y: 100,
      w: MIN_LAYER_SIZE,
      h: MIN_LAYER_SIZE,
    });
    const kept = resizeBox(box, 0, "se", { x: -900, y: -900 }, true);
    expect([kept.w, kept.h]).toEqual([MIN_LAYER_SIZE * 2, MIN_LAYER_SIZE]);
  });
});

describe("angles", () => {
  it("normalises", () => {
    expect(normaliseAngle(270)).toBe(-90);
    expect(normaliseAngle(-540)).toBe(180);
  });

  it("steps by 15 degrees, or pulls gently to straight", () => {
    expect(snapAngle(38, true)).toBe(45);
    expect(snapAngle(38, false)).toBe(38);
    expect(snapAngle(2, false)).toBe(0);
    expect(snapAngle(-91.5, false)).toBe(-90);
  });
});

describe("staying on the page", () => {
  it("lets a layer hang over the edge but keeps its centre", () => {
    expect(keepReachable({ x: -90, y: 0, w: 200, h: 100 }, page)).toEqual({ x: -90, y: 0, w: 200, h: 100 });
    expect(keepReachable({ x: -500, y: 900, w: 200, h: 100 }, page)).toEqual({ x: -100, y: 350, w: 200, h: 100 });
  });

  it("moves a box inside, or centres it when it is too big", () => {
    expect(keepInside({ x: 580, y: -20, w: 100, h: 50 }, page)).toEqual({ x: 500, y: 0, w: 100, h: 50 });
    expect(keepInside({ x: 0, y: 0, w: 800, h: 50 }, page).x).toBe(-100);
  });

  it("measures a rotated box", () => {
    const turned = rotatedBounds(box, 90);
    expect(turned.w).toBeCloseTo(100);
    expect(turned.h).toBeCloseTo(200);
    expect(centreOf(turned)).toEqual(centreOf(box));
  });
});

describe("snapToGuides", () => {
  it("pulls the centre onto a line that is close enough", () => {
    const result = snapToGuides({ x: 196, y: 0, w: 200, h: 100 }, { x: [300], y: [200] }, 6);
    expect(result.box.x).toBe(200);
    expect(result.box.y).toBe(0);
    expect([result.x, result.y]).toEqual([300, null]);
  });

  it("picks the nearest of several lines", () => {
    expect(snapToGuides(box, { x: [], y: [146, 151] }, 6).y).toBe(151);
  });
});
