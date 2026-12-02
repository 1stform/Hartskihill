import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const pages = JSON.parse(
  readFileSync(new URL("./src/content/catalog.json", import.meta.url), "utf8"),
);

// Write entry points for the original URLs so bookmarks work on static hosting.
function pageEntries() {
  return {
    name: "hart-page-entries",
    writeBundle({ dir }) {
      const template = readFileSync(join(dir, "index.html"), "utf8");
      for (const page of [...pages, { key: "all-pages", title: "All pages" }]) {
        if (page.key === "index") continue;
        const title = page.title
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;");
        const html = template.replace(
          /<title>[^<]*<\/title>/,
          "<title>" + title + " · Hart Ski Hill</title>",
        );
        const entries = [page.key + ".html"];
        if (page.key.startsWith("news/"))
          entries.push(page.key + "/index.html");
        for (const entry of entries) {
          const filename = join(dir, entry);
          mkdirSync(dirname(filename), { recursive: true });
          writeFileSync(filename, html);
        }
      }
    },
  };
}
export default defineConfig({ plugins: [react(), pageEntries()] });
