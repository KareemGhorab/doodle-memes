"use client";

import { useEditor, useLayer } from "./editor-context";
import { SliderField } from "./slider-field";

/** Turning a layer without the drag handle, for keyboards and small screens. */
export function RotationField({ id }: { id: string }) {
  const { dispatch } = useEditor();
  const layer = useLayer(id);
  if (!layer) return null;
  return (
    <SliderField
      label="Tilt"
      value={Math.round(layer.rotation)}
      min={-180}
      max={180}
      format={(value) => `${value}°`}
      onChange={(value) =>
        dispatch({ type: "place-layer", id, box: layer.box, rotation: value, gesture: `tilt:${id}` })
      }
      onCommit={() => dispatch({ type: "commit" })}
    />
  );
}
