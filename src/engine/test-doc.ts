import { NO_EFFECTS, type MemeDoc, type Picture, type Spacing } from "./types";

/** Minimal document for tests: one picture and no layers. */
export function testDoc(picture: Partial<Picture> = {}, spacing: Partial<Spacing> = {}): MemeDoc {
  return {
    name: "test", templateSlug: null, layers: [],
    picture: {
      assetId: "photo", blankColor: "#ffffff", natural: { w: 1200, h: 800 },
      rotation: 0, flipX: false, flipY: false, crop: null, effects: NO_EFFECTS, ...picture,
    },
    spacing: { top: 0, bottom: 0, color: "#ffffff", ...spacing },
  };
}
