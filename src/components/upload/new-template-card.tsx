"use client";

import { useId } from "react";
import { Trash2Icon } from "lucide-react";
import { useObjectUrl } from "@/components/editor/use-object-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LIMITS } from "@/library/rules";
import type { ShrunkPicture } from "@/library/shrink";
import { boxesFor, LAYOUTS, type LayoutId } from "./layouts";
import { MAX_NAME } from "./requested-name";

export interface Draft {
  id: string;
  picture: ShrunkPicture;
  name: string;
  /** As typed, with commas. */
  tags: string;
  layout: LayoutId;
}

interface NewTemplateCardProps {
  draft: Draft;
  disabled: boolean;
  onChange: (patch: Partial<Omit<Draft, "id" | "picture">>) => void;
  onRemove: () => void;
}

export function NewTemplateCard({ draft, disabled, onChange, onRemove }: NewTemplateCardProps) {
  const id = useId();
  const { picture, name, tags, layout } = draft;
  const preview = useObjectUrl(picture.image);
  const nameless = name.trim() === "";

  return (
    <li
      data-testid="new-template"
      className="sketch-corners grid gap-4 border-2 bg-card p-4 sm:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <div className="flex items-center justify-center">
        <div className="relative bg-muted" style={{ aspectRatio: `${picture.width} / ${picture.height}` }}>
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element -- a picture from this device
            <img src={preview} alt="" className="block max-h-60 max-w-full" />
          )}
          {boxesFor(layout).map((box, i) => (
            <span
              key={i}
              aria-hidden
              className="absolute flex items-center justify-center border-2 border-dashed border-white bg-black/45 text-sm text-white"
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
                width: `${box.w * 100}%`,
                height: `${box.h * 100}%`,
              }}
            >
              Text
            </span>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-name`} className="text-base">
            Name
          </Label>
          <Input
            id={`${id}-name`}
            data-testid="new-template-name"
            dir="auto"
            autoComplete="off"
            maxLength={MAX_NAME}
            value={name}
            disabled={disabled}
            aria-invalid={nameless}
            aria-describedby={nameless ? `${id}-nameless` : undefined}
            onChange={(event) => onChange({ name: event.target.value })}
            className="h-11 text-base md:text-base"
          />
          {nameless && (
            <p id={`${id}-nameless`} className="text-base text-destructive">
              Give it a name.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-tags`} className="text-base">
            Search words
          </Label>
          <Input
            id={`${id}-tags`}
            data-testid="new-template-tags"
            dir="auto"
            autoComplete="off"
            placeholder="egyptian, angry, غضب"
            value={tags}
            disabled={disabled}
            onChange={(event) => onChange({ tags: event.target.value })}
            className="h-11 text-base md:text-base"
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-40 flex-1 flex-col gap-1.5">
            <Label htmlFor={`${id}-layout`} className="text-base">
              Text boxes
            </Label>
            <Select
              value={layout}
              disabled={disabled}
              onValueChange={(value) => onChange({ layout: value as LayoutId })}
            >
              <SelectTrigger id={`${id}-layout`} className="w-full border-2 text-base data-[size=default]:h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" className="sketch-corners border-2">
                {LAYOUTS.map(({ id: value, label }) => (
                  <SelectItem key={value} value={value} className="text-base">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            variant="ghost"
            disabled={disabled}
            onClick={onRemove}
            aria-label={`Remove ${name || "this picture"}`}
            className="h-11 text-base"
          >
            <Trash2Icon aria-hidden />
            Remove
          </Button>
        </div>
        {Math.max(picture.width, picture.height) < LIMITS.smallestEdge && (
          <p className="text-base text-muted-foreground">This picture is very small, so it may look blurry.</p>
        )}
      </div>
    </li>
  );
}
