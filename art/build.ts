/**
 * Draws every template to art/templates/<slug>.svg.
 *   tsx art/build.ts             draw the SVGs
 *   tsx art/build.ts --manifest  draw them and write manifest.json too
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Art } from "./lib/hand";
import type { Scene } from "./scenes";
import { setA } from "./templates-a";
import { setB } from "./templates-b";

export const scenes: Scene[] = [...setA, ...setB];

export function render(s: Scene): string {
  const a = new Art(s.w, s.h, s.slug);
  a.bg("#ffffff");
  s.draw(a);
  return a.svg();
}

const frac = (v: number) => Math.round(v * 10000) / 10000;

export const manifest = () =>
  scenes.map((s) => ({
    slug: s.slug,
    name: s.name,
    tags: s.tags,
    boxes: s.boxes.map(([x, y, w, h, style, rotation]) => ({
      x: frac(x / s.w),
      y: frac(y / s.h),
      w: frac(w / s.w),
      h: frac(h / s.h),
      ...(rotation ? { rotation } : {}),
      ...(style ? { style } : {}),
    })),
  }));

if (process.argv[1]?.endsWith("build.ts")) {
  const dir = join(import.meta.dirname, "templates");
  mkdirSync(dir, { recursive: true });
  for (const s of scenes) writeFileSync(join(dir, `${s.slug}.svg`), render(s));
  console.log(`${scenes.length} templates drawn`);
  if (process.argv.includes("--manifest")) {
    writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest(), null, 2) + "\n");
    console.log("manifest.json written");
  }
}
