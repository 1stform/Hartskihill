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
  // The app is one React app; the build writes each page as its own HTML
  // file from it (D-062), plus 404.html, the empty app for unknown
  // addresses. Beside them: the photo credits (a page the directory
  // links to) and the design kit's own files under dist/assets (D-060).
  test("the build writes one HTML file per page and the not-found shell", () => {
    const own = htmlFiles("dist").filter((f) => !f.startsWith(path.join("dist", "assets") + path.sep));
    const file = (key) => path.join("dist", (key === "index" ? "index" : key) + ".html");
    const expected = new Set([
      ...pages.map((p) => file(p.key)),
      file("all-pages"),
      file("plan"),
      path.join("dist", "404.html"),
      path.join("dist", "credits.html"),
    ]);
    expect(own.sort()).toEqual([...expected].sort());
  });

  test("each page's HTML holds its own content, title and description before any script runs", async ({ request }) => {
    for (const p of pages.filter((p) => p.key !== "index")) {
      const response = await request.get(pathFor(p.key));
      expect(response.status(), p.key).toBe(200);
      const html = await response.text();
      expect(html, p.key).not.toMatch(/<(details|summary)\b/i);
      expect(html, p.key).toContain(`data-route="${p.key}"`);
      const title = p.title.replaceAll("&", "&amp;");
      expect(html, p.key).toContain(`<title>${title} · Hart Ski Hill</title>`);
      expect(html, p.key).toContain(`<meta property="og:title" content="${title} · Hart Ski Hill" />`);
      expect(html, p.key).toMatch(new RegExp(`<h1[^>]*>${escape(title)}\\.?</h1>`));
    }
    const rates = await (await request.get("/rates")).text();
    expect(rates).toContain('<meta name="description" content="Day ticket and season pass prices for 2026/27.');
  });

  test("the browser hydrates the prerendered HTML instead of drawing it again", async ({ page }) => {
    const errors = watchErrors(page);
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        window.__first = document.querySelector("#root main h1");
      });
    });
    for (const address of ["/", "/rates", "/events", "/news/welcome-jess"]) {
      await page.goto(address);
      await page.waitForLoadState("networkidle");
      // The heading in the HTML is the one on screen once React has started,
      // and React has started: the phone bar it adds is in.
      await expect(page.locator(".actionbar")).toHaveCount(1);
      expect(await page.evaluate(() => window.__first?.isConnected), address).toBe(true);
    }
    expect(errors).toEqual([]);
  });

  for (const page of pages.filter((p) => p.key !== "index")) {
    test(`serves ${page.key} at its clean path`, async ({ page: browser }) => {
      const errors = watchErrors(browser);
      await browser.goto(pathFor(page.key));
      await browser.waitForLoadState("networkidle");
      await expect(browser.locator("main h1")).toHaveText(heading(page.title));
      await expect(browser).toHaveTitle(page.title + " · Hart Ski Hill");
      expect(new URL(browser.url()).pathname).toBe(pathFor(page.key));
      await expect(browser.locator("details, summary, main [aria-expanded]")).toHaveCount(0);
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
      [() => page.locator(".hh-actions").getByRole("link", { name: "Tickets and passes" }).click(), "/rates", "Tickets & passes"],
      [() => page.locator("main article a[href='/2627-rates']").first().click(), "/2627-rates", "26/27 Rates"],
      [() => page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Visitor guide" }).click(), "/all-pages", "All pages"],
      [() => page.locator(".directory-links").getByRole("link", { name: "Hill hours" }).click(), "/hours", "Hill hours"],
      [() => page.locator("header .hh-brand").click(), "/", "Ride the Hart"],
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
