"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useObjectUrl } from "./use-object-url";

interface CopyFallbackDialogProps {
  png: Blob | null;
  onClose: () => void;
  onDownload: (png: Blob) => void;
}

/** Shown when the browser will not copy: the finished picture, ready to save by hand. */
export function CopyFallbackDialog({ png, onClose, onDownload }: CopyFallbackDialogProps) {
  const url = useObjectUrl(png);
  return (
    <Dialog open={png !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sketch-corners sketch-focus max-h-[calc(100dvh-2rem)] overflow-y-auto border-2">
        <DialogHeader>
          <DialogTitle className="text-2xl">Your meme is ready</DialogTitle>
          <DialogDescription className="text-base">
            This browser would not copy it for you. Right-click the picture and choose copy, or press and hold it on a
            phone. You can also download it.
          </DialogDescription>
        </DialogHeader>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element -- a picture made on this device
          <img src={url} alt="Your finished meme" className="mx-auto max-h-[50dvh] max-w-full border-2" />
        )}
        <Button type="button" onClick={() => png && onDownload(png)} className="h-11 text-base">
          <Download aria-hidden />
          Download
        </Button>
      </DialogContent>
    </Dialog>
  );
}
