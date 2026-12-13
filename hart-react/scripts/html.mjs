// The head of each prerendered page (D-062): its own title, description and
// share tags written into the built index.html. Kept apart from
// prerender.mjs so the unit tests can check it without a build.

export const escapeHtml = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

// Replaces the content of the one <meta> whose `attr` is `name`; throws if
// the template has lost it, so a changed index.html cannot ship pages that
// all share the home page's tags.
function setMeta(html, attr, name, value) {
  const tag = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="[^"]*"\\s*/?>`);
  if (!tag.test(html)) throw new Error(`index.html has no <meta ${attr}="${name}">`);
  return html.replace(
    tag,
    () => `<meta ${attr}="${name}" content="${escapeHtml(value)}" />`,
  );
}

// `page`: { title, description, url, image, noindex, preload, route, body }.
// `url` and `image` are absolute when the site's address is known (SITE_URL)
// and null otherwise, since share tags and canonical links need a whole URL.
export function pageHtml(template, page) {
  let html = template;
  if (!/<title>[^<]*<\/title>/.test(html)) throw new Error("index.html has no <title>");
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(page.title)}</title>`);
  if (page.description) {
    // Restore the site description on in-app navigation away from this page.
    const original = template.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1];
    if (original) html = html.replace("<head>", () => `<head data-description="${original}">`);
    html = setMeta(html, "name", "description", page.description);
    html = setMeta(html, "property", "og:description", page.description);
  }
  html = setMeta(html, "property", "og:title", page.title);
  if (page.image) html = setMeta(html, "property", "og:image", page.image);
  const extra = [];
  if (page.url) {
    extra.push(`<link rel="canonical" href="${escapeHtml(page.url)}" />`);
    extra.push(`<meta property="og:url" content="${escapeHtml(page.url)}" />`);
  }
  if (page.noindex) extra.push(`<meta name="robots" content="noindex" />`);
  for (const href of page.preload || [])
    extra.push(`<link rel="modulepreload" crossorigin href="${escapeHtml(href)}" />`);
  if (extra.length) html = html.replace("</head>", () => extra.join("\n    ") + "\n  </head>");
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error("index.html has no empty #root");
  return html.replace(
    root,
    () => `<div id="root" data-route="${escapeHtml(page.route)}">${page.body}</div>`,
  );
}

// sitemap.xml for the listed pages, at their clean addresses.
export function sitemap(urls) {
  const rows = urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...rows,
    "</urlset>",
    "",
  ].join("\n");
}
