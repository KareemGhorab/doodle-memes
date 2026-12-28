"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import {
  exportPng,
  loadImageFile,
  loadImageUrl,
  pageRect,
  type AssetMap,
  type DrawableImage,
  type ImageLayer,
  type LoadedImage,
  type Size,
  type Sticker,
  type Template,
  type TextStyle,
} from "@/engine";
import templateData from "@/data/templates.json";
import { templateUrl } from "@/library/rules";
import { blankDoc, docFromPicture, docFromTemplate, newId, safeName, startingStyle } from "@/state/documents";
import { createEditorState, currentDoc, type EditorAction } from "@/state/editor";
import { textLayers } from "@/state/layers";
import { findFreeSpot, newImageSize, newTextSize } from "@/state/placement";
import { readTextStyle, rememberTemplate, rememberTextStyle } from "@/state/storage";
import { createEditorStore, type EditorStore } from "@/state/store";

const TEMPLATES = templateData as Template[];
const FIRST_TEMPLATE = TEMPLATES.at(0);
const BLANK_SIZE: Size = { w: 1200, h: 900 };
const TYPING_PAUSE_MS = 800;

export interface MemeEditorApi {
  store: EditorStore;
  assets: AssetMap;
  dispatch: (action: EditorAction) => void;
  /** Ends a gesture after a short pause, so a burst of typing is one undo step. */
  commitSoon: (gesture: string) => void;
  /** Loads the first picture: ?template=<slug>, else the first template, else a blank canvas. */
  start: (search: string) => Promise<void>;
  pickTemplate: (template: Template) => Promise<void>;
  startFromPicture: (file: Blob) => Promise<void>;
  startBlank: (size: Size, color: string) => void;
  addText: () => void;
  addSticker: (sticker: Sticker) => Promise<void>;
  addPicture: (file: Blob) => Promise<void>;
  styleText: (id: string, patch: Partial<TextStyle>, gesture?: string) => void;
  shareStyle: (id: string) => void;
  /** Opens the text tab with the cursor in this box's field. */
  editText: (id: string) => void;
  /** Opens the tab with this layer's settings and scrolls to them. */
  showSettings: (id: string) => void;
  removeLayer: (id: string) => void;
  /** Closes the crop frame, keeping what is inside it or leaving the picture as it was. */
  finishCrop: (apply: boolean) => void;
  makePng: () => Promise<Blob>;
}

export const textFieldId = (layerId: string) => `field-${layerId}`;
export const CROP_BUTTON_ID = "crop-button";
export const settingsId = (layerId: string) => `settings-${layerId}`;

const fileName = (file: Blob) => (file instanceof File ? file.name : "");
const sizeOf = ({ width, height }: LoadedImage): Size => ({ w: width, h: height });

function reportProblem(error: unknown) {
  toast.error(error instanceof Error ? error.message : "That didn't work. Please try again.");
}

