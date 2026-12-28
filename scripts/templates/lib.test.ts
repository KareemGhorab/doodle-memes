import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp, { type Sharp } from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Template } from "../../src/engine/types";
import {
  LIMITS,
  defaultBoxes,
  nameFromFile,
  slugify,
  templateFile,
  templateProblems,
  uniqueSlug,
} from "../../src/library/rules";
import {
  detailsForInboxFile,
  encodeImage,
  importImage,
  libraryPaths,
  libraryProblems,
  parseSidecar,
  readLibraryFiles,
  type LibraryFiles,
  type LibraryPaths,
} from "./lib";

function template(overrides: Partial<Template> = {}): Template {
  return {
    slug: "sleepy-dog",
    name: "Sleepy dog",
    width: 1200,
    height: 800,
    tags: ["dog", "tired"],
    kind: "photo",
    boxes: defaultBoxes(),
    license: "CC0-1.0",
    source: "https://example.org/dog",
    credit: "Someone, 1901",
    ...overrides,
  };
}

function filesFor(...templates: Template[]): LibraryFiles {
  const facts = (entry: Template) => [templateFile(entry), { width: entry.width, height: entry.height, bytes: 1000 }] as const;
  return { images: new Map(templates.map(facts)), thumbs: new Map(templates.map(facts)), strays: [] };
}

describe("names and slugs", () => {
  it("turns file names into readable names", () => {
    expect(nameFromFile("grumpy-otter.jpg")).toBe("Grumpy otter");
    expect(nameFromFile("/some/where/tired__office worker.v2.PNG")).toBe("Tired office worker.v2");
    expect(nameFromFile("---.png")).toBe("Untitled template");
  });

  it("makes plain slugs", () => {
    expect(slugify("Grumpy otter")).toBe("grumpy-otter");
    expect(slugify("  Café, déjà vu!  ")).toBe("cafe-deja-vu");
    expect(slugify("The cat's plan")).toBe("the-cats-plan");
    expect(slugify("قطة")).toBe("");
    expect(slugify("word ".repeat(40))).toMatch(/^word(-word)+$/);
    expect(slugify("word ".repeat(40)).length).toBeLessThanOrEqual(60);
  });

  it("adds a number when a slug is taken", () => {
    expect(uniqueSlug("Otter", new Set())).toBe("otter");
    expect(uniqueSlug("Otter", new Set(["otter"]))).toBe("otter-2");
    expect(uniqueSlug("Otter", new Set(["otter", "otter-2"]))).toBe("otter-3");
    expect(uniqueSlug("قطة", new Set(["template"]))).toBe("template-2");
  });
});

describe("default boxes", () => {
  it("gives a top and a bottom box inside the picture", () => {
    const [top, bottom, ...rest] = defaultBoxes();
    expect(rest).toHaveLength(0);
    expect(top.y + top.h).toBeLessThan(0.5);
    expect(bottom.y).toBeGreaterThan(0.5);
    expect(templateProblems(template())).toEqual([]);
  });

  it("returns fresh objects every time", () => {
    defaultBoxes()[0].x = 9;
    expect(defaultBoxes()[0].x).not.toBe(9);
  });
});

describe("templateProblems", () => {
  const problems = (overrides: Partial<Template>) => templateProblems(template(overrides)).join(" | ");

  it("rejects boxes that leave the picture or have no size", () => {
    expect(problems({ boxes: [{ x: 0.5, y: 0, w: 0.6, h: 0.2 }] })).toContain("text box 1 goes outside");
    expect(problems({ boxes: [{ x: -0.1, y: 0, w: 0.6, h: 0.2 }] })).toContain("goes outside");
    expect(problems({ boxes: [{ x: 0, y: 0, w: 0, h: 0.2 }] })).toContain("no size");
    expect(problems({ boxes: [{ x: 0, y: 0, w: Number.NaN, h: 0.2 }] })).toContain("needs numbers");
    expect(problems({ boxes: [] })).toContain("at least one text box");
  });

  it("accepts boxes that touch the edges despite rounding", () => {
    expect(problems({ boxes: [{ x: 0.1, y: 0.7, w: 0.9, h: 0.3 }] })).toBe("");
  });

  it("checks licences and sources", () => {
    expect(problems({ license: "CC-BY-4.0" as Template["license"] })).toContain("isn't allowed");
    expect(problems({ source: "" })).toContain("needs the web page it came from");
    expect(problems({ source: "javascript:alert(1)" })).toContain("needs the web page");
    expect(problems({ kind: "doodle", license: "MIT", source: "" })).toBe("");
    expect(problems({ kind: "custom", license: "owner-supplied", source: "", credit: "" })).toBe("");
  });

  it("checks slugs", () => {
    expect(problems({ slug: "Not A Slug" })).toContain("slug should be");
    expect(problems({ slug: "../up" })).toContain("slug should be");
  });
});

