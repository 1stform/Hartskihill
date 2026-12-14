import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { css, rootVars, rules, splitRoot, stripComments } from "../helpers/css";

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
// The kit (public/assets, the taste-skill system, D-060) draws the page; these
// checks cover the app's own source: src/ and index.html.

describe("visitor brand pack", () => {
  it("shares its identity, wording and fonts with the website", () => {
    const pack = JSON.parse(read("brand/brandkit-pack.json"));
    expect([pack.id, pack.brandVersion]).toEqual([brand.id, brand.version]);
    expect(brand.copy.tagline).toBe("Ride the Hart");
    expect(brand.web.landing.cta).toBe("Tickets and passes");
    expect(brand.fonts.body.family).toBe("Figtree");
    expect(brand.fonts.displayRegular.family).toBe("Gabarito");
    expect(brand.fonts.hero.family).toBe("Archivo Hart 66");
    expect(brand.fonts.display.family).toBe("Archivo Hart 74");
    expect(brand.fonts.label.family).toBe("Archivo Hart 94");
  });
  it("has distinct icons for expanding the map and seeing the full city", () => {
    const paths = JSON.parse(read("brand/digital/icons.json"));
    expect(paths.expand).toBeTruthy();
    expect(paths.extent).toBeTruthy();
    expect(paths.expand).not.toBe(paths.extent);
  });
});

describe("kit colours (AC-001)", () => {
  it("declares the nine kit colours in :root (AC-001a)", () => {
    const vars = rootVars();
    const map = { "hart-blue": "blue", sky: "sky", frost: "frost", deep: "deep", night: "night", slate: "slate", line: "line", snow: "white", black: "black" };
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
    expect(html).toMatch(/<meta name="theme-color" content="#ffffff"/i);
    expect(html).toMatch(/<link rel="icon" href="\/brand\/hart-ski-hill-avatar-blue\.png"/);
    const { rest } = splitRoot();
    expect(rest).not.toMatch(/--ink\s*:/);
    expect(rootVars().ink).toBe("var(--night)");
  });
});

