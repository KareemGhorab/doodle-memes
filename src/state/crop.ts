import type { Rect, Size } from "@/engine";
import { clamp, handleDirection, type Handle, type Point } from "./transform";

export const CROP_ASPECTS = [
  { id: "free", label: "Any shape", ratio: null },
  { id: "square", label: "1:1", ratio: 1 },
  { id: "landscape", label: "4:3", ratio: 4 / 3 },
  { id: "portrait", label: "3:4", ratio: 3 / 4 },
  { id: "wide", label: "16:9", ratio: 16 / 9 },
] as const;

export type CropAspect = (typeof CROP_ASPECTS)[number]["id"];

/** A crop being tried out, in fractions of the rotated and flipped picture. */
export interface CropDraft { rect: Rect; aspect: CropAspect }

const MIN_CROP = 0.05;

/** Width over height in fractions, for a ratio given in real picture units. */
export function fractionRatio(aspect: CropAspect, picture: Size): number | null {
  const ratio = CROP_ASPECTS.find((a) => a.id === aspect)?.ratio ?? null;
  return ratio === null ? null : (ratio * picture.h) / picture.w;
}

/** Largest rectangle of the wanted shape, centred on the current one. */
export function fitCrop(rect: Rect, ratio: number | null): Rect {
  if (ratio === null) return rect;
  const w = Math.min(1, ratio);
  const h = w / ratio;
  return {
    x: clamp(rect.x + rect.w / 2 - w / 2, 0, 1 - w),
    y: clamp(rect.y + rect.h / 2 - h / 2, 0, 1 - h),
    w,
    h,
  };
}

export function moveCrop(rect: Rect, drag: Point): Rect {
  return {
    ...rect,
    x: clamp(rect.x + drag.x, 0, 1 - rect.w),
    y: clamp(rect.y + drag.y, 0, 1 - rect.h),
  };
}

/** Drags one handle. The opposite side stays put and the result stays on the picture. */
export function resizeCrop(rect: Rect, handle: Handle, drag: Point, ratio: number | null): Rect {
  const direction = handleDirection(handle);
  const right = rect.x + rect.w;
  const bottom = rect.y + rect.h;
  const roomX = direction.x < 0 ? right : 1 - rect.x;
  const roomY = direction.y < 0 ? bottom : 1 - rect.y;
  let w = direction.x === 0 ? rect.w : clamp(rect.w + direction.x * drag.x, MIN_CROP, roomX);
  let h = direction.y === 0 ? rect.h : clamp(rect.h + direction.y * drag.y, MIN_CROP, roomY);

  if (ratio !== null) {
    w = Math.min(Math.max(w, h * ratio), roomX, roomY * ratio);
    h = w / ratio;
  }
  return {
    x: direction.x < 0 ? right - w : rect.x,
    y: direction.y < 0 ? bottom - h : rect.y,
    w,
    h,
  };
}
