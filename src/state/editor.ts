import {
  NO_EFFECTS,
  type Effects,
  type ImageLayer,
  type Layer,
  type MemeDoc,
  type Rect,
  type Spacing,
  type Stroke,
  type TextStyle,
} from "@/engine";
import type { CropDraft } from "./crop";
import { carryText } from "./documents";
import { commit, record, redo, startHistory, undo, type History } from "./history";
import {
  addLayer,
  clearDrawing,
  duplicateLayer,
  placeLayer,
  putStroke,
  removeLastStroke,
  removeLayer,
  reorderLayer,
  setImage,
  setText,
  setTextStyle,
  shareTextStyle,
} from "./layers";
import { cropPicture, flipPicture, rotatePicture, setBlankColor, setEffects, setSpacing } from "./picture";

export type Tool = "text" | "stickers" | "draw" | "picture";

export interface Pen {
  mode: Stroke["mode"];
  color: string;
  width: number;
}

/** What undo steps through: the meme, and what "Reset" returns it to. */
export interface Snapshot { doc: MemeDoc; initial: MemeDoc }

export interface EditorState {
  history: History<Snapshot>;
  selectedId: string | null;
  tool: Tool;
  pen: Pen;
  /** Set while the crop frame is open. */
  crop: CropDraft | null;
  /** "starting" until the first picture is ready, "loading" while a new one is on its way. */
  status: "starting" | "loading" | "ready";
  /** Export at the picture's own size instead of the standard one. */
  originalSize: boolean;
}

/**
 * Changes to the meme. A `gesture` key joins changes that belong together into
 * one undo step, until "commit" or a change without that key.
 */
type DocAction =
  | { type: "add-layer"; layer: Layer }
  | { type: "place-layer"; id: string; box: Rect; rotation: number; gesture?: string }
  | { type: "set-text"; id: string; text: string; gesture?: string }
  | { type: "set-text-style"; id: string; patch: Partial<TextStyle>; gesture?: string }
  | { type: "share-text-style"; id: string }
  | { type: "set-image"; id: string; patch: Partial<Pick<ImageLayer, "opacity" | "flipX">>; gesture?: string }
  | { type: "remove-layer"; id: string }
  | { type: "duplicate-layer"; id: string; newId: string }
  | { type: "reorder-layer"; id: string; step: 1 | -1 }
  | { type: "stroke"; stroke: Stroke; gesture: string }
  | { type: "remove-stroke" }
  | { type: "clear-drawing" }
  | { type: "rotate-picture"; direction: "left" | "right" }
  | { type: "flip-picture"; axis: "x" | "y" }
  | { type: "crop-picture"; rect: Rect | null }
  | { type: "set-spacing"; patch: Partial<Spacing>; gesture?: string }
  | { type: "set-effects"; patch: Partial<Effects>; gesture?: string }
  | { type: "clear-effects" }
  | { type: "set-blank-color"; color: string; gesture?: string };

export type EditorAction =
  | DocAction
  /** `fresh` starts a new history: used once, when the editor opens. */
  | { type: "load"; doc: MemeDoc; fresh?: boolean }
  | { type: "reset" }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "commit" }
  | { type: "select"; id: string | null }
  | { type: "set-tool"; tool: Tool }
  | { type: "set-pen"; patch: Partial<Pen> }
  | { type: "set-crop"; crop: CropDraft | null }
  | { type: "set-loading"; loading: boolean }
  | { type: "set-original-size"; on: boolean };

export function createEditorState(doc: MemeDoc): EditorState {
  return {
    history: startHistory({ doc, initial: doc }),
    selectedId: null,
    tool: "text",
    pen: { mode: "draw", color: "#d64545", width: 8 },
    crop: null,
    status: "starting",
    originalSize: false,
  };
}

