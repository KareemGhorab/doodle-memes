"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { orientedPixels, type Rect } from "@/engine";
import { cn } from "@/lib/utils";
import { fractionRatio, moveCrop, resizeCrop } from "@/state/crop";
import { currentDoc } from "@/state/editor";
import { handleDirection, HANDLES, type Handle, type Point } from "@/state/transform";
import { useEditor, useEditorState } from "./editor-context";
import { onSheet, sheetBounds } from "./sheet-position";
import { trackPointer } from "./track-pointer";

const WHOLE: Rect = { x: 0, y: 0, w: 1, h: 1 };
const CURSORS: Record<Handle, string> = {
  n: "cursor-ns-resize", s: "cursor-ns-resize", e: "cursor-ew-resize", w: "cursor-ew-resize",
  ne: "cursor-nesw-resize", sw: "cursor-nesw-resize", nw: "cursor-nwse-resize", se: "cursor-nwse-resize",
};
const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
};

/** The frame that shows what a crop will keep. */
export function CropOverlay() {
  const { store, dispatch, finishCrop } = useEditor();
  const frameRef = useRef<HTMLDivElement>(null);
  const crop = useEditorState((state) => state.crop);

  // The arrow keys work on the frame right away.
  useEffect(() => frameRef.current?.focus({ preventScroll: true }), []);

  if (!crop) return null;
  const { rect, aspect } = crop;
  const setRect = (next: Rect) => dispatch({ type: "set-crop", crop: { rect: next, aspect } });
  const ratio = () => fractionRatio(aspect, orientedPixels(currentDoc(store.getState()).picture));

  function follow(press: PointerEvent<HTMLElement>, onDrag: (drag: Point) => void) {
    if (press.button !== 0 || !press.isPrimary) return;
    const bounds = sheetBounds(press.currentTarget);
    trackPointer(press, {
      onMove: (event) =>
        onDrag({
          x: (event.clientX - press.clientX) / bounds.width,
          y: (event.clientY - press.clientY) / bounds.height,
        }),
      onEnd: () => {},
    });
  }

  function onKeyDown(event: KeyboardEvent) {
    const arrow = ARROWS[event.key];
    if (arrow) {
      event.preventDefault();
      const step = { x: arrow.x * 0.02, y: arrow.y * 0.02 };
      setRect(event.shiftKey ? resizeCrop(rect, "se", step, ratio()) : moveCrop(rect, step));
    } else if (event.key === "Enter") {
      event.preventDefault();
      finishCrop(true);
    }
  }

  return (
    <div className="absolute inset-0 touch-none select-none">
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div style={onSheet(rect, 0, WHOLE)} className="absolute shadow-[0_0_0_200vmax_rgb(0_0_0/0.55)]" />
      </div>
      <div
        ref={frameRef}
        role="group"
        tabIndex={0}
        aria-label="Crop frame. Arrow keys move it, Shift and arrow keys resize it, Enter applies it, Escape cancels."
        data-testid="crop-frame"
        style={onSheet(rect, 0, WHOLE)}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => follow(event, (drag) => setRect(moveCrop(rect, drag)))}
        className="absolute cursor-move border-2 border-dashed border-[#1c1b1f] outline-2 outline-white/90"
      >
        {HANDLES.map((handle) => {
          const { x, y } = handleDirection(handle);
          const corner = x !== 0 && y !== 0;
          // A locked shape can only grow from its corners.
          if (!corner && aspect !== "free") return null;
          return (
            <div
              key={handle}
              data-handle={handle}
              onPointerDown={(event) => {
                event.stopPropagation();
                follow(event, (drag) => setRect(resizeCrop(rect, handle, drag, ratio())));
              }}
              style={{ left: `${50 + x * 50}%`, top: `${50 + y * 50}%` }}
              className={cn(
                "absolute flex size-8 -translate-1/2 items-center justify-center pointer-coarse:size-11",
                CURSORS[handle],
                corner && "z-10",
              )}
            >
              <span className="size-3.5 doodle-radius-pill border-2 border-[#1c1b1f] bg-white shadow-sm" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
