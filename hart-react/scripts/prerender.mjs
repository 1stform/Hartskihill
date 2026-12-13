// Writes every page as its own HTML file after `vite build` (D-062), so a
// host serves /rates with the rates page in it and a 200 status, and search
// engines and link previews read each page's own title and description.
//
// It runs as the last step of `npm run build`:
//   1. vite build                                  the browser's files in dist/
//   2. vite build --ssr src/entry-server.jsx ...   the same app for Node
//   3. node scripts/prerender.mjs                  this file
//
// SITE_URL (optional) is the site's public address, such as
// https://example.github.io/Hartskihill. With it, each page gets a canonical
// link, og:url and a whole og:image URL, and dist/ gets sitemap.xml.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pageHtml, sitemap } from "./html.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, "..");
const dist = path.join(project, "dist");
const ssr = path.join(project, "dist-ssr");
const contentDir = path.join(project, "src/content/pages");

const server = await import(pathToFileURL(path.join(ssr, "entry-server.js")).href);
const { render, routes, titleFor, descriptionFor } = server;

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const manifest = JSON.parse(
  fs.readFileSync(path.join(dist, ".vite/manifest.json"), "utf8"),
);
// The base path the build was made for ("/" or "/Hartskihill/"), read from
// the built page's own script tag so it always agrees with the build.
const base = template.match(/<script[^>]+src="([^"]*?)assets\/[^"]+\.js"/)?.[1];
if (!base) throw new Error("Cannot find the app's script in dist/index.html");

const site = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin.replace(/^http:/, "https:") : null;
const absolute = (servedPath) => (site ? site + servedPath : null);
const served = (key) => base + (key === "index" ? "" : key);

// Unknown addresses: GitHub Pages answers them with 404.html. It stays the
// empty app, which draws the not-found page or redirects an old address.
fs.writeFileSync(path.join(dist, "404.html"), template);

const share = template.match(/property="og:image"\s+content="([^"]+)"/)?.[1];
let written = 0;
for (const route of routes) {
  const file = route.key.replaceAll("/", "--") + ".json";
  const contentPath = path.join(contentDir, file);
  const content =
    route.key !== "index" && fs.existsSync(contentPath)
      ? JSON.parse(fs.readFileSync(contentPath, "utf8"))
      : null;
  // The page's content chunk, fetched alongside the app so hydration does
  // not wait on a second round trip.
  const chunk = content && manifest["src/content/pages/" + file]?.file;
  const html = pageHtml(template, {
    route: route.key,
    title: titleFor(route.key),
    description: descriptionFor(route.key),
    url: absolute(served(route.key)),
    image: share && site && share.startsWith("/") ? site + share : null,
    noindex: !route.listed,
    preload: chunk ? [base + chunk] : [],
    body: render(route.key, content),
  });
  // /rates is served from rates.html; GitHub Pages and `vite preview` both
  // answer a clean path with its .html file, without a redirect.
  const out =
    route.key === "index"
      ? path.join(dist, "index.html")
      : path.join(dist, route.key + ".html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  written += 1;
}

const robots = ["User-agent: *", "Allow: /"];
if (site) {
  const urls = routes.filter((r) => r.listed).map((r) => absolute(served(r.key)));
  fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap(urls));
  robots.push("", "Sitemap: " + absolute(base + "sitemap.xml"));
}
fs.writeFileSync(path.join(dist, "robots.txt"), robots.join("\n") + "\n");
// The Node bundle and Vite's manifest were only for this step.
fs.rmSync(ssr, { recursive: true, force: true });
fs.rmSync(path.join(dist, ".vite"), { recursive: true, force: true });
console.log(`Prerendered ${written} pages${site ? " for " + site : ""}.`);
