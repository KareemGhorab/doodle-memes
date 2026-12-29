/**
 * Draws the mark and everything made from it:
 *   public/logo.svg, src/app/icon.svg, src/app/apple-icon.png,
 *   src/app/opengraph-image.png and its alt text.
 *   tsx art/brand.ts
 * The share image is set in Cabin Sketch and Neucha with the local Playwright
 * Chromium, because sharp cannot read woff2 fonts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { Art, C, rect } from "./lib/hand";

const root = join(import.meta.dirname, "..");

/** An uneven square on a 64 grid, so it feels drawn and not stamped. */
const TILE =
  "M17 3.6C27 2.8 38 3 47.5 3.8 56.5 4.6 60.4 9 60.8 17.5 61.2 27 61.3 37 60.6 47 60 56 55.5 60.3 47 60.7 37 61.2 27 61.1 17 60.5 8 60 3.8 55.5 3.4 47 2.9 37 3 27 3.5 17 4 8.5 8.5 4.3 17 3.6Z";
/** One pen line that is both a scribble and an m. */
const SCRIBBLE =
  "M12.5 44C16 36 18.5 26 20.5 20.5 22 29 21.5 37 22 44 24.5 35 28 25 32.5 20.5 34 28 33 37 33.5 44 36 35 40 25 44.5 20.5 45.5 28 43 37 45 42 46.3 45 49.5 44 52 40";

/** The mark. `bleed` fills the whole square, for icons that get their corners cut by the system. */
function markSvg(size: number, bleed = false): string {
  const back = bleed ? "M0 0h64v64H0z" : TILE;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><path fill="${C.butter}" d="${back}"/><path fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="${SCRIBBLE}"/></svg>\n`;
}

const font = (file: string) => readFileSync(join(root, "node_modules/@fontsource", file)).toString("base64");

async function shareImage() {
  const a = new Art(1200, 630, "doodle-memes-share");
  a.bg(C.white);
  a.curve([[454, 394], [660, 382], [1040, 388], [730, 400], [540, 408]], { w: 10, color: C.red, taper: 0.3 });
  a.ink(rect(22, 22, 1156, 586, 26), { closed: true, w: 12 });

  const logo = markSvg(270);
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:"Cabin Sketch";font-weight:700;src:url(data:font/woff2;base64,${font("cabin-sketch/files/cabin-sketch-latin-700-normal.woff2")}) format("woff2")}
    @font-face{font-family:"Neucha";src:url(data:font/woff2;base64,${font("neucha/files/neucha-latin-400-normal.woff2")}) format("woff2")}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;color:${C.ink}}
    svg{position:absolute;left:0;top:0}
    .logo svg{left:130px;top:180px}
    h1{position:absolute;left:448px;top:208px;margin:0;font:700 98px/1 "Cabin Sketch";white-space:nowrap}
    p{position:absolute;left:452px;top:318px;margin:0;font:44px/1.2 Neucha;white-space:nowrap}
  </style>${a.svg()}<div class="logo">${logo}</div><h1>Doodle Memes</h1><p>Make a meme, copy it, done.</p>`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const shot = await page.screenshot({ type: "png" });
  await browser.close();
  await sharp(shot).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(join(root, "src/app/opengraph-image.png"));
  writeFileSync(
    join(root, "src/app/opengraph-image.alt.txt"),
    "Doodle Memes. Make a meme, copy it, done. The logo is a black pen scribble in the shape of an M on a yellow square.\n",
  );
}

async function main() {
  writeFileSync(join(root, "public/logo.svg"), markSvg(64));
  writeFileSync(join(root, "src/app/icon.svg"), markSvg(64));
  await sharp(Buffer.from(markSvg(180, true))).flatten({ background: C.butter }).png().toFile(join(root, "src/app/apple-icon.png"));
  await shareImage();
  console.log("mark, icons and share image drawn");
}

void main();
