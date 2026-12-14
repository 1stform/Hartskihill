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
      await expect(page.locator(".hh-menu-btn")).toBeVisible();
      await expect(page.locator('#hh-nav a[href="/snow-school"]')).toBeHidden();
      await page.click(".hh-menu-btn");
      await expect(page.locator('#hh-nav a[href="/snow-school"]')).toBeVisible();
    });
  }
  test("shows the nav at 1440px", async ({ page }) => {
    await open(page, "/hours", 1440);
    await expect(page.locator(".hh-menu-btn")).toBeHidden();
    await expect(page.locator('#hh-nav a[href="/snow-school"]')).toBeVisible();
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
    await expect(page.getByRole("banner")).toHaveCount(1);
  });
});

test.describe("compact layouts", () => {
  test("the pass comparison fits on the first screen with full-sized controls", async ({ page }) => {
    await open(page, "/rates", 390);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".comparison-result")).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByRole("combobox", { name: "Rider", exact: true }).selectOption("Infant Pass");
    await page.getByLabel("Add one rental").click();
    await page.getByRole("combobox", { name: "Equipment", exact: true }).selectOption("board");
    const sizes = await page.locator("main select").evaluateAll(fields => fields.map(field => {
      const style = getComputedStyle(field);
      const text = document.createElement("span");
      text.style.font = style.font;
      text.style.whiteSpace = "nowrap";
      text.textContent = field.selectedOptions[0].text;
      document.body.append(text);
      const available = field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const fits = text.getBoundingClientRect().width <= available + 1;
      text.remove();
      return { fits, height: field.getBoundingClientRect().height };
    }));
    for (const field of sizes) {
      expect(field.fits).toBe(true);
      expect(field.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("a laptop shows the pass comparison and places the two day price tables side by side", async ({ page }) => {
    await open(page, "/rates", 1280);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator(".comparison-result")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("#trip-title")).toBeInViewport({ ratio: 1 });
    const [main, conveyor] = await page.locator(".section-day-passes .price-table").evaluateAll(tables =>
      tables.map(table => table.getBoundingClientRect().toJSON()),
    );
    expect(main.top).toBe(conveyor.top);
    expect(main.right).toBeLessThan(conveyor.left);
  });

  test("tablet layouts pair the map and message form, schedule and report, and sizing example and diagram", async ({ page }) => {
    for (const [path, left, right] of [
      ["/contact", ".contact-location", ".contact-message"],
      ["/hours", ".lift-schedule", ".conditions-tools"],
      ["/rentals", ".step-example", ".step-figure"],
    ]) {
      await open(page, path, 768);
      for (const width of [761, 768, 834, 1024]) {
        await page.setViewportSize({ width, height: 980 });
        const a = await page.locator(left).first().boundingBox();
        const b = await page.locator(right).first().boundingBox();
        expect(a.x + a.width, path + " at " + width).toBeLessThan(b.x);
        expect(Math.abs(a.y - b.y)).toBeLessThan(2);
        await expect(page.locator("footer nav a:visible")).toHaveCount(13);
        expect((await page.locator(".site-footer__body").boundingBox()).height).toBeLessThan(300);
      }
    }
  });

  test("each reciprocal hill logo sits beside its name, including unlinked logos", async ({ page }) => {
    await open(page, "/reciprocals", 390);
    const logos = page.locator(".page-reciprocals img");
    await expect(logos.first()).toBeVisible();
    for (const width of [320, 390, 760, 761, 1024, 1100, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const misplaced = await logos.evaluateAll(images => images.filter(img => {
        const logo = img.getBoundingClientRect();
        const wrapper = img.closest("a") || img.closest("picture") || img;
        const name = wrapper.nextElementSibling.getBoundingClientRect();
        return logo.right > name.left || name.bottom <= logo.top || name.top >= logo.bottom;
      }).map(img => img.alt));
      expect(misplaced, String(width)).toEqual([]);
      const columns = await logos.evaluateAll(images =>
        new Set(images.map(img => Math.round(img.getBoundingClientRect().left))).size,
      );
      expect(columns, String(width)).toBe(width <= 760 ? 1 : width < 1100 ? 2 : 3);
    }
  });
});
