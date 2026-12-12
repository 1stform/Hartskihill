import rates from "./content/pages/rates.json" with { type: "json" };

// Rows shown in the home page day-ticket strip (D-010), in this order.
const ALLOWED = ["Adult", "Student", "Youth", "Child", "Family"];
const PRICE = /^\$\d+$/;
const isFree = (price) => Number(price.slice(1)) === 0;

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

// Every priced row of the first table on the rates page: its name as
// written there, and its full-day and half-day/night prices.
function dayRows(nodes) {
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
  const season = header.findIndex((cell) => /^seasons? pass$/i.test(cell));
  if (full < 0 || half < 0) return [];
  return rows
    .slice(1)
    .filter((row) => PRICE.test(row[full] || "") && PRICE.test(row[half] || ""))
    .map((row) => ({
      name: row[0] || "",
      full: row[full],
      half: row[half],
      season: season >= 0 && PRICE.test(row[season] || "") ? row[season] : null,
    }));
}

/**
 * Day-pass prices parsed from the first table on the rates page, so the
 * home page never repeats prices by hand. Returns [] when the table is
 * missing or unrecognisable, and the price list is then left out.
 */
export function getDayRates(nodes = rates) {
  const found = new Map();
  for (const { name, full, half, season } of dayRows(nodes)) {
    const label = name.split(" (")[0].trim();
    if (!ALLOWED.includes(label) || found.has(label)) continue;
    found.set(label, season ? { label, full, half, season } : { label, full, half });
  }
  if (!found.has("Adult")) return [];
  return ALLOWED.filter((label) => found.has(label)).map((label) =>
    found.get(label),
  );
}

/**
 * The ticket types that cost nothing for a full day, with the names the
 * rates page gives them ("Senior (65 years +)"). Read from the same table,
 * so the home page never states who skis free by hand.
 */
export function getFreeRates(nodes = rates) {
  return dayRows(nodes)
    .filter((row) => isFree(row.full) && isFree(row.half))
    .map((row) => row.name);
}

/**
 * The passenger-conveyor-only tickets (the beginners' lift), from the second
 * table on the rates page: [{ label, full, half }], with the label shortened
 * to who the ticket is for ("Adult", "6 to 12 years"). [] when the table is
 * missing (D-061).
 */
export function getConveyorRates(nodes = rates) {
  const tables = (Array.isArray(nodes) ? nodes : []).flatMap((node) =>
    findAll(node, "table"),
  );
  const table = tables[1];
  if (!table) return [];
  const rows = findAll(table, "tr").map((row) =>
    row.children
      .filter((cell) => cell.tag === "td" || cell.tag === "th")
      .map(clean),
  );
  const header = rows[0] || [];
  const full = header.findIndex((cell) => /^full day$/i.test(cell));
  const half = header.findIndex((cell) => /^half day\s*\/\s*night$/i.test(cell));
  if (full < 0 || half < 0) return [];
  return rows
    .slice(1)
    .filter(
      (row) =>
        /conveyor/i.test(row[0] || "") &&
        PRICE.test(row[full] || "") &&
        PRICE.test(row[half] || ""),
    )
    .map((row) => ({
      label: row[0]
        .replace(/^passenger conveyor only\s*[-–]?\s*/i, "")
        .replace(/^\((.*)\)$/, (_, inner) => inner)
        .trim(),
      full: row[full],
      half: row[half],
    }));
}

/**
 * The whole day-pass table for the home page (D-063): every priced row with
 * the name the rates page gives it, split at its bracket ("Youth (13 to 18
 * years)" gives label "Youth", detail "13 to 18 years"), and the season the page
 * names. { season, rows: [{ name, label, detail, full, half, season, free }] }.
 */
export function getRateTable(nodes = rates) {
  const season =
    /\b(\d{4}\/\d{2})\b/.exec((Array.isArray(nodes) ? nodes : []).map(clean).join(" "))?.[1] ||
    null;
  const rows = dayRows(nodes).map((row) => {
    const match = /^(.*?)\s*\((.*)\)\s*$/.exec(row.name);
    return {
      ...row,
      label: (match ? match[1] : row.name).trim(),
      detail: match ? match[2].trim() : null,
      free: isFree(row.full) && isFree(row.half),
    };
  });
  return { season, rows };
}

// Apply published prices once, before rendering either the archive table or
// the calculator. Never mutate the archived nodes or expired promotions.
export function withPrices(blocks = rates, prices = {}) {
  if (!Object.keys(prices).length || !blocks?.[1]?.children) return blocks;
  const table = blocks[1];
  const children = table.children.map(section => {
    if (section.tag !== "tbody") return section;
    return { ...section, children: section.children.map(row => {
      if (row.tag !== "tr") return row;
      const label = clean(row.children[0]).split(" (")[0].trim();
      const price = prices[label];
      if (!price) return row;
      return {...row, children: row.children.map((cell,i) => {
        const value = price[[null,"full","half","season"][i]];
        return value == null ? cell : {...cell, children: ["$" + value]};
      })};
    })};
  });
  return [blocks[0], {...table, children}, ...blocks.slice(2)];
}
