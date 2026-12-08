import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { CONTRAST_PAIRS, TOKENS } from "../../src/tokens";
import path from "node:path";
import { contrast, rootVars, rules, splitRoot } from "../helpers/css";

// Every .js and .jsx file under src, except archived content.
function sourceFiles(dir = "src") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return full.includes("content") ? [] : sourceFiles(full);
    return /\.(js|jsx)$/.test(e.name) ? [full] : [];
  });
}

const brand = JSON.parse(fs.readFileSync("brand/brand.json", "utf8"));
const KIT = { "hart-blue": "blue", sky: "sky", frost: "frost", deep: "deep", night: "night", slate: "slate", line: "line", snow: "white" };
// D-019, verbatim.
const D019 = [
  ["night", "snow", 4.5, "text"], ["night", "frost", 4.5, "text"], ["night", "hart-blue", 4.5, "text"],
  ["slate", "snow", 4.5, "text"], ["slate", "frost", 4.5, "text"], ["deep", "snow", 4.5, "text"],
  ["deep", "frost", 4.5, "text"], ["snow", "night", 4.5, "text"], ["frost", "night", 4.5, "text"],
  ["sky", "night", 4.5, "text"], ["hart-blue", "night", 4.5, "text"],
  ["night", "snow", 3, "focus"], ["night", "frost", 3, "focus"], ["night", "hart-blue", 3, "focus"],
  ["hart-blue", "night", 3, "focus"],
  ["slate", "snow", 3, "ui"], ["slate", "frost", 3, "ui"], ["hart-blue", "night", 3, "ui"],
];

// Resolve var(--x) chains in :root to a kit hex.
function resolve(value, vars = rootVars()) {
  const m = value.match(/^var\(--([\w-]+)\)$/);
  return m ? resolve(vars[m[1]], vars) : value;
}

describe("contrast pairs (AC-005a)", () => {
  it("lists exactly the D-019 pairs", () => {
    expect(CONTRAST_PAIRS.map((p) => [p.fg, p.bg, p.min, p.use])).toEqual(D019);
  });
  it("defines tokens as the kit palette, in :root and in brand.json", () => {
    const vars = rootVars();
    const hexVars = Object.keys(vars).filter((n) => /^#[0-9a-f]{6}$/i.test(vars[n]));
    expect(hexVars.sort()).toEqual(Object.keys(TOKENS).sort());
    for (const [token, hex] of Object.entries(TOKENS)) {
      expect(vars[token].toLowerCase(), token).toBe(hex.toLowerCase());
      expect(brand.colours[KIT[token]].toLowerCase(), token).toBe(hex.toLowerCase());
    }
  });
  it("makes every role alias a var() of a kit token", () => {
    const vars = rootVars();
    for (const name of ["ink", "paper", "muted", "link", "focus", "focus-on-dark", "control-edge"]) {
      const m = vars[name].match(/^var\(--([\w-]+)\)$/);
      expect(m, name).not.toBeNull();
      expect(Object.keys(TOKENS)).toContain(m[1]);
    }
  });
  it.each(CONTRAST_PAIRS.map((p) => [`${p.fg} on ${p.bg} (${p.use})`, p]))("%s meets its minimum", (_, p) => {
    expect(contrast(TOKENS[p.fg], TOKENS[p.bg])).toBeGreaterThanOrEqual(p.min);
  });
});

describe("no stray colours (AC-005b)", () => {
  it("keeps colour literals inside :root", () => {
    const { rest } = splitRoot();
    expect(rest).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(rest).not.toMatch(/\b(rgba?|hsla?)\(/i);
  });
  it("uses no inline colour styles in src (components and pages)", () => {
    for (const file of sourceFiles()) {
      const text = fs.readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/style=\{\{[^}]*(#[0-9a-f]{3,8}|rgb|hsl)/i);
    }
  });
});

describe("kit colour rules (AC-015c, static part)", () => {
  it("sets Hart blue or sky text only inside .on-night", () => {
    const vars = rootVars();
    const light = [TOKENS["hart-blue"], TOKENS.sky].map((h) => h.toLowerCase());
    const offenders = rules()
      .filter(({ body }) =>
        [...body.matchAll(/(?:^|[;\s])color\s*:\s*([^;]+)/g)].some(([, v]) =>
          light.includes(String(resolve(v.trim(), vars)).toLowerCase()),
        ),
      )
      .filter(({ selector }) =>
        selector.split(",").some((s) => !s.trim().startsWith(".on-night")),
      );
    expect(offenders.map((r) => r.selector)).toEqual([]);
  });
  it("puts .on-night on exactly the CTA panels (the footer is the kit's closing screen, D-060)", () => {
    // Every string literal in src that mentions on-night, however it is written.
    // The three CTA-panel literals are in src/pages/models.js (rates, snow
    // school, contact); the AC-017e DOM check covers the panels at runtime.
    const uses = sourceFiles().flatMap((file) =>
      [...fs.readFileSync(file, "utf8").matchAll(/["'`]([^"'`\n]*\bon-night\b[^"'`\n]*)["'`]/g)].map((m) => m[1]),
    );
    expect(uses.sort()).toEqual([
      "cta-panel on-night",
      "cta-panel on-night",
      "cta-panel on-night",
    ]);
  });
  it("puts no element on a Hart blue band: the footer's Treeline strip is its ground (D-061)", () => {
    const uses = sourceFiles().flatMap((file) =>
      [...fs.readFileSync(file, "utf8").matchAll(/["'`]([^"'`\n]*\bon-blue\b[^"'`\n]*)["'`]/g)].map((m) => m[1]),
    );
    expect(uses).toEqual([]);
  });
  it("sets only night text on Hart blue", () => {
    const vars = rootVars();
    const offenders = rules()
      .filter(({ selector }) => selector.split(",").some((s) => s.trim().startsWith(".on-blue")))
      // A rule that sets its own ground (the night button on the band) puts
      // its text on that ground, not on Hart blue; CONTRAST_PAIRS covers it.
      .filter(({ body }) => !/background(-color)?\s*:/.test(body))
      .filter(({ body }) =>
        [...body.matchAll(/(?:^|[;\s])color\s*:\s*([^;]+)/g)].some(
          ([, v]) => String(resolve(v.trim(), vars)).toLowerCase() !== TOKENS.night.toLowerCase(),
        ),
      );
    expect(offenders.map((r) => r.selector)).toEqual([]);
  });
});
