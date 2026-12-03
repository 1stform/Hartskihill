import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { rootVars, splitRoot } from "../helpers/css";
import {
  MOUNTAIN_OFFSET,
  MOUNTAIN_PATH,
  MOUNTAIN_VIEWBOX,
} from "../../src/components/Mountain";
import { buildBrandAssets } from "../../scripts/brand-assets.mjs";

const brand = JSON.parse(fs.readFileSync("brand/brand.json", "utf8"));
const read = (file) => fs.readFileSync(file, "utf8");
const sha = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : [full];
  });
}
const sources = () => [...files("src"), "index.html"].filter((f) => !f.includes("/content/"));
const sourceText = () => sources().map((f) => read(f)).join("\n");

describe("kit colours (AC-001)", () => {
  it("declares the eight kit colours in :root (AC-001a)", () => {
    const vars = rootVars();
    const map = { "hart-blue": "blue", sky: "sky", frost: "frost", deep: "deep", night: "night", slate: "slate", line: "line", snow: "white" };
    for (const [token, kit] of Object.entries(map))
      expect(vars[token]?.toLowerCase(), token).toBe(brand.colours[kit].toLowerCase());
  });
  it("drops the old and interim palettes (AC-001b)", () => {
    const text = sourceText().toLowerCase();
    for (const hex of ["#122e27", "#102920", "#def777", "#f8f8f0", "#102e28", "#0b2236", "#c8222b"])
      expect(text, hex).not.toContain(hex);
  });
  it("sets the theme colour, site icon and a single --ink (AC-001c)", () => {
    const html = read("index.html");
    expect(html).toMatch(/<meta name="theme-color" content="#00AEEF"/i);
    expect(html).toMatch(/<link rel="icon" href="\/brand\/site-icon\.svg"/);
    const { rest } = splitRoot();
    expect(rest).not.toMatch(/--ink\s*:/);
    expect(rootVars().ink).toBe("var(--night)");
  });
});

describe("kit fonts (AC-003a–c)", () => {
  it("imports only Montserrat and Open Sans (AC-003a)", () => {
    const imports = [...read("src/main.jsx").matchAll(/import\s+"(@fontsource\/[^"]+)"/g)].map((m) => m[1]);
    expect(imports.length).toBeGreaterThan(0);
    for (const spec of imports) expect(spec).toMatch(/^@fontsource\/(montserrat|open-sans)\//);
  });
  it("depends on the kit families only (AC-003b)", () => {
    const pkg = JSON.parse(read("package.json"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const name of ["barlow-condensed", "dm-sans", "saira", "public-sans"])
      expect(deps.some((d) => d.includes(name)), name).toBe(false);
    expect(deps).toContain("@fontsource/montserrat");
    expect(deps).toContain("@fontsource/open-sans");
  });
  it("mentions no other family (AC-003c)", () => {
    const text = sourceText().toLowerCase();
    for (const family of ["barlow", "dm sans", "saira", "public sans"])
      expect(text, family).not.toContain(family);
  });
});

describe("kit mountain (AC-004c)", () => {
  it("uses the brand.json symbol exactly", () => {
    const markup = brand.symbol.markup;
    expect(MOUNTAIN_PATH).toBe(markup.match(/d="([^"]+)"/)[1]);
    expect(MOUNTAIN_OFFSET).toBe(markup.match(/transform="([^"]+)"/)[1]);
    expect(MOUNTAIN_VIEWBOX).toBe(brand.symbol.viewBox.join(" "));
  });
});

describe("no retyped prices (AC-006c)", () => {
  it.each(["src/components/Home.jsx", "src/rates.js"])("%s has no $<digit> literal", (file) => {
    expect(read(file)).not.toMatch(/\$\d/);
  });
});

describe("content and kit integrity (AC-014k, AC-015a, AC-015b)", () => {
  it("leaves every archived content and media file unchanged (AC-014k)", () => {
    const manifest = JSON.parse(read("tests/fixtures/content-manifest.json"));
    expect(Object.keys(manifest).length).toBe(227);
    for (const [file, hash] of Object.entries(manifest)) expect(sha(file), file).toBe(hash);
  });
  it("keeps the kit files byte-identical to the zip (AC-015a)", () => {
    const { files: manifest } = JSON.parse(read("tests/fixtures/brand-manifest.json"));
    expect(Object.keys(manifest).length).toBe(12);
    for (const [file, hash] of Object.entries(manifest)) expect(sha(file), file).toBe(hash);
  });
  it("builds the derived SVGs from brand.json (AC-015b)", () => {
    const built = buildBrandAssets(brand);
    expect(Object.keys(built).sort()).toEqual(
      ["night-run", "range-tile", "site-icon", "tree", "treeline"].map((n) => `public/brand/${n}.svg`),
    );
    for (const [file, content] of Object.entries(built)) expect(read(file), file).toBe(content);
    expect(read("public/brand/site-icon.svg")).toContain(brand.symbols.favicon.markup);
    expect(read("public/brand/tree.svg")).toContain(brand.symbols.tree.markup);
    const range = read("public/brand/range-tile.svg");
    expect(range).toContain('viewBox="0 0 176 104"');
    expect(range).toContain(`<g transform="translate(0 0) scale(0.5)">${brand.symbol.markup}</g>`);
    expect(read("public/brand/night-run.svg")).toContain(
      `<g transform="translate(-230 96) scale(4.8)">${brand.symbol.markup}</g>`,
    );
    const treeline = read("public/brand/treeline.svg");
    const field = brand.patterns.find((p) => p.id === "field");
    expect(field.place).toHaveLength(6);
    for (const { x, y, scale } of field.place)
      expect(treeline).toContain(`<g transform="translate(${x} ${y}) scale(${scale})">${brand.symbols.tree.markup}</g>`);
    expect(treeline).toContain('viewBox="0 230 960 370"');
  });
});

// AC-013: README sections run from a line-initial "## " heading to the next
// one, or to the end of the file.
export function readmeSections(text) {
  const sections = {};
  const parts = text.split(/^## /m).slice(1);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    sections[part.slice(0, newline).trim()] = part.slice(newline + 1);
  }
  return sections;
}
const README_RULES = {
  "Brand system": ["brand/brand.json", "--hart-blue", "--sky", "--frost", "--deep", "--night", "--slate", "--line", "--snow", "Montserrat", "Open Sans", "public/brand/", "Mountain.jsx"],
  "Run locally": [],
  Tests: ["npm test", "npm run test:e2e", "Google Chrome"],
  "Edit the site": ["src/style.css", "src/tokens.js", "src/content/", "public/media/", "src/pages/", "fallback"],
};
const readmeProblems = (text) => {
  const sections = readmeSections(text);
  return Object.entries(README_RULES).flatMap(([heading, needles]) =>
    !(heading in sections)
      ? [`missing ## ${heading}`]
      : needles.filter((n) => !sections[heading].includes(n)).map((n) => `${heading}: ${n}`),
  );
};

describe("README (AC-013)", () => {
  it("documents the brand system, running, tests and editing", () => {
    expect(readmeProblems(read("README.md"))).toEqual([]);
  });
  it("fails when a required string or heading is removed", () => {
    const text = read("README.md");
    expect(readmeProblems(text.replace("--deep", "--dp"))).toEqual(["Brand system: --deep"]);
    expect(readmeProblems(text.replace("## Tests", "### Tests"))).toContain("missing ## Tests");
    expect(readmeProblems(text.replaceAll("src/pages/", "src/x/"))).toContain("Edit the site: src/pages/");
  });
});
