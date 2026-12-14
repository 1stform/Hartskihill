// SPEC-021 under the design kit (D-060): the kit's motion layer answers the
// pointer, the first screen is whole at every size, and the footer closes on
// the season passes and the way to the hill. Search opens from the header.
import { expect, test } from "@playwright/test";
import { open, settled } from "./helpers";

const style = (page, selector, pseudo) =>
  page.$eval(
    selector,
    (el, p) => {
      const c = getComputedStyle(el, p || undefined);
      return { transform: c.transform, background: c.backgroundColor, color: c.color, size: c.backgroundSize };
    },
    pseudo,
  );
const directions = "https://www.openstreetmap.org/search?query=3740%20Winslow%20Crescent%2C%20Prince%20George";
const IDENTITY = "matrix(1, 0, 0, 1, 0, 0)";

test.describe("controls answer the pointer (SPEC-021)", () => {
  test("a button steps up on hover and sinks when pressed, and keeps its label colour", async ({ page }) => {
    // On an inner page: the home page has its own buttons (D-063).
    await open(page, "/hours");
    const button = "header.hh-top .hh-nav-pass";
    const rest = await style(page, button);
    expect(rest.transform).toBe("none");
    await page.hover(button);
    await page.waitForTimeout(400);
    const hover = await style(page, button);
    expect(hover.transform).toBe("matrix(1, 0, 0, 1, 0, -1)");
    expect(hover.background).not.toBe(rest.background);
    expect(hover.color).toBe(rest.color);
    await page.mouse.down();
    await page.waitForTimeout(250);
    expect((await style(page, button)).transform).toBe("matrix(0.985, 0, 0, 0.985, 0, 1)");
    await page.mouse.up();
  });
  test("a nav word rests bare and draws its line on hover; the page on screen keeps its line", async ({ page }) => {
    await open(page, "/events");
    const word = page.locator('.hh-nav a[href="/snow-school"]');
    await expect(word).toHaveCSS("text-decoration-line","none");
    await word.hover();
    await expect(word).toHaveCSS("text-decoration-line","underline");
    await expect(page.locator('.hh-nav [aria-current="page"]')).toHaveCSS("text-decoration-line","underline");
  });
  test("text links draw their line on hover", async ({ page }) => {
    // The kit's text link, on the not-found page. (The photographs that zoomed
    // in their frames were the old home page's, replaced in D-063.)
    await open(page, "/no-such-page");
    const link = ".not-found-actions .link";
    expect((await style(page, link)).size).toBe("0% 1px, 100% 1px");
    await page.hover(link);
    await page.waitForTimeout(400);
    expect((await style(page, link)).size).toBe("100% 1px, 100% 1px");
  });
  test("the same links are available in the phone menu and desktop bar", async ({page}) => {
    await open(page,"/hours",1440);
    const links = page.locator(".hh-nav a:visible");
    const desktop = await links.allTextContents();
    expect(desktop).toContain("The club");
    await page.setViewportSize({width:375,height:800});
    await expect(links).toHaveCount(0);
    await page.getByRole("button",{name:"Menu"}).click();
    await expect(links).toHaveText(desktop);
    await links.filter({hasText:"The club"}).click();
    await expect(page).toHaveURL(/about$/);
    await expect(links).toHaveCount(0);
  });
  test("controls outside running text are at least 44px tall on a phone", async ({ page }) => {
    for (const width of [320, 375, 390]) {
      await open(page, "/", width);
      const short = await page.evaluate(() =>
        [...document.querySelectorAll("header button, header a, .hh-actions a, footer a")]
          .filter((el) => !el.matches(".skip-link, .hh-skip, .link"))
          .filter((el) => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height < 44)
          .map((el) => el.textContent.trim() + " " + Math.round(el.getBoundingClientRect().height)),
      );
      expect(short, String(width)).toEqual([]);
    }
  });
});

