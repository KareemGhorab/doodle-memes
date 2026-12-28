"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { pageRect, type Layer, type MemeDoc, type Rect } from "@/engine";
import { currentDoc, type EditorState } from "@/state/editor";
import type { MemeEditorApi } from "./use-meme-editor";

const EditorContext = createContext<MemeEditorApi | null>(null);

export const EditorProvider = EditorContext.Provider;

export function useEditor(): MemeEditorApi {
  const editor = useContext(EditorContext);
  if (!editor) throw new Error("useEditor needs an EditorProvider above it.");
  return editor;
}

/**
 * Re-renders only when the selected value changes, so select the smallest thing
 * you need. The selector must not build a new object on every call.
 */
export function useEditorState<T>(select: (state: EditorState) => T): T {
  const { store } = useEditor();
  const read = () => select(store.getState());
  return useSyncExternalStore(store.subscribe, read, read);
}

export function useDoc<T>(select: (doc: MemeDoc) => T): T {
  return useEditorState((state) => select(currentDoc(state)));
}

/** Ids of one kind of layer, bottom to top. Stays the same while layers only move. */
export function useLayerIds(kind: "text" | "selectable"): string[] {
  const joined = useDoc((doc) =>
    doc.layers
      .filter((layer) => (kind === "text" ? layer.type === "text" : layer.type !== "draw"))
      .map((layer) => layer.id)
      .join(" "),
  );
  return useMemo(() => (joined === "" ? [] : joined.split(" ")), [joined]);
}

export function useLayer(id: string): Layer | undefined {
  return useDoc((doc) => doc.layers.find((layer) => layer.id === id));
}

export function usePage(): Rect {
  const x = useDoc((doc) => pageRect(doc).x);
  const y = useDoc((doc) => pageRect(doc).y);
  const w = useDoc((doc) => pageRect(doc).w);
  const h = useDoc((doc) => pageRect(doc).h);
  return useMemo(() => ({ x, y, w, h }), [x, y, w, h]);
}
