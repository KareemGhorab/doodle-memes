"use client";

import { CaretsToAxisDashedVertical } from "lucide-react";
import type { ImageLayer } from "@/engine";
import { useDoc, useEditor } from "./editor-context";
import { IconButton } from "./icon-button";
import { LayerActions } from "./layer-actions";
import { PanelSection } from "./panel-section";
import { RotationField } from "./rotation-field";
import { SliderField } from "./slider-field";
import { settingsId } from "./use-meme-editor";

/** Settings of the picked sticker or picture. Stays in view above the sticker grid. */
export function ImageControls({ id }: { id: string }) {
  const { dispatch } = useEditor();
  const layer = useDoc((doc) => doc.layers.find((l): l is ImageLayer => l.id === id && l.type === "image"));
  if (!layer) return null;
  return (
    <div
      id={settingsId(id)}
      className="scroll-mt-[60dvh] scroll-mb-24 border-b-2 border-dashed pb-4 sm:scroll-my-4 lg:sticky lg:bg-card lg:-top-4 lg:z-10 lg:-mx-4 lg:-mt-4 lg:px-4 lg:pt-4"
    >
      <PanelSection title={layer.label}>
        <SliderField
          label="Opacity"
          value={layer.opacity}
          min={0.05}
          max={1}
          step={0.05}
          format={(value) => `${Math.round(value * 100)}%`}
          onChange={(opacity) => dispatch({ type: "set-image", id, patch: { opacity }, gesture: `opacity:${id}` })}
          onCommit={() => dispatch({ type: "commit" })}
        />
        <RotationField id={id} />
        <div className="flex flex-wrap gap-2">
          <IconButton
            label="Flip"
            aria-pressed={layer.flipX}
            onClick={() => dispatch({ type: "set-image", id, patch: { flipX: !layer.flipX } })}
          >
            <CaretsToAxisDashedVertical aria-hidden />
          </IconButton>
          <LayerActions id={id} />
        </div>
      </PanelSection>
    </div>
  );
}
