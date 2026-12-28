import { createCanvas, releaseCanvas } from "./canvas";
import { applyEffects, hasEffects } from "./effects";
import { orientedPixels } from "./geometry";
import type { AssetMap, DrawableImage, Picture, QuarterTurn, Rect } from "./types";

interface CachedPicture { image: DrawableImage | null; key: string; canvas: HTMLCanvasElement }

const CACHE_SIZE = 3;
/** Bigger pictures only occur in exports, which are drawn once. */
const CACHEABLE_PIXELS = 4_000_000;
/** Most recently used last. */
const cache: CachedPicture[] = [];

/** Exact sines and cosines, so quarter turns keep their edges sharp. */
const TURNS: Record<QuarterTurn, [cos: number, sin: number]> = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] };

/** Draws the uncached picture into the area 0, 0, w, h. */
function paintSource(ctx: CanvasRenderingContext2D, picture: Picture, image: DrawableImage | null, w: number, h: number): void {
  if (!image) {
    ctx.fillStyle = picture.blankColor;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const { natural, crop } = picture;
  const oriented = orientedPixels(picture);
  const [cos, sin] = TURNS[picture.rotation];
  ctx.scale(w / (oriented.w * (crop?.w ?? 1)), h / (oriented.h * (crop?.h ?? 1)));
  ctx.translate(oriented.w * (0.5 - (crop?.x ?? 0)), oriented.h * (0.5 - (crop?.y ?? 0)));
  ctx.scale(picture.flipX ? -1 : 1, picture.flipY ? -1 : 1);
  ctx.transform(cos, sin, -sin, cos, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, -natural.w / 2, -natural.h / 2, natural.w, natural.h);
}

/**
 * Draws the picture into `dest` (whole output pixels). Effects run on at most
 * effectPixels pixels and are scaled by scale, the output pixels per doc unit.
 */
export function drawPicture(
  ctx: CanvasRenderingContext2D, picture: Picture, assets: AssetMap, dest: Rect, scale: number, effectPixels: number,
): void {
  const image = picture.assetId === null ? null : assets.get(picture.assetId);
  if (image === undefined || dest.w < 1 || dest.h < 1) return;
  const active = hasEffects(picture.effects);

  if (!active && (!image || dest.w * dest.h > CACHEABLE_PIXELS)) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(dest.x, dest.y, dest.w, dest.h);
    ctx.clip();
    ctx.translate(dest.x, dest.y);
    paintSource(ctx, picture, image, dest.w, dest.h);
    ctx.restore();
    return;
  }

  const shrink = active ? Math.min(1, Math.sqrt(effectPixels / (dest.w * dest.h))) : 1;
  const w = Math.max(1, Math.round(dest.w * shrink));
  const h = Math.max(1, Math.round(dest.h * shrink));
  const { blankColor, natural, rotation, flipX, flipY, crop, effects } = picture;
  const key = JSON.stringify([w, h, natural, rotation, flipX, flipY, crop, effects, image ? null : blankColor]);

  const found = cache.findIndex((entry) => entry.image === image && entry.key === key);
  let entry: CachedPicture;
  if (found >= 0) {
    [entry] = cache.splice(found, 1);
  } else {
    const work = createCanvas(w, h);
    paintSource(work, picture, image, w, h);
    if (active) {
      const pixels = work.getImageData(0, 0, w, h);
      pixels.data.set(applyEffects(pixels, effects, scale * shrink).data);
      work.putImageData(pixels, 0, 0);
    }
    entry = { image, key, canvas: work.canvas };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(entry.canvas, dest.x, dest.y, dest.w, dest.h);

  if (w * h > CACHEABLE_PIXELS) {
    releaseCanvas(entry.canvas);
    return;
  }
  cache.push(entry);
  if (cache.length > CACHE_SIZE) releaseCanvas(cache.splice(0, 1)[0].canvas);
}
