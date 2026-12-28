"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEditor } from "./editor-context";
import { useObjectUrl } from "./use-object-url";

function firstPicture(data: DataTransfer | null): File | undefined {
  return Array.from(data?.files ?? []).find((file) => file.type.startsWith("image/"));
}

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files") ?? false;

/** Lets people paste or drop a picture anywhere on the page, then asks what it is for. */
export function IncomingPicture() {
  const { startFromPicture, addPicture } = useEditor();
  const [picture, setPicture] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const preview = useObjectUrl(picture);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target;
      const inField = target instanceof Element && target.closest("input, textarea") !== null;
      // Text copied from some apps comes with a picture of itself. In a field, the text wins.
      if (inField && event.clipboardData?.getData("text/plain")) return;
      const file = firstPicture(event.clipboardData);
      if (!file) return;
      event.preventDefault();
      setPicture(file);
    };
    const onDragOver = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(true);
    };
    const onDragLeave = (event: DragEvent) => {
      // Null means the pointer left the window, not just one element.
      if (event.relatedTarget === null) setDragging(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(false);
      const file = firstPicture(event.dataTransfer);
      if (file) setPicture(file);
      else toast.error("That file isn't a picture. Try a JPG, PNG, WebP or GIF.");
    };

    window.addEventListener("paste", onPaste);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  function choose(action: (file: File) => Promise<void>) {
    if (picture) void action(picture);
    setPicture(null);
  }

  return (
    <>
      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6">
          <p className="sketch-corners border-2 border-dashed bg-background px-8 py-6 font-display text-3xl">
            Drop your picture
          </p>
        </div>
      )}
      <Dialog open={picture !== null} onOpenChange={(open) => !open && setPicture(null)}>
        <DialogContent className="sketch-corners sketch-focus border-2 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">What is this picture for?</DialogTitle>
            <DialogDescription className="text-base">Make a meme from it, or put it on the one you have.</DialogDescription>
          </DialogHeader>
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element -- a picture from this device
            <img src={preview} alt="The picture you added" className="mx-auto max-h-[35dvh] max-w-full border-2" />
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => choose(startFromPicture)} className="h-11 flex-1 text-base">
              Use as the picture
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => choose(addPicture)}
              className="h-11 flex-1 border-2 text-base"
            >
              Add on top
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
