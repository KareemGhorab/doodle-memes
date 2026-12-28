"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const SWATCHES = [
  { name: "White", value: "#ffffff" },
  { name: "Black", value: "#000000" },
  { name: "Yellow", value: "#ffd93b" },
  { name: "Orange", value: "#ff8a3d" },
  { name: "Red", value: "#d64545" },
  { name: "Pink", value: "#ff7ab8" },
  { name: "Purple", value: "#8c5ad6" },
  { name: "Blue", value: "#2f80ed" },
  { name: "Green", value: "#2e9e5b" },
];

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  /** Picking is over: everything since the last call is one undo step. */
  onCommit?: () => void;
  /** Shows the label next to the swatch instead of only to screen readers. */
  showLabel?: boolean;
  /** Draws the swatch as a ring, to tell an outline colour from a fill colour. */
  ring?: boolean;
}

export function ColorField({ label, value, onChange, onCommit, showLabel = false, ring = false }: ColorFieldProps) {
  const inputId = useId();
  return (
    <Popover onOpenChange={(open) => !open && onCommit?.()}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          title={showLabel ? undefined : label}
          aria-label={showLabel ? undefined : label}
          className={cn("h-9 text-base pointer-coarse:h-11", showLabel ? "px-3" : "w-9 px-0 pointer-coarse:w-11")}
        >
          <span
            aria-hidden
            style={ring ? { borderColor: value } : { backgroundColor: value }}
            className={cn(
              "size-5 doodle-radius-pill outline-1 outline-foreground",
              ring && "border-[5px] bg-background",
            )}
          />
          {showLabel && label}
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label={label} className="sketch-corners sketch-focus w-auto border-2 p-3">
        <div className="grid grid-cols-5 gap-2">
          {SWATCHES.map((swatch) => (
            <button
              key={swatch.value}
              type="button"
              aria-label={swatch.name}
              aria-pressed={swatch.value === value.toLowerCase()}
              onClick={() => onChange(swatch.value)}
              style={{ backgroundColor: swatch.value }}
              className="size-9 cursor-pointer doodle-radius-pill border-2 aria-pressed:ring-3 aria-pressed:ring-foreground/50 pointer-coarse:size-11"
            />
          ))}
        </div>
        <Label htmlFor={inputId} className="mt-3 justify-between text-base">
          Any color
          <input
            id={inputId}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="h-9 w-20 cursor-pointer doodle-radius-button border-2 bg-background p-1 pointer-coarse:h-11"
          />
        </Label>
      </PopoverContent>
    </Popover>
  );
}
