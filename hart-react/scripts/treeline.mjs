// Makes public/pattern/hart-treeline-snow.png: the brand kit's Treeline
// pattern (brand/brand.json, patterns "field": the logo's single tree, in
// snow, for a Hart blue ground) as one row that repeats sideways. Run:
//   npm run make:treeline
// The kit sets six trees 6 units apart; the row keeps that spacing across the
// join, so every tree is whole and the row has no seam.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The kit's tallest tree tops out at y 235 and every tree stands on the
// bottom edge of the 600-unit tile, so the row is the band from 230 to 600.
export const TOP = 230;

export function treeline(brand) {
  const field = brand.patterns.find((p) => p.id === "field");
  const tree = brand.symbols.tree;
  const [, , treeWidth] = tree.viewBox;
  const first = field.place[0];
  const last = field.place.at(-1);
  const gap = field.place[1].x - (first.x + treeWidth * first.scale);
  // One repeat: from the first tree's left edge to a gap past the last tree.
  const period = Math.round(last.x + treeWidth * last.scale + gap - first.x);
  const height = field.height - TOP;
  const trees = [0, period]
    .flatMap((shift) => field.place.map((p) => ({ ...p, x: p.x + shift })))
    .map(({ x, y, scale }) => `<g transform="translate(${x} ${y - TOP}) scale(${scale})">${tree.markup}</g>`)
    .join("");
  return {
    width: period,
    height,
    markup: `<svg xmlns="http://www.w3.org/2000/svg" width="${period}" height="${height}" viewBox="0 0 ${period} ${height}" fill="${brand.colours.white}">${trees}</svg>`,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { chromium } = await import("@playwright/test");
  const root = new URL("..", import.meta.url);
  const brand = JSON.parse(readFileSync(new URL("brand/brand.json", root), "utf8"));
  const { width, height, markup } = treeline(brand);
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<body style="margin:0">${markup}</body>`);
  const out = fileURLToPath(new URL("public/pattern/hart-treeline-snow.png", root));
  await page.screenshot({ path: out, omitBackground: true });
  await browser.close();
  console.log("wrote", out, width + " x " + height);
}
