import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import type { Template } from "../../src/engine/types";
import { templateProblems } from "../../src/library/rules";
import { TEMPLATES, openEditor } from "./helpers";

const PHOTO = path.join(__dirname, "fixtures/photo.png");

/** Stands in for GitHub, so no test can ever change the real repo. */
async function fakeGitHub(page: Page, { canPush = true } = {}) {
  const sent = { blobs: [] as Buffer[], tree: [] as { path: string; content?: string }[], moved: false };
  await page.route("https://api.github.com/**", async (route) => {
    const request = route.request();
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    const reply = (json: unknown) => route.fulfill({ json, headers });
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const call = `${request.method()} ${new URL(request.url()).pathname.replace("/repos/KareemGhorab/doodle-memes", "")}`;
    if (call === "GET ") return reply({ permissions: { push: canPush } });
    if (call === "GET /git/ref/heads/main") return reply({ object: { sha: "head" } });
    if (call === "GET /git/commits/head") return reply({ tree: { sha: "tree" } });
    if (call === "GET /contents/src/data/templates.json") return reply(TEMPLATES);
    if (call === "GET /git/trees/tree") return reply({ tree: [] });
    if (call === "POST /git/blobs") {
      sent.blobs.push(Buffer.from(request.postDataJSON().content, "base64"));
      return reply({ sha: `blob-${sent.blobs.length}` });
    }
    if (call === "POST /git/trees") {
      sent.tree = request.postDataJSON().tree;
      return reply({ sha: "new-tree" });
    }
    if (call === "POST /git/commits") return reply({ sha: "new-commit" });
    if (call === "PATCH /git/refs/heads/main") {
      sent.moved = true;
      return reply({});
    }
    return route.abort();
  });
  return sent;
}

async function unlock(page: Page) {
  await page.goto("/upload");
  await page.getByTestId("github-key").fill("test-key");
  await page.getByTestId("unlock").click();
}

test("the owner adds a picture and it goes to the repo ready to use", async ({ page }) => {
  const sent = await fakeGitHub(page);
  await unlock(page);
  await page.getByTestId("new-template-files").setInputFiles(PHOTO);
  const card = page.getByTestId("new-template");
  await expect(card).toHaveCount(1);
  await expect(page.getByTestId("new-template-name")).toHaveValue("Photo");

  await page.getByTestId("new-template-name").fill("");
  await expect(page.getByTestId("publish-templates")).toBeDisabled();
  await page.getByTestId("new-template-name").fill("نظرة غضب");
  await page.getByTestId("new-template-tags").fill("egyptian، angry, angry");
  await page.getByRole("combobox", { name: "Text boxes" }).click();
  await page.getByRole("option", { name: "Bottom", exact: true }).click();
  await page.getByTestId("publish-templates").click();
  await expect(page.getByTestId("upload-done")).toContainText("Added نظرة غضب.");
  await expect(card).toHaveCount(0);

  expect(sent.moved).toBe(true);
  const list = JSON.parse(sent.tree.find((file) => file.path === "src/data/templates.json")!.content!) as Template[];
  expect(list).toHaveLength(TEMPLATES.length + 1);
  const entry = list.at(-1)!;
  expect(templateProblems(entry)).toEqual([]);
  expect(entry).toMatchObject({ name: "نظرة غضب", tags: ["egyptian", "angry"], kind: "custom", license: "owner-supplied" });
  expect(entry.boxes).toHaveLength(1);

  // The file type in the list has to be the real one: Safari writes JPEGs.
  const [image, thumb] = await Promise.all(sent.blobs.map((blob) => sharp(blob).metadata()));
  expect(image.format).toBe(entry.ext ? "jpeg" : "webp");
  expect([image.width, image.height]).toEqual([entry.width, entry.height]);
  expect(Math.max(thumb.width!, thumb.height!)).toBeLessThanOrEqual(240);
});

test("the key opens the page on this device until it is forgotten", async ({ page }) => {
  await fakeGitHub(page);
  await openEditor(page);
  const link = page.getByRole("link", { name: "Add templates" });
  await expect(link).toHaveCount(0);

  await unlock(page);
  await expect(page.getByRole("button", { name: "Choose pictures" })).toBeVisible();
  await page.goto("/");
  await link.click();
  await page.getByRole("button", { name: "Forget the key on this device" }).click();
  await expect(page.getByTestId("github-key")).toBeVisible();
  await page.goto("/");
  await expect(page.getByTestId("stage-canvas")).toBeVisible();
  await expect(link).toHaveCount(0);
});

test("the owner can add a template from the empty list", async ({ page }) => {
  test.skip(TEMPLATES.length > 0, "Needs an empty library");
  await fakeGitHub(page);
  await openEditor(page);
  const add = page.getByTestId("add-missing-template");
  await expect(page.getByText("No templates yet")).toBeVisible();
  await expect(add).toHaveCount(0);

  await unlock(page);
  await expect(page.getByRole("button", { name: "Choose pictures" })).toBeVisible();
  await page.goto("/");
  await add.click();
  await expect(page.getByRole("button", { name: "Choose pictures" })).toBeVisible();
});

test("the owner can add a template that a search didn't find", async ({ page }) => {
  test.skip(TEMPLATES.length === 0, "Needs a template");
  await fakeGitHub(page);
  await openEditor(page);
  const add = page.getByTestId("add-missing-template");
  await page.getByTestId("template-search").fill("zzyzx & otter");
  await expect(page.getByText("Nothing here by that name")).toBeVisible();
  await expect(add).toHaveCount(0);

  await unlock(page);
  await expect(page.getByRole("button", { name: "Choose pictures" })).toBeVisible();
  await page.goto("/");
  await page.getByTestId("template-search").fill(TEMPLATES[0].name);
  await expect(page.getByTestId(`template-${TEMPLATES[0].slug}`)).toBeVisible();
  await expect(add).toHaveCount(0);
  await page.getByTestId("template-search").fill("zzyzx & otter");
  await add.click();
  await page.getByTestId("new-template-files").setInputFiles([PHOTO, PHOTO]);
  await expect(page.getByTestId("new-template-name").nth(0)).toHaveValue("Zzyzx & otter");
  await expect(page.getByTestId("new-template-name").nth(1)).toHaveValue("Photo");
});

test("a stranger's key is refused", async ({ page }) => {
  await fakeGitHub(page, { canPush: false });
  await unlock(page);
  await expect(page.locator("main").getByRole("alert")).toContainText("can't change the doodle-memes repo");
  await expect(page.getByRole("button", { name: "Choose pictures" })).toHaveCount(0);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the upload page is accessible and fits a phone in ${colorScheme}`, async ({ page }) => {
    await fakeGitHub(page);
    // Without this the scan can catch a button halfway through fading in.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((theme) => localStorage.setItem("theme", theme), colorScheme);
    await page.setViewportSize({ width: 375, height: 812 });
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    };
    await page.goto("/upload");
    await expect(page.getByTestId("github-key")).toBeVisible();
    await check();
    await unlock(page);
    await page.getByTestId("new-template-files").setInputFiles(PHOTO);
    await expect(page.getByTestId("new-template")).toBeVisible();
    await check();
  });
}

test("search engines are told to stay away from every page and picture", async ({ page }) => {
  for (const address of ["/", "/upload"]) {
    await page.goto(address);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex.*nofollow.*noimageindex/);
  }
});
