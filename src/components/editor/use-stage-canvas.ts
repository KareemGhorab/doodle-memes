import { useEffect, type RefObject } from "react";
import { ensureFonts, pageRect, renderMeme, type MemeDoc } from "@/engine";
import { stageDoc } from "@/state/editor";
import { textLayers } from "@/state/layers";
import { useEditor } from "./editor-context";

/** Changes when the document may need a font file it did not need before. */
function fontNeeds(doc: MemeDoc): string {
  return textLayers(doc)
    .map(({ text, style }) => [style.font, style.bold, style.italic, style.allCaps, text].join("|"))
    .join("\n");
}

/** Keeps the canvas painted: at most once per frame, straight from the store. */
export function useStageCanvas(canvasRef: RefObject<HTMLCanvasElement | null>): void {
  const { store, assets } = useEditor();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let frame = 0;
    let stopped = false;
    let needs = "";

    const paint = () => {
      frame = 0;
      const doc = stageDoc(store.getState());
      const pixels = canvas.getBoundingClientRect().width * window.devicePixelRatio;
      if (pixels > 0) renderMeme(ctx, doc, assets, { scale: pixels / pageRect(doc).w });
    };
    const schedule = () => {
      if (!stopped && frame === 0) frame = requestAnimationFrame(paint);
    };

    let painted = store.getState();
    const update = () => {
      const state = store.getState();
      const same = state.history.present === painted.history.present && state.crop === painted.crop;
      painted = state;
      if (!same) refresh();
    };
    const refresh = () => {
      schedule();
      const doc = stageDoc(store.getState());
      const wanted = fontNeeds(doc);
      if (wanted === needs) return;
      needs = wanted;
      void ensureFonts(doc).then(schedule);
    };

    const unsubscribe = store.subscribe(update);
    const observer = new ResizeObserver(schedule);
    observer.observe(canvas);
    refresh();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      unsubscribe();
      observer.disconnect();
    };
  }, [assets, canvasRef, store]);
}
