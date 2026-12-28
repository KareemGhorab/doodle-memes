import { describe, expect, it } from "vitest";
import { DEFAULT_TEXT_STYLE, pageRect, type Stroke } from "@/engine";
import { canRedo, canReset, canUndo, createEditorState, currentDoc, editorReducer, type EditorAction } from "./editor";
import { drawLayer, textLayers } from "./layers";
import { createEditorStore } from "./store";
import { imageLayer, textLayer, wideDoc } from "./test-doc";

const start = () => createEditorState({ ...wideDoc(), layers: [textLayer("a"), textLayer("b"), imageLayer("c")] });
const run = (state: ReturnType<typeof start>, ...actions: EditorAction[]) => actions.reduce(editorReducer, state);
const ids = (state: ReturnType<typeof start>) => currentDoc(state).layers.map((l) => l.id);
const stroke = (...points: number[]): Stroke => ({ mode: "draw", color: "#000000", width: 4, points });

describe("editing", () => {
  it("makes a drag one undo step", () => {
    const place = (x: number): EditorAction => ({
      type: "place-layer", id: "a", box: { x, y: 100, w: 200, h: 50 }, rotation: 0, gesture: "drag",
    });
    const state = run(start(), place(110), place(120), place(130), { type: "commit" });
    expect(currentDoc(state).layers[0].box.x).toBe(130);
    const undone = run(state, { type: "undo" });
    expect(currentDoc(undone).layers[0].box.x).toBe(100);
    expect(canUndo(undone)).toBe(false);
    expect(canRedo(undone)).toBe(true);
  });

  it("makes separate typing bursts separate steps", () => {
    const type = (text: string): EditorAction => ({ type: "set-text", id: "a", text, gesture: "text:a" });
    const state = run(start(), type("h"), type("hi"), { type: "commit" }, type("hi t"), type("hi there"));
    expect(state.history.past).toHaveLength(2);
    expect(textLayers(currentDoc(run(state, { type: "undo" })))[0].text).toBe("hi");
  });

  it("ignores changes that change nothing", () => {
    const state = start();
    const same = run(
      state,
      { type: "set-text", id: "a", text: "" },
      { type: "set-text-style", id: "a", patch: { bold: false } },
      { type: "remove-layer", id: "nope" },
      { type: "reorder-layer", id: "a", step: -1 },
      { type: "remove-stroke" },
    );
    expect(same).toBe(state);
  });

  it("selects a new layer and drops the selection with the layer", () => {
    const added = run(start(), { type: "add-layer", layer: textLayer("new") });
    expect(added.selectedId).toBe("new");
    expect(run(added, { type: "undo" }).selectedId).toBeNull();
    expect(run(added, { type: "remove-layer", id: "new" }).selectedId).toBeNull();
  });

  it("duplicates above the original and selects the copy", () => {
    const state = run(start(), { type: "duplicate-layer", id: "a", newId: "a2" });
    expect(ids(state)).toEqual(["a", "a2", "b", "c"]);
    expect(state.selectedId).toBe("a2");
    expect(currentDoc(state).layers[1].box).not.toEqual(currentDoc(state).layers[0].box);
  });

  it("reorders one step at a time", () => {
    expect(ids(run(start(), { type: "reorder-layer", id: "a", step: 1 }))).toEqual(["b", "a", "c"]);
  });

  it("shares one box's style with the other text boxes only", () => {
    const state = run(
      start(),
      { type: "set-text-style", id: "b", patch: { color: "#ff0000", italic: true } },
      { type: "share-text-style", id: "b" },
    );
    for (const layer of textLayers(currentDoc(state))) {
      expect(layer.style).toEqual({ ...DEFAULT_TEXT_STYLE, color: "#ff0000", italic: true });
    }
    expect(state.history.past).toHaveLength(2);
  });

  it("keeps a layer within reach", () => {
    const box = { x: 5000, y: -5000, w: 200, h: 50 };
    const placed = currentDoc(run(start(), { type: "place-layer", id: "a", box, rotation: 0 })).layers[0].box;
    expect(placed).toEqual({ x: 500, y: -25, w: 200, h: 50 });
  });
});

