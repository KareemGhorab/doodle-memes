"use client";

import type { Effects } from "@/engine";
import { hasEffects } from "@/engine/effects";
import { Button } from "@/components/ui/button";
import { useDoc, useEditor } from "./editor-context";
import { PanelSection } from "./panel-section";
import { SliderField } from "./slider-field";

const percent = (value: number) => `${Math.round(value * 100)}%`;

const SLIDERS: { key: Exclude<keyof Effects, "posterize">; label: string; min: number; max: number; step: number }[] = [
  { key: "brightness", label: "Brightness", min: -1, max: 1, step: 0.05 },
  { key: "contrast", label: "Contrast", min: -1, max: 1, step: 0.05 },
  { key: "grayscale", label: "Black and white", min: 0, max: 1, step: 0.05 },
  { key: "sepia", label: "Old photo", min: 0, max: 1, step: 0.05 },
  { key: "invert", label: "Invert colors", min: 0, max: 1, step: 0.05 },
  { key: "blur", label: "Blur", min: 0, max: 20, step: 0.5 },
  { key: "sharpen", label: "Sharpen", min: 0, max: 1, step: 0.05 },
  { key: "deepFry", label: "Deep fry", min: 0, max: 1, step: 0.05 },
];

/** Slider steps from "off" to the fewest levels, so further right is stronger. */
const POSTERIZE_LEVELS = [0, 8, 7, 6, 5, 4, 3, 2];

export function EffectsControls() {
  const { dispatch } = useEditor();
  const effects = useDoc((doc) => doc.picture.effects);
  const set = (key: keyof Effects, value: number) =>
    dispatch({ type: "set-effects", patch: { [key]: value }, gesture: `effect:${key}` });
  const commit = () => dispatch({ type: "commit" });

  return (
    <PanelSection title="Effects">
      {SLIDERS.map(({ key, label, min, max, step }) => (
        <SliderField
          key={key}
          label={label}
          value={effects[key]}
          min={min}
          max={max}
          step={step}
          format={key === "blur" ? undefined : percent}
          onChange={(value) => set(key, value)}
          onCommit={commit}
        />
      ))}
      <SliderField
        label="Fewer colors"
        value={Math.max(0, POSTERIZE_LEVELS.indexOf(effects.posterize))}
        min={0}
        max={POSTERIZE_LEVELS.length - 1}
        format={(step) => (step === 0 ? "Off" : `${POSTERIZE_LEVELS[step]} shades`)}
        onChange={(step) => set("posterize", POSTERIZE_LEVELS[step])}
        onCommit={commit}
      />
      <Button
        type="button"
        variant="outline"
        disabled={!hasEffects(effects)}
        onClick={() => dispatch({ type: "clear-effects" })}
        className="self-start text-base pointer-coarse:h-11"
      >
        Clear effects
      </Button>
    </PanelSection>
  );
}
