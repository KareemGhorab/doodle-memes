import {
  orientedPixels,
  pageRect,
  pictureSize,
  unitsPerPixel,
  type DrawLayer,
  type Effects,
  type Layer,
  type MemeDoc,
  type Picture,
  type QuarterTurn,
  type Rect,
  type Spacing,
  type Stroke,
} from "@/engine";
import { boxAround, centreOf, keepInside } from "./transform";

const WHOLE: Rect = { x: 0, y: 0, w: 1, h: 1 };

function strokeBounds(strokes: readonly Stroke[]): Rect {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { points } of strokes) {
    for (let i = 0; i < points.length; i += 2) {
      left = Math.min(left, points[i]);
      right = Math.max(right, points[i]);
      top = Math.min(top, points[i + 1]);
      bottom = Math.max(bottom, points[i + 1]);
    }
  }
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function shiftStrokes(layer: DrawLayer, dx: number, dy: number): DrawLayer {
  return {
    ...layer,
    strokes: layer.strokes.map((stroke) => ({
      ...stroke,
      points: stroke.points.map((value, i) => value + (i % 2 === 0 ? dx : dy)),
    })),
  };
}

/**
 * Puts a layer at the same relative place on a page of another shape. Layers
 * keep their size, except that a text box larger than the page is trimmed to it,
 * because its words would otherwise run off the edge.
 */
function moveToPage(layer: Layer, before: MemeDoc, after: MemeDoc): Layer {
  const from = pictureSize(before.picture);
  const to = pictureSize(after.picture);
  const page = pageRect(after);
  if (layer.type === "draw") {
    const bounds = strokeBounds(layer.strokes);
    const centre = centreOf(bounds);
    const moved = boxAround({ x: (centre.x / from.w) * to.w, y: (centre.y / from.h) * to.h }, bounds);
    const placed = keepInside(moved, page);
    return shiftStrokes(layer, placed.x - bounds.x, placed.y - bounds.y);
  }
  const centre = centreOf(layer.box);
  const size =
    layer.type === "text"
      ? { w: Math.min(layer.box.w, page.w), h: Math.min(layer.box.h, page.h) }
      : layer.box;
  const moved = boxAround({ x: (centre.x / from.w) * to.w, y: (centre.y / from.h) * to.h }, size);
  return { ...layer, box: keepInside(moved, page) };
}

/** Quarter turn of what is on screen now, crop included. */
export function rotatePicture(doc: MemeDoc, direction: "left" | "right"): MemeDoc {
  const { picture } = doc;
  const { crop } = picture;
  const turn = direction === "right" ? 90 : 270;
  const turnedCrop =
    crop &&
    (direction === "right"
      ? { x: 1 - crop.y - crop.h, y: crop.x, w: crop.h, h: crop.w }
      : { x: crop.y, y: 1 - crop.x - crop.w, w: crop.h, h: crop.w });
  const next: MemeDoc = {
    ...doc,
    picture: {
      ...picture,
      rotation: ((picture.rotation + turn) % 360) as QuarterTurn,
      // Flips are applied after the rotation, so a quarter turn swaps their axes.
      flipX: picture.flipY,
      flipY: picture.flipX,
      crop: turnedCrop,
    },
  };
  return { ...next, layers: doc.layers.map((layer) => moveToPage(layer, doc, next)) };
}

export function flipPicture(doc: MemeDoc, axis: "x" | "y"): MemeDoc {
  const { picture } = doc;
  const { crop } = picture;
  const flipped: Picture =
    axis === "x"
      ? { ...picture, flipX: !picture.flipX, crop: crop && { ...crop, x: 1 - crop.x - crop.w } }
      : { ...picture, flipY: !picture.flipY, crop: crop && { ...crop, y: 1 - crop.y - crop.h } };
  return { ...doc, picture: flipped };
}

/**
 * Crops to fractions of the rotated and flipped picture. Layers stay on the part
 * of the picture they were on; layers in the spacing stay in the spacing.
 */
export function cropPicture(doc: MemeDoc, rect: Rect | null): MemeDoc {
  const { picture } = doc;
  const crop = rect && isWhole(rect) ? null : rect;
  const from = picture.crop ?? WHOLE;
  const to = crop ?? WHOLE;
  if (from.x === to.x && from.y === to.y && from.w === to.w && from.h === to.h) return doc;

  const next: MemeDoc = { ...doc, picture: { ...picture, crop } };
  const pixels = orientedPixels(picture);
  const units = unitsPerPixel(picture);
  const dx = (from.x - to.x) * pixels.w * units;
  const dy = (from.y - to.y) * pixels.h * units;
  const height = pictureSize(picture).h;

  const layers = doc.layers.map((layer) => {
    if (layer.type === "draw") return shiftStrokes(layer, dx, dy);
    const { y } = centreOf(layer.box);
    if (y < 0 || y > height) return moveToPage(layer, doc, next);
    return { ...layer, box: { ...layer.box, x: layer.box.x + dx, y: layer.box.y + dy } };
  });
  return { ...next, layers };
}

function isWhole(rect: Rect): boolean {
  return rect.x < 0.001 && rect.y < 0.001 && rect.w > 0.998 && rect.h > 0.998;
}

export function setSpacing(doc: MemeDoc, patch: Partial<Spacing>): MemeDoc {
  return { ...doc, spacing: { ...doc.spacing, ...patch } };
}

export function setEffects(doc: MemeDoc, patch: Partial<Effects>): MemeDoc {
  return { ...doc, picture: { ...doc.picture, effects: { ...doc.picture.effects, ...patch } } };
}

export function setBlankColor(doc: MemeDoc, blankColor: string): MemeDoc {
  return doc.picture.blankColor === blankColor
    ? doc
    : { ...doc, picture: { ...doc.picture, blankColor } };
}
