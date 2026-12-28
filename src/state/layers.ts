import {
  pageRect,
  type DrawLayer,
  type ImageLayer,
  type Layer,
  type MemeDoc,
  type Rect,
  type Stroke,
  type TextLayer,
  type TextStyle,
} from "@/engine";
import { keepReachable } from "./transform";

function changeLayer(doc: MemeDoc, id: string, change: (layer: Layer) => Layer): MemeDoc {
  let changed = false;
  const layers = doc.layers.map((layer) => {
    if (layer.id !== id) return layer;
    const next = change(layer);
    if (next !== layer) changed = true;
    return next;
  });
  return changed ? { ...doc, layers } : doc;
}

function differs<T extends object>(current: T, patch: Partial<T>): boolean {
  return (Object.keys(patch) as (keyof T)[]).some((key) => patch[key] !== current[key]);
}

export function textLayers(doc: MemeDoc): TextLayer[] {
  return doc.layers.filter((layer) => layer.type === "text");
}

export function addLayer(doc: MemeDoc, layer: Layer): MemeDoc {
  return { ...doc, layers: [...doc.layers, layer] };
}

export function placeLayer(doc: MemeDoc, id: string, box: Rect, rotation: number): MemeDoc {
  const placed = keepReachable(box, pageRect(doc));
  return changeLayer(doc, id, (layer) =>
    differs(layer.box, placed) || layer.rotation !== rotation ? { ...layer, box: placed, rotation } : layer,
  );
}

export function setText(doc: MemeDoc, id: string, text: string): MemeDoc {
  return changeLayer(doc, id, (layer) =>
    layer.type === "text" && layer.text !== text ? { ...layer, text } : layer,
  );
}

export function setTextStyle(doc: MemeDoc, id: string, patch: Partial<TextStyle>): MemeDoc {
  return changeLayer(doc, id, (layer) =>
    layer.type === "text" && differs(layer.style, patch)
      ? { ...layer, style: { ...layer.style, ...patch } }
      : layer,
  );
}

/** Gives every text box the look of one of them. */
export function shareTextStyle(doc: MemeDoc, id: string): MemeDoc {
  const source = textLayers(doc).find((layer) => layer.id === id);
  if (!source) return doc;
  return textLayers(doc).reduce((next, layer) => setTextStyle(next, layer.id, source.style), doc);
}

export function setImage(
  doc: MemeDoc,
  id: string,
  patch: Partial<Pick<ImageLayer, "opacity" | "flipX">>,
): MemeDoc {
  return changeLayer(doc, id, (layer) =>
    layer.type === "image" && differs(layer, patch) ? { ...layer, ...patch } : layer,
  );
}

export function removeLayer(doc: MemeDoc, id: string): MemeDoc {
  const layers = doc.layers.filter((layer) => layer.id !== id);
  return layers.length === doc.layers.length ? doc : { ...doc, layers };
}

/** Copies a layer just above the original, nudged so both can be seen. */
export function duplicateLayer(doc: MemeDoc, id: string, newId: string): MemeDoc {
  const index = doc.layers.findIndex((layer) => layer.id === id);
  const source = doc.layers[index];
  if (!source || source.type === "draw") return doc;
  const page = pageRect(doc);
  const step = (start: number, size: number, limit: number) => (start + size / 2 + 20 > limit ? -20 : 20);
  const box = {
    ...source.box,
    x: source.box.x + step(source.box.x, source.box.w, page.x + page.w),
    y: source.box.y + step(source.box.y, source.box.h, page.y + page.h),
  };
  const layers = [...doc.layers];
  layers.splice(index + 1, 0, { ...source, id: newId, box: keepReachable(box, page) });
  return { ...doc, layers };
}

/** Moves a layer one step towards the front (1) or the back (-1). */
export function reorderLayer(doc: MemeDoc, id: string, step: 1 | -1): MemeDoc {
  const from = doc.layers.findIndex((layer) => layer.id === id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= doc.layers.length) return doc;
  const layers = [...doc.layers];
  [layers[from], layers[to]] = [layers[to], layers[from]];
  return { ...doc, layers };
}

/* ---------- drawing ---------- */

export function drawLayer(doc: MemeDoc): DrawLayer | undefined {
  return doc.layers.find((layer) => layer.type === "draw");
}

function withStrokes(doc: MemeDoc, strokes: Stroke[]): MemeDoc {
  const layer = drawLayer(doc);
  if (!layer) {
    const created: DrawLayer = {
      id: "drawing",
      type: "draw",
      box: { x: 0, y: 0, w: 0, h: 0 },
      rotation: 0,
      strokes,
    };
    return addLayer(doc, created);
  }
  if (strokes.length === 0) return removeLayer(doc, layer.id);
  return changeLayer(doc, layer.id, () => ({ ...layer, strokes }));
}

/** Adds a stroke, or swaps the newest one while it is still being drawn. */
export function putStroke(doc: MemeDoc, stroke: Stroke, replaceLast: boolean): MemeDoc {
  const strokes = drawLayer(doc)?.strokes ?? [];
  return withStrokes(doc, [...(replaceLast ? strokes.slice(0, -1) : strokes), stroke]);
}

export function removeLastStroke(doc: MemeDoc): MemeDoc {
  const layer = drawLayer(doc);
  return layer ? withStrokes(doc, layer.strokes.slice(0, -1)) : doc;
}

export function clearDrawing(doc: MemeDoc): MemeDoc {
  const layer = drawLayer(doc);
  return layer ? removeLayer(doc, layer.id) : doc;
}
