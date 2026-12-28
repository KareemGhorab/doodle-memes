"use client";

import { Eraser, Pen, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { drawLayer } from "@/state/layers";
import { ChoiceGroup } from "./choice-group";
import { ColorField } from "./color-field";
import { useDoc, useEditor, useEditorState } from "./editor-context";
import { SliderField } from "./slider-field";

const MODES = [
  { value: "draw", label: "Pen", icon: <><Pen aria-hidden /> Pen</> },
  { value: "erase", label: "Eraser", icon: <><Eraser aria-hidden /> Eraser</> },
] as const;

export function DrawPanel() {
  const { dispatch } = useEditor();
  const pen = useEditorState((state) => state.pen);
  const hasDrawing = useDoc((doc) => drawLayer(doc) !== undefined);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-base">Draw right on the picture with a mouse, pen or finger.</p>
      <div className="flex flex-wrap items-center gap-2">
        <ChoiceGroup
          label="Drawing tool"
          value={pen.mode}
          options={MODES}
          onChange={(mode) => dispatch({ type: "set-pen", patch: { mode } })}
        />
        {pen.mode === "draw" && (
          <ColorField
            label="Pen color"
            showLabel
            value={pen.color}
            onChange={(color) => dispatch({ type: "set-pen", patch: { color } })}
          />
        )}
      </div>
      <SliderField
        label="Thickness"
        value={pen.width}
        min={1}
        max={60}
        onChange={(width) => dispatch({ type: "set-pen", patch: { width } })}
      />
      <div className="flex h-16 items-center justify-center" aria-hidden>
        <span
          className="rounded-full outline-1 outline-foreground"
          style={{ width: pen.width, height: pen.width, backgroundColor: pen.mode === "draw" ? pen.color : "transparent" }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={!hasDrawing}
          onClick={() => dispatch({ type: "remove-stroke" })}
          className="text-base pointer-coarse:h-11"
        >
          <Undo2 aria-hidden />
          Undo stroke
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!hasDrawing}
          onClick={() => dispatch({ type: "clear-drawing" })}
          className="text-base pointer-coarse:h-11"
        >
          Clear drawing
        </Button>
      </div>
    </div>
  );
}