describe("the dealt pairing (AC-003a–c, D-060)", () => {
  it("loads Gabarito for display and Figtree for text, and Archivo for shared display headings", () => {
    const html = read("index.html");
    expect(html).toContain('href="%BASE_URL%fonts/faces.css"');
    expect(html).not.toContain("fonts.googleapis.com");
    const credits = read("src/components/PhotoCredits.jsx");
    expect(credits.match(/commons.wikimedia.org/g)).toHaveLength(8);
    expect(credits).not.toContain("fonts.googleapis.com");
    const sheet = read("public/fonts/faces.css");
    const families = [...sheet.matchAll(/font-family: "([A-Za-z]+)"/g)].map((m) => m[1]);
    expect(families).toEqual(["Gabarito", "Figtree", "Archivo", "Archivo"]);
    const files = [...sheet.matchAll(/url\("\.\/(.+?\.woff2)"\)/g)];
    expect(files).toHaveLength(4);
    for (const [, file] of files) {
      expect(fs.readFileSync("public/fonts/" + file).subarray(0, 4).toString()).toBe("wOF2");
    }
    // The shared display lettering also labels the footer navigation.
    const users = sources().filter((f) => f !== "index.html" && /archivo/i.test(read(f)));
    expect(users).toEqual(["src/controls.css", "src/home.css", "src/mountain.css", "src/style.css"]);
    expect(html).toMatch(/--font-display:\s*"Gabarito"/);
    expect(html).toMatch(/--font-text:\s*"Figtree"/);
    expect(read("src/main.jsx")).not.toMatch(/@fontsource/);
  });
  it("depends on no font package (AC-003b)", () => {
    const pkg = JSON.parse(read("package.json"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(deps.filter((d) => d.includes("fontsource"))).toEqual([]);
  });
  it("mentions no other family (AC-003c)", () => {
    const text = sourceText().toLowerCase();
    for (const family of ["barlow", "dm sans", "saira", "public sans", "montserrat", "open sans"])
      expect(text, family).not.toContain(family);
  });
});

describe("icons are reserved for controls", () => {
  it("ships no SVG file in public/brand", () => {
    expect(fs.readdirSync("public/brand").filter((f) => !f.endsWith(".png"))).toEqual([]);
  });
  it("only draws the shared control icons and loads no icon library", () => {
    expect(sources().filter(f => read(f).includes("<svg"))).toEqual(["src/components/Icon.jsx"]);
    const icon = read("src/components/Icon.jsx");
    expect(icon).toContain('aria-hidden="true"');
    expect(icon).toContain('focusable="false"');
    const text = sourceText().toLowerCase();
    expect(sources().filter(f => read(f).includes(".svg"))).toEqual(["src/supporters.json"]);
    for (const sign of ["lucide", "pattern-"])
      expect(text, sign).not.toContain(sign);
    const pkg = JSON.parse(read("package.json"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(deps.filter((d) => /icon|lucide|heroicons|feather/.test(d))).toEqual([]);
  });
  it("ships a self-contained vector for each current partner and sponsor", () => {
    const { partners, tiers } = JSON.parse(read("src/supporters.json"));
    const all = [...partners, ...tiers.flatMap(tier => tier.logos)];
    expect(new Set(all.map(mark => mark.src)).size).toBe(16);
    for (const { name, src } of all) {
      expect(src).toMatch(/^\/media\/supporters\/[a-z0-9-]+\.svg$/);
      const svg = read("public" + src);
      expect(svg).toContain("<title>" + name.replaceAll("&", "&amp;") + "</title>");
      expect(svg).toMatch(/<svg [^>]*viewBox=/);
      expect(svg).toContain("<path");
      expect(svg).not.toMatch(/<(?:image|script|text|foreignObject)\b|data:|href="(?!#)|url\((?!#)/i);
    }
  });
  it("keeps the page surfaces and footer free of gradients", () => {
    const { rest } = splitRoot();
    expect(rest).not.toMatch(/text-transform\s*:\s*uppercase/);
    expect(rest).not.toContain("gradient(");
    // The kit's .link draws its own arrow; the source never types one.
    expect(sourceText()).not.toMatch(/[→↗›»]|&rarr;|&rsaquo;/);
  });
});

describe("one system of controls (D-058, D-059)", () => {
  it("rounds nothing of its own: the kit's square place radius stands", () => {
    const round = rules().filter(({ body }) => body.includes("border-radius"));
    expect(round.map((r) => r.selector)).toEqual([]);
  });
  it("times every transition and menu with the motion tokens", () => {
    const vars = rootVars();
    expect([vars["m-in"], vars["m-out"], vars["m-press"], vars["m-panel"]]).toEqual(["150ms", "120ms", "90ms", "200ms"]);
    const { rest } = splitRoot();
    const combined = rest + read("src/controls.css");
    expect(combined).toContain("background-color var(--m-in) var(--ease)");
    expect(combined).toContain("transform var(--m-out) var(--ease)");
    const timed = [...combined.matchAll(/transition(?:-duration)?\s*:\s*([^;]+);/g)].map((m) => m[1]);
    expect(timed.length).toBeGreaterThan(5);
    // A literal time is allowed only as the reduced-motion zero.
    expect(timed.filter((v) => /\d(ms|s)\b/.test(v) && !/^0s/.test(v.trim()))).toEqual([]);
  });
  it("moves a control only by transform, and a hover only where a pointer can hover", () => {
    const { rest } = splitRoot();
    expect(rest).not.toMatch(/transition[^;]*\b(width|height|margin|padding|top|left)\b/);
    // One button, the kit's .btn (D-061): this stylesheet draws none of its
    // own. The kit's motion layer steps it up only where a pointer can hover
    // and presses it on click.
    expect(rest).not.toMatch(/\.button\b/);
    const motion = fs.readFileSync("public/assets/motion/motion.css", "utf8");
    const step = motion.split("@media (hover: hover) and (pointer: fine)")[1];
    expect(step).toContain(".btn:hover { transform: translateY(-1px); }");
    expect(motion).toContain(".btn:active { transform: translateY(1px) scale(.985); }");
  });
});

describe("one pattern, used once (D-054)", () => {
  const file = "public/pattern/hart-treeline-snow.png";
  it("masks the kit’s sky trees in the same positions on the white footer", async () => {
    const { treeline, TOP } = await import("../../scripts/treeline.mjs");
    const field = brand.patterns.find((p) => p.id === "field");
    const { width, height, markup } = treeline(brand);
    expect([field.title, field.background, width, height]).toEqual(["Treeline", "white", 1222, 370]);
    expect(field.width).toBe(width);
    for (const tree of field.place) {
      expect(tree.colour).toBe("sky");
      expect(tree.x).toBeGreaterThanOrEqual(0);
      expect(tree.x + tree.scale * brand.symbols.tree.viewBox[2]).toBeLessThanOrEqual(width);
    }
    expect(markup).toContain(`fill="${brand.colours.white}"`);
    // Six trees, and the same six again one repeat on, so the row has no seam.
    expect(markup.split(brand.symbols.tree.markup)).toHaveLength(2 * field.place.length + 1);
    for (const { x, y, scale } of field.place) {
      expect(markup, `tree at ${x}`).toContain(`translate(${x} ${y - TOP}) scale(${scale})`);
      expect(markup, `tree at ${x}`).toContain(`translate(${x + width} ${y - TOP}) scale(${scale})`);
    }
  });
  it("ships as one PNG the size of the kit row", () => {
    expect(files("public/pattern")).toEqual([file]);
    const png = fs.readFileSync(file);
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1222, 370]);
  });
  it("uses the kit’s Treeline as a sky-blue divider across the footer", () => {
    const text = stripComments(css());
    expect(text.match(/url\(([^)]*)\)/g)).toEqual(['url("/pattern/hart-treeline-snow.png")']);
    expect(text).toContain("center bottom / auto 100% round no-repeat");
    const masks = rules().filter(({ body }) => /mask(?:-image)?:/.test(body));
    expect(masks.map((r) => r.selector)).toEqual([".site-footer::before"]);
    expect(masks[0].body).toContain("background: var(--sky)");
    const users = rules().filter(({ body }) => body.includes("url("));
    expect(users.map((r) => r.selector)).toEqual([".site-footer::before"]);
    expect(sourceText().match(/hart-treeline-snow/g)).toHaveLength(1);
  });
});

describe("no retyped prices (AC-006c)", () => {
  it.each(["src/components/Home.jsx", "src/components/Shell.jsx", "src/rates.js"])("%s has no $<digit> literal", (file) => {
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
    const { version, zipSha256, files: manifest } = JSON.parse(read("tests/fixtures/brand-manifest.json"));
    expect(version).toBe(brand.version);
    expect(zipSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(Object.keys(manifest)).toHaveLength(19);
    expect(Object.keys(manifest).filter(path => path.startsWith("brand/")).sort()).toEqual(files("brand").sort());
    for (const [file, hash] of Object.entries(manifest)) expect(sha(file), file).toBe(hash);
  });
  it("serves only kit logo artwork from public/brand (AC-015b)", () => {
    const { files: manifest } = JSON.parse(read("tests/fixtures/brand-manifest.json"));
    // The kit's files, and the horizontal logo scaled down for the bar
    // (280 and 440 wide: the kit's file is 2400 wide, D-060).
    // Keep the scaled versions of both official logo colours available.
    const scaled = [
      "public/brand/hart-ski-hill-horizontal-blue-280.png",
      "public/brand/hart-ski-hill-horizontal-blue-440.png",
      "public/brand/hart-ski-hill-horizontal-reverse-280.png",
      "public/brand/hart-ski-hill-horizontal-reverse-440.png",
    ];
    expect(files("public/brand").sort()).toEqual(
      [...Object.keys(manifest).filter((f) => f.startsWith("public/brand/")), ...scaled].sort(),
    );
    for (const [file, width] of [[scaled[0], 280], [scaled[1], 440], [scaled[2], 280], [scaled[3], 440]]) {
      const png = fs.readFileSync(file);
      expect(png.subarray(1, 4).toString()).toBe("PNG");
      expect(png.readUInt32BE(16)).toBe(width);
    }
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
  "Brand system": ["brand/brand.json", "--hart-blue", "--sky", "--frost", "--deep", "--night", "--slate", "--line", "--snow", "Gabarito", "public/brand/", ".png"],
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
