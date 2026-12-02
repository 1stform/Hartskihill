import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { open } from "./helpers";

const ROUTES = ["/", "/rates.html", "/reciprocals.html", "/all-pages.html", "/hours.html", "/news/welcome-jess.html"];
const summarise = (results) =>
  results.map((r) => ({ id: r.id, nodes: r.nodes.map((n) => n.target.join(" ") + " " + (n.any[0]?.message || "")) }));

test.describe("colour contrast (AC-005c)", () => {
  for (const path of ROUTES) {
    for (const width of [375, 1440]) {
      test(`${path} at ${width}px, menus closed`, async ({ page }) => {
        await open(page, path, width);
        const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
        expect(summarise(results.violations)).toEqual([]);
        expect(summarise(results.incomplete)).toEqual([]);
      });
    }
    test(`${path} at 1440px, dropdown open (header scope)`, async ({ page }) => {
      await open(page, path, 1440);
      await page.click('.nav-trigger:has-text("Plan your visit")');
      const results = await new AxeBuilder({ page }).include("header").withRules(["color-contrast"]).analyze();
      expect(summarise(results.violations)).toEqual([]);
      expect(summarise(results.incomplete)).toEqual([]);
    });
    test(`${path} at 375px, mobile menu open (header scope)`, async ({ page }) => {
      await open(page, path, 375);
      await page.click(".mobile-switch");
      const results = await new AxeBuilder({ page }).include("header").withRules(["color-contrast"]).analyze();
      expect(summarise(results.violations)).toEqual([]);
      expect(summarise(results.incomplete)).toEqual([]);
    });
  }
});
