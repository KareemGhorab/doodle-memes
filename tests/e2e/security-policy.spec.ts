import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { downloadPng, openEditor } from "./helpers";

// The local server doesn't send the headers Vercel will, so add them here.
const config = JSON.parse(readFileSync(path.join(__dirname, "../../vercel.json"), "utf8")) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
};
const headerForAll = (key: string) => config.headers[0].headers.find((h) => h.key === key)!.value;
const policy = headerForAll("Content-Security-Policy");

test("the live site sends the no-index header with everything, pictures included", () => {
  expect(config.headers[0].source).toBe("/(.*)");
  expect(headerForAll("X-Robots-Tag")).toBe("noindex, nofollow, noimageindex");
});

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

  // The upload page is the only one that talks to another site.
  await page.route("https://api.github.com/**", (route) =>
    route.fulfill({
      json: { permissions: { push: true } },
      headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" },
    }),
  );
  await page.goto("/upload");
  await page.getByTestId("github-key").fill("test-key");
  await page.getByTestId("unlock").click();
  await expect(page.getByRole("button", { name: "Choose pictures" })).toBeVisible();
  expect(problems).toEqual([]);
});
