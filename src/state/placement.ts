import { pageRect, type Layer, type MemeDoc, type Rect, type Size } from "@/engine";
import { boxAround, keepInside, rotatedBounds } from "./transform";

// Tried in this order, so equally free spots prefer the middle of the page.
const COLUMNS = [0.5, 0.25, 0.75];
const ROWS = [0.5, 0.32, 0.68, 0.15, 0.85, 0.06, 0.94];

function overlap(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** A spot for a new box that covers as little as possible of what is already there. */
export function findFreeSpot(size: Size, layers: readonly Layer[], page: Rect): Rect {
  const taken = layers.filter((l) => l.type !== "draw").map((l) => rotatedBounds(l.box, l.rotation));
  let best: Rect | null = null;
  let bestCover = Infinity;
  for (const row of ROWS) {
    for (const column of COLUMNS) {
      const centre = { x: page.x + page.w * column, y: page.y + page.h * row };
      const spot = keepInside(boxAround(centre, size), page);
      const cover = taken.reduce((sum, box) => sum + overlap(spot, box), 0);
      if (cover < bestCover) {
        best = spot;
        bestCover = cover;
      }
    }
  }
  return best ?? boxAround({ x: page.x + page.w / 2, y: page.y + page.h / 2 }, size);
}

export function newTextSize(doc: MemeDoc): Size {
  const page = pageRect(doc);
  return { w: page.w * 0.7, h: Math.min(Math.max(64, page.h * 0.16), page.h) };
}

/** Size for a new sticker or picture: its own shape, filling `share` of the page. */
export function newImageSize(natural: Size, page: Rect, share: number): Size {
  const scale = Math.min((page.w * share) / natural.w, (page.h * share) / natural.h);
  return { w: natural.w * scale, h: natural.h * scale };
}
