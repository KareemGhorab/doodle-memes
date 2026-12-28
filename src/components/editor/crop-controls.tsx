"use client";

import { Crop } from "lucide-react";
import { orientedPixels, type Rect } from "@/engine";
import { Button } from "@/components/ui/button";
import { CROP_ASPECTS, fitCrop, fractionRatio, type CropAspect } from "@/state/crop";
import { currentDoc } from "@/state/editor";
import { ChoiceGroup } from "./choice-group";
import { useDoc, useEditor, useEditorState } from "./editor-context";
import { CROP_BUTTON_ID } from "./use-meme-editor";

const WHOLE: Rect = { x: 0, y: 0, w: 1, h: 1 };
const OPTIONS = CROP_ASPECTS.map(({ id, label }) => ({ value: id, label }));

export function CropControls() {
  const { store, dispatch, finishCrop } = useEditor();
  const crop = useEditorState((state) => state.crop);
  const cropped = useDoc((doc) => doc.picture.crop);

  if (!crop) {
    return (
      <Button
        type="button"
        id={CROP_BUTTON_ID}
        variant="outline"
        onClick={() => dispatch({ type: "set-crop", crop: { rect: cropped ?? WHOLE, aspect: "free" } })}
        className="self-start text-base pointer-coarse:h-11"
      >
        <Crop aria-hidden />
        Crop
      </Button>
    );
  }

  const chooseShape = (aspect: CropAspect) => {
    const ratio = fractionRatio(aspect, orientedPixels(currentDoc(store.getState()).picture));
    dispatch({ type: "set-crop", crop: { aspect, rect: fitCrop(crop.rect, ratio) } });
  };
  return (
    <div className="sketch-corners flex flex-col gap-3 border-2 border-dashed p-3">
      <p className="text-base">Drag the frame to choose what to keep.</p>
      <ChoiceGroup label="Crop shape" value={crop.aspect} options={OPTIONS} onChange={chooseShape} />
      <div className="flex gap-2">
        <Button
          type="button"
          onClick={() => finishCrop(true)}
          className="text-base pointer-coarse:h-11"
        >
          Apply crop
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => finishCrop(false)}
          className="text-base pointer-coarse:h-11"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
