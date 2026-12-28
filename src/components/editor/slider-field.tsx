"use client";

import { useId } from "react";
import { Slider as SliderPrimitive } from "radix-ui";

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** How the value reads next to the label, for example "50%". */
  format?: (value: number) => string;
  onChange: (value: number) => void;
  /** The move is over: everything since the last call is one undo step. */
  onCommit?: () => void;
}

/**
 * The Doodle UI slider with a visible label and value. It is built on the same
 * primitive because the kit's Slider has no way to name its thumb for screen
 * readers, and its thumb is small for fingers.
 */
export function SliderField({ label, value, min, max, step = 1, format, onChange, onCommit }: SliderFieldProps) {
  const labelId = useId();
  const shown = format ? format(value) : String(value);
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-baseline justify-between gap-2 text-base">
        <span id={labelId}>{label}</span>
        <span className="text-muted-foreground tabular-nums">{shown}</span>
      </div>
      <SliderPrimitive.Root
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next)}
        onValueCommit={onCommit}
        className="relative flex h-8 w-full touch-none items-center select-none pointer-coarse:h-11"
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted ring-1 ring-foreground/60">
          <SliderPrimitive.Range className="absolute h-full bg-primary" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-labelledby={labelId}
          aria-valuetext={shown}
          className="block size-5 shrink-0 cursor-grab doodle-radius-pill border-2 border-primary bg-background shadow-sm active:cursor-grabbing pointer-coarse:size-6"
        />
      </SliderPrimitive.Root>
    </div>
  );
}
