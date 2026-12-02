import { expect, test } from "@playwright/test";
import { open } from "./helpers";

const rail = (page) => page.locator(".supporter-rail");
const transform = (page) => rail(page).evaluate((el) => getComputedStyle(el).transform);
const settle = (ms) => new Promise((r) => setTimeout(r, ms));

test.describe("supporters logo strip (SPEC-016)", () => {
  for (const width of [375, 1440]) {
    test(`scrolls continuously at ${width}px (AC-016b)`, async ({ page }) => {
      await open(page, "/", width);
      await page.locator("#supporters").scrollIntoViewIfNeeded();
      const style = await rail(page).evaluate((el) => {
        const cs = getComputedStyle(el);
        return { name: cs.animationName, state: cs.animationPlayState, duration: parseFloat(cs.animationDuration) };
      });
      expect(style.name).toBe("supporter-scroll");
      expect(style.state).toBe("running");
      expect(style.duration).toBeGreaterThanOrEqual(30);
      const first = await transform(page);
      await settle(600);
      expect(await transform(page)).not.toBe(first);
      const tiles = await page.$$eval("#supporter-logos li", (els) =>
        els.map((el) => ({ dark: el.classList.contains("dark-logo"), bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopStyle })),
      );
      for (const t of tiles) {
        expect(t.border).toBe("none");
        expect(t.bg).toBe(t.dark ? "rgb(10, 42, 63)" : "rgba(0, 0, 0, 0)");
      }
    });
  }
  test("pause control is hidden until keyboard focus (AC-016c)", async ({ page }) => {
    await open(page, "/", 1440);
    const toggle = page.getByRole("button", { name: "Pause logos" });
    await expect(toggle).toHaveAttribute("aria-controls", "supporter-logos");
    const size = () => toggle.evaluate((el) => el.getBoundingClientRect().width);
    expect(await size()).toBeLessThanOrEqual(1);
    await page.keyboard.press("Tab");
    await toggle.focus();
    expect(await size()).toBeGreaterThan(40);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Play logos" })).toBeFocused();
    await page.mouse.move(0, 0);
    expect(await rail(page).evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
    const still = await transform(page);
    await settle(600);
    expect(await transform(page)).toBe(still);
    await page.keyboard.press("Enter");
    expect(await rail(page).evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("running");
  });
  test("tapping the strip pauses and resumes it, and hover pauses it (AC-016c)", async ({ page }) => {
    await open(page, "/", 1440);
    const marquee = page.locator(".supporter-marquee");
    await marquee.click();
    await page.mouse.move(0, 0);
    await expect(marquee).toHaveClass(/is-paused/);
    expect(await rail(page).evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
    await marquee.click();
    await page.mouse.move(0, 0);
    await expect(marquee).not.toHaveClass(/is-paused/);
    expect(await rail(page).evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("running");
    await marquee.hover();
    expect(await rail(page).evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
  });
  test("keeps the heading, archive link and logo size (AC-016e)", async ({ page }) => {
    await open(page, "/", 1440);
    await page.locator("#supporters").scrollIntoViewIfNeeded();
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".supporter-logo img")].every((img) => img.complete && img.naturalWidth > 0),
    );
    await expect(page.locator("#supporter-title")).toHaveText("Our supporters.");
    await expect(page.getByRole("link", { name: "Sponsor archive" })).toHaveAttribute("href", "/all-pages.html?group=Sponsors");
    const heights = await page.$$eval(".supporter-logo img", (els) => els.map((el) => el.getBoundingClientRect().height));
    expect(heights.length).toBe(28);
    for (const h of heights) {
      expect(h).toBeGreaterThanOrEqual(40);
      expect(h).toBeLessThanOrEqual(64);
    }
  });
});

test.describe("supporters on a touch screen (AC-016c)", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  test("a tap pauses the strip and a second tap resumes it", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const marquee = page.locator(".supporter-marquee");
    await marquee.scrollIntoViewIfNeeded();
    const state = () => rail(page).evaluate((el) => getComputedStyle(el).animationPlayState);
    await marquee.tap();
    await expect(marquee).toHaveClass(/is-paused/);
    expect(await state()).toBe("paused");
    await settle(150); // let the pause reach the compositor before sampling
    const still = await transform(page);
    await settle(600);
    expect(await transform(page)).toBe(still);
    await marquee.tap();
    await expect(marquee).not.toHaveClass(/is-paused/);
    expect(await state()).toBe("running");
    const moving = await transform(page);
    await settle(600);
    expect(await transform(page)).not.toBe(moving);
  });
});

test.describe("supporters under reduced motion (AC-016d)", () => {
  test.use({ reducedMotion: "reduce" });
  for (const width of [375, 1440]) {
    test(`is a static row at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      expect(await rail(page).evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
      await expect(page.locator(".supporter-list-copy")).toBeHidden();
      await expect(page.locator(".motion-toggle")).toBeHidden();
      // Bring the strip into view and wait until every logo has loaded.
      await page.locator("#supporters").scrollIntoViewIfNeeded();
      await page.waitForFunction(() =>
        [...document.querySelectorAll("#supporter-logos img")].every((img) => img.complete && img.naturalWidth > 0),
      );
      const boxes = await page.$$eval("#supporter-logos img", (els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return [r.left, r.right, r.width];
        }),
      );
      expect(boxes).toHaveLength(14);
      for (const [left, right, w] of boxes) {
        expect(w).toBeGreaterThan(0);
        expect(left).toBeGreaterThanOrEqual(0);
        expect(right).toBeLessThanOrEqual(width);
      }
      const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(scroll).toBeLessThanOrEqual(inner);
    });
  }
});
