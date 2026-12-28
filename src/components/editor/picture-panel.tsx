"use client";

import { useState } from "react";
import { CaretsToAxisDashedHorizontal, CaretsToAxisDashedVertical, RotateCcw, RotateCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLANK_SHAPES } from "@/state/documents";
import { ColorField } from "./color-field";
import { CropControls } from "./crop-controls";
import { useDoc, useEditor } from "./editor-context";
import { EffectsControls } from "./effects-controls";
import { FileButton } from "./file-button";
import { IconButton } from "./icon-button";
import { PanelSection } from "./panel-section";
import { SliderField } from "./slider-field";

export function PicturePanel() {
  const { dispatch, startFromPicture } = useEditor();
  const hasPicture = useDoc((doc) => doc.picture.assetId !== null);
  return (
    <div className="flex flex-col gap-6">
      <PanelSection title="Use something else">
        <FileButton onFile={startFromPicture} inputTestId="upload-input" className="h-11 text-base">
          <Upload aria-hidden />
          Upload your picture
        </FileButton>
        <p className="text-base text-muted-foreground">It stays on your device. You can also paste or drop one here.</p>
        <BlankCanvas />
      </PanelSection>
      {hasPicture && (
        <PanelSection title="Turn and crop">
          <div className="flex flex-wrap gap-2">
            <IconButton label="Rotate left" onClick={() => dispatch({ type: "rotate-picture", direction: "left" })}>
              <RotateCcw aria-hidden />
            </IconButton>
            <IconButton label="Rotate right" onClick={() => dispatch({ type: "rotate-picture", direction: "right" })}>
              <RotateCw aria-hidden />
            </IconButton>
            <IconButton label="Flip left to right" onClick={() => dispatch({ type: "flip-picture", axis: "x" })}>
              <CaretsToAxisDashedVertical aria-hidden />
            </IconButton>
            <IconButton label="Flip upside down" onClick={() => dispatch({ type: "flip-picture", axis: "y" })}>
              <CaretsToAxisDashedHorizontal aria-hidden />
            </IconButton>
          </div>
          <CropControls />
        </PanelSection>
      )}
      <SpacingControls />
      {hasPicture && <EffectsControls />}
    </div>
  );
}

function BlankCanvas() {
  const { dispatch, startBlank } = useEditor();
  const picture = useDoc((doc) => doc.picture);
  const [nextColor, setNextColor] = useState("#ffffff");
  const isBlank = picture.assetId === null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-full text-base">Or start with a blank canvas:</span>
      {BLANK_SHAPES.map(({ id, label, size }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          aria-label={`Blank canvas, ${label}`}
          onClick={() => startBlank(size, isBlank ? picture.blankColor : nextColor)}
          className="px-3 text-base pointer-coarse:h-11"
        >
          {label}
        </Button>
      ))}
      <ColorField
        label="Canvas color"
        value={isBlank ? picture.blankColor : nextColor}
        onChange={(color) => {
          setNextColor(color);
          if (isBlank) dispatch({ type: "set-blank-color", color, gesture: "blank-color" });
        }}
        onCommit={() => dispatch({ type: "commit" })}
      />
    </div>
  );
}

function SpacingControls() {
  const { dispatch } = useEditor();
  const spacing = useDoc((doc) => doc.spacing);
  const slider = (side: "top" | "bottom") => ({
    value: spacing[side],
    min: 0,
    max: 1,
    step: 0.01,
    format: (value: number) => `${Math.round(value * 100)}%`,
    onChange: (value: number) =>
      dispatch({ type: "set-spacing", patch: { [side]: value }, gesture: `spacing:${side}` }),
    onCommit: () => dispatch({ type: "commit" }),
  });
  return (
    <PanelSection title="Room for words">
      <SliderField label="Above the picture" {...slider("top")} />
      <SliderField label="Below the picture" {...slider("bottom")} />
      <div>
        <ColorField
          label="Space color"
          showLabel
          value={spacing.color}
          onChange={(color) => dispatch({ type: "set-spacing", patch: { color }, gesture: "spacing:color" })}
          onCommit={() => dispatch({ type: "commit" })}
        />
      </div>
    </PanelSection>
  );
}
