"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toTemplateBoxes } from "@/state/documents";
import { currentDoc } from "@/state/editor";
import { useEditor } from "./editor-context";

/** Development only: the current text boxes, ready to paste into src/data/templates.json. */
export function CopyLayoutButton() {
  const { store } = useEditor();
  async function copy() {
    const boxes = toTemplateBoxes(currentDoc(store.getState()));
    try {
      await navigator.clipboard.writeText(JSON.stringify(boxes, null, 2));
      toast.success(`Copied the layout of ${boxes.length} text boxes`);
    } catch {
      toast.error("The browser blocked the copy. Click the page and try again.");
    }
  }
  return (
    <Button type="button" variant="ghost" onClick={copy} className="self-start text-base">
      Copy layout (dev only)
    </Button>
  );
}
