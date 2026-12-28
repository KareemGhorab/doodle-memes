import { useMemo, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { pageRect, pictureSize, type Layer, type MemeDoc } from "@/engine";
import { currentDoc } from "@/state/editor";
import {
  angleTo,
  centreOf,
  resizeBox,
  snapAngle,
  snapToGuides,
  type Handle,
  type Point,
  type SnapTargets,
} from "@/state/transform";
import { useEditor } from "./editor-context";
import { pointerOnPage, sheetBounds } from "./sheet-position";
import { trackPointer } from "./track-pointer";

/** Pointer travel, in screen pixels, before a press counts as a drag. */
const DRAG_START = 3;
const SNAP_DISTANCE = 6;

export interface Guides { x: number | null; y: number | null }
export const NO_GUIDES: Guides = { x: null, y: null };

function snapTargets(doc: MemeDoc): SnapTargets {
  const { w, h } = pictureSize(doc.picture);
  const { top, bottom } = doc.spacing;
  const y = [h / 2];
  // Captions want to sit in the middle of the spacing.
  if (top > 0) y.push((-top * h) / 2);
  if (bottom > 0) y.push(h + (bottom * h) / 2);
  return { x: [w / 2], y };
}

/** Pointer handlers that move, resize and rotate a layer. */
export function useLayerGestures(showGuides: (guides: Guides) => void) {
  const { store, dispatch, editText, showSettings } = useEditor();
  /** The last press on a layer, kept for the click that follows it. */
  const lastPress = useRef({ wasSelected: false, dragged: false });

  return useMemo(() => {
    interface Drag { layer: Layer; from: Point; to: Point; pixel: number; event: PointerEvent }

    /** Runs `onDrag` for each move once the press has turned into a drag. */
    function follow(press: ReactPointerEvent<HTMLElement>, id: string, onDrag: (drag: Drag) => void) {
      const doc = currentDoc(store.getState());
      const layer = doc.layers.find((l) => l.id === id);
      if (!layer || press.button !== 0 || !press.isPrimary) return;
      const page = pageRect(doc);
      const bounds = sheetBounds(press.currentTarget);
      const from = pointerOnPage(press, bounds, page);
      let dragging = false;

      trackPointer(press, {
        onMove(event) {
          dragging ||= Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) >= DRAG_START;
          if (dragging) {
            onDrag({ layer, from, to: pointerOnPage(event, bounds, page), pixel: page.w / bounds.width, event });
          }
        },
        onEnd() {
          showGuides(NO_GUIDES);
          dispatch({ type: "commit" });
          lastPress.current.dragged = dragging;
        },
      });
    }

    return {
      move(press: ReactPointerEvent<HTMLElement>, id: string) {
        lastPress.current = { wasSelected: store.getState().selectedId === id, dragged: false };
        dispatch({ type: "select", id });
        follow(press, id, ({ layer, from, to, pixel }) => {
          const moved = { ...layer.box, x: layer.box.x + to.x - from.x, y: layer.box.y + to.y - from.y };
          const snapped = snapToGuides(moved, snapTargets(currentDoc(store.getState())), SNAP_DISTANCE * pixel);
          showGuides({ x: snapped.x, y: snapped.y });
          dispatch({ type: "place-layer", id, box: snapped.box, rotation: layer.rotation, gesture: `move:${id}` });
        });
      },

      /**
       * A press without a drag. This waits for the click, because the browser
       * moves the focus after a touch ends and would close the text field again.
       */
      click(id: string, byMouse: boolean) {
        if (lastPress.current.dragged) return;
        const layer = currentDoc(store.getState()).layers.find((l) => l.id === id);
        // Fingers have no reliable double-click: a second tap opens the text field.
        if (!byMouse && lastPress.current.wasSelected && layer?.type === "text") editText(id);
        else showSettings(id);
      },

      resize(press: ReactPointerEvent<HTMLElement>, id: string, handle: Handle) {
        follow(press, id, ({ layer, from, to, event }) => {
          const drag = { x: to.x - from.x, y: to.y - from.y };
          const keepAspect = layer.type === "image" || event.shiftKey;
          const box = resizeBox(layer.box, layer.rotation, handle, drag, keepAspect);
          dispatch({ type: "place-layer", id, box, rotation: layer.rotation, gesture: `resize:${id}` });
        });
      },

      rotate(press: ReactPointerEvent<HTMLElement>, id: string) {
        follow(press, id, ({ layer, from, to, event }) => {
          const centre = centreOf(layer.box);
          const turned = layer.rotation + angleTo(centre, to) - angleTo(centre, from);
          const rotation = snapAngle(turned, event.shiftKey);
          dispatch({ type: "place-layer", id, box: layer.box, rotation, gesture: `rotate:${id}` });
        });
      },
    };
  }, [dispatch, editText, showGuides, showSettings, store]);
}

export type LayerGestures = ReturnType<typeof useLayerGestures>;
