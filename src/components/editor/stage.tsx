"use client";

import { useRef, type CSSProperties } from "react";
import { pageRect } from "@/engine";
import { Skeleton } from "@/components/ui/skeleton";
import { stageDoc } from "@/state/editor";
import { CropOverlay } from "./crop-overlay";
import { DrawOverlay } from "./draw-overlay";
import { useDoc, useEditor, useEditorState } from "./editor-context";
import { SelectionOverlay } from "./selection-overlay";
import { useStageCanvas } from "./use-stage-canvas";

/** The meme on its sheet of paper. The sheet takes the shape of the meme. */
export function Stage() {
  const { dispatch } = useEditor();
  const ratio = useEditorState((state) => {
    const { w, h } = pageRect(stageDoc(state));
    return w / h;
  });
  const status = useEditorState((state) => state.status);

  return (
    <div
      onPointerDown={(event) => {
        const onSheet = event.target instanceof Element && event.target.closest("[data-sheet]");
        if (!onSheet) dispatch({ type: "select", id: null });
      }}
      className="[container-type:normal] flex items-center justify-center p-2 [--stage-height:38dvh] sm:p-4 sm:[--stage-height:calc(100dvh-13rem)] lg:min-h-0 lg:flex-1 lg:[container-type:size] lg:[--stage-height:calc(100cqh-2.5rem)]"
    >
      <div
        style={{ "--ratio": ratio } as CSSProperties}
        className="relative aspect-(--ratio) w-[min(100%,calc(var(--stage-height)*var(--ratio)))]"
      >
        <Paper />
        {status === "starting" ? (
          <Skeleton className="size-full rounded-none!" />
        ) : (
          <Sheet />
        )}
        {status === "loading" && (
          <p
            role="status"
            className="sketch-corners pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-1/2 border-2 bg-background px-3 py-1.5 text-base"
          >
            Loading picture
          </p>
        )}
      </div>
    </div>
  );
}

function Paper() {
  return (
    <div aria-hidden className="pointer-events-none absolute -inset-1.5 sm:-inset-2.5">
      <div className="sketch-corners absolute inset-0 border-2 bg-card shadow-md" />
      <div className="sketch-tape absolute -top-1.5 left-1/2 h-3.5 w-16 sm:-top-2 sm:h-5 sm:w-20 -translate-x-1/2 -rotate-2" />
    </div>
  );
}

function Sheet() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const name = useDoc((doc) => doc.name);
  const drawing = useEditorState((state) => state.tool === "draw");
  const cropping = useEditorState((state) => state.crop !== null);
  useStageCanvas(canvasRef);

  return (
    <div data-sheet className="absolute inset-0">
      <canvas
        ref={canvasRef}
        data-testid="stage-canvas"
        role="img"
        aria-label={`Your meme: ${name.replaceAll("-", " ")}`}
        className="absolute inset-0 size-full"
      />
      {cropping ? <CropOverlay /> : drawing ? <DrawOverlay /> : <SelectionOverlay />}
    </div>
  );
}
