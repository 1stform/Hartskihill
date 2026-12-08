// SPEC-021 under the design kit (D-060): the kit's motion layer answers the
// pointer, the first screen is whole at every size, and the footer closes on
// the season passes and the way to the hill. Search is a word in the bar on a
// desktop and in the menu sheet on a phone (D-059 superseded).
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
    await open(page, "/");
    const button = ".hero .btn--primary";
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
    const word = '.nav__links .nav__link[href="/snow-school"]';
    expect((await style(page, word)).background).toBe("rgba(0, 0, 0, 0)");
    expect((await style(page, word, "::before")).transform).toBe("matrix(0, 0, 0, 1, 0, 0)");
    await page.hover(word);
    await page.waitForTimeout(400);
    expect((await style(page, word, "::before")).transform).toBe(IDENTITY);
    expect((await style(page, word)).background).toBe("rgba(0, 0, 0, 0)");
    const current = '.nav__links .nav__link[aria-current="page"]';
    const line = await page.$eval(current, (el) => parseFloat(getComputedStyle(el, "::after").width));
    expect(line).toBeGreaterThan(0);
  });
  test("text links draw their line on hover, and a photograph zooms inside its frame", async ({ page }) => {
    await open(page, "/");
    const link = "#tickets .link";
    await page.locator(link).scrollIntoViewIfNeeded();
    expect((await style(page, link)).size).toBe("0% 1px, 100% 1px");
    await page.hover(link);
    await page.waitForTimeout(400);
    expect((await style(page, link)).size).toBe("100% 1px, 100% 1px");
    const photo = page.locator("#club .trio__item").first();
    await photo.scrollIntoViewIfNeeded();
    const frame = await photo.boundingBox();
    await photo.hover();
    await page.waitForTimeout(700);
    const scale = await photo.locator("img").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    expect(scale).toBeGreaterThanOrEqual(1.02);
    expect(scale).toBeLessThanOrEqual(1.03);
    // The frame itself does not move or grow.
    expect(await photo.boundingBox()).toEqual(frame);
  });
  test("The club's panel opens as one surface, and no corner is rounder than 2px", async ({ page }) => {
    await open(page, "/");
    await page.locator(".nav__item:has(.nav__menu)").hover();
    await settled(page);
    await expect(page.locator(".nav__menu a").first()).toBeVisible();
    expect(await page.$eval(".nav__menu", (el) => getComputedStyle(el).opacity)).toBe("1");
    const rounded = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) > 2)
        .map((el) => el.tagName + "." + el.className),
    );
    expect(rounded).toEqual([]);
  });
  test("controls outside running text are at least 44px tall on a phone", async ({ page }) => {
    for (const width of [320, 375, 390]) {
      await open(page, "/", width);
      const short = await page.evaluate(() =>
        [...document.querySelectorAll("header button, header a, .hero a, #visit a, footer a")]
          .filter((el) => !el.matches(".skip-link, .link"))
          .filter((el) => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height < 44)
          .map((el) => el.textContent.trim() + " " + Math.round(el.getBoundingClientRect().height)),
      );
      expect(short, String(width)).toEqual([]);
    }
  });
});

test.describe("the first screen (SPEC-021)", () => {
  for (const [width, height] of [[390, 844], [375, 812], [768, 1024], [1440, 900]]) {
    test(`is the photograph and the way in, whole, at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, "/", width);
      await page.setViewportSize({ width, height });
      const m = await page.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        return {
          fold: Math.round(box(".hero").bottom - innerHeight),
          button: innerHeight - box(".hero .btn--primary").bottom,
          photo: box(".hero__bg").height / innerHeight,
          next: box("#visit").top >= innerHeight - 1,
          sideways: document.documentElement.scrollWidth <= innerWidth,
        };
      });
      // The hero is exactly the first screen and ends on the way in.
      expect(Math.abs(m.fold)).toBeLessThanOrEqual(1);
      expect(m.button).toBeGreaterThanOrEqual(16);
      expect(m.next).toBe(true);
      expect(m.photo).toBeGreaterThan(0.4);
      expect(m.sideways).toBe(true);
    });
  }
  test("on a short screen the hero still holds the photograph and the button", async ({ page }) => {
    await open(page, "/", 320);
    await page.setViewportSize({ width: 320, height: 520 });
    const m = await page.evaluate(() => ({
      photo: document.querySelector(".hero__bg").getBoundingClientRect().height,
      button: innerHeight - document.querySelector(".hero .btn--primary").getBoundingClientRect().bottom,
      sideways: document.documentElement.scrollWidth <= innerWidth,
    }));
    expect(m.photo).toBeGreaterThan(120);
    expect(m.button).toBeGreaterThanOrEqual(0);
    expect(m.sideways).toBe(true);
  });
  test("the photograph is on screen from the first paint: the words enter, the photograph never fades", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const fades = await page.$eval(".hero__bg", (el) =>
      el.getAnimations().flatMap((a) => a.effect.getKeyframes().filter((k) => "opacity" in k && Number(k.opacity) < 1)),
    );
    expect(fades).toEqual([]);
    expect(await page.$eval(".hero__bg", (el) => getComputedStyle(el).opacity)).toBe("1");
  });
});

test.describe("the footer: the Treeline, the club and the site map (D-061)", () => {
  test("the street links to the map, the strip holds nothing, and nothing runs sideways", async ({ page }) => {
    for (const width of [1440, 768, 375, 320]) {
      await open(page, "/rates", width);
      const m = await page.evaluate(() => {
        const footer = document.querySelector("footer");
        const street = footer.querySelector(".footer__visit a");
        return {
          strip: getComputedStyle(footer, "::before").backgroundImage,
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
  test("on the tickets page the phone bar stays away; elsewhere it carries the main action", async ({ page }) => {
    await open(page, "/rates", 375);
    await expect(page.locator("body > nav.actionbar")).toBeHidden();
    await open(page, "/hours", 375);
    await page.evaluate(() => scrollTo(0, 600));
    await expect(page.locator("body > nav.actionbar .btn")).toBeVisible();
  });
});

test.describe("search (D-060)", () => {
  test("on a desktop it is the word in the bar, and the field is a popover under the bar", async ({ page }) => {
    await open(page, "/", 1440);
    const button = page.getByRole("button", { name: "Search", exact: true });
    await expect(button).toBeVisible();
    await expect(button).toHaveText("Search");
    await button.click();
    await settled(page);
    await expect(page.getByRole("searchbox", { name: "Search the site" })).toBeFocused();
    const below = await page.evaluate(
      () =>
        document.querySelector(".search-panel").getBoundingClientRect().top >=
        document.querySelector(".nav__bar").getBoundingClientRect().bottom - 1,
    );
    expect(below).toBe(true);
    await page.keyboard.type("rentals");
    await expect(page.locator(".search-results a").first()).toHaveText(/Equipment rentals/);
    await page.keyboard.press("Escape");
    await expect(page.locator(".search-panel")).toHaveCount(0);
    await expect(button).toBeFocused();
  });
  test("on a phone it is a word in the menu sheet, a full-width 44px control", async ({ page }) => {
    for (const width of [320, 375]) {
      await open(page, "/", width);
      const button = page.getByRole("button", { name: "Search", exact: true });
      await expect(button).toBeHidden();
      await page.click(".nav__toggle");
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