function changeDoc(doc: MemeDoc, action: DocAction, continues: boolean): MemeDoc {
  switch (action.type) {
    case "add-layer":
      return addLayer(doc, action.layer);
    case "place-layer":
      return placeLayer(doc, action.id, action.box, action.rotation);
    case "set-text":
      return setText(doc, action.id, action.text);
    case "set-text-style":
      return setTextStyle(doc, action.id, action.patch);
    case "share-text-style":
      return shareTextStyle(doc, action.id);
    case "set-image":
      return setImage(doc, action.id, action.patch);
    case "remove-layer":
      return removeLayer(doc, action.id);
    case "duplicate-layer":
      return duplicateLayer(doc, action.id, action.newId);
    case "reorder-layer":
      return reorderLayer(doc, action.id, action.step);
    case "stroke":
      return putStroke(doc, action.stroke, continues);
    case "remove-stroke":
      return removeLastStroke(doc);
    case "clear-drawing":
      return clearDrawing(doc);
    case "rotate-picture":
      return rotatePicture(doc, action.direction);
    case "flip-picture":
      return flipPicture(doc, action.axis);
    case "crop-picture":
      return cropPicture(doc, action.rect);
    case "set-spacing":
      return setSpacing(doc, action.patch);
    case "set-effects":
      return setEffects(doc, action.patch);
    case "clear-effects":
      return setEffects(doc, NO_EFFECTS);
    case "set-blank-color":
      return setBlankColor(doc, action.color);
  }
}

/** Swaps in a new history and drops a selection that no longer exists. */
function withHistory(state: EditorState, history: History<Snapshot>, selectedId = state.selectedId): EditorState {
  const exists = history.present.doc.layers.some((layer) => layer.id === selectedId);
  const selection = exists ? selectedId : null;
  if (history === state.history && selection === state.selectedId) return state;
  return { ...state, history, selectedId: selection };
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  const { history } = state;
  const { doc, initial } = history.present;

  switch (action.type) {
    case "load": {
      const next = { doc: carryText(doc, action.doc), initial: action.doc };
      const loaded = action.fresh ? startHistory(next) : record(history, next);
      return { ...withHistory(state, loaded, null), crop: null, status: "ready" };
    }
    case "reset":
      return {
        ...withHistory(state, doc === initial ? history : record(history, { doc: initial, initial }), null),
        crop: null,
      };
    case "undo":
      return { ...withHistory(state, undo(history)), crop: null };
    case "redo":
      return { ...withHistory(state, redo(history)), crop: null };
    case "commit":
      return withHistory(state, commit(history));
    case "select":
      return withHistory(state, history, action.id);
    case "set-tool":
      if (state.tool === action.tool) return state;
      return {
        ...state,
        tool: action.tool,
        crop: null,
        // The stage takes strokes while drawing, so nothing on it may stay picked out of sight.
        selectedId: action.tool === "draw" ? null : state.selectedId,
      };
    case "set-pen":
      return { ...state, pen: { ...state.pen, ...action.patch } };
    case "set-crop":
      return { ...state, crop: action.crop, selectedId: null };
    case "set-loading":
      // The first load has its own placeholder.
      return state.status === "starting" ? state : { ...state, status: action.loading ? "loading" : "ready" };
    case "set-original-size":
      return { ...state, originalSize: action.on };
    default: {
      const gesture = "gesture" in action ? (action.gesture ?? null) : null;
      const continues = gesture !== null && gesture === history.gesture;
      const changed = changeDoc(doc, action, continues);
      const recorded = changed === doc ? history : record(history, { doc: changed, initial }, gesture);
      // A new layer is selected, ready to be moved or edited.
      if (action.type === "add-layer") return withHistory(state, recorded, action.layer.id);
      if (action.type === "duplicate-layer") {
        return withHistory(state, recorded, changed === doc ? state.selectedId : action.newId);
      }
      return withHistory(state, recorded);
    }
  }
}

export const currentDoc = (state: EditorState): MemeDoc => state.history.present.doc;
export const canUndo = (state: EditorState): boolean => state.history.past.length > 0;
export const canRedo = (state: EditorState): boolean => state.history.future.length > 0;
export const canReset = (state: EditorState): boolean =>
  state.history.present.doc !== state.history.present.initial;

/** What the stage shows: the meme, or the whole bare picture while cropping. */
export function stageDoc(state: EditorState): MemeDoc {
  const doc = currentDoc(state);
  if (!state.crop) return doc;
  return {
    ...doc,
    picture: { ...doc.picture, crop: null },
    spacing: { ...doc.spacing, top: 0, bottom: 0 },
    layers: [],
  };
}
