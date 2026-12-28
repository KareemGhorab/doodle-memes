import type { TemplateBox } from "@/engine";
import { defaultBoxes } from "@/library/rules";

const [TOP, BOTTOM] = defaultBoxes();

/** Where the words start out. People can still move them in the editor. */
export const LAYOUTS = [
  { id: "both", label: "Top and bottom", boxes: [TOP, BOTTOM] },
  { id: "top", label: "Top", boxes: [TOP] },
  { id: "bottom", label: "Bottom", boxes: [BOTTOM] },
  {
    id: "sides",
    label: "Left and right",
    boxes: [
      { x: 0.03, y: 0.3, w: 0.44, h: 0.4 },
      { x: 0.53, y: 0.3, w: 0.44, h: 0.4 },
    ],
  },
] as const satisfies readonly { id: string; label: string; boxes: readonly TemplateBox[] }[];

export type LayoutId = (typeof LAYOUTS)[number]["id"];

export const boxesFor = (id: LayoutId): TemplateBox[] => [...LAYOUTS.find((layout) => layout.id === id)!.boxes];
