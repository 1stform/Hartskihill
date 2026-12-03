import { expect, test } from "@playwright/test";
import { KIT, open, WIDTHS } from "./helpers";

// Site-wide polish pass (D-052).
const CUSTOM = ["/rates", "/hours", "/rentals", "/snow-school", "/events", "/contact", "/about", "/memorial-park"];

test.describe("sticky header", () => {
  for (const width of [375, 1440]) {
    test(`stays at the top while the page scrolls at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await page.evaluate(() => window.scrollTo(0, 1200));
      const box = await page.locator("header.mast").boundingBox();
      expect(box.y).toBe(0);
      await expect(page.locator("header.mast a.brand")).toBeInViewport();
    });
  }
  test("an anchor lands below the header, not under it", async ({ page }) => {
    await open(page, "/rentals#sizing-guide");
    await expect(page.locator("#sizing-guide")).toBeInViewport();
    const [header, heading] = await page.evaluate(() => [
      document.querySelector("header.mast").getBoundingClientRect().bottom,
      document.getElementById("sizing-guide").getBoundingClientRect().top,
    ]);
    expect(heading).toBeGreaterThanOrEqual(header);
  });
  for (const width of [375, 1440]) {
    test(`using the header does not move the page at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await page.evaluate(() => window.scrollTo(0, 900));
      const y = () => page.evaluate(() => Math.round(scrollY));
      await page.click(width < 1000 ? ".mobile-switch" : ".nav-trigger >> nth=0");
      expect(await y()).toBe(900);
      await page.keyboard.press("Escape");
      expect(await y()).toBe(900);
      await page.click(".search-link");
      await expect(page.locator("#site-search input")).toBeFocused();
      await page.keyboard.type("rent");
      expect(await y()).toBe(900);
      await page.keyboard.press("Escape");
      expect(await y()).toBe(900);
    });
  }
  test("tabbing back up the page keeps the focused link below the header", async ({ page }) => {
    await open(page, "/all-pages");
    await page.evaluate(() => window.scrollTo(0, 700));
    // Focus a link that is now above the visible area; the browser scrolls it in.
    await page.locator(".directory-links a").first().focus();
    const [header, link] = await page.evaluate(() => [
      document.querySelector("header.mast").getBoundingClientRect().bottom,
      document.activeElement.getBoundingClientRect().top,
    ]);
    expect(link).toBeGreaterThanOrEqual(header);
  });
  test("the current page is marked in deep blue", async ({ page }) => {
    await open(page, "/events");
    const link = page.locator('#main-nav > a[aria-current="page"]');
    await expect(link).toHaveText("Events");
    await expect(link).toHaveCSS("color", KIT.deep);
  });
});

test.describe("custom pages fill the content width", () => {
  for (const path of CUSTOM) {
    for (const width of [320, ...WIDTHS]) {
      test(`${path} at ${width}px has no sideways scrolling`, async ({ page }) => {
        await open(page, path, width);
        const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        expect(scroll).toBeLessThanOrEqual(inner);
      });
    }
  }
  test("content lines up with the banner and the bar below it at 1440px", async ({ page }) => {
    for (const path of CUSTOM.filter((p) => p !== "/memorial-park")) {
      await open(page, path);
      const [article, aside] = await page.evaluate(() =>
        [".page-custom", ".page-aside"].map((s) => {
          const r = document.querySelector(s).getBoundingClientRect();
          return [Math.round(r.left), Math.round(r.right)];
        }),
      );
      expect(article, path).toEqual(aside);
    }
  });
});

test.describe("page details", () => {
  test("events shows the four months side by side at 1440px", async ({ page }) => {
    await open(page, "/events");
    const tops = await page.locator(".month-card").evaluateAll((cards) => cards.map((c) => Math.round(c.getBoundingClientRect().top)));
    expect(tops).toHaveLength(4);
    expect(new Set(tops).size).toBe(1);
  });
  test("the white partner logo on hours sits on night", async ({ page }) => {
    await open(page, "/hours");
    const logo = page.locator(".logo-strip img.light-logo");
    await expect(logo).toBeVisible();
    await expect(logo).toHaveCSS("background-color", KIT.night);
  });
  test("contact shows the details beside the board at 1440px, stacked at 375px", async ({ page }) => {
    const tops = () =>
      page.evaluate(() => [".page-custom-contact > .card-grid", ".page-custom-contact > .people"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)));
    await open(page, "/contact");
    let [details, people] = await tops();
    expect(details).toBe(people);
    // The email address stays on one line.
    const email = await page.locator('.contact-card a[href^="mailto:"]').boundingBox();
    expect(email.height).toBeLessThan(40);
    await open(page, "/contact", 375);
    [details, people] = await tops();
    expect(people).toBeGreaterThan(details);
  });
  test("the snow school panel has no drawn artwork and fits a phone", async ({ page }) => {
    await open(page, "/snow-school");
    await expect(page.locator(".snow-school-art")).toHaveCount(0);
    await expect(page.locator(".cta-panel").first()).toBeVisible();
    await open(page, "/snow-school", 375);
    // The web address fits the panel on a phone without breaking mid-word.
    const address = await page.locator(".cta-panel .paragraph a").boundingBox();
    expect(address.height).toBeLessThan(40);
  });
  test("about opens with the club's name and facts, not the home page's words", async ({ page }) => {
    await open(page, "/about");
    await expect(page.locator(".about-lead h2")).toHaveText("Hart Highlands Winter Club");
    await expect(page.locator(".about-facts li")).toHaveText(["22+ acres of terrain", "15 minutes from downtown", "Community run"]);
    await expect(page.locator(".about-lead img")).toHaveCount(0);
  });
});
