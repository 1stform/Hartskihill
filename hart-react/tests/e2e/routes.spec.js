import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const pages = JSON.parse(fs.readFileSync("src/content/catalog.json", "utf8"));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const heading = (title) => new RegExp("^" + escape(title) + "\\.?$");
const pathFor = (key) => (key === "index" ? "/" : "/" + key);

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith(".html") ? [full] : [];
  });
}
function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

test.describe("one React app (AC-007b)", () => {
  // The site is one page. Beside it: the photo credits (a static page the
  // footer links to) and the design kit's own files under dist/assets (D-060).
  test("the build has a single HTML page, no copies per route", () => {
    const own = htmlFiles("dist").filter((f) => !f.startsWith(path.join("dist", "assets") + path.sep));
    expect(own.sort()).toEqual([path.join("dist", "credits.html"), path.join("dist", "index.html")]);
  });

  for (const page of pages.filter((p) => p.key !== "index")) {
    test(`serves ${page.key} at its clean path`, async ({ page: browser }) => {
      const errors = watchErrors(browser);
      await browser.goto(pathFor(page.key));
      await browser.waitForLoadState("networkidle");
      await expect(browser.locator("main h1")).toHaveText(heading(page.title));
      await expect(browser).toHaveTitle(page.title + " · Hart Ski Hill");
      expect(new URL(browser.url()).pathname).toBe(pathFor(page.key));
      expect(errors).toEqual([]);
    });
  }

  test("old .html addresses redirect to the clean path", async ({ page }) => {
    const errors = watchErrors(page);
    const old = pages.flatMap((p) =>
      p.key === "index"
        ? ["/index.html"]
        : p.key.startsWith("news/")
          ? ["/" + p.key + ".html", "/" + p.key + "/index.html"]
          : ["/" + p.key + ".html"],
    );
    for (const address of [...old, "/all-pages.html"]) {
      await page.goto(address);
      const key = address.replace(/^\//, "").replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "") || "index";
      await expect(page).toHaveURL((url) => url.pathname === pathFor(key));
    }
    await page.goto("/rentals.html#sizing-guide");
    await expect(page).toHaveURL(/\/rentals#sizing-guide$/);
    expect(errors).toEqual([]);
  });

  test("links change pages without reloading the document", async ({ page }) => {
    const errors = watchErrors(page);
    let loads = 0;
    page.on("load", () => loads++);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => (window.__sameDocument = true));
    const steps = [
      [() => page.locator(".hero").getByRole("link", { name: "Buy tickets and passes" }).click(), "/rates", "Tickets & passes"],
      [() => page.locator("main article a[href='/2627-rates']").first().click(), "/2627-rates", "26/27 Rates"],
      [() => page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Visitor guide" }).click(), "/all-pages", "All pages"],
      [() => page.locator(".directory-links").getByRole("link", { name: "Hill hours" }).click(), "/hours", "Hill hours"],
      [() => page.locator("header .nav__logo").click(), "/", "Community ski hill in Prince George"],
    ];
    for (const [act, pathname, title] of steps) {
      await act();
      await expect(page).toHaveURL((url) => url.pathname === pathname);
      await expect(page.locator("main h1")).toHaveText(title);
    }
    await page.goBack();
    await expect(page).toHaveURL(/\/hours$/);
    await expect(page.locator("main h1")).toHaveText("Hill hours");
    expect(await page.evaluate(() => window.__sameDocument)).toBe(true);
    expect(loads).toBe(1);
    expect(errors).toEqual([]);
  });

  test("an unknown path shows the not-found page", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.locator("main h1")).toHaveText("Page not found");
    await expect(page).toHaveTitle("Page not found · Hart Ski Hill");
  });
});
