import fs from "node:fs";

export const brand = JSON.parse(fs.readFileSync("brand/brand.json", "utf8"));
export const WIDTHS = [375, 768, 1440];
export const rgb = (hex) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
export const KIT = {
  hartBlue: rgb("#00AEEF"),
  sky: rgb("#A0CDEF"),
  frost: rgb("#EAF5FC"),
  deep: rgb("#00719C"),
  night: rgb("#0A2A3F"),
  slate: rgb("#566B78"),
  line: rgb("#D3E0E8"),
  snow: rgb("#FFFFFF"),
};

export async function open(page, path, width = 1440) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => !document.querySelector('[role="status"]')?.textContent?.startsWith("Loading"));
  // Let the first screen's entrance settle before measuring layout.
  await settled(page);
}

// Waits for every finite animation to end: the home page's entrance, or a menu
// opening (it fades in as it drops). The supporters marquee loops forever, so
// it is not awaited.
export async function settled(page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  );
}

// Browser-side helpers, installed on window.__hart.
export async function installHelpers(page) {
  await page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility === "visible" && cs.display !== "none";
    };
    const hasOwnText = (el) =>
      [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const focusable = (el) =>
      el.matches('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    // D-031 element set: own text, focusable, or img.
    const elementSet = (root) =>
      [...root.querySelectorAll("*")].filter(
        (el) => visible(el) && (hasOwnText(el) || focusable(el) || el.tagName === "IMG"),
      );
    const box = (el, grow = 0) => {
      const r = el.getBoundingClientRect();
      return { left: r.left - grow, top: r.top - grow, right: r.right + grow, bottom: r.bottom + grow };
    };
    const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const inside = (a, b, tol = 0.5) =>
      a.left >= b.left - tol && a.top >= b.top - tol && a.right <= b.right + tol && a.bottom <= b.bottom + tol;
    const paddingBox = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        left: r.left + parseFloat(cs.borderLeftWidth),
        top: r.top + parseFloat(cs.borderTopWidth),
        right: r.right - parseFloat(cs.borderRightWidth),
        bottom: r.bottom - parseFloat(cs.borderBottomWidth),
      };
    };
    const ground = (el) => {
      for (let node = el; node; node = node.parentElement) {
        const bg = getComputedStyle(node).backgroundColor;
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return bg;
      }
      return "rgb(255, 255, 255)";
    };
    const parse = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = (c) => {
      const [r, g, b] = parse(c).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    window.__hart = { visible, elementSet, box, overlaps, inside, paddingBox, ground, ratio };
  });
}

// Axe can't read the pixels behind the tilted heading on the painted sky.
// Render the same glyphs in magenta to locate their solid interiors, then
// sample the actual scene under each one with the text made transparent.
export async function headlineContrast(page) {
  const title = page.locator("#hh-title > span");
  const ink = await title.evaluate((el) => getComputedStyle(el).color);
  const clip = await title.boundingBox();
  const capture = async (color) => {
    const style = await page.addStyleTag({
      content: `#hh-title > span { color: ${color} !important }`,
    });
    try {
      return (await page.screenshot({ clip })).toString("base64");
    } finally {
      await style.evaluate((el) => el.remove());
    }
  };
  const mask = await capture("magenta");
  const scene = await capture("transparent");
  return page.evaluate(async ({ mask, scene, ink }) => {
    async function pixels(data) {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, image.width, image.height).data;
    }
    const glyphs = await pixels(mask);
    const sky = await pixels(scene);
    let min = Infinity;
    for (let i = 0; i < glyphs.length; i += 4) {
      if (glyphs[i] !== 255 || glyphs[i + 1] !== 0 || glyphs[i + 2] !== 255) continue;
      const rgb = `rgb(${sky[i]},${sky[i+1]},${sky[i+2]})`;
      min = Math.min(min, window.__hart.ratio(ink, rgb));
    }
    if (!Number.isFinite(min)) throw new Error("No solid headline pixels found");
    return min;
  }, { mask, scene, ink });
}

// Colour contrast through axe. The kit draws a link's underline as a
// background gradient (assets/motion/motion.css), so axe cannot tell the
// ground behind those links and lists them as "incomplete". Each of those is
// measured here instead: its text colour against the first solid ground
// behind it, at the WCAG AA ratio for its size (D-060).
export async function contrast(page, include) {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  let axe = new AxeBuilder({ page }).withRules(["color-contrast"]);
  if (include) axe = axe.include(include);
  const results = await axe.analyze();
  // axe leaves two cases undecided: text over a gradient, and a link scrolled
  // out of view inside a sideways-scrolling row (the section links on a phone,
  // D-061), which it reads as obscured. Both are measured here instead,
  // against the ground the element actually sits on. A third: on the home
  // page the floodlight's pool on the snow (a faint yellow gradient, D-063)
  // reaches behind one corner of the hero's paragraph, which axe reports as a
  // partial overlap.
  const gradient = /background gradient|partially obscured|partially overlaps/;
  const onSky = (n) => n.target[0] === "#hh-title > span";
  const summarise = (list) =>
    list
      .map((r) => ({
        id: r.id,
        nodes: r.nodes
          .filter((n) => list !== results.incomplete ||
            (!onSky(n) && !gradient.test(n.any[0]?.message || "")))
          .map((n) => n.target.join(" ") + " " + (n.any[0]?.message || "")),
      }))
      .filter((r) => r.nodes.length);
  const measured = results.incomplete.flatMap((r) =>
    r.nodes.filter((n) => gradient.test(n.any[0]?.message || "")).map((n) => n.target[0]),
  );
  await installHelpers(page);
  const low = await page.evaluate((selectors) => {
    const { ground, ratio } = window.__hart;
    return selectors.flatMap((selector) => {
      const el = document.querySelector(selector);
      if (!el) return [];
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
      const r = ratio(cs.color, ground(el));
      return r < (large ? 3 : 4.5) ? [`${selector} ${r.toFixed(2)}`] : [];
    });
  }, measured);
  if (results.incomplete.some((rule) => rule.nodes.some(onSky))) {
    const minimum = await headlineContrast(page);
    if (minimum < 3) low.push(`#hh-title ${minimum.toFixed(2)}`);
  }
  return { violations: summarise(results.violations), incomplete: summarise(results.incomplete), low };
}
