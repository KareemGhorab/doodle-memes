import { describe, expect, it } from "vitest";
import { pageRect, pictureSize, type MemeDoc } from "@/engine";
import { putStroke } from "./layers";
import { cropPicture, flipPicture, rotatePicture, setSpacing } from "./picture";
import { imageLayer, textLayer, wideDoc } from "./test-doc";
import { centreOf } from "./transform";

const withLayers = (...layers: MemeDoc["layers"]): MemeDoc => ({ ...wideDoc(), layers });

describe("rotatePicture", () => {
  it("swaps the sides and keeps the relative place and size of layers", () => {
    const image = imageLayer("a", { box: { x: 260, y: 55, w: 80, h: 40 } });
    const turned = rotatePicture(withLayers(image), "right");
    expect(pictureSize(turned.picture)).toEqual({ w: 300, h: 600 });
    const { box } = turned.layers[0];
    expect([box.w, box.h]).toEqual([80, 40]);
    expect(centreOf(box)).toEqual({ x: 150, y: 150 });
  });

  it("moves layers back inside", () => {
    const image = imageLayer("a", { box: { x: 0, y: 260, w: 80, h: 40 } });
    const { box } = rotatePicture(withLayers(image), "left").layers[0];
    expect(box.x).toBe(0);
    expect(box.y + box.h).toBeLessThanOrEqual(600);
  });

  it("trims a text box that is wider than the new picture", () => {
    const wide = textLayer("t", { box: { x: 24, y: 10, w: 552, h: 60 } });
    expect(rotatePicture(withLayers(wide), "right").layers[0].box).toMatchObject({ x: 0, w: 300, h: 60 });
  });

  it("returns to the same picture after four turns, crop and flips included", () => {
    const start = cropPicture(flipPicture(wideDoc(), "x"), { x: 0.1, y: 0.2, w: 0.5, h: 0.25 });
    let doc = start;
    for (let i = 0; i < 4; i++) doc = rotatePicture(doc, "right");
    expect(doc.picture.rotation).toBe(0);
    expect(doc.picture.flipX).toBe(true);
    expect(doc.picture.crop!.x).toBeCloseTo(0.1);
    expect(doc.picture.crop!.y).toBeCloseTo(0.2);
    const back = rotatePicture(rotatePicture(start, "right"), "left").picture;
    expect(back.crop!.x).toBeCloseTo(0.1);
    expect(back.crop!.h).toBeCloseTo(0.25);
  });

  it("turns what is on screen, so a flip swaps axis", () => {
    const { picture } = rotatePicture(flipPicture(wideDoc(), "x"), "right");
    expect(picture).toMatchObject({ rotation: 90, flipX: false, flipY: true });
  });

  it("moves the crop with the picture", () => {
    const { crop } = rotatePicture(cropPicture(wideDoc(), { x: 0, y: 0, w: 0.5, h: 0.25 }), "right").picture;
    // The top-left part ends up top-right.
    expect(crop).toEqual({ x: 0.75, y: 0, w: 0.25, h: 0.5 });
  });
});

describe("cropPicture", () => {
  it("keeps layers on the same part of the picture", () => {
    const doc = withLayers(imageLayer("a", { box: { x: 200, y: 100, w: 80, h: 40 } }));
    const cropped = cropPicture(doc, { x: 0.25, y: 0.1, w: 0.5, h: 0.5 });
    expect(cropped.layers[0].box).toEqual({ x: 50, y: 70, w: 80, h: 40 });
    expect(cropPicture(cropped, null).layers[0].box).toEqual({ x: 200, y: 100, w: 80, h: 40 });
  });

  it("moves the drawing too", () => {
    const doc = putStroke(wideDoc(), { mode: "draw", color: "#000000", width: 4, points: [300, 150] }, false);
    const layer = cropPicture(doc, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }).layers[0];
    expect(layer.type === "draw" && layer.strokes[0].points).toEqual([0, 0]);
  });

  it("leaves a caption in the spacing", () => {
    const caption = textLayer("t", { box: { x: 100, y: -55, w: 200, h: 50 } });
    const doc = setSpacing(withLayers(caption), { top: 0.2 });
    const cropped = cropPicture(doc, { x: 0, y: 0.5, w: 1, h: 0.5 });
    const { box } = cropped.layers[0];
    expect(centreOf(box).y).toBeLessThan(0);
    expect(centreOf(box).y).toBeGreaterThan(pageRect(cropped).y);
  });

  it("treats the whole picture as no crop, and no change as no change", () => {
    const doc = wideDoc();
    expect(cropPicture(doc, { x: 0, y: 0, w: 1, h: 1 })).toBe(doc);
  });
});
