"use client";

import { memo, useState } from "react";
import { SlidersHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ColorField } from "./color-field";
import { useDoc, useEditor, useEditorState } from "./editor-context";
import { IconButton } from "./icon-button";
import { TextStyleControls } from "./text-style-controls";
import { settingsId, textFieldId } from "./use-meme-editor";

interface TextRowProps {
  id: string;
  /** Position among the text boxes, from 0. */
  index: number;
  /** On narrow screens the settings open in place, so they never cover the picture. */
  inlineSettings: boolean;
}

export const TextRow = memo(function TextRow({ id, index, inlineSettings }: TextRowProps) {
  const { dispatch, commitSoon, styleText, removeLayer } = useEditor();
  const layer = useDoc((doc) => doc.layers.find((l) => l.id === id));
  const selected = useEditorState((state) => state.selectedId === id);
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (layer?.type !== "text") return null;
  const { text, style } = layer;
  const name = `Text ${index + 1}`;
  const commit = () => dispatch({ type: "commit" });
  const settingsButton = (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={`${name} settings`}
      title="Font and settings"
      aria-expanded={settingsOpen}
      onClick={inlineSettings ? () => setSettingsOpen(!settingsOpen) : undefined}
      className="aria-expanded:bg-accent pointer-coarse:size-11"
    >
      <SlidersHorizontal aria-hidden />
    </Button>
  );

  return (
    <li
      id={settingsId(id)}
      className={cn(
        "sketch-corners scroll-mt-[60dvh] scroll-mb-24 border-2 border-dashed border-transparent p-2 sm:scroll-my-4",
        selected && "border-foreground/50 bg-muted/60",
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        <label htmlFor={textFieldId(id)} className="flex-1 text-base">
          {name}
        </label>
        <ColorField
          label={`${name} color`}
          value={style.color}
          onChange={(color) => styleText(id, { color }, `color:${id}`)}
          onCommit={commit}
        />
        <ColorField
          label={`${name} outline color`}
          value={style.outlineColor}
          ring
          onChange={(outlineColor) => styleText(id, { outlineColor }, `outline-color:${id}`)}
          onCommit={commit}
        />
        {inlineSettings ? (
          settingsButton
        ) : (
          <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
            <PopoverTrigger asChild>{settingsButton}</PopoverTrigger>
            <PopoverContent
              align="end"
              // Lines up with the row's right edge, past the remove button, to stay off the picture.
              alignOffset={-52}
              aria-label={`${name} settings`}
              collisionPadding={12}
              className="sketch-corners sketch-focus max-h-(--radix-popover-content-available-height) w-76 overflow-y-auto border-2"
            >
              <TextStyleControls id={id} style={style} />
            </PopoverContent>
          </Popover>
        )}
        <IconButton label={`Remove ${name.toLowerCase()}`} onClick={() => removeLayer(id)}>
          <Trash2 aria-hidden />
        </IconButton>
      </div>
      <Textarea
        id={textFieldId(id)}
        data-testid={`text-input-${index}`}
        dir="auto"
        rows={1}
        value={text}
        placeholder="Type your words"
        onFocus={() => dispatch({ type: "select", id })}
        onChange={(event) => {
          const gesture = `text:${id}`;
          dispatch({ type: "set-text", id, text: event.target.value, gesture });
          commitSoon(gesture);
        }}
        onBlur={commit}
        className="min-h-11 scroll-mt-[60dvh] scroll-mb-24 bg-background sm:scroll-my-16 text-base md:text-base"
      />
      {inlineSettings && settingsOpen && (
        <div className="mt-4">
          <TextStyleControls id={id} style={style} />
        </div>
      )}
    </li>
  );
});
