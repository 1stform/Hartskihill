import rates from "./content/pages/rates.json";

// Rows shown in the home page day-ticket strip (D-010), in this order.
const ALLOWED = ["Adult", "Student", "Youth", "Child", "Family"];
const PRICE = /^\$\d+$/;

function text(node) {
  if (typeof node === "string") return node;
  return (node?.children || []).map(text).join(" ");
}
const clean = (value) => text(value).replace(/\s+/g, " ").trim();

function findAll(node, tag, out = []) {
  if (!node || typeof node === "string") return out;
  if (node.tag === tag) out.push(node);
  for (const child of node.children || []) findAll(child, tag, out);
  return out;
}

/**
 * Day-pass prices parsed from the first table on the rates page, so the
 * home page never repeats prices by hand. Returns [] when the table is
 * missing or unrecognisable, and the strip is then left out.
 */
export function getDayRates(nodes = rates) {
  const table = (Array.isArray(nodes) ? nodes : []).flatMap((node) =>
    findAll(node, "table"),
  )[0];
  if (!table) return [];
  const rows = findAll(table, "tr").map((row) =>
    row.children
      .filter((cell) => cell.tag === "td" || cell.tag === "th")
      .map(clean),
  );
  const header = rows[0] || [];
  const full = header.findIndex((cell) => /^full day$/i.test(cell));
  const half = header.findIndex((cell) =>
    /^half day\s*\/\s*night$/i.test(cell),
  );
  if (full < 0 || half < 0) return [];
  const found = new Map();
  for (const row of rows.slice(1)) {
    const label = (row[0] || "").split(" (")[0].trim();
    if (!ALLOWED.includes(label) || found.has(label)) continue;
    if (!PRICE.test(row[full] || "") || !PRICE.test(row[half] || "")) continue;
    found.set(label, { label, full: row[full], half: row[half] });
  }
  if (!found.has("Adult")) return [];
  return ALLOWED.filter((label) => found.has(label)).map((label) =>
    found.get(label),
  );
}
