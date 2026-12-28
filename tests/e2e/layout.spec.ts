import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openEditor } from "./helpers";

for (const width of [375, 768, 1280]) {
  test(`fits a ${width}px wide screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openEditor(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByTestId("copy-meme")).toBeInViewport();
    await expect(page.getByTestId("download-meme")).toBeInViewport();
    await expect(page.getByTestId("stage-canvas")).toBeInViewport();
  });
}

for (const theme of ["light", "dark"]) {
  test(`has no accessibility violations in ${theme} mode`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    await openEditor(page);
    for (const tab of ["text", "stickers", "draw", "picture"]) {
      await page.getByTestId(`tab-${tab}`).click();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(violations.map((v) => `${tab}: ${v.id} ${v.nodes[0].target}`)).toEqual([]);
    }
  });
}

test("a meme can be made with the keyboard alone", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to buttons when a system setting is on");
  await openEditor(page);
  await page.getByTestId("text-input-0").focus();
  await page.keyboard.type("No mouse needed");
  const reached = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
  expect(reached).toBe("text-input-0");

  const layer = page.getByTestId("layer-0");
  await layer.focus();
  const before = (await layer.boundingBox())!;
  await page.keyboard.press("Shift+ArrowDown");
  await expect.poll(async () => (await layer.boundingBox())!.y).toBeGreaterThan(before.y);
});
