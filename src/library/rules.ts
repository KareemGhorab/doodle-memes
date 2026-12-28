/**
 * What a template has to look like. Shared by the command line scripts and the
 * upload page, so both add templates that pass pnpm templates:check. Nothing in
 * here may use Node, because the upload page runs in the browser.
 */
import type { Template, TemplateBox, TemplateLicense } from "@/engine/types";

export const LIMITS = {
  /** Longest side of a template, in pixels. Smaller originals keep their size. */
  longEdge: 1200,
  thumbEdge: 240,
  /** Quality goes down in steps until the file fits. */
  fileBytes: 180 * 1024,
  maxTemplates: 500,
  maxTotalBytes: 80 * 1024 * 1024,
  /** Refuses to decode anything larger, so a hostile file can't eat all memory. */
  inputPixels: 120_000_000,
  smallestEdge: 200,
} as const;

export const LICENSES: readonly TemplateLicense[] = ["CC0-1.0", "PDM-1.0", "MIT", "owner-supplied"];
export const KINDS: readonly Template["kind"][] = ["doodle", "art", "photo", "custom"];

/* ---------- files ---------- */

type TemplateFile = Pick<Template, "slug" | "ext">;

/** Name of both the picture and its thumb. */
export const templateFile = ({ slug, ext }: TemplateFile) => `${slug}.${ext ?? "webp"}`;
export const templateUrl = (template: TemplateFile) => `/templates/${templateFile(template)}`;
export const thumbUrl = (template: TemplateFile) => `/templates/thumbs/${templateFile(template)}`;

/** The exact text of src/data/templates.json. */
export const templatesJson = (templates: Template[]) => `${JSON.stringify(templates, null, 2)}\n`;

/* ---------- names ---------- */

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** Names with no Latin letters or digits still need a file name. */
export function uniqueSlug(text: string, taken: ReadonlySet<string>): string {
  const base = slugify(text) || "template";
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** "grumpy-otter.jpg" becomes "Grumpy otter". */
export function nameFromFile(file: string): string {
  const stem = file.replace(/^.*[\\/]/, "").replace(/(.)\.[^.]*$/, "$1");
  const words = stem.normalize("NFC").replace(/[-_\s]+/g, " ").trim();
  if (!words) return "Untitled template";
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/* ---------- text boxes ---------- */

/** One box along the top and one along the bottom, clear of the edges. */
export function defaultBoxes(): TemplateBox[] {
  return [
    { x: 0.03, y: 0.02, w: 0.94, h: 0.2 },
    { x: 0.03, y: 0.78, w: 0.94, h: 0.2 },
  ];
}

const EDGE_SLACK = 1e-6;

function boxProblems(boxes: unknown): string[] {
  if (!Array.isArray(boxes)) return ["boxes should be a list"];
  if (boxes.length === 0) return ["needs at least one text box"];
  const problems: string[] = [];
  boxes.forEach((box: Partial<TemplateBox> | null, index) => {
    const label = `text box ${index + 1}`;
    const sides = [box?.x, box?.y, box?.w, box?.h];
    if (!sides.every((side) => typeof side === "number" && Number.isFinite(side))) {
      problems.push(`${label} needs numbers for x, y, w and h`);
      return;
    }
    const [x, y, w, h] = sides as number[];
    if (w <= 0 || h <= 0) problems.push(`${label} has no size`);
    if (x < 0 || y < 0 || x + w > 1 + EDGE_SLACK || y + h > 1 + EDGE_SLACK) {
      problems.push(`${label} goes outside the picture (values are fractions from 0 to 1)`);
    }
    if (box?.rotation !== undefined && !Number.isFinite(box.rotation)) {
      problems.push(`${label} has a rotation that isn't a number`);
    }
  });
  return problems;
}

/* ---------- validation ---------- */

function isWebAddress(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Problems with one entry on its own, without looking at any files. */
export function templateProblems(template: Template): string[] {
  const problems: string[] = [];
  if (typeof template.slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(template.slug)) {
    problems.push("slug should be lowercase letters, digits and single dashes");
  }
  if (typeof template.name !== "string" || !template.name.trim()) problems.push("has no name");
  if (!Array.isArray(template.tags) || !template.tags.every((tag) => typeof tag === "string" && tag.trim())) {
    problems.push("tags should be a list of words");
  }
  if (!KINDS.includes(template.kind)) problems.push(`kind "${template.kind}" isn't one of ${KINDS.join(", ")}`);
  if (!LICENSES.includes(template.license)) {
    problems.push(`licence "${template.license}" isn't allowed (use ${LICENSES.join(", ")})`);
  }
  const ownWork = template.kind === "custom" || template.license === "MIT";
  if (!ownWork && !isWebAddress(template.source)) problems.push("needs the web page it came from in source");
  else if (template.source && !isWebAddress(template.source)) problems.push("source isn't a web address");
  if (template.kind !== "custom" && !template.credit?.trim()) problems.push("has no credit");
  if (![template.width, template.height].every((side) => Number.isInteger(side) && side > 0)) {
    problems.push("width and height should be whole numbers above 0");
  }
  problems.push(...boxProblems(template.boxes));
  return problems;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
