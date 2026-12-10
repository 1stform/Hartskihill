import events from "./content/pages/events.json";
import { splitLines } from "./pages/models";

// The season's events, read from the events page so the home page never
// retypes a date or a name (D-063). The page lists them a month to a column,
// one line each: "January 9th - Live Music with Brian Pataky 6pm to 9pm".
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const kids = (n) => (n && Array.isArray(n.children) ? n.children : []);
const textOf = (n) => (typeof n === "string" ? n : kids(n).map(textOf).join(""));
const clean = (n) => textOf(n).replace(/\s+/g, " ").trim();
function findAll(node, tag, out = []) {
  if (!node || typeof node === "string") return out;
  if (node.tag === tag) out.push(node);
  for (const child of kids(node)) findAll(child, tag, out);
  return out;
}
const ORD = "(?:st|nd|rd|th)?";
const DATED = new RegExp(
  `^(${MONTHS.join("|")}) (\\d{1,2})${ORD}(?:\\s*(?:-|to)\\s*(\\d{1,2})${ORD})?\\s+-\\s+(.+)$`,
  "i",
);
const MUSIC = /^Live Music with (.+?)\s+(\d{1,2}\s?[ap]m to \d{1,2}\s?[ap]m)$/i;
const TRAILING_TIME = /\s+\d{1,2}(?::\d{2})?\s?(?:[ap]m)?\s+to\s+\d{1,2}(?::\d{2})?\s?(?:[ap]m)?$/i;

// The event's name: the line up to its first "!", " - " or "(", without a
// time at its end. What is left of the line is its note. Both are the page's
// own words; nothing is added.
function nameAndNote(text) {
  const cut = text.search(/!| - | \(/);
  const name = (cut < 0 ? text : text.slice(0, cut)).replace(TRAILING_TIME, "").trim();
  const note = text
    .slice(name.length)
    .replace(/^[\s!–-]+/, "")
    .replace(/^\((.*)\)$/, "$1")
    .trim();
  return { name: name || text, note: name ? note : "" };
}

/**
 * [{ month, day, endDay, name, note, music, time }] in the page's order.
 * `month` is 1 to 12. A line with no date of its own keeps its column's
 * month and has `day: null`. `music` is the performer on a live-music night.
 */
export function getEvents(nodes = events) {
  const out = [];
  const list = Array.isArray(nodes) ? nodes : [];
  for (const column of list.flatMap((n) => findAll(n, "column"))) {
    const heading = kids(column).find((c) => c?.tag === "h2");
    const month = MONTHS.findIndex((m) => m.toLowerCase() === clean(heading).toLowerCase()) + 1;
    if (!month) continue;
    for (const paragraph of kids(column).filter((c) => c?.kind === "paragraph")) {
      for (const line of splitLines(kids(paragraph))) {
        const text = line.map(clean).join(" ").replace(/\s+/g, " ").trim();
        if (!text) continue;
        const dated = DATED.exec(text);
        const body = dated ? dated[4].trim() : text;
        const music = MUSIC.exec(body);
        out.push({
          month: dated ? MONTHS.findIndex((m) => m.toLowerCase() === dated[1].toLowerCase()) + 1 : month,
          day: dated ? Number(dated[2]) : null,
          endDay: dated && dated[3] ? Number(dated[3]) : null,
          music: music ? music[1] : null,
          time: music ? music[2] : null,
          ...(music ? { name: body, note: "" } : nameAndNote(body)),
        });
      }
    }
  }
  return out;
}
