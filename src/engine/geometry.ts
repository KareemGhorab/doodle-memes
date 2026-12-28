import { DOC_LONG_EDGE, type MemeDoc, type Picture, type Rect, type Size } from "./types";

/** Doc units per source pixel, fixed by the uncropped picture. */
export function unitsPerPixel(p: Picture): number {
  return DOC_LONG_EDGE / Math.max(p.natural.w, p.natural.h);
}

/** Rotated picture size in source pixels, before cropping. */
export function orientedPixels(p: Picture): Size {
  return p.rotation % 180 === 0
    ? { w: p.natural.w, h: p.natural.h }
    : { w: p.natural.h, h: p.natural.w };
}

/** Visible picture size in doc units (after rotate and crop, without spacing). */
export function pictureSize(p: Picture): Size {
  const o = orientedPixels(p);
  const u = unitsPerPixel(p);
  return { w: o.w * u * (p.crop?.w ?? 1), h: o.h * u * (p.crop?.h ?? 1) };
}

/** The whole page in doc units. y is negative when there is top spacing. */
export function pageRect(doc: MemeDoc): Rect {
  const s = pictureSize(doc.picture);
  const top = s.h * doc.spacing.top;
  return { x: 0, y: -top, w: s.w, h: s.h + top + s.h * doc.spacing.bottom };
}
