// The same schema validates the staff editor's submissions and the public feed.
export const priceTypes = ["Adult", "Student", "Youth", "Child", "Family", "Infant Pass", "Senior"];
const digits = n => String(n).padStart(2, "0");
export function localDate(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Vancouver", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}
export function calendarDate(day) {
  return new Date(day + "T12:00:00Z").toLocaleDateString("en-CA", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}
export function clockTime(time) {
  const [hour, minutes] = time.split(":").map(Number);
  return (hour % 12 || 12) + (minutes ? ":" + digits(minutes) : "") + (hour < 12 ? " am" : " pm");
}
function dateValid(day) {
  if (typeof day !== "string" || !/^20\d\d-\d\d-\d\d$/.test(day)) return false;
  const date = new Date(day + "T12:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0,10) === day;
}
const validTime = time => typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
const record = value => value && typeof value === "object" && !Array.isArray(value);
const text = (s, length) => typeof s === "string" && s.length <= length;
const number = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
export function checkBulletin(data) {
  if (!record(data) || !record(data.report) || !record(data.prices) || !record(data.extras)
    || !Array.isArray(data.events) || !Array.isArray(data.hours)) return "Incomplete update.";
  const {status, snow, temperature, lifts, note} = data.report;
  if (Object.keys(data.report).some(k => !["status","snow","temperature","lifts","note"].includes(k))) return "Unknown report field.";
  if (!["","Open","Closed","Delayed"].includes(status) || !text(lifts,120) || !text(note,300)
    || !(snow === "" || number(snow,0,1000)) || !(temperature === "" || number(temperature,-70,60)))
    return "Check today’s conditions and temperature.";
  for (const row of data.hours) {
    if (!record(row) || !dateValid(row.from) || !dateValid(row.to) || row.to < row.from ||
        !["Daily","Weekdays","Weekends"].includes(row.days) || typeof row.closed !== "boolean" ||
        (!row.closed && (!validTime(row.open) || !validTime(row.close) || row.close <= row.open)))
      return "Check each date range and closing time.";
  }
  for (const row of data.hours) {
    if (!row.closed && row.half && (!validTime(row.half) || row.half < row.open || row.half >= row.close))
      return "Half-day tickets must start during operating hours.";
  }
  for (const e of data.events) {
    if (!record(e) || !dateValid(e.date) || !text(e.title,100) || !e.title.trim() || !text(e.note,400)
      || !(e.start === "" && e.end === "" || validTime(e.start) && validTime(e.end) && e.start < e.end))
      return "Each event needs a name, a date and either both times or neither.";
  }
  for (const [type, prices] of Object.entries(data.prices)) {
    if (!priceTypes.includes(type) || !record(prices) ||
        Object.entries(prices).some(([key,n]) => !["full","half","season"].includes(key) || !Number.isInteger(n) || !number(n,0,9999)))
      return "Use whole dollars for ticket and pass prices.";
  }
  for (const field of ["family", "ageFive", "instructors", "team", "availability", "scheduleNote"])
    if (data.extras[field] != null && !text(data.extras[field], 500)) return "Check visitor information.";
  for (const field of ["ski", "board", "private", "group"])
    if (data.extras[field] != null && data.extras[field] !== "" && !number(data.extras[field],0,9999))
      return "Check package prices.";
  for (const cost of [data.extras.rental, data.extras.lesson])
    if (!(cost === "" || number(cost,0,9999))) return "Check rental and lesson prices.";
  return null;
}
export function todayReport(data, now) {
  if (!data?.reported || !now) return null;
  const stamp = new Date(data.reported);
  if (!Number.isFinite(+stamp) || +stamp > +now + 60000 || localDate(stamp) !== localDate(now)) return null;
  return { ...data.report, time: stamp.toLocaleTimeString("en-CA", {
    timeZone:"America/Vancouver", hour:"numeric", minute:"2-digit",
  }) };
}

export function scheduleFor(hours, day) {
  const weekend = [0,6].includes(new Date(day + "T12:00Z").getUTCDay());
  // One-off exceptions override regular ranges. Last entry wins a tie.
  return hours.filter(row => row.from <= day && day <= row.to &&
    (row.days === "Daily" || (row.days === "Weekends") === weekend))
    .reverse().sort((a,b) => (Date.parse(a.to)-Date.parse(a.from)) - (Date.parse(b.to)-Date.parse(b.from)))[0];
}
// Within each span between rule boundaries, only the day of week can
// change the result. Check at most one week per span and skip undated gaps.
export function nextOpening(hours, day) {
  if (!day || !hours.length) return null;
  const tomorrow = Date.parse(day) + 86400000;
  const changes = new Set([tomorrow]);
  for (const row of hours) {
    if (row.to <= day) continue;
    if (row.from > day) changes.add(Date.parse(row.from));
    changes.add(Date.parse(row.to) + 86400000);
  }
  const dates = [...changes].sort((a, b) => a - b);
  for (let i = 0; i + 1 < dates.length; i++) {
    const end = Math.min(dates[i + 1], dates[i] + 7 * 86400000);
    for (let time = dates[i]; time < end; time += 86400000) {
      const date = new Date(time).toISOString().slice(0, 10);
      const row = scheduleFor(hours, date);
      if (row && !row.closed) return { date, open: row.open };
    }
  }
  return null;
}

export const timeRange = row => row.closed ? "Closed" : clockTime(row.open) + " to " + clockTime(row.close);
export const upcoming = (events, day) => events.filter(e => e.date >= day)
  .sort((a,b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));

export function calendarFile(event, now = new Date()) {
  const escape = value => value.replaceAll("\\","\\\\").replace(/\r\n?|\n/g,"\\n").replace(/[,;]/g,"\\$&");
  const date = event.date.replaceAll("-","");
  const time = t => date + "T" + t.replace(":","") + "00";
  const stamp = now.toISOString().replace(/[-:]/g,"").slice(0,15) + "Z";
  const id = Array.from(event.title).reduce((n, ch) => (Math.imul(31,n) + ch.codePointAt(0)) >>> 0, 0);
  const timed = event.start ? [
    "DTSTART;TZID=America/Vancouver:" + time(event.start),
    "DTEND;TZID=America/Vancouver:" + time(event.end),
  ] : ["DTSTART;VALUE=DATE:" + date];
  const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Hart Ski Hill//Events//EN",
    "BEGIN:VEVENT", "UID:" + date + "-" + id + "@hartskihill.com","DTSTAMP:" + stamp,
    ...timed, "SUMMARY:" + escape(event.title), "DESCRIPTION:" + escape(event.note),
    "LOCATION:" + escape("Hart Ski Hill, 3740 Winslow Crescent, Prince George, BC"),
    "END:VEVENT","END:VCALENDAR",""];
  return lines.map(line => {
    let width = 0, folded = "";
    for (const c of line) {
      const bytes = new TextEncoder().encode(c).length;
      if (width + bytes > 75) { folded += "\r\n "; width = 1; }
      folded += c;
      width += bytes;
    }
    return folded;
  }).join("\r\n");
}
