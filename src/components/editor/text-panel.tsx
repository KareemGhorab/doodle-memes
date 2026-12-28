"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyLayoutButton } from "./copy-layout-button";
import { useEditor, useLayerIds } from "./editor-context";
import { TextRow } from "./text-row";
import { useMediaQuery } from "./use-media-query";

export function TextPanel() {
  const { addText } = useEditor();
  const ids = useLayerIds("text");
  const hasRoom = useMediaQuery("(min-width: 640px)", true);
  return (
    <div className="flex flex-col gap-3">
      {ids.length === 0 && <p className="px-2 text-base">No words on this picture yet.</p>}
      <ul className="flex flex-col gap-1">
        {ids.map((id, index) => (
          <TextRow key={id} id={id} index={index} inlineSettings={!hasRoom} />
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        data-testid="add-text"
        onClick={addText}
        className="h-11 border-2 border-dashed text-base"
      >
        <Plus aria-hidden />
        Add text
      </Button>
      {process.env.NODE_ENV === "development" && <CopyLayoutButton />}
    </div>
  );
}
