"use client";

import type { PointerEvent } from "react";
import type { Stroke } from "@/engine";
import { newId } from "@/state/documents";
import { useEditor, useEditorState, usePage } from "./editor-context";
import { pointerOnPage, sheetBounds } from "./sheet-position";
import { trackPointer } from "./track-pointer";

/** Smallest step between two points of a line, in doc units. */
const POINT_GAP = 1;

export function DrawOverlay() {
  const { dispatch } = useEditor();
  const page = usePage();
  const pen = useEditorState((state) => state.pen);

  function draw(press: PointerEvent<HTMLElement>) {
    if (press.button !== 0 || !press.isPrimary) return;
    const bounds = sheetBounds(press.currentTarget);
    const gesture = newId("stroke");
    const start = pointerOnPage(press, bounds, page);
    const points = [start.x, start.y];
    const send = () => {
      const stroke: Stroke = { mode: pen.mode, color: pen.color, width: pen.width, points: [...points] };
      dispatch({ type: "stroke", stroke, gesture });
    };

    send();
    trackPointer(press, {
      onMove(event) {
        const samples = event.getCoalescedEvents?.() ?? [];
        for (const sample of samples.length > 0 ? samples : [event]) {
          const { x, y } = pointerOnPage(sample, bounds, page);
          if (Math.hypot(x - points[points.length - 2], y - points[points.length - 1]) >= POINT_GAP) points.push(x, y);
        }
        send();
      },
      onEnd: () => dispatch({ type: "commit" }),
    });
  }

  return <div data-stage className="absolute inset-0 cursor-crosshair touch-none select-none" onPointerDown={draw} />;
}
