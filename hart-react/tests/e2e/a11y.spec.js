import { expect, test } from "@playwright/test";
import { contrast, open, settled } from "./helpers";

const ROUTES = ["/", "/rates", "/reciprocals", "/all-pages", "/hours", "/news/welcome-jess"];
const clean = { violations: [], incomplete: [], low: [] };

test.describe("colour contrast (AC-005c)", () => {
  for (const path of ROUTES) {
    for (const width of [375, 1440]) {
      test(`${path} at ${width}px, menus closed`, async ({ page }) => {
        await open(page, path, width);
        expect(await contrast(page)).toEqual(clean);
      });
    }
    test(`${path} at 1440px, The club's panel open (header scope)`, async ({ page }) => {
      await open(page, path, 1440);
      await page.locator(".nav__item:has(.nav__menu)").hover();
      await settled(page);
      await expect(page.locator(".nav__menu a").first()).toBeVisible();
      expect(await contrast(page, "header")).toEqual(clean);
    });
    test(`${path} at 375px, phone menu open (header scope)`, async ({ page }) => {
      await open(page, path, 375);
      await page.click(".nav__toggle");
      await settled(page);
      await expect(page.locator("header.nav")).toHaveClass(/is-open/);
      expect(await contrast(page, "header")).toEqual(clean);
    });
  }
});
