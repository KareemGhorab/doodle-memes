import { DEFAULT_TEXT_STYLE, type ImageLayer, type MemeDoc, type TextLayer } from "@/engine";
import { blankDoc } from "./documents";

/** Test helper: a 600 x 300 unit picture with no layers. */
export function wideDoc(): MemeDoc {
  return { ...blankDoc({ w: 1200, h: 600 }, "#ffffff", {}), layers: [] };
}

export function textLayer(id: string, patch: Partial<TextLayer> = {}): TextLayer {
  return {
    id,
    type: "text",
    text: "",
    box: { x: 100, y: 100, w: 200, h: 50 },
    rotation: 0,
    style: DEFAULT_TEXT_STYLE,
    ...patch,
  };
}

export function imageLayer(id: string, patch: Partial<ImageLayer> = {}): ImageLayer {
  return {
    id,
    type: "image",
    assetId: "sticker:star",
    label: "Star sticker",
    box: { x: 100, y: 100, w: 80, h: 40 },
    rotation: 0,
    opacity: 1,
    flipX: false,
    ...patch,
  };
}
