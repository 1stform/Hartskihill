// What the hill is doing today, worked out from the hours page's schedule
// (src/hours.js) and the clock in Prince George (D-063). Pure functions: the
// home page calls them after it has mounted, so the prerendered HTML never
// carries a date.
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const shortMonth = (month) => SHORT[month - 1];

// A season runs July to June, so December sorts before January.
export const seasonKey = (month, day) => ((month + 5) % 12) * 100 + (day || 0);

// The date and time in Prince George: { year, month, day, minutes }.
export function hillNow(date = new Date()) {
  try {
    const parts = {};
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Vancouver",
      year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hourCycle: "h23",
    })
      .formatToParts(date)
      .forEach((p) => (parts[p.type] = parseInt(p.value, 10)));
    return { year: parts.year, month: parts.month, day: parts.day, minutes: parts.hour * 60 + parts.minute };
  } catch {
    return {
      year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(),
      minutes: date.getHours() * 60 + date.getMinutes(),
    };
  }
}
const weekday = (year, month, day) => new Date(Date.UTC(year, month - 1, day)).getUTCDay();

// "9:00 am" as minutes after midnight.
function minutes(time) {
  const m = /^(\d{1,2}):(\d{2})\s?(am|pm)$/i.exec(time || "");
  if (!m) return null;
  return ((Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0)) * 60 + Number(m[2]);
}

// A schedule row's days, as the hours page writes them: "Dec 20-23",
// "Dec 24", "Jan 5 onward (weekdays)".
function span(days) {
  const m = /^([A-Z][a-z]{2}) (\d{1,2})(?:\s*-\s*(\d{1,2}))?(?: onward \((weekdays|weekends)\))?$/.exec(days || "");
  if (!m) return null;
  const month = SHORT.indexOf(m[1]) + 1;
  if (!month) return null;
  const onward = Boolean(m[4]);
  return {
    from: seasonKey(month, Number(m[2])),
    to: onward ? Infinity : seasonKey(month, Number(m[3] || m[2])),
    month,
    day: Number(m[2]),
    only: m[4] ? m[4].toLowerCase() : null,
  };
}

/**
 * Today at the hill: { state, row, index, opening }.
 * state: "before" (the season has not opened), "open" (lifts run today, see
 * `phase`: "early", "now" or "done"), "closed" (a closed day in the season),
 * "after" (the season is over), "unconfirmed" (another season's hours)
 * or null when the schedule cannot be read.
 * `lastMonth` is the last month with an event on the events page; the
 * schedule itself has no closing date.
 */
export function todayAt(schedule, now, lastMonth = 3) {
  const rows = (schedule?.rows || []).map((row) => ({ row, span: span(row.days) }));
  const first = rows.find((r) => r.span);
  if (!first || !now) return { state: null };
  // A past winter’s calendar cannot tell visitors when the lifts run today.
  const startYear = now.year - (now.month < 7 ? 1 : 0);
  if (schedule.season && schedule.season !== `${startYear}/${String(startYear + 1).slice(-2)}`)
    return { state: "unconfirmed" };
  const opening = { month: first.span.month, day: first.span.day, row: first.row };
  opening.weekday = DAY_NAMES[weekday(now.year + (opening.month < 7 && now.month >= 7 ? 1 : 0), opening.month, opening.day)];
  const key = seasonKey(now.month, now.day);
  if (key < first.span.from) return { state: "before", opening, index: rows.indexOf(first) };
  if (key > seasonKey(lastMonth, 31)) return { state: "after", opening };
  const weekend = [0, 6].includes(weekday(now.year, now.month, now.day));
  const index = rows.findIndex(
    ({ span: s }) =>
      s && key >= s.from && key <= s.to && (!s.only || (s.only === "weekends") === weekend),
  );
  if (index < 0) return { state: null, opening };
  const { row } = rows[index];
  if (row.closed) return { state: "closed", row, index, opening };
  const open = minutes(row.open);
  const close = minutes(row.close);
  const phase = now.minutes < open ? "early" : now.minutes < close ? "now" : "done";
  return { state: "open", phase, row, index, opening };
}