test.describe("the first screen (SPEC-021, D-063)", () => {
  for (const [width, height] of [[390, 844], [375, 812], [768, 1024], [1440, 900]]) {
    test(`is the headline on the slope and the way in, whole, at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, "/", width);
      await page.setViewportSize({ width, height });
      const m = await page.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        // Measure the text inside the rotated heading.
        const words = [...document.querySelectorAll("#hh-title span")].flatMap((line) => {
          const range = document.createRange();
          range.selectNodeContents(line);
          return [...range.getClientRects()];
        });
        const edge = (side, pick) => pick(...words.map((r) => r[side]));
        return {
          headline: edge("top", Math.min) >= box("header.hh-top .hh-brand").bottom && edge("bottom", Math.max) <= innerHeight,
          fits: edge("left", Math.min) >= 0 && edge("right", Math.max) <= innerWidth,
          button: innerHeight - box(".hh-actions .hh-btn").bottom,
          sideways: document.documentElement.scrollWidth <= innerWidth,
        };
      });
      expect(m.headline).toBe(true);
      expect(m.fits).toBe(true);
      // The main action is on the first screen, clear of its edge.
      expect(m.button).toBeGreaterThanOrEqual(16);
      expect(m.sideways).toBe(true);
    });
  }
  test("on a short screen the headline still fits and nothing runs sideways", async ({ page }) => {
    await open(page, "/", 320);
    await page.setViewportSize({ width: 320, height: 520 });
    const m = await page.evaluate(() => {
      const words = [...document.querySelectorAll("#hh-title span")].flatMap((line) => {
        const range = document.createRange();
        range.selectNodeContents(line);
        return [...range.getClientRects()];
      });
      return {
        headline:
          Math.max(...words.map((r) => r.bottom)) <= innerHeight &&
          Math.min(...words.map((r) => r.left)) >= 0 &&
          Math.max(...words.map((r) => r.right)) <= innerWidth,
        sideways: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    expect(m).toEqual({ headline: true, sideways: true });
  });
  test("the photograph and headline are visible without an entrance animation", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const names = await page.evaluate(() => [...new Set(document.getAnimations().map((a) => a.animationName))]);
    expect(names).toEqual([]);
    expect(await page.$eval("#hh-title", (el) => getComputedStyle(el).opacity)).toBe("1");
    expect(await page.$eval("#hh-title", (el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });
});

test.describe("the footer: the Treeline, the club and the site map (D-061)", () => {
  test("the street links to the map, the strip holds nothing, and nothing runs sideways", async ({ page }) => {
    for (const width of [1440, 768, 375, 320]) {
      await open(page, "/rates", width);
      await expect(page.locator("footer details, footer summary")).toHaveCount(0);
      await expect(page.locator("footer nav a:visible")).toHaveCount(width <= 760 ? 4 : 13);
      for (const name of ["Instagram", "Facebook"]) {
        const link = page.locator("footer").getByRole("link", { name, exact: true });
        await expect(link.locator("svg.icon-" + name.toLowerCase())).toBeVisible();
      }
      const m = await page.evaluate(() => {
        const footer = document.querySelector("footer");
        const street = footer.querySelector(".footer__visit a");
        return {
          strip: getComputedStyle(footer, "::before").maskImage,
          wraps: [...footer.children].map((c) => c.className),
          sections: [...footer.querySelectorAll("nav h3")].map((h) => h.textContent),
          action: footer.querySelectorAll(".btn").length,
          href: street.getAttribute("href"),
          text: street.textContent,
          sideways: document.documentElement.scrollWidth <= innerWidth,
        };
      });
      const at = String(width);
      expect(m.strip, at).toMatch(/hart-treeline-snow\.png/);
      expect(m.wraps, at).toEqual(["wrap"]);
      expect(m.sections, at).toEqual(["Plan your visit", "The club"]);
      expect(m.action, at).toBe(0);
      expect(m.href, at).toBe(directions);
      expect(m.text, at).toBe("3740 Winslow Crescent, Prince George, BC");
      expect(m.sideways, at).toBe(true);
    }
  });
  test("on phones the footer fits in 300px with four shortcuts and a link to the full directory", async ({ page }) => {
    await open(page, "/about", 390);
    const footer = page.locator("footer");
    await footer.locator("img").evaluate(img => { img.loading = "eager"; return img.decode(); });
    for (const width of [320, 360, 390, 430, 640, 760]) {
      await page.setViewportSize({ width, height: 812 });
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      await expect(page.locator(".actionbar")).toBeHidden();
      await expect(footer.locator("nav a:visible")).toHaveText(["Tickets & passes", "Hill hours", "Lessons", "Rentals"]);
      await expect(footer.getByRole("link", { name: "All pages" })).toBeVisible();
      await expect(footer.locator("a:visible")).toHaveCount(12);
      const size = await footer.boundingBox();
      expect(size.height, String(width)).toBeLessThanOrEqual(300);
      expect(size.width, String(width)).toBeLessThanOrEqual(width);
      const links = await footer.locator("a:visible").evaluateAll(nodes =>
        nodes.map(a => a.getBoundingClientRect().toJSON()));
      for (const [i, link] of links.entries()) {
        expect(link.height).toBeGreaterThanOrEqual(44);
        expect(link.right).toBeLessThanOrEqual(width);
        expect(links.slice(i + 1).some(other =>
          other.left < link.right && other.right > link.left &&
          other.top < link.bottom && other.bottom > link.top)).toBe(false);
      }
    }
  });
  test("on the tickets page the phone bar stays away; elsewhere it carries the main action", async ({ page }) => {
    await open(page, "/rates", 375);
    await expect(page.locator("body > .actionbar")).toBeHidden();
    await open(page, "/hours", 375);
    await page.evaluate(() => scrollTo(0, 600));
    await expect(page.locator("body > .actionbar .btn")).toBeVisible();
  });
});

test.describe("search (D-060)", () => {
  test("desktop search has an accessible name and opens a popover below the bar", async ({ page }) => {
    await open(page, "/hours", 1440);
    const button = page.getByRole("button", { name: "Search", exact: true });
    await expect(button).toBeVisible();
    await expect(button).toHaveText("Search");
    await button.click();
    await settled(page);
    await expect(page.getByRole("searchbox", { name: "Search the site" })).toBeFocused();
    const below = await page.evaluate(
      () =>
        document.querySelector(".search-panel").getBoundingClientRect().top >=
        document.querySelector(".hh-top").getBoundingClientRect().bottom - 1,
    );
    expect(below).toBe(true);
    await page.keyboard.type("rentals");
    await expect(page.locator(".search-results a").first()).toHaveText(/Equipment rentals/);
    await page.keyboard.press("Escape");
    await expect(page.locator(".search-panel")).toHaveCount(0);
    await expect(button).toBeFocused();
  });
  test("phone search is a 44px control available without the menu", async ({ page }) => {
    for (const width of [320, 375]) {
      await open(page, "/hours", width);
      const button = page.getByRole("button", { name: "Search", exact: true });
      await settled(page);
      await expect(button).toBeVisible();
      const box = await button.boundingBox();
      expect(box.height, String(width)).toBeGreaterThanOrEqual(44);
      await button.click();
      await expect(page.getByRole("searchbox", { name: "Search the site" })).toBeFocused();
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      expect(sideways, String(width)).toBe(true);
      await page.keyboard.type("rentals");
      await expect(page.locator(".search-results a").first()).toHaveText(/Equipment rentals/);
      await page.getByRole("button", { name: "Close search" }).click();
      await expect(page.locator(".search-panel")).toHaveCount(0);
    }
  });
});
