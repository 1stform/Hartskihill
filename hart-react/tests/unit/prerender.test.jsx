// Prerendered pages (D-062): each page is written as its own HTML file with
// its content, title and description, and the browser hydrates that HTML.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "./render";
import { routes, render as renderPage } from "../../src/entry-server";
import { ContentPage, PreloadedContent } from "../../src/components/ContentPage";
import { pageByKey, pages } from "../../src/site";
import { pageHtml, sitemap } from "../../scripts/html.mjs";

const content = (key) =>
  JSON.parse(
    fs.readFileSync(
      path.join("src/content/pages", key.replaceAll("/", "--") + ".json"),
      "utf8",
    ),
  );
const template = fs.readFileSync("index.html", "utf8");

describe("prerendered pages (D-062)", () => {
  it("writes the home page, All pages and every archived page once", () => {
    const keys = routes.map((r) => r.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.sort()).toEqual(
      [...new Set(["index", "all-pages", "plan", "credits", ...pages.map((p) => p.key)])].sort(),
    );
    const indexed = routes.filter(r => r.listed).map(r => r.key);
    expect(indexed).toEqual(expect.arrayContaining(["index", "rates", "plan", "events", "hours"]));
    for (const key of ["2627-rates", "canfor-rates", "events1", "news", "news/welcome-jess", "2425-sponsors", "auction"])
      expect(indexed).not.toContain(key);
  });

  it("renders a page's own content into its HTML", () => {
    const html = renderPage("rates", content("rates"));
    expect(html).toContain("Tickets &amp; passes");
    expect(html).toMatch(/\$\d/);
    expect(html).not.toContain("Loading");
  });

  it("renders the home page and a news post", () => {
    expect(renderPage("index", null)).toContain("Community");
    expect(renderPage("news/welcome-jess", content("news/welcome-jess"))).toContain(
      pageByKey["news/welcome-jess"].title,
    );
  });

  it("leaves the phone bar to the browser, since it is a portal", () => {
    expect(renderPage("rates", content("rates"))).not.toContain("actionbar");
  });

  it("shows preloaded content at once without loading it again", () => {
    const load = vi.fn(() => new Promise(() => {}));
    render(
      <PreloadedContent.Provider value={{ rates: content("rates") }}>
        <ContentPage page={pageByKey.rates} load={load} />
      </PreloadedContent.Provider>,
    );
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Tickets & passes");
    expect(document.querySelector("table")).not.toBeNull();
  });
});

describe("each page's head (D-062)", () => {
  const page = {
    route: "rates",
    title: "Tickets & passes · Hart Ski Hill",
    description: 'Prices for "2026/27"',
    url: "https://example.org/rates",
    image: "https://example.org/share.jpg",
    noindex: false,
    preload: ["/assets/rates-x.js"],
    body: "<h1>Tickets</h1>",
  };

  it("sets the title, description and share tags, escaped", () => {
    const html = pageHtml(template, page);
    expect(html).toContain("<title>Tickets &amp; passes · Hart Ski Hill</title>");
    expect(html).toContain('<meta name="description" content="Prices for &quot;2026/27&quot;" />');
    expect(html).toContain('<meta property="og:description" content="Prices for &quot;2026/27&quot;" />');
    expect(html).toContain('<meta property="og:title" content="Tickets &amp; passes · Hart Ski Hill" />');
    expect(html).toContain('<meta property="og:image" content="https://example.org/share.jpg" />');
    expect(html).toContain('<link rel="canonical" href="https://example.org/rates" />');
    expect(html).toContain('<meta property="og:url" content="https://example.org/rates" />');
    expect(html).toContain('<link rel="modulepreload" crossorigin href="/assets/rates-x.js" />');
    expect(html).toContain('<div id="root" data-route="rates"><h1>Tickets</h1></div>');
    expect(html).not.toContain("noindex");
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/name="description"/g)).toHaveLength(1);
  });

  it("keeps the site's description when a page has none, and writes no URL tags without SITE_URL", () => {
    const html = pageHtml(template, { ...page, description: null, url: null, image: null, preload: [] });
    expect(html).toContain("Day tickets, season passes, lessons and rentals");
    expect(html).not.toContain('<link rel="canonical"');
    expect(html).not.toContain('property="og:url"');
    expect(html).not.toContain('rel="modulepreload" crossorigin');
  });

  it("marks unlisted pages noindex", () => {
    expect(pageHtml(template, { ...page, noindex: true })).toContain(
      '<meta name="robots" content="noindex" />',
    );
  });

  it("refuses a template that has lost a tag it fills", () => {
    expect(() => pageHtml(template.replace(/<title>.*<\/title>/, ""), page)).toThrow(/title/);
    expect(() => pageHtml(template.replace('<div id="root"></div>', ""), page)).toThrow(/root/);
  });

  it("lists pages in sitemap.xml", () => {
    const xml = sitemap(["https://example.org/", "https://example.org/a&b"]);
    expect(xml).toContain("<loc>https://example.org/</loc>");
    expect(xml).toContain("<loc>https://example.org/a&amp;b</loc>");
  });
});
