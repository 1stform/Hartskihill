// Brand colour tokens: the kit palette (brand/brand.json `colours`), declared
// identically in src/style.css :root. Checked by tests/unit/contrast.test.js.
export const TOKENS = {
  "hart-blue": "#00AEEF",
  sky: "#A0CDEF",
  frost: "#EAF5FC",
  deep: "#00719C",
  night: "#0A2A3F",
  slate: "#566B78",
  line: "#D3E0E8",
  snow: "#FFFFFF",
  black: "#000000",
};

// Minimum contrast by use. Filled controls have a higher target for labels and icons.
export const CONTRAST_PAIRS = [
  // Text, 4.5:1
  { fg: "night", bg: "snow", min: 4.5, use: "text" },
  { fg: "night", bg: "frost", min: 4.5, use: "text" },
  { fg: "night", bg: "hart-blue", min: 4.5, use: "text" },
  { fg: "slate", bg: "snow", min: 4.5, use: "text" },
  { fg: "slate", bg: "frost", min: 4.5, use: "text" },
  { fg: "deep", bg: "snow", min: 4.5, use: "text" },
  { fg: "deep", bg: "frost", min: 4.5, use: "text" },
  { fg: "snow", bg: "night", min: 4.5, use: "text" },
  { fg: "frost", bg: "night", min: 4.5, use: "text" },
  { fg: "sky", bg: "night", min: 4.5, use: "text" },
  { fg: "hart-blue", bg: "night", min: 4.5, use: "text" },
  // Primary and selected controls, including hover
  { fg: "black", bg: "hart-blue", min: 7, use: "text" },
  { fg: "black", bg: "sky", min: 7, use: "text" },
  // Focus rings, 3:1
  { fg: "night", bg: "snow", min: 3, use: "focus" },
  { fg: "night", bg: "frost", min: 3, use: "focus" },
  { fg: "night", bg: "hart-blue", min: 3, use: "focus" },
  { fg: "hart-blue", bg: "night", min: 3, use: "focus" },
  // UI boundaries, 3:1
  { fg: "deep", bg: "snow", min: 3, use: "ui" },
  { fg: "deep", bg: "frost", min: 3, use: "ui" },
  { fg: "slate", bg: "snow", min: 3, use: "ui" },
  { fg: "slate", bg: "frost", min: 3, use: "ui" },
  { fg: "hart-blue", bg: "night", min: 3, use: "ui" },
];
