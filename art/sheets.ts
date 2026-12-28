/**
 * Contact sheets for checking the art by eye.
 *   tsx art/sheets.ts <out dir> [slug or sticker id ...]
 * Writes templates-N.png, boxes-N.png (text boxes drawn on) and stickers.png.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { render, scenes } from "./build";

const out = process.argv[2];
if (!out) throw new Error("Give an output folder");
mkdirSync(out, { recursive: true });
const only = process.argv.slice(3);
const root = join(import.meta.dirname, "..");

async function grid(cells: { img: Buffer; w: number; h: number }[], cols: number, cell: number, file: string, bg = "#8d93a8") {
  const rows = Math.ceil(cells.length / cols);
  const gap = 14;
  await sharp({ create: { width: cols * (cell + gap) + gap, height: rows * (cell + gap) + gap, channels: 3, background: bg } })
    .composite(
      cells.map((c, i) => ({
        input: c.img,
        left: Math.round(gap + (i % cols) * (cell + gap) + (cell - c.w) / 2),
        top: Math.round(gap + Math.floor(i / cols) * (cell + gap) + (cell - c.h) / 2),
      })),
    )
    .png()
    .toFile(join(out, file));
}

async function raster(svg: string, cell: number) {
  const { data, info } = await sharp(Buffer.from(svg)).resize(cell, cell, { fit: "inside" }).png().toBuffer({ resolveWithObject: true });
  return { img: data, w: info.width, h: info.height };
}

async function main() {
  const list = scenes.filter((s) => !only.length || only.includes(s.slug));
  const per = only.length ? 4 : 9;
  const cols = only.length ? 2 : 3;
  const cell = only.length ? 760 : 520;
  for (let i = 0; i < list.length; i += per) {
    const part = list.slice(i, i + per);
    const n = i / per + 1;
    await grid(await Promise.all(part.map((s) => raster(render(s), cell))), cols, cell, `templates-${n}.png`);
    const boxed = part.map((s) => {
      const marks = s.boxes
        .map(([x, y, w, h, style, r]) => `<g transform="rotate(${r ?? 0} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${style?.color ? "#2a6fdb" : "#d63cc0"}" fill-opacity=".22" stroke="${style?.color ? "#2a6fdb" : "#d63cc0"}" stroke-width="5"/></g>`)
        .join("");
      return render(s).replace("</svg>", `${marks}</svg>`);
    });
    await grid(await Promise.all(boxed.map((s) => raster(s, cell))), cols, cell, `boxes-${n}.png`);
  }
  if (!only.length) {
    await grid(await Promise.all(list.map((s) => raster(render(s), 240))), 6, 240, "small.png");
    const data = join(root, "src/data/stickers.json");
    const stickers: { id: string }[] = existsSync(data) ? JSON.parse(readFileSync(data, "utf8")) : [];
    if (stickers.length) {
      const imgs = await Promise.all(stickers.map((s) => raster(readFileSync(join(root, `public/stickers/${s.id}.svg`), "utf8"), 190)));
      await grid(imgs, 7, 190, "stickers-white.png", "#ffffff");
      await grid(imgs, 7, 190, "stickers-dark.png", "#1c1b1f");
    }
  }
}

void main();
