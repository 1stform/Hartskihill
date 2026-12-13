import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test("visitor pages show their content directly and share one button style", async ({ page }) => {
  for (const route of ["/", "/plan", "/rates", "/2627-rates", "/about", "/all-pages", "/rentals", "/snow-school", "/contact", "/hours", "/events", "/credits"]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("details, summary, main [aria-expanded]"), route).toHaveCount(0);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const failures = await page.locator("button, .btn, .hh-btn, .hh-nav-pass, .tool-button").evaluateAll(nodes =>
        nodes.filter(el => !el.closest(".family-photos, .hill-map") && el.getClientRects().length)
          .filter(el => {
            const s = getComputedStyle(el);
            if (el.matches("a") && !el.querySelector(".control-icon path[d]")) return true;
            return !s.fontFamily.startsWith("Archivo") || s.fontWeight !== "700" || s.fontSize !== (innerWidth <= 760 ? "14px" : "15px") ||
              getComputedStyle(el, "::before").borderRadius !== "6px" ||
              el.offsetHeight < 44 || el.offsetWidth < 44 || el.scrollWidth > el.clientWidth + 1;
          }).map(el => el.outerHTML.slice(0, 150))
      );
      expect(failures, route + " at " + width).toEqual([]);
    }
  }
});

test("compact mobile icons retain their names and full touch targets", async ({ page }) => {
  await open(page, "/", 320);
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  const search = page.getByRole("button", { name: "Search", exact: true });
  for (const button of [menu, search]) {
    await expect(button).toHaveCSS("width", "44px");
    await expect(button).toHaveCSS("height", "44px");
    await expect(button.locator(".control-icon")).toBeVisible();
  }
  const sizes = await page.locator(".hh-actions a").evaluateAll(links => links.map(el => {
    const { borderTopWidth, borderBottomWidth } = getComputedStyle(el);
    return [el.offsetHeight, el.offsetHeight - parseFloat(borderTopWidth) - parseFloat(borderBottomWidth)];
  }));
  expect(sizes).toEqual([[44, 36], [44, 36]]);
  await menu.click();
  const close = page.getByRole("button", { name: "Close", exact: true });
  await expect(close.locator(".icon-close")).toBeVisible();
  await close.click();
  await expect(menu.locator(".icon-menu")).toBeVisible();
});

test.describe("the Hart community", () => {
  for (const width of [390, 1440]) {
    test("opens each family photo and returns focus at " + width, async ({ page }) => {
      await open(page, "/", width);
      const buttons = page.locator(".family-photos button");
      const dialog = page.getByRole("dialog", { name: "Hart family photos" });
      for (let i = 0; i < 5; i++) {
        const button = buttons.nth(i);
        await button.click();
        await expect(dialog).toBeVisible();
        await expect(dialog.locator("img")).toHaveAttribute("alt", await button.locator("img").getAttribute("alt"));
        await page.keyboard.press("ArrowLeft");
        await expect(dialog).toContainText(((i + 4) % 5 + 1) + " / 5");
        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(dialog).toContainText((i + 1) + " / 5");
        if (i === 0) await page.keyboard.press("Escape");
        else await dialog.getByRole("button", { name: "Close" }).click();
        await expect(dialog).toHaveCount(0);
        await expect(button).toBeFocused();
      }
    });
  }
  test("shows both map links and links to volunteering", async ({ page }) => {
    await open(page, "/", 390);
    const maps = page.locator(".visit-address");
    await expect(maps.getByRole("link", { name: "Google Maps" })).toBeVisible();
    await expect(maps.getByRole("link", { name: "Apple Maps" })).toBeVisible();
    await page.locator(".family a[href='/about#volunteer']").click();
    await expect(page.locator("#volunteer")).toBeInViewport();
  });
  test("current sponsors are reachable from the club and all 16 logos load on phones without background panels", async ({ page }) => {
    await open(page, "/about", 375);
    await page.getByRole("link", { name: "Current sponsors", exact: true }).click();
    await expect(page.locator("#supporters-title")).toBeInViewport();
    await expect(page.locator("#supporters")).toBeFocused();
    const result = await page.locator("#supporters img").evaluateAll(async images => {
      await Promise.all(images.map(img => {
        img.loading = "eager";
        return img.decode();
      }));
      return images.filter(img => img.alt && img.naturalWidth > 0 &&
        new URL(img.currentSrc).pathname.endsWith(".svg") &&
        [img, img.parentElement].every(el => {
          const style = getComputedStyle(el);
          return style.backgroundColor === "rgba(0, 0, 0, 0)" && style.backgroundImage === "none";
        })).map(img => img.alt);
    });
    expect(new Set(result).size).toBe(16);
    const top = await page.locator(".partners").boundingBox();
    const bar = await page.locator(".hh-top").boundingBox();
    expect(top.y).toBeGreaterThanOrEqual(bar.height);
  });

  test("credits partners and sponsors by tier with no auto-scrolling", async ({ page }) => {
    await open(page, "/", 1440);
    await expect(page.locator(".partners img")).toHaveCount(2);
    expect(await page.locator(".sponsor-row").evaluateAll(rows =>
      rows.map(row => row.querySelectorAll("img[alt]").length)
    )).toEqual([4, 4, 4, 2]);
    const markers = page.locator(".sponsor-row .trail-marker[aria-hidden='true']");
    await expect(markers).toHaveCount(4);
    const shapes = await markers.evaluateAll(nodes => nodes.map(node => {
      const symbol = getComputedStyle(node, "::before");
      return [node.parentNode.textContent.trim(), symbol.backgroundColor,
        symbol.transform !== "none", getComputedStyle(node, "::after").content !== "none",
        symbol.borderRadius === "50%"];
    }));
    expect(shapes).toEqual([
      ["Double Black sponsors", "rgb(0, 0, 0)", true, true, false],
      ["Black Diamond sponsors", "rgb(0, 0, 0)", true, false, false],
      ["Blue Square sponsors", "rgb(0, 117, 190)", false, false, false],
      ["Green Circle sponsors", "rgb(20, 131, 69)", false, false, true],
    ]);
    const loops = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === Infinity).length,
    );
    expect(loops).toBe(0);
  });
  test("the latest sponsors page is listed on All pages and thanks them", async ({ page }) => {
    await open(page, "/all-pages", 1440);
    await page.locator('.directory a[href="/2425-sponsors"]').first().click();
    await expect(page).toHaveURL(/\/2425-sponsors$/);
    await expect(page.locator("main")).toContainText("We sincerely thank all of our sponsors");
  });
});