describe("drawing", () => {
  it("grows one stroke per gesture, in one layer", () => {
    const state = run(
      start(),
      { type: "stroke", stroke: stroke(0, 0), gesture: "s1" },
      { type: "stroke", stroke: stroke(0, 0, 5, 5), gesture: "s1" },
      { type: "stroke", stroke: stroke(9, 9), gesture: "s2" },
    );
    expect(drawLayer(currentDoc(state))?.strokes.map((s) => s.points.length)).toEqual([4, 2]);
    expect(state.history.past).toHaveLength(2);
    const fewer = run(state, { type: "remove-stroke" });
    expect(drawLayer(currentDoc(fewer))?.strokes).toHaveLength(1);
    expect(drawLayer(currentDoc(run(fewer, { type: "remove-stroke" })))).toBeUndefined();
    expect(drawLayer(currentDoc(run(state, { type: "clear-drawing" })))).toBeUndefined();
  });
});

describe("loading and reset", () => {
  it("resets to the loaded template, and can undo that", () => {
    const next = { ...wideDoc(), name: "next", layers: [textLayer("n")] };
    const typed = run(start(), { type: "set-text", id: "a", text: "Hello" });
    const loaded = run(typed, { type: "load", doc: next });
    expect(textLayers(currentDoc(loaded))[0].text).toBe("Hello");
    expect(canReset(loaded)).toBe(true);

    const reset = run(loaded, { type: "reset" });
    expect(currentDoc(reset)).toBe(next);
    expect(canReset(reset)).toBe(false);
    expect(textLayers(currentDoc(run(reset, { type: "undo" })))[0].text).toBe("Hello");

    // Undoing past the load brings back the first meme and its own reset target.
    const back = run(reset, { type: "undo" }, { type: "undo" });
    expect(ids(back)).toEqual(["a", "b", "c"]);
    expect(ids(run(back, { type: "reset" }))).toEqual(["a", "b", "c"]);
  });

  it("starts without history", () => {
    const state = run(start(), { type: "load", doc: wideDoc(), fresh: true });
    expect(canUndo(state)).toBe(false);
    expect(canReset(state)).toBe(false);
  });
});

describe("tools", () => {
  it("lets go of the selection while drawing or cropping", () => {
    const picked = run(start(), { type: "select", id: "a" });
    expect(run(picked, { type: "set-tool", tool: "stickers" }).selectedId).toBe("a");
    expect(run(picked, { type: "set-tool", tool: "draw" }).selectedId).toBeNull();
    const crop = { rect: { x: 0, y: 0, w: 1, h: 1 }, aspect: "free" as const };
    expect(run(picked, { type: "set-crop", crop }).selectedId).toBeNull();
  });

  it("closes the crop frame when leaving, loading or undoing", () => {
    const crop = { rect: { x: 0, y: 0, w: 1, h: 1 }, aspect: "free" as const };
    const cropping = run(start(), { type: "set-tool", tool: "picture" }, { type: "set-crop", crop });
    expect(cropping.crop).toBe(crop);
    expect(run(cropping, { type: "set-tool", tool: "text" }).crop).toBeNull();
    expect(run(cropping, { type: "undo" }).crop).toBeNull();
    expect(run(cropping, { type: "load", doc: wideDoc() }).crop).toBeNull();
  });
});

describe("store", () => {
  it("tells listeners only about real changes", () => {
    const store = createEditorStore(start());
    let calls = 0;
    const stop = store.subscribe(() => calls++);
    store.dispatch({ type: "select", id: "a" });
    store.dispatch({ type: "select", id: "a" });
    store.dispatch({ type: "select", id: "does-not-exist" });
    expect(calls).toBe(2);
    stop();
    store.dispatch({ type: "select", id: "b" });
    expect(calls).toBe(2);
    expect(pageRect(currentDoc(store.getState()))).toEqual({ x: 0, y: -0, w: 600, h: 300 });
  });
});
