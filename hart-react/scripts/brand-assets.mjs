// Builds the derived brand SVGs in public/brand/ from brand/brand.json, so
// motifs are always the kit's own geometry and placement. Run:
//   node scripts/brand-assets.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const svg = (viewBox, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><title>${title}</title>${body}</svg>\n`;
const box = (values) => values.join(" ");
// Top of the Treeline crop, in kit tile units: above the tallest tree top (y 235).
export const TREELINE_TOP = 230;

export function buildBrandAssets(brand) {
  const { symbol, symbols, patterns } = brand;
  const tree = symbols.tree;
  const range = patterns.find((p) => p.id === "repeat");
  const night = patterns.find((p) => p.id === "crop");
  const field = patterns.find((p) => p.id === "field");
  const place = (markup, { x, y, scale }) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${markup}</g>`;
  const [, , stepX] = range.repeat.x;
  const [, , stepY] = range.repeat.y;
  return {
    "public/brand/site-icon.svg": svg(box(symbols.favicon.viewBox), symbols.favicon.title, symbols.favicon.markup),
    "public/brand/tree.svg": svg(box(tree.viewBox), tree.title, tree.markup),
    // One Range repeat cell: the mountain at the kit's scale (0.5) in the kit's
    // stepX × stepY cell, mountain at the cell origin. CSS: mask-size stepX px
    // stepY px; mask-position 0 0; mask-repeat repeat (D-034).
    "public/brand/range-tile.svg": svg(
      `0 0 ${stepX} ${stepY}`,
      "Hart Ski Hill Range pattern cell",
      place(symbol.markup, { x: 0, y: 0, scale: range.repeat.scale }),
    ),
    // The Night run tile, exactly as placed in the kit (960 × 600). CSS:
    // mask-size auto 100%; mask-position left top; mask-repeat no-repeat (D-034).
    "public/brand/night-run.svg": svg(
      `0 0 ${night.width} ${night.height}`,
      "Hart Ski Hill Night run pattern",
      night.place.map((p) => place(symbol.markup, p)).join(""),
    ),
    // The Treeline tile with the kit placements, cropped to the band that holds
    // the trees (y TREELINE_TOP to the tile's bottom edge). CSS: mask-size auto
    // 100%; mask-position left bottom; mask-repeat no-repeat (D-034).
    "public/brand/treeline.svg": svg(
      `0 ${TREELINE_TOP} ${field.width} ${field.height - TREELINE_TOP}`,
      "Hart Ski Hill Treeline pattern",
      field.place.map((p) => place(tree.markup, p)).join(""),
    ),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = new URL("..", import.meta.url);
  const brand = JSON.parse(readFileSync(new URL("brand/brand.json", root), "utf8"));
  for (const [path, content] of Object.entries(buildBrandAssets(brand))) {
    writeFileSync(new URL(path, root), content);
    console.log("wrote", path);
  }
}
