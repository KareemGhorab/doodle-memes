"use client";

import { useId, useState } from "react";
import { Clipboard, Download, Redo2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { canRedo, canReset, canUndo, currentDoc } from "@/state/editor";
import { CopyFallbackDialog } from "./copy-fallback-dialog";
import { downloadFile } from "./download-file";
import { useEditor, useEditorState } from "./editor-context";
import { IconButton } from "./icon-button";

const FAILED = "The picture could not be made. Your meme is still here, so try again.";

function reportFailure(error: unknown) {
  toast.error(error instanceof Error && error.message ? error.message : FAILED);
}

export function ExportBar() {
  const { store, dispatch, makePng } = useEditor();
  const [busy, setBusy] = useState(false);
  const [uncopied, setUncopied] = useState<Blob | null>(null);
  const starting = useEditorState((state) => state.status === "starting");
  const undoable = useEditorState(canUndo);
  const redoable = useEditorState(canRedo);
  const resettable = useEditorState(canReset);
  const blocked = busy || starting;

  const fileName = () => `${currentDoc(store.getState()).name}.png`;

  async function copy() {
    setBusy(true);
    const png = makePng();
    try {
      // Safari only allows this inside the click itself, so it gets the promise, not the finished file.
      const written = navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      await written;
      toast.success("Copied. Now paste it anywhere.");
    } catch {
      // Copying is blocked or not supported here: offer the picture itself.
      await png.then(setUncopied, reportFailure);
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    try {
      const name = fileName();
      downloadFile(await makePng(), name);
      toast.success(`Downloaded ${name}`);
    } catch (error) {
      reportFailure(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-2 sm:justify-between sm:px-4 lg:px-2 lg:py-3 xl:px-4">
      <div className="flex items-center gap-1">
        <IconButton label="Undo" data-testid="undo" disabled={!undoable} onClick={() => dispatch({ type: "undo" })}>
          <Undo2 aria-hidden />
        </IconButton>
        <IconButton label="Redo" data-testid="redo" disabled={!redoable} onClick={() => dispatch({ type: "redo" })}>
          <Redo2 aria-hidden />
        </IconButton>
        <Button
          type="button"
          variant="ghost"
          data-testid="reset"
          disabled={!resettable}
          onClick={() => dispatch({ type: "reset" })}
          className="px-2 text-base pointer-coarse:h-11 sm:px-3"
        >
          Reset
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <OriginalSizeSwitch className="mr-1 hidden lg:flex" />
        <Button
          type="button"
          variant="outline"
          data-testid="download-meme"
          disabled={blocked}
          onClick={download}
          className="h-11 border-2 px-3 text-base has-[>svg]:px-3"
        >
          <Download aria-hidden className="hidden xl:block" />
          Download
        </Button>
        <Button
          type="button"
          data-testid="copy-meme"
          disabled={blocked}
          onClick={copy}
          className="h-11 px-3 text-base has-[>svg]:px-3 sm:px-5 sm:has-[>svg]:px-4"
        >
          <Clipboard aria-hidden className="hidden xl:block" />
          Copy meme
        </Button>
      </div>
      <CopyFallbackDialog
        png={uncopied}
        onClose={() => setUncopied(null)}
        onDownload={(png) => downloadFile(png, fileName())}
      />
    </div>
  );
}

export function OriginalSizeSwitch({ className }: { className?: string }) {
  const { dispatch } = useEditor();
  const id = useId();
  const on = useEditorState((state) => state.originalSize);
  return (
    <div className={cn("flex min-h-11 items-center gap-2", className)}>
      <Switch
        id={id}
        checked={on}
        onCheckedChange={(checked) => dispatch({ type: "set-original-size", on: checked })}
        // The kit fills both states with ink, which makes "off" look like "on".
        className="border-foreground data-[state=unchecked]:bg-foreground/30 dark:data-[state=unchecked]:bg-foreground/30"
      />
      <Label htmlFor={id} className="py-3.5 text-base whitespace-nowrap">
        Original size
      </Label>
    </div>
  );
}
