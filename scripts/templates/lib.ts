/**
 * Shared code for the template scripts. Everything that writes to
 * public/templates goes through importImage() so each picture gets the same
 * size limits, quality steps and metadata stripping, wherever it came from.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { Template, TemplateBox, TemplateLicense } from "../../src/engine/types";
import type { TemplateCategory } from "../../src/library/categories";
import {
  LIMITS,
  defaultBoxes,
  formatBytes,
  nameFromFile,
  slugify,
  templateFile,
  templateProblems,
  templatesJson,
  uniqueSlug,
} from "../../src/library/rules";

const QUALITY_STEPS = [78, 72, 66, 60, 54, 48, 42];
const THUMB_QUALITY = 72;

export const IMAGE_EXTENSIONS: readonly string[] = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"];

/* ---------- where things live ---------- */

export interface LibraryPaths {
  root: string;
  inbox: string;
  images: string;
  thumbs: string;
  data: string;
  categories: string;
  credits: string;
}

export function libraryPaths(root = process.cwd()): LibraryPaths {
  const images = path.join(root, "public/templates");
  return {
    root,
    inbox: path.join(root, "templates/inbox"),
    images,
    thumbs: path.join(images, "thumbs"),
    data: path.join(root, "src/data/templates.json"),
    categories: path.join(root, "src/data/categories.json"),
    credits: path.join(root, "CREDITS.md"),
  };
}

export function readTemplates(paths: LibraryPaths): Template[] {
  if (!fs.existsSync(paths.data)) return [];
  const parsed: unknown = JSON.parse(fs.readFileSync(paths.data, "utf8"));
  if (!Array.isArray(parsed)) throw new Error(`${paths.data} should hold a list of templates.`);
  return parsed as Template[];
}

export function readCategories(paths: LibraryPaths): TemplateCategory[] {
  if (!fs.existsSync(paths.categories)) return [];
  const parsed: unknown = JSON.parse(fs.readFileSync(paths.categories, "utf8"));
  if (!Array.isArray(parsed)) throw new Error(`${paths.categories} should hold a list of categories.`);
  return parsed as TemplateCategory[];
}

/** One template per line block, written in one go so a crash can't leave half a file. */
export function writeTemplates(paths: LibraryPaths, templates: Template[]): void {
  fs.mkdirSync(path.dirname(paths.data), { recursive: true });
  const temp = `${paths.data}.${process.pid}.tmp`;
  fs.writeFileSync(temp, templatesJson(templates));
  fs.renameSync(temp, paths.data);
}

export interface FileFacts {
  width: number;
  height: number;
  bytes: number;
}

/** What is on disk: file name to its size. */
export interface LibraryFiles {
  images: ReadonlyMap<string, FileFacts>;
  thumbs: ReadonlyMap<string, FileFacts>;
  /** Anything else found in the two folders. */
  strays: readonly string[];
}

/** Every problem in the library, as sentences a person can act on. */
export function libraryProblems(templates: Template[], files: LibraryFiles): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const expected = new Set(templates.map(templateFile));

  for (const template of templates) {
    const label = template.slug || template.name || "(entry without a slug)";
    for (const problem of templateProblems(template)) problems.push(`${label}: ${problem}.`);
    if (seen.has(template.slug)) problems.push(`${label}: slug is used more than once.`);
    seen.add(template.slug);

    const file = templateFile(template);
    const image = files.images.get(file);
    if (!image) problems.push(`${label}: public/templates/${file} is missing.`);
    else if (image.width !== template.width || image.height !== template.height) {
      problems.push(
        `${label}: templates.json says ${template.width} x ${template.height} but the file is ${image.width} x ${image.height}.`,
      );
    }
    if (!files.thumbs.has(file)) problems.push(`${label}: public/templates/thumbs/${file} is missing.`);
  }

  for (const file of files.images.keys()) {
    if (!expected.has(file)) problems.push(`public/templates/${file} isn't in templates.json.`);
  }
  for (const file of files.thumbs.keys()) {
    if (!expected.has(file)) problems.push(`public/templates/thumbs/${file} isn't in templates.json.`);
  }
  for (const stray of files.strays) problems.push(`${stray} doesn't belong in public/templates.`);

  if (templates.length > LIMITS.maxTemplates) {
    problems.push(`There are ${templates.length} templates. The limit is ${LIMITS.maxTemplates}.`);
  }
  const total = totalBytes(files);
  if (total > LIMITS.maxTotalBytes) {
    problems.push(`public/templates is ${formatBytes(total)}. The limit is ${formatBytes(LIMITS.maxTotalBytes)}.`);
  }
  return problems;
}

