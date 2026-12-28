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
import { blob, CAST, drawFace } from "./lib/cast";
import { Art, C, poly, rect, rotate, spline, type P } from "./lib/hand";
import { ground } from "./lib/props";

const root = join(import.meta.dirname, "..");

/** Dollop with a red pencil, drawn big and simple so it survives 32 px. */
function mark(a: Art) {
  const body = spline(CAST.dollop.pts.map(([u, v]) => [112 + u * 206, 232 + v * 200] as P), true);
  a.pen = 15;
  for (const [x, dx, h] of [[84, -14, 26], [102, 3, 34], [122, 20, 27]]) a.curve([[x, 38], [x + dx * 0.4, 38 - h * 0.55], [x + dx, 38 - h]], { w: 11, taper: 0.4 });
  a.shape(body, { fill: C.butter, slip: 1 });
  drawFace(a, 106, 116, 27, 37, { eyes: "open", mouth: "laugh", look: [0.5, 0.2], blush: false }, C.butter);
  // Pencil, tip up.
  const R = (p: P[]) => rotate(p, 14, [206, 160]);
  a.shape(R(poly([[186, 96], [226, 96], [226, 236], [186, 236]], 5)), { fill: C.red, w: 12, slip: 1 });
  a.shape(R(poly([[185, 98], [206, 44], [227, 98]], 4)), { fill: C.kraft, w: 12, grain: false, slip: 1 });
  a.paint(R([[198, 66], [206, 44], [214, 66]]), C.ink, { wob: 0 });
  a.ink([[150, 190], [176, 186], [194, 172]], { w: 13, taper: 0.1 });
}

/** The mark, centred in a square with a white edge for dark backgrounds. */
function markSvg(size: number, edge: number): string {
  const a = new Art(256, 256, "doodle-memes-mark");
  mark(a);
  const { svg, width, height } = a.cutout(edge);
  const side = Math.max(width, height);
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const x = Math.round((side - width) / 2);
  const y = Math.round((side - height) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${size || side}" height="${size || side}"><g transform="translate(${x} ${y})">${inner}</g></svg>\n`;
}

const font = (file: string) => readFileSync(join(root, "node_modules/@fontsource", file)).toString("base64");

async function shareImage() {
  const a = new Art(1200, 630, "doodle-memes-share");
  a.bg(C.white);
  a.patch(620, 556, 540, 30, C.paper);
  ground(a, 552, 70, 1130);
  blob(a, "twill", { x: 660, y: 552, h: 170, face: { eyes: "half", mouth: "smirk" } });
  blob(a, "lump", { x: 810, y: 552, h: 112, face: { eyes: "squint", mouth: "yell", brows: "angry" } });
  blob(a, "nib", { x: 958, y: 552, h: 140, turn: 0.2, face: { eyes: "wide", mouth: "grit", look: [0.6, 0] } });
  blob(a, "crumb", { x: 1070, y: 552, h: 88, face: { eyes: "happy", mouth: "laugh" } });
  a.curve([[512, 284], [720, 272], [1100, 278], [790, 290], [600, 298]], { w: 10, color: C.red, taper: 0.3 });
  a.ink(rect(22, 22, 1156, 586, 26), { closed: true, w: 12 });

  const logo = markSvg(372, 0);
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:"Cabin Sketch";font-weight:700;src:url(data:font/woff2;base64,${font("cabin-sketch/files/cabin-sketch-latin-700-normal.woff2")}) format("woff2")}
    @font-face{font-family:"Neucha";src:url(data:font/woff2;base64,${font("neucha/files/neucha-latin-400-normal.woff2")}) format("woff2")}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;color:${C.ink}}
    svg{position:absolute;left:0;top:0}
    .logo svg{left:92px;top:186px}
    h1{position:absolute;left:506px;top:98px;margin:0;font:700 98px/1 "Cabin Sketch";white-space:nowrap}
    p{position:absolute;left:510px;top:208px;margin:0;font:44px/1.2 Neucha;white-space:nowrap}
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
    "Doodle Memes. Make a meme, copy it, done. A smiling yellow blob holds a red pencil next to four small hand-drawn blob friends.\n",
  );
}

async function main() {
  writeFileSync(join(root, "public/logo.svg"), markSvg(0, 7));
  writeFileSync(join(root, "src/app/icon.svg"), markSvg(0, 7));
  const flat = Buffer.from(markSvg(148, 0));
  await sharp({ create: { width: 180, height: 180, channels: 3, background: C.sky } })
    .composite([{ input: await sharp(flat).png().toBuffer(), left: 16, top: 16 }])
    .png()
    .toFile(join(root, "src/app/apple-icon.png"));
  await shareImage();
  console.log("mark, icons and share image drawn");
}

void main();
