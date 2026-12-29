import path from "node:path";
import { expect, test } from "@playwright/test";
import categories from "../../src/data/categories.json" with { type: "json" };
import { TEMPLATES, changedShare, downloadPng, openEditor } from "./helpers";

const PHOTO = path.join(__dirname, "fixtures/photo.png");

test("loads without errors and shows templates", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.goto("/");
  await expect(page.getByTestId("stage-canvas")).toBeVisible();
  const first = TEMPLATES.at(0);
  await expect(first ? page.getByTestId(`template-${first.slug}`) : page.getByText("No templates yet")).toBeVisible();
  expect(problems).toEqual([]);
});

test("typed text ends up in the downloaded picture", async ({ page }) => {
  // The blank canvas is 4 by 3.
  const { width, height } = TEMPLATES.at(0) ?? { width: 4, height: 3 };
  await openEditor(page);
  const before = await downloadPng(page);
  await page.getByTestId("text-input-0").fill("When the tests pass first time");
  const after = await downloadPng(page);

  expect(after.name).toMatch(/\.png$/);
  expect(after.width / after.height).toBeCloseTo(width / height, 1);
  expect(changedShare(before, after)).toBeGreaterThan(0.002);
});

test("picking another template keeps the typed text", async ({ page }) => {
  test.skip(TEMPLATES.length < 2, "Needs two templates");
  await openEditor(page);
  await page.getByTestId("text-input-0").fill("Still here");
  const next = TEMPLATES[1];
  await page.getByTestId("template-search").fill(next.name);
  await page.getByTestId(`template-${next.slug}`).click();
  await expect(page.getByTestId("text-input-0")).toHaveValue("Still here");
  const png = await downloadPng(page);
  expect(png.width / png.height).toBeCloseTo(next.width / next.height, 1);
});

test("undo, redo and reset", async ({ page }) => {
  await openEditor(page);
  const inputs = page.locator('[data-testid^="text-input-"]');
  const start = await inputs.count();
  await page.getByTestId("add-text").click();
  await expect(inputs).toHaveCount(start + 1);
  await page.getByTestId("undo").click();
  await expect(inputs).toHaveCount(start);
  await page.getByTestId("redo").click();
  await expect(inputs).toHaveCount(start + 1);
  await page.getByTestId("reset").click();
  await expect(inputs).toHaveCount(start);
});

test("dragging a text box moves it", async ({ page }) => {
  await openEditor(page);
  await page.getByTestId("text-input-0").fill("Move me");
  const layer = page.getByTestId("layer-0");
  const from = (await layer.boundingBox())!;
  const x = from.x + from.width / 2;
  const y = from.y + from.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 20, y + 30, { steps: 5 });
  await page.mouse.move(x + 40, y + 60, { steps: 5 });
  await page.mouse.up();
  const to = (await layer.boundingBox())!;
  expect(to.y - from.y).toBeGreaterThan(40);
});

test("uploading a picture uses its shape", async ({ page }) => {
  await openEditor(page);
  await page.getByTestId("tab-picture").click();
  await page.getByTestId("upload-input").setInputFiles(PHOTO);
  await expect
    .poll(async () => {
      const png = await downloadPng(page);
      return Math.round((png.width / png.height) * 100) / 100;
    })
    .toBe(1.6);
});

test("stickers and drawing appear in the download", async ({ page }) => {
  await openEditor(page);
  const plain = await downloadPng(page);

  await page.getByTestId("tab-stickers").click();
  await page.locator('[data-testid^="sticker-"]').first().click();
  await expect(page.locator('[data-testid^="layer-"]').last()).toBeVisible();
  await expect.poll(async () => changedShare(plain, await downloadPng(page))).toBeGreaterThan(0.002);
  const withSticker = await downloadPng(page);

  await page.getByTestId("tab-draw").click();
  const canvas = (await page.getByTestId("stage-canvas").boundingBox())!;
  await page.mouse.move(canvas.x + canvas.width * 0.1, canvas.y + canvas.height * 0.9);
  await page.mouse.down();
  await page.mouse.move(canvas.x + canvas.width * 0.9, canvas.y + canvas.height * 0.85, { steps: 12 });
  await page.mouse.up();
  expect(changedShare(withSticker, await downloadPng(page))).toBeGreaterThan(0.001);
});

test("copy puts a PNG on the clipboard", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium lets a test read the clipboard");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openEditor(page);
  await page.getByTestId("copy-meme").click();
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const items = await navigator.clipboard.read();
        const blob = await items[0]?.getType("image/png").catch(() => null);
        return blob?.size ?? 0;
      }),
    )
    .toBeGreaterThan(5000);
});

test("when copying is blocked the finished meme is still offered", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
  });
  await openEditor(page);
  await page.getByTestId("copy-meme").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("img")).toBeVisible();
  await expect(dialog.getByRole("button", { name: /download/i })).toBeVisible();
});

test("the Egyptian templates have their own filter and take Arabic words", async ({ page }) => {
  const egyptian = TEMPLATES.filter(({ tags }) => tags.includes("egyptian"));
  test.skip(egyptian.length === 0, "Needs an Egyptian template");
  await openEditor(page);
  await page.getByRole("radio", { name: "Egyptian" }).click();
  await expect(page.locator('li > [data-testid^="template-"]')).toHaveCount(egyptian.length);

  const [{ slug }] = egyptian;
  await page.getByTestId(`template-${slug}`).click();
  await expect(page.getByTestId(`template-${slug}`)).toHaveAttribute("aria-pressed", "true");
  await page.getByTestId("text-input-0").fill("كلمتي لا يمكن تنزل الأرض أبدا");
  const png = await downloadPng(page);
  expect(png.name).toBe(`${slug}.png`);
});

test("similar templates are listed together, and each category has a filter", async ({ page }) => {
  test.skip(categories.length === 0, "Needs a category");
  await openEditor(page);
  const thumbs = page.locator('li > [data-testid^="template-"]');
  const listed = () => thumbs.evaluateAll((all) => all.map((thumb) => thumb.getAttribute("data-testid")!.slice(9)));

  const placed = categories.flatMap(({ templates }) => templates);
  await expect(thumbs).toHaveCount(TEMPLATES.length);
  expect((await listed()).slice(0, placed.length)).toEqual(placed);

  for (const { label, templates } of categories) {
    await page.getByRole("radio", { name: label, exact: true }).click();
    await expect(thumbs).toHaveCount(templates.length);
    expect(await listed()).toEqual(templates);
  }
});