export function totalBytes(files: LibraryFiles): number {
  let total = 0;
  for (const facts of [...files.images.values(), ...files.thumbs.values()]) total += facts.bytes;
  return total;
}

async function scanFolder(folder: string, root: string, strays: string[]): Promise<Map<string, FileFacts>> {
  const found = new Map<string, FileFacts>();
  if (!fs.existsSync(folder)) return found;
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "thumbs") strays.push(path.relative(root, file));
      continue;
    }
    if (entry.name === ".gitkeep" || entry.name === ".DS_Store") continue;
    if (![".webp", ".jpg"].includes(path.extname(entry.name))) {
      strays.push(path.relative(root, file));
      continue;
    }
    const { width = 0, height = 0 } = await sharp(file, { limitInputPixels: LIMITS.inputPixels })
      .metadata()
      .catch(() => ({ width: 0, height: 0 }));
    found.set(entry.name, { width, height, bytes: fs.statSync(file).size });
  }
  return found;
}

export async function readLibraryFiles(paths: LibraryPaths): Promise<LibraryFiles> {
  const strays: string[] = [];
  const images = await scanFolder(paths.images, paths.root, strays);
  const thumbs = await scanFolder(paths.thumbs, paths.root, strays);
  return { images, thumbs, strays };
}

/* ---------- pictures ---------- */

export interface EncodedImage {
  image: Buffer;
  thumb: Buffer;
  width: number;
  height: number;
  quality: number;
}

/**
 * Turns any supported picture into the template file and its thumb. Applies the
 * camera's rotation, drops all metadata, puts see-through areas on white.
 */
export async function encodeImage(input: Buffer, options: { vector?: boolean } = {}): Promise<EncodedImage> {
  const base = { limitInputPixels: LIMITS.inputPixels, failOn: "error" as const };
  let density: number | undefined;
  if (options.vector) {
    // Drawings have no pixels of their own, so render them at the full size.
    const { width = 0, height = 0 } = await sharp(input, base).metadata();
    const long = Math.max(width, height);
    if (!long) throw new Error("the drawing has no size");
    density = Math.min(2400, Math.max(1, (72 * LIMITS.longEdge) / long));
  }

  // Lossless, so stepping the quality down always starts from clean pixels.
  const { data: pixels, info } = await sharp(input, { ...base, density })
    .autoOrient()
    .flatten({ background: "#ffffff" })
    .resize({
      width: LIMITS.longEdge,
      height: LIMITS.longEdge,
      fit: "inside",
      withoutEnlargement: !options.vector,
    })
    .toColourspace("srgb")
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true });

  let image = Buffer.alloc(0) as Buffer;
  let quality = QUALITY_STEPS[0];
  for (quality of QUALITY_STEPS) {
    image = await sharp(pixels).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    if (image.byteLength <= LIMITS.fileBytes) break;
  }

  const thumb = await sharp(pixels)
    .resize({ width: LIMITS.thumbEdge, height: LIMITS.thumbEdge, fit: "inside", withoutEnlargement: true })
    .webp({ quality: THUMB_QUALITY, effort: 6 })
    .toBuffer();

  return { image, thumb, width: info.width, height: info.height, quality };
}

