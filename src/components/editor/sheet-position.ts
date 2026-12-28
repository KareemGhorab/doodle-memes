import type { CSSProperties } from "react";
import type { Rect } from "@/engine";
import type { Point } from "@/state/transform";

const percent = (value: number) => `${value * 100}%`;

/** CSS place of a layer on the sheet. Percentages, so it holds at any zoom. */
export function onSheet(box: Rect, rotation: number, page: Rect): CSSProperties {
  return {
    left: percent((box.x - page.x) / page.w),
    top: percent((box.y - page.y) / page.h),
    width: percent(box.w / page.w),
    height: percent(box.h / page.h),
    transform: rotation === 0 ? undefined : `rotate(${rotation}deg)`,
  };
}

/** On-screen place and size of the sheet that contains an element. */
export function sheetBounds(element: Element): DOMRect {
  const sheet = element.closest("[data-sheet]");
  if (!sheet) throw new Error("This element is not on the sheet.");
  return sheet.getBoundingClientRect();
}

/** Pointer position in doc units. */
export function pointerOnPage(event: { clientX: number; clientY: number }, bounds: DOMRect, page: Rect): Point {
  return {
    x: page.x + ((event.clientX - bounds.left) / bounds.width) * page.w,
    y: page.y + ((event.clientY - bounds.top) / bounds.height) * page.h,
  };
}
