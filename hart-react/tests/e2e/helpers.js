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
  // Let the load animation (hart-rise) settle before measuring layout. The
  // supporters marquee loops forever, so only finite animations are awaited.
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
