import { useEffect, useMemo, useState } from "react";
import { searchPages } from "../site";
import { clockTime, timeRange } from "../bulletin.mjs";
import { useHill } from "./Hill";

const dateFormat = new Intl.DateTimeFormat("en-CA", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
});
const dateText = date => dateFormat.format(new Date(date + "T12:00Z"));

// These two pages come from the current bulletin. Never fall back to the
// previous season in the archived text, even while loading or offline.
function bulletinText(hours, events, note, day) {
  const windows = hours.filter(row => row.to >= day).map(row => [
    dateText(row.from), dateText(row.to), row.days, timeRange(row),
    !row.closed && row.half ? "Half day " + clockTime(row.half) : "",
  ].join(" "));
  return {
    hours: [note, ...windows].join(" "),
    events: events.map(event => [
      event.title, dateText(event.date), event.note,
      event.start && clockTime(event.start), event.end && clockTime(event.end),
    ].join(" ")).join(" "),
  };
}

let index;
export function useSearch(query, group) {
  const [fullText, setFullText] = useState(index);
  const [failed, setFailed] = useState(false);
  const searching = !!query.trim();
  const { data, events, day } = useHill();
  const currentIndex = useMemo(() => searching ? {
    ...fullText,
    ...bulletinText(data.hours, events, data.extras.scheduleNote, day),
  } : fullText, [searching, fullText, data, events, day]);
  useEffect(() => {
    if (!searching || fullText) return;
    let active = true;
    import("../content/catalog.json")
      .then(({ default: pages }) => {
        index = Object.fromEntries(pages.map((p) => [p.key, p.search]));
        if (active) setFullText(index);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [searching, fullText]);
  return {
    hits: searchPages(query, group, currentIndex),
    pending: searching && !failed && !fullText,
    limited: searching && failed && !fullText,
  };
}