/** Everything about an entry that the picture itself can't tell us. */
export interface TemplateDetails {
  name: string;
  slug?: string;
  tags?: string[];
  boxes?: TemplateBox[];
  kind: Template["kind"];
  license: TemplateLicense;
  source?: string;
  credit?: string;
}

export interface ImportResult {
  status: "added" | "replaced" | "unchanged";
  template: Template;
  bytes: number;
  quality: number;
}

/**
 * Adds one picture to the library and to the given list.
 * With replace, an entry with the same slug is overwritten in place. Without it,
 * a taken slug gets a number, unless the very same picture is already there.
 */
export async function importImage(
  file: string,
  details: TemplateDetails,
  templates: Template[],
  paths: LibraryPaths,
  options: { replace?: boolean } = {},
): Promise<ImportResult> {
  const vector = path.extname(file).toLowerCase() === ".svg";
  const encoded = await encodeImage(fs.readFileSync(file), { vector });
  const wanted = slugify(details.slug ?? details.name) || "template";
  const bytes = encoded.image.byteLength + encoded.thumb.byteLength;

  if (!options.replace) {
    const twin = templates.find((entry) => {
      if (entry.slug !== wanted && !new RegExp(`^${wanted}-\\d+$`).test(entry.slug)) return false;
      const existing = path.join(paths.images, templateFile(entry));
      return fs.existsSync(existing) && fs.readFileSync(existing).equals(encoded.image);
    });
    if (twin) return { status: "unchanged", template: twin, bytes, quality: encoded.quality };
  }

  const slug = options.replace ? wanted : uniqueSlug(wanted, new Set(templates.map((entry) => entry.slug)));
  const template: Template = {
    slug,
    name: details.name.trim(),
    width: encoded.width,
    height: encoded.height,
    tags: details.tags ?? [],
    kind: details.kind,
    boxes: details.boxes ?? defaultBoxes(),
    license: details.license,
    source: details.source ?? "",
    credit: details.credit ?? "",
  };
  const problems = templateProblems(template);
  if (problems.length) throw new Error(problems.join("; "));

  fs.mkdirSync(paths.thumbs, { recursive: true });
  fs.writeFileSync(path.join(paths.images, templateFile(template)), encoded.image);
  fs.writeFileSync(path.join(paths.thumbs, templateFile(template)), encoded.thumb);

  const index = templates.findIndex((entry) => entry.slug === slug);
  if (index >= 0) templates[index] = template;
  else templates.push(template);
  return { status: index >= 0 ? "replaced" : "added", template, bytes, quality: encoded.quality };
}

/* ---------- the note next to a picture ---------- */

/** Optional "<same name>.json" next to an inbox picture. */
export type Sidecar = Partial<Pick<Template, "name" | "tags" | "boxes" | "license" | "source" | "credit">>;

const SIDECAR_KEYS = ["name", "tags", "boxes", "license", "source", "credit"] as const;

export function parseSidecar(text: string): Sidecar {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("the .json file next to it isn't valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("the .json file next to it should hold one object");
  }
  const unknownKeys = Object.keys(parsed).filter((key) => !(SIDECAR_KEYS as readonly string[]).includes(key));
  if (unknownKeys.length) {
    throw new Error(`the .json file has unknown fields: ${unknownKeys.join(", ")} (use ${SIDECAR_KEYS.join(", ")})`);
  }
  const { name, source, credit } = parsed as Record<string, unknown>;
  for (const [key, value] of Object.entries({ name, source, credit })) {
    if (value !== undefined && typeof value !== "string") throw new Error(`${key} in the .json file should be text`);
  }
  return parsed as Sidecar;
}

export function detailsForInboxFile(file: string, sidecar: Sidecar): TemplateDetails {
  return {
    name: sidecar.name ?? nameFromFile(file),
    tags: sidecar.tags,
    boxes: sidecar.boxes,
    kind: "custom",
    license: sidecar.license ?? "owner-supplied",
    source: sidecar.source,
    credit: sidecar.credit,
  };
}
