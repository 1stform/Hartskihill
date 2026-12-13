import { expect, test } from "@playwright/test";
import { open, WIDTHS } from "./helpers";

// Site-wide polish pass (D-052).
const CUSTOM = ["/rates", "/hours", "/rentals", "/snow-school", "/events", "/contact", "/about", "/memorial-park"];

test.describe("sticky header", () => {
  for (const width of [375, 1440]) {
    test(`stays at the top while the page scrolls at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await page.evaluate(() => window.scrollTo(0, 1200));
      const box = await page.locator("header.hh-top").boundingBox();
      expect(box.y).toBe(0);
      await expect(page.locator("header.hh-top .hh-brand")).toBeInViewport();
    });
  }
  test("an anchor lands below the header, not under it", async ({ page }) => {
    await open(page, "/rentals#sizing-guide");
    await expect(page.locator("#sizing-guide")).toBeInViewport();
    const [header, heading] = await page.evaluate(() => [
      document.querySelector("header.hh-top").getBoundingClientRect().bottom,
      document.getElementById("sizing-guide").getBoundingClientRect().top,
    ]);
    expect(heading).toBeGreaterThanOrEqual(header);
  });
  for (const width of [375, 1440]) {
    test(`using the header does not move the page at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await page.evaluate(() => window.scrollTo(0, 900));
      const y = () => page.evaluate(() => Math.round(scrollY));
      if (width < 1000) await page.click(".hh-menu-btn");
      else await page.locator(".hh-nav a[href='/about']").hover();
      expect(await y()).toBe(900);
      await page.keyboard.press("Escape");
      expect(await y()).toBe(900);
      // On a phone Search lives in the menu sheet (the kit's nav).
      if (width < 1000) await page.click(".hh-menu-btn");
      await page.click(".hh-search");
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
      document.querySelector("header.hh-top").getBoundingClientRect().bottom,
      document.activeElement.getBoundingClientRect().top,
    ]);
    expect(link).toBeGreaterThanOrEqual(header);
  });
  test("the current destination is marked once in the shared header", async ({ page }) => {
    await open(page, "/events");
    const word = page.locator('.hh-nav [aria-current="page"]');
    await expect(word).toHaveText("Events");
    await expect(word).toHaveCSS("text-decoration-line","underline");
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
    test(`the title, breadcrumb and content share the left line at ${width}px`, async ({ page }) => {
      for (const path of [...CUSTOM, "/pre-book-equipment", "/news/welcome-jess"]) {
        await open(page, path, width);
        const crumb = await box(page, ".page-head .crumb");
        const title = await box(page, ".page-head h1");
        const article = await box(page, ".interior > :first-child");
        expect([crumb.left, article.left],path).toEqual([title.left,title.left]);
        expect(crumb.bottom, path).toBeLessThanOrEqual(title.top);
        expect(await page.locator(".page-aside").count(), path).toBe(0);
        await expect(page.locator(".section-nav")).toHaveCount(0);
      }
    });
  }
  test("phone navigation exposes the current link without a second row", async ({page}) => {
    await open(page,"/contact",375);
    await page.getByRole("button",{name:"Menu"}).click();
    await expect(page.locator('.hh-nav [aria-current="page"]')).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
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
      const address = page.locator(".visit-tools a[href='https://www.hartsnowschool.com/']:not(.tool-button)").first();
      const size = await address.evaluate((a) => parseFloat(getComputedStyle(a).fontSize));
      expect((await address.boundingBox()).height).toBeLessThan(size * 1.5);
      await open(page, "/contact", width);
      expect((await page.locator('.contact-card a[href^="mailto:"]').boundingBox()).height).toBeLessThan(40);
    });
  }
});

test.describe("page details", () => {
  test("the calendar and hill hours omit superseded dates", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-13T19:00:00Z"));
    await open(page, "/events");
    await expect(page.locator(".calendar-day").first()).toContainText("PSIC Level 1");
    await expect(page.locator(".month-grid")).toHaveCount(0);
    await open(page, "/hours");
    await expect(page.locator(".report-line")).toContainText("10 am to 4 pm");
    await expect(page.locator(".conditions")).toContainText("Closed");
    await expect(page.locator("main")).not.toContainText("2025/26");
  });
  test("the sponsor link settles below the header with transparent artwork", async ({ page }) => {
    await open(page, "/#supporters");
    const header = await page.locator(".hh-top").boundingBox();
    const partners = await page.locator(".partners").boundingBox();
    expect(partners.y - header.height).toBeGreaterThanOrEqual(0);
    expect(partners.y - header.height).toBeLessThan(80);
    const opaque = await page.locator("#supporters img").evaluateAll(async images => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const failures = [];
      for (const image of images) {
        image.loading = "eager";
        await image.decode();
        const w = canvas.width = image.naturalWidth;
        const h = canvas.height = image.naturalHeight;
        ctx.drawImage(image, 0, 0, w, h);
        const pixels = ctx.getImageData(0, 0, w, h).data;
        if ([0, w - 1, w * (h - 1), w * h - 1].some(i => pixels[i * 4 + 3] > 0)) {
          failures.push(image.alt);
        }
      }
      return failures;
    });
    expect(opaque).toEqual([]);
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
    await expect(page.locator(".lesson-match")).toBeVisible();
    await expect(page.getByRole("link", {name: "Open the school booking form"})).toBeVisible();
    await open(page, "/snow-school", 375);
    // The web address fits the panel on a phone without breaking mid-word.
    const address = await page.locator(".visit-tools a[href='https://www.hartsnowschool.com/']:not(.tool-button)").boundingBox();
    expect(address.height).toBeLessThan(40);
  });
  test("about opens with the club's name and facts, not the home page's words", async ({ page }) => {
    await open(page, "/about");
    await expect(page.locator(".about-lead h2")).toHaveText("Hart Highlands Winter Club");
    await expect(page.locator(".about-facts li")).toHaveText(["22+ acres of terrain", "15 minutes from downtown", "Community run"]);
    await expect(page.locator(".about-lead img")).toHaveCount(0);
  });
});
