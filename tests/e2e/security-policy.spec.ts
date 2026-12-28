import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { downloadPng, openEditor } from "./helpers";

// The local server doesn't send the headers Vercel will, so add them here.
const config = JSON.parse(readFileSync(path.join(__dirname, "../../vercel.json"), "utf8")) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
};
const policy = config.headers[0].headers.find((h) => h.key === "Content-Security-Policy")!.value;

test("works under the live site's content security policy", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": policy } });
  });

  await openEditor(page);
  await page.getByTestId("text-input-0").fill("Allowed");
  await page.getByTestId("tab-stickers").click();
  await page.locator('[data-testid^="sticker-"]').first().click();
  await page.getByTestId("tab-picture").click();
  await page.getByTestId("upload-input").setInputFiles(path.join(__dirname, "fixtures/photo.png"));
  const png = await downloadPng(page);
  expect(png.width).toBeGreaterThan(200);
  expect(problems).toEqual([]);
});
