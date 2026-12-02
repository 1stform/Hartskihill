import fs from "node:fs";

export const css = () => fs.readFileSync("src/style.css", "utf8");
export const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "");

// The first top-level `:root { … }` block and the rest of the file.
export function splitRoot(text = stripComments(css())) {
  const start = text.indexOf(":root");
  const open = text.indexOf("{", start);
  const close = text.indexOf("}", open);
  return {
    root: text.slice(open + 1, close),
    rest: text.slice(0, start) + text.slice(close + 1),
  };
}

// Custom properties declared in :root, as { name: value }.
export function rootVars() {
  const vars = {};
  for (const [, name, value] of splitRoot().root.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g))
    vars[name] = value.trim();
  return vars;
}

// Innermost `selector { declarations }` rules, including those inside @media.
export function rules(text = stripComments(css())) {
  return [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
}

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
