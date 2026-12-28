"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  Bold,
  CaseUpper,
  Italic,
} from "lucide-react";
import { DEFAULT_TEXT_STYLE, type TextStyle } from "@/engine";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CHOICE_CLASS, ChoiceGroup } from "./choice-group";
import { useEditor } from "./editor-context";
import { FontField } from "./font-field";
import { LayerActions } from "./layer-actions";
import { RotationField } from "./rotation-field";
import { SliderField } from "./slider-field";

const EFFECTS = [
  { value: "shadow", label: "Shadow" },
  { value: "outline", label: "Outline" },
  { value: "none", label: "None" },
] as const;

const ALIGN = [
  { value: "left", label: "Align left", icon: <AlignLeft aria-hidden /> },
  { value: "center", label: "Align center", icon: <AlignCenter aria-hidden /> },
  { value: "right", label: "Align right", icon: <AlignRight aria-hidden /> },
] as const;

const VALIGN = [
  { value: "top", label: "Top of the box", icon: <AlignVerticalJustifyStart aria-hidden /> },
  { value: "middle", label: "Middle of the box", icon: <AlignVerticalJustifyCenter aria-hidden /> },
  { value: "bottom", label: "Bottom of the box", icon: <AlignVerticalJustifyEnd aria-hidden /> },
] as const;

const LETTERS = ["allCaps", "bold", "italic"] as const;

/** Everything about how one text box looks. */
export function TextStyleControls({ id, style }: { id: string; style: TextStyle }) {
  const { dispatch, styleText, shareStyle } = useEditor();
  const set = (patch: Partial<TextStyle>) => styleText(id, patch);
  const slide = (field: "outlineWidth" | "maxSize" | "opacity") => ({
    onChange: (value: number) => styleText(id, { [field]: value }, `${field}:${id}`),
    onCommit: () => dispatch({ type: "commit" }),
  });

  return (
    <div className="flex flex-col gap-4">
      <FontField font={style.font} onChange={(font) => styleText(id, { font }, `font:${id}`)} />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ToggleGroup
          className="w-full"
          type="multiple"
          variant="outline"
          spacing={1}
          aria-label="Letters"
          value={LETTERS.filter((key) => style[key])}
          onValueChange={(on) => set(Object.fromEntries(LETTERS.map((key) => [key, on.includes(key)])))}
        >
          <ToggleGroupItem value="allCaps" aria-label="All caps" title="All caps" className={CHOICE_CLASS}>
            <CaseUpper aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem value="bold" aria-label="Bold" title="Bold" className={CHOICE_CLASS}>
            <Bold aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic" title="Italic" className={CHOICE_CLASS}>
            <Italic aria-hidden />
          </ToggleGroupItem>
        </ToggleGroup>
        <ChoiceGroup label="Horizontal alignment" value={style.align} options={ALIGN} onChange={(align) => set({ align })} />
        <ChoiceGroup label="Vertical alignment" value={style.valign} options={VALIGN} onChange={(valign) => set({ valign })} />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-base">Edge</span>
        <ChoiceGroup label="Edge" value={style.effect} options={EFFECTS} onChange={(effect) => set({ effect })} />
      </div>
      {style.effect !== "none" && (
        <SliderField label="Edge width" value={style.outlineWidth} min={0} max={20} {...slide("outlineWidth")} />
      )}
      <SliderField label="Biggest size" value={style.maxSize} min={10} max={200} {...slide("maxSize")} />
      <SliderField
        label="Opacity"
        value={style.opacity}
        min={0}
        max={1}
        step={0.05}
        format={(value) => `${Math.round(value * 100)}%`}
        {...slide("opacity")}
      />
      <RotationField id={id} />

      <LayerActions id={id} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" className="text-base pointer-coarse:h-11" onClick={() => shareStyle(id)}>
          Use for all boxes
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="text-base pointer-coarse:h-11"
          onClick={() => set(DEFAULT_TEXT_STYLE)}
        >
          Classic look
        </Button>
      </div>
    </div>
  );
}
