"use client";

import type { Rect } from "@/engine";
import { cn } from "@/lib/utils";
import { centreOf, handleDirection, HANDLES, rotatePoint, type Handle, type Point } from "@/state/transform";
import { useLayer } from "./editor-context";
import { onSheet } from "./sheet-position";
import type { LayerGestures } from "./use-layer-gestures";

const CURSORS = ["cursor-ns-resize", "cursor-nesw-resize", "cursor-ew-resize", "cursor-nwse-resize"];

/** Resize cursor that matches the direction the handle points on screen. */
function cursorFor(handle: Handle, rotation: number): string {
  const { x, y } = handleDirection(handle);
  const angle = (Math.atan2(x, -y) * 180) / Math.PI + rotation;
  return CURSORS[((Math.round(angle / 45) % 4) + 4) % 4];
}

/** Room the rotate handle needs outside the box, in doc units. */
const ROTATE_REACH = 45;

/** Above the box, unless that is off the page: then below, or inside for a full-page box. */
function rotateSide(box: Rect, rotation: number, page: Rect): "top" | "bottom" | "inside" {
  const centre = centreOf(box);
  const onPage = (offset: Point) => {
    const turned = rotatePoint(offset, rotation);
    const x = centre.x + turned.x;
    const y = centre.y + turned.y;
    return x > page.x && x < page.x + page.w && y > page.y && y < page.y + page.h;
  };
  if (onPage({ x: 0, y: -box.h / 2 - ROTATE_REACH })) return "top";
  if (onPage({ x: 0, y: box.h / 2 + ROTATE_REACH })) return "bottom";
  return "inside";
}

const HANDLE_AREA = "pointer-events-auto absolute flex size-7 -translate-1/2 items-center justify-center pointer-coarse:size-11";
const HANDLE_DOT = "doodle-radius-pill border-2 border-[#1c1b1f] bg-white shadow-sm";

interface SelectionFrameProps {
  id: string;
  page: Rect;
  gestures: LayerGestures;
}

/**
 * Outline and drag handles of the picked layer, above everything else. Hidden
 * from assistive tech: arrow keys and the sliders in the panel do the same.
 */
export function SelectionFrame({ id, page, gestures }: SelectionFrameProps) {
  const layer = useLayer(id);
  if (!layer || layer.type === "draw") return null;
  const { box, rotation } = layer;
  const side = rotateSide(box, rotation, page);

  return (
    <div
      aria-hidden
      style={onSheet(box, rotation, page)}
      className="[container-type:size] pointer-events-none absolute z-10 border-2 border-dashed border-[#1c1b1f] outline-2 outline-white/80"
      // Keeps the keyboard focus on the layer while its handles are used.
      onMouseDown={(event) => event.preventDefault()}
    >
      {HANDLES.map((handle) => {
        const { x, y } = handleDirection(handle);
        const corner = x !== 0 && y !== 0;
        return (
          <div
            key={handle}
            data-handle={handle}
            onPointerDown={(event) => gestures.resize(event, id, handle)}
            // Pushed outwards, so a small box keeps room in the middle to grab it.
            style={{ left: `calc(${50 + x * 50}% + ${x * 6}px)`, top: `calc(${50 + y * 50}% + ${y * 6}px)` }}
            className={cn(
              HANDLE_AREA,
              cursorFor(handle, rotation),
              corner && "z-10",
              // Edge handles step aside when there is no room for them between the corners.
              x === 0 && "@max-[3.5rem]:invisible pointer-coarse:@max-[6rem]:invisible",
              y === 0 &&
                "[@container_(max-height:3.5rem)]:invisible pointer-coarse:[@container_(max-height:6rem)]:invisible",
            )}
          >
            <span className={cn(HANDLE_DOT, corner ? "size-3.5" : "size-3")} />
          </div>
        );
      })}
      <div
        data-handle="rotate"
        onPointerDown={(event) => gestures.rotate(event, id)}
        className={cn(
          HANDLE_AREA,
          "left-1/2 z-20 cursor-grab active:cursor-grabbing",
          side === "top" && "-top-9",
          side === "bottom" && "top-[calc(100%+2.25rem)]",
          side === "inside" && "top-10",
        )}
      >
        <span className={cn(HANDLE_DOT, "flex size-6 items-center justify-center text-[#1c1b1f]")}>
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M13 8.5a5 5 0 1 1-1.6-4.2M12 1.5v3.2H8.8" />
          </svg>
        </span>
      </div>
    </div>
  );
}
