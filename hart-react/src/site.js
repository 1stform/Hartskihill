import pages from "./content/catalog.json";

export { pages };
// Pages live at clean paths ("/rates", "/news/welcome-jess"). React Router
// handles every route inside the one app; nothing is copied per page.
export const pathFor = (key) => (key === "index" ? "/" : "/" + key);
// The served URL of a file in public/ ("/media/x.png"). Content keeps
// root paths; this adds the base path when the site runs under a sub-path
// (GitHub Pages). Other URLs pass through unchanged.
export const asset = (url) =>
  typeof url === "string" && url.startsWith("/") && !url.startsWith("//")
    ? import.meta.env.BASE_URL + url.slice(1)
    : url;
// The page key for a URL path. Old ".html" addresses from the previous site
// map to the same key, and App redirects them to the clean path.
export function keyFromPath(pathname) {
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    path = pathname;
  }
  return (
    path
      .replace(/^\/+|\/+$/g, "")
      .replace(/(^|\/)index\.html$/, "")
      .replace(/\.html$/, "") || "index"
  );
}
// For a link found in page content: the in-app route it points to, or null
// when it leaves the app (other sites, mail, phone, files in /media).
export function routeFor(href) {
  if (typeof href !== "string" || !href.startsWith("/") || href.startsWith("//"))
    return null;
  const match = href.match(/^([^?#]*)(.*)$/);
  const [, pathname, rest] = match;
  if (/^\/(media|brand|assets)\//.test(pathname)) return null;
  const key = keyFromPath(pathname);
  const known = key === "index" || key === "all-pages" || key in pageByKey;
  return known ? pathFor(key) + rest : null;
}
export const directions =
  "https://www.google.com/maps/search/?api=1&query=53.9836278,-122.7925074";
export const donate =
  "https://checkout.square.site/merchant/ML52P9BRBGM6W/checkout/DNLZ4ZOUNHYC2VFIZRXIMEEQ";
export const groups = ["Visitor guide", "The hill", "News archive", "Sponsors"];
export const pageByKey = Object.fromEntries(
  pages.map((page) => [page.key, page]),
);
