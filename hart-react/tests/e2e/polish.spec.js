import { expect, test } from "@playwright/test";
import { KIT, open, WIDTHS } from "./helpers";

// Site-wide polish pass (D-052).
const CUSTOM = ["/rates", "/hours", "/rentals", "/snow-school", "/events", "/contact", "/about", "/memorial-park"];

test.describe("sticky header", () => {
  for (const width of [375, 1440]) {
    test(`stays at the top while the page scrolls at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await page.evaluate(() => window.scrollTo(0, 1200));
      const box = await page.locator("header.nav").boundingBox();
      expect(box.y).toBe(0);
      await expect(page.locator("header.nav .nav__logo")).toBeInViewport();
    });
  }
  test("an anchor lands below the header, not under it", async ({ page }) => {
    await open(page, "/rentals#sizing-guide");
    await expect(page.locator("#sizing-guide")).toBeInViewport();
    const [header, heading] = await page.evaluate(() => [
      document.querySelector("header.nav").getBoundingClientRect().bottom,
      document.getElementById("sizing-guide").getBoundingClientRect().top,
    ]);
    expect(heading).toBeGreaterThanOrEqual(header);
  });
  for (const width of [375, 1440]) {
    test(`using the header does not move the page at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await page.evaluate(() => window.scrollTo(0, 900));
      const y = () => page.evaluate(() => Math.round(scrollY));
      if (width < 1000) await page.click(".nav__toggle");
      else await page.locator(".nav__item:has(.nav__menu)").hover();
      expect(await y()).toBe(900);
      await page.keyboard.press("Escape");
      expect(await y()).toBe(900);
      // On a phone Search lives in the menu sheet (the kit's nav).
      if (width < 1000) await page.click(".nav__toggle");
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
      document.querySelector("header.nav").getBoundingClientRect().bottom,
      document.activeElement.getBoundingClientRect().top,
    ]);
    expect(link).toBeGreaterThanOrEqual(header);
  });
  // The kit marks the page on screen with a line under its word (D-060):
  // "The club" for a page of its panel, and the page's own link in the panel.
  test("the current page is marked in the bar and in the panel", async ({ page }) => {
    await open(page, "/events");
    const word = page.locator('.nav__links > .nav__item > .nav__link[aria-current="page"]');
    await expect(word).toHaveText("The club");
    const line = await word.evaluate((el) => getComputedStyle(el, "::after").width);
    expect(parseFloat(line)).toBeGreaterThan(0);
    await expect(page.locator('.nav__menu a[aria-current="page"]')).toHaveText("Events");
  });
});

test.describe("custom pages fill the content width", () => {
  for (const path of CUSTOM) {
    for (const width of [320, ...WIDTHS, 1180]) {
      test(`${path} at ${width}px has no sideways scrolling`, async ({ page }) => {
        await open(page, path, width);
        const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        expect(scroll).toBeLessThanOrEqual(inner);
      });
    }
  }
});

