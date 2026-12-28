"use client";

import { useDeferredValue, useId, useState } from "react";
import { ImagePlus } from "lucide-react";
import type { Sticker } from "@/engine";
import stickerData from "@/data/stickers.json";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { currentDoc } from "@/state/editor";
import { useEditor, useEditorState } from "./editor-context";
import { FileButton } from "./file-button";
import { ImageControls } from "./image-controls";

const STICKERS: Sticker[] = stickerData;
const SEARCH_FROM = 12;

function matches({ name, tags }: Sticker, query: string): boolean {
  const text = [name, ...tags].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

export function StickersPanel() {
  const { addSticker, addPicture } = useEditor();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const typed = useDeferredValue(query.trim());
  const found = STICKERS.filter((sticker) => matches(sticker, typed));
  const pickedImage = useEditorState((state) => {
    const layer = currentDoc(state).layers.find((l) => l.id === state.selectedId);
    return layer?.type === "image" ? layer.id : null;
  });

  return (
    <div className="flex flex-col gap-4">
      {pickedImage && <ImageControls id={pickedImage} />}
      <FileButton variant="outline" onFile={addPicture} className="h-11 border-2 text-base">
        <ImagePlus aria-hidden />
        Add your own picture
      </FileButton>
      {STICKERS.length > SEARCH_FROM && (
        <div>
          <Label htmlFor={searchId} className="sr-only">
            Search stickers
          </Label>
          <Input
            id={searchId}
            data-testid="search-stickers"
            type="search"
            value={query}
            placeholder="Search stickers"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 text-base md:text-base"
          />
        </div>
      )}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-2">
        {found.map((sticker) => (
          <li key={sticker.id}>
            <button
              type="button"
              data-testid={`sticker-${sticker.id}`}
              aria-label={`Add ${sticker.name}`}
              title={sticker.name}
              onClick={() => addSticker(sticker)}
              // White behind the ink lines in both themes, like the page they land on.
              className="flex aspect-square w-full cursor-pointer items-center justify-center doodle-radius-button border-2 bg-white p-2 transition-transform hover:-rotate-3 hover:scale-105"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a plain local SVG needs no optimizing */}
              <img
                src={`/stickers/${sticker.id}.svg`}
                alt=""
                width={sticker.width}
                height={sticker.height}
                loading="lazy"
                draggable={false}
                className="size-full object-contain"
              />
            </button>
          </li>
        ))}
      </ul>
      {found.length === 0 && typed !== "" && (
        <p role="status" className="text-base">
          No stickers match that. Try a shorter word.
        </p>
      )}
    </div>
  );
}
