import { expect, test } from "@playwright/test";
import { open, WIDTHS } from "./helpers";

// AC-010a also covers 320px, the WCAG 1.4.10 reflow width (D-041).
const REFLOW_WIDTHS = [320, ...WIDTHS];

test.describe("no sideways scrolling (AC-010a)", () => {
  for (const path of ["/", "/rates", "/reciprocals", "/all-pages"]) {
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
      await open(page, "/hours", width);
      await expect(page.locator(".nav__toggle")).toBeVisible();
      await expect(page.locator('.nav__links > .nav__item > a[href="/snow-school"]')).toBeHidden();
      await page.click(".nav__toggle");
      await expect(page.locator('.nav__links > .nav__item > a[href="/snow-school"]')).toBeVisible();
    });
  }
  test("shows the nav at 1440px", async ({ page }) => {
    await open(page, "/hours", 1440);
    await expect(page.locator(".nav__toggle")).toBeHidden();
    await expect(page.locator('.nav__links > .nav__item > a[href="/snow-school"]')).toBeVisible();
  });
  // The home page's own header (D-063) folds the same way.
  for (const width of [375, 768]) {
    test(`the home page uses its menu button at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      const lessons = page.locator('#hh-nav a[href="/snow-school"]');
      await expect(lessons).toBeHidden();
      await page.getByRole("button", { name: "Menu" }).click();
      await expect(lessons).toBeVisible();
      await page.getByRole("button", { name: "Close" }).click();
      await expect(lessons).toBeHidden();
    });
  }
  test("the home page shows its nav at 1440px", async ({ page }) => {
    await open(page, "/", 1440);
    await expect(page.locator(".hh-menu-btn")).toBeHidden();
    await expect(page.locator('#hh-nav a[href="/snow-school"]')).toBeVisible();
    await expect(page.locator("header.nav")).toBeHidden();
  });
});
