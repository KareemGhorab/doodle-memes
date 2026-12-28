/**
 * pnpm exec tsx scripts/templates/import-doodles.ts
 *
 * Turns art/templates/*.svg into templates, using art/templates/manifest.json
 * for names, tags and text boxes. Safe to run again: drawings that already have
 * an entry are updated in place.
 */
import fs from "node:fs";
import path from "node:path";
import type { TemplateBox } from "../../src/engine/types";
import { formatBytes } from "../../src/library/rules";
import { importImage, libraryPaths, readTemplates, writeTemplates } from "./lib";

interface Drawing {
  slug: string;
  name: string;
  tags: string[];
  boxes: TemplateBox[];
}

async function main() {
  const paths = libraryPaths();
  const folder = path.join(paths.root, "art/templates");
  const manifest = path.join(folder, "manifest.json");
  if (!fs.existsSync(manifest)) throw new Error("art/templates/manifest.json isn't there yet.");
  const drawings = JSON.parse(fs.readFileSync(manifest, "utf8")) as Drawing[];

  const templates = readTemplates(paths);
  const failures: string[] = [];
  let bytes = 0;
  let done = 0;
  for (const drawing of drawings) {
    try {
      const clash = templates.find((entry) => entry.slug === drawing.slug && entry.kind !== "doodle");
      if (clash) throw new Error(`the slug is already used by a ${clash.kind} template`);
      const result = await importImage(
        path.join(folder, `${drawing.slug}.svg`),
        { ...drawing, kind: "doodle", license: "MIT", source: "", credit: "Doodle Memes" },
        templates,
        paths,
        { replace: true },
      );
      bytes += result.bytes;
      done += 1;
      console.log(`  ${result.status.padEnd(9)}${result.template.slug} (${result.template.width} x ${result.template.height})`);
    } catch (error) {
      failures.push(`${drawing.slug}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  writeTemplates(paths, templates);
  console.log(`${done} drawings imported (${formatBytes(bytes)}), ${failures.length} failed.`);
  for (const failure of failures) console.error(`  failed   ${failure}`);
  if (failures.length) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
