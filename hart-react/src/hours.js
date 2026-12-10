import hours from "./content/pages/hours.json";

// The season's regular hours, read from the schedule on the hours page, so the
// home page never retypes a time (D-061). The schedule's rows read
// "Jan 5 onward (weekdays)" and "Jan 5 onward (weekends)".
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
const TIME = /^\d{1,2}:\d{2}\s?(am|pm)$/i;

/**
 * { from, season, rows: [{ days, open, close }] } for the regular weekday and weekend
 * hours, or null when the schedule has no such rows.
 */
export function getRegularHours(nodes = hours) {
  const table = (Array.isArray(nodes) ? nodes : []).flatMap((n) =>
    findAll(n, "table"),
  )[0];
  if (!table) return null;
  const rows = findAll(table, "tr").map((row) =>
    (row.children || [])
      .filter((cell) => cell.tag === "td" || cell.tag === "th")
      .map(clean),
  );
  const header = rows[0] || [];
  const open = header.findIndex((c) => /^opening$/i.test(c));
  const close = header.findIndex((c) => /^closing$/i.test(c));
  if (open < 0 || close < 0) return null;
  let from = null;
  const found = [];
  for (const row of rows.slice(1)) {
    const match = /^(.+?) onward \((weekdays|weekends)\)$/i.exec(row[0] || "");
    if (!match || !TIME.test(row[open]) || !TIME.test(row[close])) continue;
    from = from || match[1];
    found.push({
      days: match[2][0].toUpperCase() + match[2].slice(1).toLowerCase(),
      open: row[open],
      close: row[close],
    });
  }
  if (!found.length) return null;
  // The season the schedule is for, from its heading ("Holiday schedule
  // 2025/26 …"), so the home page says which season the hours are from.
  const intro = (Array.isArray(nodes) ? nodes : []).map(clean).join(" ");
  const season = /\b(\d{4}\/\d{2})\b/.exec(intro)?.[1] || null;
  return { from, season, rows: found };
}

/**
 * Every row of the schedule, in the page's order, for the home page's hours
 * table and its "open today" line (D-063):
 * { season, rows: [{ days, open, close, closed }] }, or null when the page
 * has no schedule. `days`, `open` and `close` are the page's own words.
 */
export function getSchedule(nodes = hours) {
  const list = Array.isArray(nodes) ? nodes : [];
  const table = list.flatMap((n) => findAll(n, "table"))[0];
  if (!table) return null;
  const rows = findAll(table, "tr").map((row) =>
    (row.children || [])
      .filter((cell) => cell.tag === "td" || cell.tag === "th")
      .map(clean),
  );
  const header = rows[0] || [];
  const open = header.findIndex((c) => /^opening$/i.test(c));
  const close = header.findIndex((c) => /^closing$/i.test(c));
  if (open < 0 || close < 0) return null;
  const found = rows
    .slice(1)
    .filter((row) => row[0])
    .map((row) => {
      const closed = /^closed$/i.test(row[open] || "");
      if (!closed && !(TIME.test(row[open]) && TIME.test(row[close]))) return null;
      return closed
        ? { days: row[0], closed: true }
        : { days: row[0], open: row[open], close: row[close], closed: false };
    })
    .filter(Boolean);
  if (!found.length) return null;
  const season = /\b(\d{4}\/\d{2})\b/.exec(list.map(clean).join(" "))?.[1] || null;
  return { season, rows: found };
}
