/**
 * pnpm templates:add [--clear]
 *
 * Imports every picture in templates/inbox. Nothing is moved or deleted unless
 * --clear is passed, and then only pictures that made it into the library.
 */
import fs from "node:fs";
import path from "node:path";
import {
  IMAGE_EXTENSIONS,
  detailsForInboxFile,
  importImage,
  libraryPaths,
  parseSidecar,
  readTemplates,
  writeTemplates,
} from "./lib";
import { LIMITS, formatBytes } from "../../src/library/rules";

async function main() {
  const flags = process.argv.slice(2);
  const unknown = flags.filter((flag) => flag !== "--clear");
  if (unknown.length) throw new Error(`Unknown option ${unknown.join(" ")}. The only option is --clear.`);
  const clear = flags.includes("--clear");

  const paths = libraryPaths();
  fs.mkdirSync(paths.inbox, { recursive: true });
  const names = fs
    .readdirSync(paths.inbox, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const isImage = (name: string) => IMAGE_EXTENSIONS.includes(path.extname(name).toLowerCase());
  const pictures = names.filter(isImage);
  const others = names.filter((name) => !isImage(name) && path.extname(name).toLowerCase() !== ".json");

  if (!pictures.length && !others.length) {
    console.log("templates/inbox is empty. Drop some pictures in there and run this again.");
    return;
  }

  const templates = readTemplates(paths);
  const failures: string[] = [];
  const finished: string[] = [];
  let added = 0;

  for (const name of pictures) {
    const file = path.join(paths.inbox, name);
    const sidecarFile = path.join(paths.inbox, `${path.basename(name, path.extname(name))}.json`);
    const hasSidecar = fs.existsSync(sidecarFile);
    try {
      const sidecar = hasSidecar ? parseSidecar(fs.readFileSync(sidecarFile, "utf8")) : {};
      const { status, template, bytes, quality } = await importImage(
        file,
        detailsForInboxFile(name, sidecar),
        templates,
        paths,
      );
      finished.push(file);
      if (hasSidecar) finished.push(sidecarFile);
      if (status === "unchanged") {
        console.log(`  same     ${name} is already in the library as "${template.name}"`);
        continue;
      }
      added += 1;
      console.log(
        `  added    ${name} -> ${template.slug} ("${template.name}", ${template.width} x ${template.height}, ${formatBytes(bytes)}, quality ${quality})`,
      );
      if (Math.max(template.width, template.height) < LIMITS.smallestEdge) {
        console.log(`           This one is very small, so it may look blurry.`);
      }
    } catch (error) {
      failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  for (const name of others) {
    failures.push(`${name}: this type isn't supported. Save it as a JPG or PNG first.`);
  }

  if (added) writeTemplates(paths, templates);
  if (clear) for (const file of new Set(finished)) fs.rmSync(file, { force: true });

  console.log("");
  console.log(`${added} added, ${pictures.length - added - (failures.length - others.length)} already there, ${failures.length} failed.`);
  console.log(`The library now has ${templates.length} templates.`);
  for (const failure of failures) console.error(`  failed   ${failure}`);
  if (clear) console.log(`Cleared ${new Set(finished).size} files from the inbox.`);
  else if (finished.length) console.log("Your originals are still in templates/inbox. Add --clear to remove imported ones.");
  if (added) console.log("Next: pnpm templates:check, then pnpm templates:credits.");
  if (failures.length) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
