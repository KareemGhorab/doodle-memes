import { useEffect } from "react";
import { flushSync } from "react-dom";
import { newId } from "@/state/documents";
import { currentDoc } from "@/state/editor";
import { MIN_LAYER_SIZE } from "@/state/transform";
import { useEditor } from "./editor-context";

const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

function isField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select, [role='combobox'], [role='listbox'] *"))
  );
}

/** The layer box that has the keyboard focus, if any. */
function focusedLayer(): HTMLElement | null {
  return document.activeElement?.closest<HTMLElement>("[data-layer-id]") ?? null;
}

/**
 * Keyboard control of the picked layer. Fields keep all their keys, and plain
 * keys only work while the picture (or nothing) has the focus, because buttons,
 * tabs and sliders use the arrow keys themselves.
 */
export function useShortcuts(): void {
  const { store, dispatch, commitSoon, editText, finishCrop } = useEditor();

  useEffect(() => {
    function withCommand(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const { selectedId } = store.getState();
      if (key === "z") dispatch({ type: event.shiftKey ? "redo" : "undo" });
      else if (key === "y" && !event.shiftKey) dispatch({ type: "redo" });
      else if (key === "d" && !event.shiftKey && selectedId) {
        const copy = newId("copy");
        flushSync(() => dispatch({ type: "duplicate-layer", id: selectedId, newId: copy }));
        // Focus goes with the selection, so the next key acts on the copy.
        if (focusedLayer()) document.querySelector<HTMLElement>(`[data-layer-id="${copy}"]`)?.focus();
      } else return;
      event.preventDefault();
    }

    function onLayer(event: KeyboardEvent, id: string) {
      const layer = currentDoc(store.getState()).layers.find((l) => l.id === id);
      if (!layer) return;
      const arrow = ARROWS[event.key];
      if (arrow) {
        const step = event.shiftKey ? 10 : 1;
        const [dx, dy] = [arrow[0] * step, arrow[1] * step];
        const { box, rotation } = layer;
        const gesture = `nudge:${id}`;
        // Alt resizes, for people who can't drag a handle.
        const next = event.altKey
          ? { ...box, w: Math.max(MIN_LAYER_SIZE, box.w + dx), h: Math.max(MIN_LAYER_SIZE, box.h + dy) }
          : { ...box, x: box.x + dx, y: box.y + dy };
        dispatch({ type: "place-layer", id, box: next, rotation, gesture });
        commitSoon(gesture);
      } else if (event.key === "Delete" || event.key === "Backspace") {
        dispatch({ type: "remove-layer", id });
      } else if (event.key === "[" || event.key === "]") {
        dispatch({ type: "reorder-layer", id, step: event.key === "]" ? 1 : -1 });
      } else if (event.key === "Escape") {
        dispatch({ type: "select", id: null });
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      } else if (event.key === "Enter" || event.key === " ") {
        if (layer.type === "text") editText(id);
        else dispatch({ type: "set-tool", tool: "stickers" });
      } else return;
      event.preventDefault();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || isField(event.target)) return;
      if (event.metaKey || event.ctrlKey) {
        if (!event.altKey) withCommand(event);
        return;
      }
      if (event.key === "Escape" && store.getState().crop) {
        finishCrop(false);
        return;
      }
      const target = event.target;
      const onPicture = target === document.body || (target instanceof Element && target.closest("[data-stage]"));
      const id = store.getState().selectedId ?? focusedLayer()?.dataset.layerId;
      if (id && onPicture) onLayer(event, id);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commitSoon, dispatch, editText, finishCrop, store]);
}
