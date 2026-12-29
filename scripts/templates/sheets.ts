/**
 * pnpm templates:sheets [--new]
 *
 * Draws contact sheets of the library in the order the site shows it, so the
 * whole collection can be looked over in a few pictures. --new draws only the
 * templates without a category.
 */
import fs from "node:fs";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { sortBySimilarity, uncategorized } from "../../src/library/categories";
import { templateFile } from "../../src/library/rules";
import { libraryPaths, readCategories, readTemplates } from "./lib";

const COLUMNS = 5;
const ROWS = 4;
const THUMB = 240;
const GAP = 12;
const CAPTION = 56;
const CELL = { width: THUMB + GAP, height: THUMB + CAPTION + GAP };

/** Slugs have no spaces, so long ones are split at a dash. */
function captionLines(text: string): string[] {
  const limit = 32;
  if (text.length <= limit) return [text];
  const cut = text.lastIndexOf("-", limit) + 1 || limit;
  return [text.slice(0, cut), text.slice(cut)];
}

function caption(number: number, slug: string, category: string): Buffer {
  const lines = [...captionLines(`${number}. ${slug}`), `[${category}]`];
  // Slugs and ids only hold letters, digits and dashes, so there is nothing to escape.
  const text = lines.map((line, i) => `<text x="0" y="${14 + i * 17}">${line}</text>`).join("");
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${THUMB}" height="${CAPTION}" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="#111">${text}</svg>`,
  );
}

async function main() {
  const flags = process.argv.slice(2);
  const unknown = flags.filter((flag) => flag !== "--new");
  if (unknown.length) throw new Error(`Unknown option ${unknown.join(" ")}. The only option is --new.`);

  const paths = libraryPaths();
  const templates = readTemplates(paths);
  const categories = readCategories(paths);
  const waiting = uncategorized(templates, categories);
  const chosen = flags.includes("--new") ? waiting : sortBySimilarity(templates, categories);
  const categoryOf = new Map(categories.flatMap(({ id, templates: slugs }) => slugs.map((slug) => [slug, id] as const)));

  const folder = path.join(paths.root, "node_modules/.cache/template-sheets");
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder, { recursive: true });

  console.log(`${templates.length} templates, ${categories.length} categories, ${waiting.length} templates without a category.`);

  const perSheet = COLUMNS * ROWS;
  for (let start = 0; start < chosen.length; start += perSheet) {
    const page = chosen.slice(start, start + perSheet);
    const layers = await Promise.all(
      page.map(async (template, i): Promise<OverlayOptions[]> => {
        const left = GAP + (i % COLUMNS) * CELL.width;
        const top = GAP + Math.floor(i / COLUMNS) * CELL.height;
        const thumb = await sharp(path.join(paths.thumbs, templateFile(template)))
          .resize({ width: THUMB, height: THUMB, fit: "contain", background: "#ddd" })
          .toBuffer();
        return [
          { input: thumb, left, top },
          { input: caption(start + i + 1, template.slug, categoryOf.get(template.slug) ?? "none"), left, top: top + THUMB + 4 },
        ];
      }),
    );
    const file = path.join(folder, `sheet-${String(start / perSheet + 1).padStart(2, "0")}.png`);
    await sharp({
      create: {
        width: GAP + COLUMNS * CELL.width,
        height: GAP + Math.ceil(page.length / COLUMNS) * CELL.height,
        channels: 3,
        background: "#fff",
      },
    })
      .composite(layers.flat())
      .png()
      .toFile(file);
    console.log(`  ${start + 1}-${start + page.length}  ${file}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