function createMemeEditor(): MemeEditorApi {
  const firstSize = FIRST_TEMPLATE ? { w: FIRST_TEMPLATE.width, h: FIRST_TEMPLATE.height } : BLANK_SIZE;
  const store = createEditorStore(createEditorState(blankDoc(firstSize, "#ffffff", {})));
  const assets = new Map<string, DrawableImage>();
  const { dispatch, getState } = store;
  let started = false;
  let pendingLoads = 0;
  let latestPick = 0;
  let typingTimer: ReturnType<typeof setTimeout> | undefined;

  /** Shows the loading note while waiting. Tells the user about a failure and returns null. */
  async function load(request: Promise<LoadedImage>): Promise<LoadedImage | null> {
    pendingLoads++;
    dispatch({ type: "set-loading", loading: true });
    try {
      return await request;
    } catch (error) {
      reportProblem(error);
      return null;
    } finally {
      pendingLoads--;
      if (pendingLoads === 0) dispatch({ type: "set-loading", loading: false });
    }
  }

  /** Loads the main picture. Also returns null when a newer pick has replaced this one. */
  async function loadMain(request: Promise<LoadedImage>): Promise<LoadedImage | null> {
    const pick = ++latestPick;
    const loaded = await load(request);
    return pick === latestPick ? loaded : null;
  }

  async function openTemplate(template: Template, fresh: boolean): Promise<boolean> {
    const loaded = await loadMain(loadImageUrl(templateUrl(template)));
    if (!loaded) return false;
    const assetId = `template:${template.slug}`;
    assets.set(assetId, loaded.image);
    // Before the change below, so the shelf reads the new list when it re-renders.
    if (!fresh) rememberTemplate(template.slug);
    dispatch({ type: "load", doc: docFromTemplate(template, assetId, sizeOf(loaded), readTextStyle()), fresh });
    return true;
  }

  function placeImage(assetId: string, natural: Size, label: string, share: number) {
    const doc = currentDoc(getState());
    const page = pageRect(doc);
    const layer: ImageLayer = {
      id: newId("image"),
      type: "image",
      assetId,
      label,
      box: findFreeSpot(newImageSize(natural, page, share), doc.layers, page),
      rotation: 0,
      opacity: 1,
      flipX: false,
    };
    dispatch({ type: "add-layer", layer });
    showSettings(layer.id);
  }

  function showSettings(id: string) {
    const layer = currentDoc(getState()).layers.find((l) => l.id === id);
    if (!layer) return;
    flushSync(() => dispatch({ type: "set-tool", tool: layer.type === "text" ? "text" : "stickers" }));
    document.getElementById(settingsId(id))?.scrollIntoView({ block: "nearest" });
  }

  function focusTextField(id: string) {
    document.getElementById(textFieldId(id))?.focus();
  }

  return {
    store,
    assets,
    dispatch,

    commitSoon(gesture) {
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => {
        if (getState().history.gesture === gesture) dispatch({ type: "commit" });
      }, TYPING_PAUSE_MS);
    },

    async start(search) {
      if (started) return;
      started = true;
      const slug = new URLSearchParams(search).get("template");
      const template = TEMPLATES.find((t) => t.slug === slug) ?? FIRST_TEMPLATE;
      if (template && (await openTemplate(template, true))) return;
      // Nothing loaded and nothing else picked meanwhile: a blank canvas beats an empty screen.
      if (latestPick <= 1) {
        dispatch({ type: "load", doc: blankDoc(BLANK_SIZE, "#ffffff", readTextStyle()), fresh: true });
      }
    },

    async pickTemplate(template) {
      await openTemplate(template, false);
    },

    async startFromPicture(file) {
      const loaded = await loadMain(loadImageFile(file));
      if (!loaded) return;
      const assetId = newId("picture");
      assets.set(assetId, loaded.image);
      dispatch({ type: "load", doc: docFromPicture(fileName(file), assetId, sizeOf(loaded), readTextStyle()) });
    },

    startBlank(size, color) {
      latestPick++;
      dispatch({ type: "load", doc: blankDoc(size, color, readTextStyle()) });
    },

    addText() {
      const doc = currentDoc(getState());
      const existing = textLayers(doc);
      const id = newId("text");
      // Match the other words on this picture, if there are any.
      const style = existing.at(-1)?.style ?? startingStyle(readTextStyle());
      const box = findFreeSpot(newTextSize(doc), doc.layers, pageRect(doc));
      flushSync(() => dispatch({ type: "add-layer", layer: { id, type: "text", text: "", box, rotation: 0, style } }));
      focusTextField(id);
    },

    async addSticker(sticker) {
      const loaded = await load(loadImageUrl(`/stickers/${sticker.id}.svg`));
      if (!loaded) return;
      const assetId = `sticker:${sticker.id}`;
      assets.set(assetId, loaded.image);
      placeImage(assetId, { w: sticker.width, h: sticker.height }, `${sticker.name} sticker`, 0.3);
    },

    async addPicture(file) {
      const loaded = await load(loadImageFile(file));
      if (!loaded) return;
      const assetId = newId("picture");
      assets.set(assetId, loaded.image);
      const name = safeName(fileName(file)).replaceAll("-", " ");
      placeImage(assetId, sizeOf(loaded), fileName(file) ? `Picture ${name}` : "Your picture", 0.5);
    },

    styleText(id, patch, gesture) {
      dispatch({ type: "set-text-style", id, patch, gesture });
      rememberTextStyle(patch);
    },

    shareStyle(id) {
      dispatch({ type: "share-text-style", id });
      const source = textLayers(currentDoc(getState())).find((layer) => layer.id === id);
      if (source) rememberTextStyle(source.style);
    },

    editText(id) {
      flushSync(() => {
        dispatch({ type: "set-tool", tool: "text" });
        dispatch({ type: "select", id });
      });
      focusTextField(id);
    },

    showSettings,

    removeLayer(id) {
      flushSync(() => dispatch({ type: "remove-layer", id }));
      // The button that was pressed went away with its layer: keep the keyboard focus close by.
      if (document.activeElement === document.body) {
        document.querySelector<HTMLElement>("[role='tab'][data-state='active']")?.focus({ preventScroll: true });
      }
    },

    finishCrop(apply) {
      const { crop } = getState();
      if (!crop) return;
      flushSync(() => {
        if (apply) dispatch({ type: "crop-picture", rect: crop.rect });
        dispatch({ type: "set-crop", crop: null });
      });
      document.getElementById(CROP_BUTTON_ID)?.focus({ preventScroll: true });
    },

    makePng() {
      const state = getState();
      return exportPng(currentDoc(state), assets, { originalResolution: state.originalSize });
    },
  };
}

/** One editor for the life of the page, opened on the picture the address asks for. */
export function useMemeEditor(): MemeEditorApi {
  const [editor] = useState(createMemeEditor);
  useEffect(() => {
    void editor.start(window.location.search);
  }, [editor]);
  return editor;
}
