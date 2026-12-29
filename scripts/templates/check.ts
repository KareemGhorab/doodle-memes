/** pnpm templates:check: fails when the library and its files don't agree. */
import { categoryProblems, uncategorized } from "../../src/library/categories";
import { formatBytes } from "../../src/library/rules";
import { libraryPaths, libraryProblems, readCategories, readLibraryFiles, readTemplates, totalBytes } from "./lib";

async function main() {
  const paths = libraryPaths();
  const templates = readTemplates(paths);
  const files = await readLibraryFiles(paths);
  const categories = readCategories(paths);
  const problems = [...libraryProblems(templates, files), ...categoryProblems(categories, templates)];

  if (problems.length) {
    console.error(`${problems.length} ${problems.length === 1 ? "problem" : "problems"} in the template library:`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
    return;
  }

  const kinds = new Map<string, number>();
  for (const { kind } of templates) kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  const summary = [...kinds].map(([kind, count]) => `${count} ${kind}`).join(", ");
  console.log(`${templates.length} templates are fine${summary ? ` (${summary})` : ""}. Total size ${formatBytes(totalBytes(files))}.`);
  const waiting = uncategorized(templates, categories).length;
  console.log(`${categories.length} categories, ${waiting} templates without one.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
