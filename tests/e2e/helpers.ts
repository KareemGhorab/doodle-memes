import { readFile } from "node:fs/promises";
import { expect, type Page } from "@playwright/test";
import sharp from "sharp";
import templates from "../../src/data/templates.json" with { type: "json" };
import type { Template } from "../../src/engine/types";

export const TEMPLATES = templates as Template[];

export async function openEditor(page: Page, slug = TEMPLATES[0].slug) {
  await page.goto(`/?template=${slug}`);
  await expect(page.getByTestId("stage-canvas")).toBeVisible();
  await expect(page.getByTestId("text-input-0")).toBeVisible();
}

/** Clicks Download and returns the PNG as raw RGBA pixels. */
export async function downloadPng(page: Page) {
  const pending = page.waitForEvent("download");
  await page.getByTestId("download-meme").click();
  const download = await pending;
  const bytes = await readFile(await download.path());
  const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { name: download.suggestedFilename(), data, width: info.width, height: info.height };
}

/** Share of pixels that differ clearly between two same-sized images. */
export function changedShare(
  a: { data: Buffer; width: number; height: number },
  b: { data: Buffer; width: number; height: number },
) {
  expect([b.width, b.height]).toEqual([a.width, a.height]);
  let changed = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const delta =
      Math.abs(a.data[i] - b.data[i]) +
      Math.abs(a.data[i + 1] - b.data[i + 1]) +
      Math.abs(a.data[i + 2] - b.data[i + 2]);
    if (delta > 60) changed++;
  }
  return changed / (a.width * a.height);
}
