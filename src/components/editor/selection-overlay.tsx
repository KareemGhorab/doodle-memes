"use client";

import { memo, useCallback, useState } from "react";
import type { Rect } from "@/engine";
import { cn } from "@/lib/utils";
import { useEditor, useEditorState, useLayer, useLayerIds, usePage } from "./editor-context";
import { SelectionFrame } from "./selection-frame";
import { onSheet } from "./sheet-position";
import { NO_GUIDES, useLayerGestures, type Guides, type LayerGestures } from "./use-layer-gestures";

/**
 * Invisible boxes over the canvas that can be focused, picked and dragged.
 * They are HTML, so nothing here can end up in the finished picture.
 */
export function SelectionOverlay() {
  const { dispatch } = useEditor();
  const ids = useLayerIds("selectable");
  const textIds = useLayerIds("text");
  const page = usePage();
  const selectedId = useEditorState((state) => state.selectedId);
  const [guides, setGuides] = useState<Guides>(NO_GUIDES);
  const showGuides = useCallback((next: Guides) => {
    setGuides((shown) => (shown.x === next.x && shown.y === next.y ? shown : next));
  }, []);
  const gestures = useLayerGestures(showGuides);

  return (
    <div
      data-stage
      className="group/stage absolute inset-0 touch-none select-none"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) dispatch({ type: "select", id: null });
      }}
    >
      {ids.map((id, index) => (
        <LayerBox key={id} id={id} index={index} textIndex={textIds.indexOf(id)} page={page} gestures={gestures} />
      ))}
      {guides.x !== null && (
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#d64545] outline-1 outline-white"
          style={{ left: `${((guides.x - page.x) / page.w) * 100}%` }}
        />
      )}
      {guides.y !== null && (
        <div
          className="pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-[#d64545] outline-1 outline-white"
          style={{ top: `${((guides.y - page.y) / page.h) * 100}%` }}
        />
      )}
      {selectedId && <SelectionFrame key={selectedId} id={selectedId} page={page} gestures={gestures} />}
    </div>
  );
}

/** Older Safari sends clicks without a pointer type: treat those as a mouse. */
const isMouse = (event: MouseEvent) => !("pointerType" in event) || event.pointerType === "mouse";

interface LayerBoxProps {
  id: string;
  index: number;
  /** Position among the text boxes, or -1 for an image. */
  textIndex: number;
  page: Rect;
  gestures: LayerGestures;
}

const LayerBox = memo(function LayerBox({ id, index, textIndex, page, gestures }: LayerBoxProps) {
  const { dispatch, editText } = useEditor();
  const layer = useLayer(id);
  const selected = useEditorState((state) => state.selectedId === id);
  if (!layer || layer.type === "draw") return null;

  const isText = layer.type === "text";
  const empty = isText && layer.text.trim() === "";
  const name = isText ? `Text ${textIndex + 1}` : layer.label;

  return (
    <div
      role="button"
      tabIndex={0}
      data-testid={`layer-${index}`}
      data-layer-id={id}
      aria-pressed={selected}
      aria-label={isText ? `${name}: ${empty ? "empty" : layer.text}` : name}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Delete [ ]"
      style={onSheet(layer.box, layer.rotation, page)}
      onFocus={() => dispatch({ type: "select", id })}
      onPointerDown={(event) => gestures.move(event, id)}
      onClick={(event) => gestures.click(id, isMouse(event.nativeEvent))}
      onDoubleClick={isText ? () => editText(id) : undefined}
      className={cn(
        "absolute flex cursor-move items-center justify-center outline-offset-2",
        !selected &&
          "group-hover/stage:outline-1 group-hover/stage:outline-white/80 group-hover/stage:outline-dashed group-hover/stage:ring-1 group-hover/stage:ring-black/30 hover:ring-black/70",
      )}
    >
      {empty && (
        <span
          aria-hidden
          className={cn(
            "sketch-corners border bg-background px-2 text-base opacity-0 group-hover/stage:opacity-100",
            selected && "opacity-100",
          )}
        >
          {name}
        </span>
      )}
    </div>
  );
});
