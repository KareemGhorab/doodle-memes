/** pnpm templates:credits: writes CREDITS.md from templates.json. */
import fs from "node:fs";
import { creditsMarkdown } from "../../src/library/credits-text";
import { libraryPaths, readTemplates } from "./lib";

const paths = libraryPaths();
const templates = readTemplates(paths);
fs.writeFileSync(paths.credits, creditsMarkdown(templates));
console.log(`Wrote CREDITS.md for ${templates.length} templates.`);
