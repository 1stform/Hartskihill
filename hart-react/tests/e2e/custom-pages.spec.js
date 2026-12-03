import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { installHelpers, KIT, open } from "./helpers";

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
        await expect(page.locator(".page-custom")).toHaveCount(1);
        const [scroll, inner] = await page.evaluate(() => [
          document.documentElement.scrollWidth,
          innerWidth,
        ]);
        expect(scroll, `overflow at ${width}`).toBeLessThanOrEqual(inner);
        if (width === 375 || width === 1440) {
          const axe = await new AxeBuilder({ page })
            .withRules(["color-contrast"])
            .analyze();
          expect(
            axe.violations.map((v) => v.id),
            `axe violations at ${width}`,
          ).toEqual([]);
          expect(
            axe.incomplete.map((v) => v.nodes.map((n) => n.target.join(" "))),
            `axe incomplete at ${width}`,
          ).toEqual([]);
        }
      }
      await installHelpers(page);
      const links = await page.evaluate(() => {
        const { ground, visible } = window.__hart;
        return [...document.querySelectorAll(".page-custom a")]
          .filter(visible)
          .filter((a) => !a.matches(".button, .visit-card"))
          .map((a) => ({
            color: getComputedStyle(a).color,
            ground: ground(a),
            onNight: !!a.closest(".on-night"),
          }));
      });
      for (const l of links) {
        if (l.onNight) expect([KIT.snow, KIT.sky]).toContain(l.color);
        else if ([KIT.snow, KIT.frost].includes(l.ground))
          expect(l.color).toBe(KIT.deep);
      }
      const h2 = await page.$$eval(".page-custom h2:not(.cta-panel h2)", (els) =>
        els.map((el) => [
          getComputedStyle(el).fontFamily.replace(/["']/g, ""),
          getComputedStyle(el).fontWeight,
        ]),
      );
      // Pages without an h2 in their content (hours, contact) have none to check.
      // A sentence set as a heading inside a night panel is text, not a headline.
      for (const [family, weight] of h2) {
        expect(family.startsWith("Archivo Variable")).toBe(true);
        expect(weight).toBe("800");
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
