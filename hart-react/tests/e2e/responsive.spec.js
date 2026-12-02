import { expect, test } from "@playwright/test";
import { open, WIDTHS } from "./helpers";

// AC-010a also covers 320px, the WCAG 1.4.10 reflow width (D-041).
const REFLOW_WIDTHS = [320, ...WIDTHS];

test.describe("no sideways scrolling (AC-010a)", () => {
  for (const path of ["/", "/rates.html", "/reciprocals.html", "/all-pages.html"]) {
    for (const width of REFLOW_WIDTHS) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await open(page, path, width);
        const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        expect(scroll).toBeLessThanOrEqual(inner);
      });
    }
  }
});

test.describe("menu button below the breakpoint (AC-010b)", () => {
  for (const width of [375, 768]) {
    test(`uses the menu button at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      await expect(page.locator(".mobile-switch")).toBeVisible();
      await expect(page.locator('#main-nav a[href="/snow-school.html"]')).toBeHidden();
      await page.click(".mobile-switch");
      await expect(page.locator('#main-nav a[href="/snow-school.html"]')).toBeVisible();
    });
  }
  test("shows the nav at 1440px", async ({ page }) => {
    await open(page, "/", 1440);
    await expect(page.locator(".mobile-switch")).toBeHidden();
    await expect(page.locator('#main-nav a[href="/snow-school.html"]')).toBeVisible();
  });
});