// Interior pages (D-061): the page head (breadcrumb, title, summary, section
// links) over the page, which takes the container's full width. All pages keeps
// its search and categories in a rail on a wide desktop.
test.describe("interior pages (D-061)", () => {
  const box = (page, s) =>
    page.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) };
    }, s);
  for (const width of [375, 768, 1180, 1440, 1920]) {
    test(`the title, the section links and the page share the left line at ${width}px`, async ({ page }) => {
      for (const path of [...CUSTOM, "/pre-book-equipment", "/news/welcome-jess"]) {
        await open(page, path, width);
        const crumb = await box(page, ".page-head .crumb");
        const title = await box(page, ".page-head h1");
        const article = await box(page, ".interior > :is(.page-copy, .page-custom, .pickup, .conditions, .hill-calendar)");
        const first = await box(page, ".section-nav li:first-child a");
        // A narrow screen may have scrolled the row to the page on screen.
        const scrolled = await page.$eval(".section-nav", (nav) => Math.round(nav.scrollLeft));
        expect([crumb.left, first.left + scrolled, article.left], path).toEqual([title.left, title.left, title.left]);
        expect(crumb.bottom, path).toBeLessThanOrEqual(title.top);
        expect(await page.locator(".page-aside").count(), path).toBe(0);
        // The page's section links: one row, the page on screen marked.
        const tops = await page.locator(".section-nav a").evaluateAll((l) => l.map((a) => Math.round(a.getBoundingClientRect().top)));
        expect(new Set(tops).size, path).toBe(1);
        await expect(page.locator('.section-nav a[aria-current="page"]'), path).toHaveCount(1);
      }
    });
  }
  test("on a phone the section row scrolls sideways to the page on screen, never the page", async ({ page }) => {
    await open(page, "/contact", 375);
    const m = await page.evaluate(() => {
      const nav = document.querySelector(".section-nav");
      const current = nav.querySelector('[aria-current="page"]').getBoundingClientRect();
      return {
        scrolls: nav.scrollWidth > nav.clientWidth,
        inView: current.left >= 0 && current.right <= innerWidth,
        page: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    expect(m).toEqual({ scrolls: true, inView: true, page: true });
  });
  test("a page head is short: the content starts on the first screen", async ({ page }) => {
    for (const width of [375, 1440]) {
      for (const path of ["/rates", "/hours", "/news"]) {
        await open(page, path, width);
        const top = (await box(page, ".interior")).top;
        const height = await page.evaluate(() => innerHeight);
        expect(top, path + " " + width).toBeLessThan(height * 0.7);
      }
    }
  });
  test("all pages puts the search and the categories in the rail", async ({ page }) => {
    const boxes = () =>
      page.evaluate(() =>
        [".directory-tools", ".directory-results", ".page-head h1"].map((s) => {
          const r = document.querySelector(s).getBoundingClientRect();
          return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) };
        }),
      );
    const filterTops = () => page.locator(".filters button").evaluateAll((b) => b.map((x) => Math.round(x.getBoundingClientRect().top)));
    await open(page, "/all-pages");
    let [tools, results, title] = await boxes();
    expect(tools.right).toBeLessThan(results.left);
    expect(tools.top).toBe(results.top);
    expect(title.left).toBe(tools.left);
    let tops = await filterTops();
    expect(new Set(tops).size).toBe(tops.length);
    // Filtering still works from the rail.
    await page.locator(".filters button", { hasText: "Sponsors" }).click();
    await expect(page.locator(".directory-results h2")).toHaveText(["Sponsors"]);
    await page.locator("#search").fill("zzzz");
    await expect(page.locator(".directory-results .btn")).toBeVisible();
    await open(page, "/all-pages", 1179);
    [tools, results] = await boxes();
    expect(tools.bottom).toBeLessThanOrEqual(results.top);
    tops = await filterTops();
    expect(new Set(tops).size).toBe(1);
  });
  test("page not found keeps its one column", async ({ page }) => {
    await open(page, "/no-such-page");
    await expect(page.locator(".page-aside, .directory-tools")).toHaveCount(0);
    const [title, text] = await page.evaluate(() =>
      [".page-head h1", ".not-found p"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().left)),
    );
    expect(title).toBe(text);
  });
  for (const width of [1180, 1280, 1440, 1920]) {
    test(`the web and email addresses stay on one line at ${width}px`, async ({ page }) => {
      await open(page, "/snow-school", width);
      const address = page.locator(".cta-panel .paragraph a").first();
      const size = await address.evaluate((a) => parseFloat(getComputedStyle(a).fontSize));
      expect((await address.boundingBox()).height).toBeLessThan(size * 1.5);
      await open(page, "/contact", width);
      expect((await page.locator('.contact-card a[href^="mailto:"]').boundingBox()).height).toBeLessThan(40);
    });
  }
});

test.describe("page details", () => {
  test("events shows the months two to a row at 1440px", async ({ page }) => {
    await open(page, "/events");
    const tops = await page.locator(".month-card").evaluateAll((cards) => cards.map((c) => Math.round(c.getBoundingClientRect().top)));
    expect(tops).toHaveLength(4);
    expect(tops[0]).toBe(tops[1]);
    expect(tops[2]).toBe(tops[3]);
    expect(tops[2]).toBeGreaterThan(tops[0]);
  });
  test("the white partner logo on hours sits on night", async ({ page }) => {
    await open(page, "/hours");
    await page.locator(".past-season summary").click();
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
