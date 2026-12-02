import { expect, test } from "@playwright/test";
import fs from "node:fs";

const pages = JSON.parse(fs.readFileSync("src/content/catalog.json", "utf8"));
const titleOf = (html) => html.match(/<title>([^<]*)<\/title>/)[1].replaceAll("&amp;", "&");

test.describe("build output (AC-007b)", () => {
  test("writes an entry for every page", () => {
    expect(titleOf(fs.readFileSync("dist/index.html", "utf8"))).toBe("Hart Ski Hill · Prince George, BC");
    expect(titleOf(fs.readFileSync("dist/all-pages.html", "utf8"))).toBe("All pages · Hart Ski Hill");
    for (const page of pages.filter((p) => p.key !== "index")) {
      const entries = ["dist/" + page.key + ".html"];
      if (page.key.startsWith("news/")) entries.push("dist/" + page.key + "/index.html");
      for (const entry of entries) {
        expect(fs.existsSync(entry), entry).toBe(true);
        expect(titleOf(fs.readFileSync(entry, "utf8")), entry).toBe(page.title + " · Hart Ski Hill");
      }
    }
  });
  for (const page of pages.filter((p) => p.key !== "index")) {
    test(`serves ${page.key}`, async ({ page: browser }) => {
      await browser.goto("/" + page.key + ".html");
      const h1 = browser.locator("main h1");
      await expect(h1).toHaveText(new RegExp("^" + page.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\.?$"));
    });
  }
});