describe("libraryProblems", () => {
  it("is quiet when everything matches", () => {
    const entry = template();
    expect(libraryProblems([entry], filesFor(entry))).toEqual([]);
  });

  it("reports repeated slugs, missing files, wrong sizes and orphans", () => {
    const entry = template();
    expect(libraryProblems([entry, entry], filesFor(entry)).join()).toContain("used more than once");
    expect(libraryProblems([entry], filesFor()).join()).toContain("sleepy-dog.webp is missing");
    expect(libraryProblems([{ ...entry, width: 900 }], filesFor(entry)).join()).toContain("the file is 1200 x 800");
    expect(libraryProblems([], filesFor(entry))).toHaveLength(2);
    expect(libraryProblems([], { ...filesFor(), strays: ["public/templates/a.jpg"] }).join()).toContain("doesn't belong");
  });

  it("knows which entries are JPEGs", () => {
    const entry = template({ ext: "jpg" });
    expect(libraryProblems([entry], filesFor(entry))).toEqual([]);
    expect(libraryProblems([entry], filesFor(template())).join()).toContain("sleepy-dog.jpg is missing");
  });

  it("enforces the count and size limits", () => {
    const many = Array.from({ length: LIMITS.maxTemplates + 1 }, (_, i) => template({ slug: `t-${i}` }));
    expect(libraryProblems(many, filesFor(...many)).join()).toContain("The limit is 500");
    const entry = template();
    const files = filesFor(entry);
    const heavy = new Map([[templateFile(entry), { width: 1200, height: 800, bytes: LIMITS.maxTotalBytes + 1 }]]);
    expect(libraryProblems([entry], { ...files, images: heavy }).join()).toContain("The limit is 80.0 MB");
  });
});

describe("sidecar files", () => {
  it("fills in the custom defaults", () => {
    expect(detailsForInboxFile("grumpy-otter.jpg", {})).toMatchObject({
      name: "Grumpy otter",
      kind: "custom",
      license: "owner-supplied",
    });
    expect(detailsForInboxFile("a.jpg", parseSidecar('{"name":"Big mood","tags":["mood"]}'))).toMatchObject({
      name: "Big mood",
      tags: ["mood"],
    });
  });

  it("explains what is wrong", () => {
    expect(() => parseSidecar("{oops")).toThrow("isn't valid JSON");
    expect(() => parseSidecar("[]")).toThrow("one object");
    expect(() => parseSidecar('{"licence":"MIT"}')).toThrow("unknown fields: licence");
    expect(() => parseSidecar('{"name":3}')).toThrow("name in the .json file should be text");
  });
});

describe("importing pictures", () => {
  let paths: LibraryPaths;
  const picture = (width: number, height: number, background = "#c33") =>
    sharp({ create: { width, height, channels: 3, background } }).png();

  beforeEach(() => {
    paths = libraryPaths(fs.mkdtempSync(path.join(os.tmpdir(), "templates-")));
    fs.mkdirSync(paths.inbox, { recursive: true });
  });
  afterEach(() => fs.rmSync(paths.root, { recursive: true, force: true }));

  const put = async (name: string, image: Sharp) => {
    const file = path.join(paths.inbox, name);
    fs.writeFileSync(file, await image.toBuffer());
    return file;
  };

  it("shrinks big pictures and leaves small ones alone", async () => {
    const big = await encodeImage(await picture(3000, 1500).jpeg().toBuffer());
    expect([big.width, big.height]).toEqual([1200, 600]);
    const small = await encodeImage(await picture(300, 200).png().toBuffer());
    expect([small.width, small.height]).toEqual([300, 200]);
    const thumb = await sharp(small.thumb).metadata();
    expect([thumb.width, thumb.height, thumb.format]).toEqual([240, 160, "webp"]);
  });

  it("applies the camera rotation and drops metadata", async () => {
    const turned = await picture(400, 200).jpeg().withMetadata({ orientation: 6 }).toBuffer();
    const { image, width, height } = await encodeImage(turned);
    expect([width, height]).toEqual([200, 400]);
    const meta = await sharp(image).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
  });

  it("draws vector files at full size", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><path d="M0 0h60v40H0z"/></svg>');
    const { width, height } = await encodeImage(svg, { vector: true });
    expect([width, height]).toEqual([1200, 800]);
  });

  // Just big enough to miss the size limit at full quality, so only a few slow encodes are needed.
  it("lowers the quality of heavy pictures", { timeout: 20_000 }, async () => {
    const noise = await sharp({
      create: { width: 560, height: 560, channels: 3, background: "#777", noise: { type: "gaussian", mean: 128, sigma: 60 } },
    })
      .png()
      .toBuffer();
    const { quality, image } = await encodeImage(noise);
    expect(quality).toBeLessThan(78);
    expect(image.byteLength).toBeLessThanOrEqual(LIMITS.fileBytes);
  });

  it("adds, renames on collision and recognises the same picture", async () => {
    const templates: Template[] = [];
    const red = await put("otter.png", picture(300, 200));
    const blue = await put("Otter.jpg", picture(300, 200, "#33c").jpeg());
    const details = detailsForInboxFile("otter.png", {});

    const first = await importImage(red, details, templates, paths);
    expect([first.status, first.template.slug]).toEqual(["added", "otter"]);
    const again = await importImage(red, details, templates, paths);
    expect([again.status, again.template.slug]).toEqual(["unchanged", "otter"]);
    const other = await importImage(blue, details, templates, paths);
    expect([other.status, other.template.slug]).toEqual(["added", "otter-2"]);

    expect(templates).toHaveLength(2);
    expect(libraryProblems(templates, await readLibraryFiles(paths))).toEqual([]);
  });

  it("writes nothing when the details are wrong", async () => {
    const file = await put("otter.png", picture(300, 200));
    const templates: Template[] = [];
    const details = detailsForInboxFile("otter.png", { license: "CC0-1.0", boxes: [{ x: 0, y: 0, w: 2, h: 1 }] });
    await expect(importImage(file, details, templates, paths)).rejects.toThrow("goes outside");
    expect(templates).toEqual([]);
    expect(fs.existsSync(path.join(paths.images, "otter.webp"))).toBe(false);
  });

  it("refuses files that aren't pictures", async () => {
    const file = path.join(paths.inbox, "fake.jpg");
    fs.writeFileSync(file, "<html>not a picture</html>");
    await expect(importImage(file, detailsForInboxFile("fake.jpg", {}), [], paths)).rejects.toThrow();
  });
});
