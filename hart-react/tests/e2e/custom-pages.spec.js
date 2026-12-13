import { expect, test } from "@playwright/test";
import { contrast, installHelpers, KIT, open } from "./helpers";

const CUSTOM = [
  "rates",
  "hours",
  "rentals",
  "snow-school",
  "events",
  "contact",
  "about",
  "memorial-park",
];

test.describe("custom inner pages in the browser (AC-017f)", () => {
  for (const key of CUSTOM) {
    test(`${key}`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      for (const width of [320, 375, 768, 1440]) {
        await open(page, `/${key}`, width);
        await expect(page.locator(".interior.is-custom")).toHaveCount(1);
        const visitor = { hours: ".conditions", about: ".club-visit", events: ".hill-calendar", "snow-school": ".lesson-match" };
        await expect(page.locator(visitor[key] || ".page-custom")).toBeVisible();
        const [scroll, inner] = await page.evaluate(() => [
          document.documentElement.scrollWidth,
          innerWidth,
        ]);
        expect(scroll, `overflow at ${width}`).toBeLessThanOrEqual(inner);
        if (width === 375 || width === 1440) {
          expect(await contrast(page), `contrast at ${width}`).toEqual({
            violations: [],
            incomplete: [],
            low: [],
          });
        }
      }
      await installHelpers(page);
      const links = await page.evaluate(() => {
        const { ground, visible } = window.__hart;
        return [...document.querySelectorAll(".page-custom a")]
          .filter(visible)
          .filter((a) => !a.matches(".btn, .visit-card"))
          .map((a) => ({
            color: getComputedStyle(a).color,
            ground: ground(a),
          }));
      });
      for (const l of links) {
        if ([KIT.snow, KIT.frost].includes(l.ground))
          expect(l.color).toBe(KIT.deep);
      }
      const h2 = await page.$$eval(".page-custom h2:not(.cta-panel h2)", (els) =>
        els.map((el) => [
          getComputedStyle(el).fontFamily.replace(/["']/g, ""),
          getComputedStyle(el).fontWeight,
        ]),
      );
      const display = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--display-weight").trim(),
      );
      // Pages without an h2 in their content (hours, contact) have none to check.
      // A sentence set as a heading inside a booking panel is text, not a headline.
      for (const [family, weight] of h2) {
        expect(family.startsWith("Gabarito")).toBe(true);
        expect(weight).toBe(display);
      }
      expect(errors).toEqual([]);
    });
  }
  test("the sizing-guide anchor scrolls into view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/rentals#sizing-guide");
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(() => {
      const h = document.getElementById("sizing-guide");
      if (!h) return false;
      const r = h.getBoundingClientRect();
      return r.top > -2 && r.top < innerHeight;
    });
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });
});
