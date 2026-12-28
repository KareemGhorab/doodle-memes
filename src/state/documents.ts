import {
  DEFAULT_TEXT_STYLE,
  NO_EFFECTS,
  pageRect,
  pictureSize,
  type MemeDoc,
  type Picture,
  type Size,
  type Template,
  type TemplateBox,
  type TextLayer,
  type TextStyle,
} from "@/engine";
import { textLayers } from "./layers";
import { findFreeSpot } from "./placement";

/** Where words go on a picture that has no boxes of its own. */
const TOP_AND_BOTTOM: TemplateBox[] = [
  { x: 0.04, y: 0.03, w: 0.92, h: 0.2 },
  { x: 0.04, y: 0.77, w: 0.92, h: 0.2 },
];

export const BLANK_SHAPES = [
  { id: "square", label: "1:1", size: { w: 1200, h: 1200 } },
  { id: "landscape", label: "4:3", size: { w: 1200, h: 900 } },
  { id: "portrait", label: "3:4", size: { w: 900, h: 1200 } },
  { id: "wide", label: "16:9", size: { w: 1200, h: 675 } },
] as const satisfies readonly { id: string; label: string; size: Size }[];

let lastId = 0;

export function newId(kind: string): string {
  lastId += 1;
  return `${kind}-${lastId}`;
}

/** Text style for new boxes: the classic look plus whatever was changed last time. */
export function startingStyle(remembered: Partial<TextStyle>): TextStyle {
  return { ...DEFAULT_TEXT_STYLE, ...remembered };
}

interface DocSource {
  name: string;
  templateSlug: string | null;
  assetId: string | null;
  natural: Size;
  blankColor?: string;
  boxes: readonly TemplateBox[];
  style: TextStyle;
}

function createDoc({ name, templateSlug, assetId, natural, blankColor, boxes, style }: DocSource): MemeDoc {
  const picture: Picture = {
    assetId,
    blankColor: blankColor ?? "#ffffff",
    natural,
    rotation: 0,
    flipX: false,
    flipY: false,
    crop: null,
    effects: NO_EFFECTS,
  };
  const size = pictureSize(picture);
  const layers = boxes.map<TextLayer>((box) => ({
    id: newId("text"),
    type: "text",
    text: "",
    box: { x: box.x * size.w, y: box.y * size.h, w: box.w * size.w, h: box.h * size.h },
    rotation: box.rotation ?? 0,
    style: { ...style, ...box.style },
  }));
  return { name, templateSlug, picture, spacing: { top: 0, bottom: 0, color: "#ffffff" }, layers };
}

export function docFromTemplate(
  template: Template,
  assetId: string,
  natural: Size,
  remembered: Partial<TextStyle>,
): MemeDoc {
  return createDoc({
    name: template.slug,
    templateSlug: template.slug,
    assetId,
    natural,
    boxes: template.boxes,
    style: startingStyle(remembered),
  });
}

export function docFromPicture(
  fileName: string,
  assetId: string,
  natural: Size,
  remembered: Partial<TextStyle>,
): MemeDoc {
  return createDoc({
    name: safeName(fileName),
    templateSlug: null,
    assetId,
    natural,
    boxes: TOP_AND_BOTTOM,
    style: startingStyle(remembered),
  });
}

export function blankDoc(natural: Size, blankColor: string, remembered: Partial<TextStyle>): MemeDoc {
  // Plain ink reads better on a flat colour than white letters with a shadow.
  const style: Partial<TextStyle> = { color: isLight(blankColor) ? "#000000" : "#ffffff", effect: "none" };
  return createDoc({
    name: "my-meme",
    templateSlug: null,
    assetId: null,
    natural,
    blankColor,
    boxes: TOP_AND_BOTTOM.map((box) => ({ ...box, style })),
    style: startingStyle(remembered),
  });
}

/** File name without its extension, safe to use for a download. */
export function safeName(fileName: string): string {
  const name = fileName
    .replace(/\.[^.]*$/, "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  return name || "my-meme";
}

function isLight(color: string): boolean {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 140;
}

/**
 * Moves the words already typed into a newly picked picture: first box to first
 * box, and so on. Words that have no box left get an extra one.
 */
export function carryText(from: MemeDoc, to: MemeDoc): MemeDoc {
  const typed = textLayers(from);
  if (typed.every((layer) => layer.text === "")) return to;
  const boxes = textLayers(to);
  const texts = new Map(boxes.map((layer, i) => [layer.id, typed[i]?.text ?? ""]));
  const page = pageRect(to);

  const layers = to.layers.map((layer) =>
    layer.type === "text" && texts.get(layer.id) ? { ...layer, text: texts.get(layer.id) ?? "" } : layer,
  );
  for (const extra of typed.slice(boxes.length)) {
    if (extra.text.trim() === "") continue;
    const size = { w: Math.min(extra.box.w, page.w), h: Math.min(extra.box.h, page.h) };
    layers.push({ ...extra, id: newId("text"), rotation: 0, box: findFreeSpot(size, layers, page) });
  }
  return { ...to, layers };
}

const round = (value: number) => Math.round(value * 1000) / 1000;

/** The current text boxes in the form used by src/data/templates.json. */
export function toTemplateBoxes(doc: MemeDoc): TemplateBox[] {
  const size = pictureSize(doc.picture);
  return textLayers(doc).map(({ box, rotation, style }) => {
    const custom = Object.fromEntries(
      Object.entries(style).filter(([key, value]) => value !== DEFAULT_TEXT_STYLE[key as keyof TextStyle]),
    ) as Partial<TextStyle>;
    return {
      x: round(box.x / size.w),
      y: round(box.y / size.h),
      w: round(box.w / size.w),
      h: round(box.h / size.h),
      ...(rotation !== 0 && { rotation: round(rotation) }),
      ...(Object.keys(custom).length > 0 && { style: custom }),
    };
  });
}
