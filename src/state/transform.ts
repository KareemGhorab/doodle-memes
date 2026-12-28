import type { Rect, Size } from "@/engine";

export interface Point { x: number; y: number }

export type Handle = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";
export const HANDLES: readonly Handle[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];

/** Smallest side a layer can be resized to, in doc units. */
export const MIN_LAYER_SIZE = 20;

/** Direction of a handle from the box centre: -1, 0 or 1 on each axis. */
export function handleDirection(handle: Handle): Point {
  return {
    x: handle.includes("e") ? 1 : handle.includes("w") ? -1 : 0,
    y: handle.includes("s") ? 1 : handle.includes("n") ? -1 : 0,
  };
}

export function rotatePoint(point: Point, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}

export function centreOf(box: Rect): Point {
  return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
}

export function boxAround(centre: Point, size: Size): Rect {
  return { x: centre.x - size.w / 2, y: centre.y - size.h / 2, w: size.w, h: size.h };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Upright rectangle that contains the rotated box. */
export function rotatedBounds(box: Rect, rotation: number): Rect {
  const angle = (rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return boxAround(centreOf(box), { w: box.w * cos + box.h * sin, h: box.w * sin + box.h * cos });
}

/** Keeps the centre on the page, so a layer can hang over an edge but never get lost. */
export function keepReachable(box: Rect, page: Rect): Rect {
  const centre = centreOf(box);
  const x = clamp(centre.x, page.x, page.x + page.w);
  const y = clamp(centre.y, page.y, page.y + page.h);
  return x === centre.x && y === centre.y ? box : boxAround({ x, y }, box);
}

/** Moves the box fully inside the page, or centres it on an axis where it is too big. */
export function keepInside(box: Rect, page: Rect): Rect {
  const place = (start: number, size: number, pageStart: number, pageSize: number) =>
    size >= pageSize
      ? pageStart + (pageSize - size) / 2
      : clamp(start, pageStart, pageStart + pageSize - size);
  return {
    ...box,
    x: place(box.x, box.w, page.x, page.w),
    y: place(box.y, box.h, page.y, page.h),
  };
}

export interface SnapTargets { x: number[]; y: number[] }
export interface SnapResult { box: Rect; x: number | null; y: number | null }

/** Pulls the box centre onto a nearby guide line. x and y report the line used. */
export function snapToGuides(box: Rect, targets: SnapTargets, distance: number): SnapResult {
  const centre = centreOf(box);
  const nearest = (value: number, lines: number[]) => {
    let best: number | null = null;
    for (const line of lines) {
      const gap = Math.abs(line - value);
      if (gap <= distance && (best === null || gap < Math.abs(best - value))) best = line;
    }
    return best;
  };
  const x = nearest(centre.x, targets.x);
  const y = nearest(centre.y, targets.y);
  return { box: boxAround({ x: x ?? centre.x, y: y ?? centre.y }, box), x, y };
}

/**
 * Resizes a rotated box by dragging one of its handles. The opposite corner or
 * edge stays where it is on the page.
 */
export function resizeBox(
  start: Rect,
  rotation: number,
  handle: Handle,
  drag: Point,
  keepAspect: boolean,
): Rect {
  const direction = handleDirection(handle);
  const local = rotatePoint(drag, -rotation);
  let w = start.w + direction.x * local.x;
  let h = start.h + direction.y * local.y;

  if (keepAspect && direction.x !== 0 && direction.y !== 0) {
    const smallest = MIN_LAYER_SIZE / Math.min(start.w, start.h);
    const scale = Math.max(w / start.w, h / start.h, smallest);
    w = start.w * scale;
    h = start.h * scale;
  } else {
    w = Math.max(w, MIN_LAYER_SIZE);
    h = Math.max(h, MIN_LAYER_SIZE);
  }

  const shift = rotatePoint(
    { x: (direction.x * (w - start.w)) / 2, y: (direction.y * (h - start.h)) / 2 },
    rotation,
  );
  const centre = centreOf(start);
  return boxAround({ x: centre.x + shift.x, y: centre.y + shift.y }, { w, h });
}

/** Any angle as the equal one in (-180, 180]. */
export function normaliseAngle(degrees: number): number {
  const turned = ((degrees % 360) + 360) % 360;
  return turned > 180 ? turned - 360 : turned;
}

/** Steps of 15 degrees while `stepped`, otherwise free with a small pull to straight. */
export function snapAngle(degrees: number, stepped: boolean): number {
  const angle = normaliseAngle(degrees);
  if (stepped) return normaliseAngle(Math.round(angle / 15) * 15);
  const straight = Math.round(angle / 90) * 90;
  return normaliseAngle(Math.abs(angle - straight) < 3 ? straight : Math.round(angle * 10) / 10);
}

/** Direction from the centre to a point, in degrees clockwise. */
export function angleTo(centre: Point, point: Point): number {
  return (Math.atan2(point.y - centre.y, point.x - centre.x) * 180) / Math.PI;
}
