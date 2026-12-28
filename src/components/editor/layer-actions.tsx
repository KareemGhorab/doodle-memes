"use client";

import { BringToFront, Copy, SendToBack, Trash2 } from "lucide-react";
import { newId } from "@/state/documents";
import { useDoc, useEditor } from "./editor-context";
import { IconButton } from "./icon-button";

/** Order, duplicate and remove, for a text box or an image. */
export function LayerActions({ id }: { id: string }) {
  const { dispatch, removeLayer } = useEditor();
  const position = useDoc((doc) => doc.layers.findIndex((layer) => layer.id === id));
  const count = useDoc((doc) => doc.layers.length);
  return (
    <div className="flex flex-wrap gap-2">
      <IconButton
        label="Bring forward"
        disabled={position === count - 1}
        onClick={() => dispatch({ type: "reorder-layer", id, step: 1 })}
      >
        <BringToFront aria-hidden />
      </IconButton>
      <IconButton
        label="Send backward"
        disabled={position === 0}
        onClick={() => dispatch({ type: "reorder-layer", id, step: -1 })}
      >
        <SendToBack aria-hidden />
      </IconButton>
      <IconButton label="Duplicate" onClick={() => dispatch({ type: "duplicate-layer", id, newId: newId("copy") })}>
        <Copy aria-hidden />
      </IconButton>
      <IconButton label="Remove" onClick={() => removeLayer(id)}>
        <Trash2 aria-hidden />
      </IconButton>
    </div>
  );
}
