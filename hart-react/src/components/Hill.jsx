import { createContext, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { asset, phone } from "../site";
import { checkBulletin, localDate, calendarDate, clockTime, todayReport, scheduleFor,
  timeRange, upcoming, calendarFile } from "../bulletin.mjs";

const empty = { hours: [], events: [], prices: {}, extras: {} };
const HillContext = createContext({ data: empty, day: "", events: [] });
export const useHill = () => useContext(HillContext);

export function HillProvider({ children }) {
  const [data, setData] = useState(empty);
  const [now, setNow] = useState(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (import.meta.env.MODE === "test") return;
    let active = true;
    let controller;
    async function refresh() {
      if (controller || document.hidden) return;
      setNow(new Date());
      controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(import.meta.env.VITE_HILL_FEED || asset("/hill.json"), {
          cache: "no-store", signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const next = await response.json();
        if (checkBulletin(next)) throw new Error();
        if (active) {
          setData(prev => prev.updated === next.updated ? prev : next);
          setOffline(false);
        }
      } catch {
        if (active) setOffline(true);
      } finally {
        clearTimeout(timer);
        controller = null;
      }
    }
    refresh();
    const interval = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      controller?.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const day = now ? localDate(now) : "";
  const hours = day && !offline ? scheduleFor(data.hours, day) : null;
  const report = offline ? null : todayReport(data, now);
  const afterClose = hours && !hours.closed && new Intl.DateTimeFormat("en-GB", {
    timeZone:"America/Vancouver", hour:"2-digit", minute:"2-digit", hourCycle:"h23",
  }).format(now) >= hours.close;
  if (report && (hours?.closed || report.status === "Closed" || (afterClose && report.status === "Open"))) {
    report.status = "Closed";
    report.lifts = "";
  }
  const value = {data, day, offline, report, hours, events: upcoming(data.events, day)};
  return <HillContext.Provider value={value}>{children}</HillContext.Provider>;
}

export function Conditions() {
  const {report, data, day, hours, offline} = useHill();
  const schedule = (offline ? [] : data.hours).filter(row => row.to >= day).sort((a,b) => a.from.localeCompare(b.from));
  return (
    <section className="conditions" aria-labelledby="report-title">
      <h2 className="hill-title" id="report-title">Today at the hill</h2>
      <p className="report-date">{day && calendarDate(day)}{report && " · Updated " + report.time + " in Prince George"}</p>
      {offline && <p>Live updates are unavailable. Call before travelling.</p>}
      <p className="report-line">{report?.status || (hours ? "Scheduled hours" : "Hours unconfirmed")}
        {hours && report?.status !== "Closed" && !offline && " · " + timeRange(hours)}</p>
      {report?.note && <p>{report.note}</p>}
      {report && <dl className="measurements">
        {report.temperature !== "" && <div><dt>Temperature</dt><dd>{report.temperature} °C</dd></div>}
        {report.snow !== "" && <div><dt>Snow depth</dt><dd>{report.snow} cm</dd></div>}
        {report.lifts && <div><dt>Lifts running</dt><dd>{report.lifts}</dd></div>}
      </dl>}
      {!report && <p>Call <a href={phone.href}>{phone.text}</a> for lift status and snow conditions.</p>}
      <Link to="/plan#map">Explore the hill map</Link>
      {schedule.length > 0 && <><h2 className="hill-title">Lift schedule</h2>
        {schedule.map((row,i) => <div key={i} className="opening-row">
          <span>{calendarDate(row.from)}{row.from !== row.to && " – " + calendarDate(row.to) + " · " + row.days}</span>
          <strong>{timeRange(row)}</strong></div>)}</>}
    </section>
  );
}

export function Calendar({ compact = false }) {
  const {events, offline} = useHill();
  const [month,setMonth] = useState("");
  const months = Array.from(new Set(events.map(e => e.date.slice(0,7))));
  const selected = months.includes(month) ? month : "";
  const shown = compact ? events.slice(0,2) : events.filter(e => e.date.startsWith(selected));
  return (
    <div className="hill-calendar">
      {!compact && <h2 className="hill-title">Upcoming events</h2>}
      {offline && <p>Couldn’t refresh events. Call the club to confirm.</p>}
      {!events.length && <p>No upcoming dates confirmed. Call <a href={phone.href}>{phone.text}</a> before making plans.</p>}
      {!compact && months.length > 1 && <label>Month <select value={selected} onChange={e => setMonth(e.target.value)}>
        <option value="">All months</option>
        {months.map(m => <option value={m} key={m}>{new Date(m + "-01T12:00Z").toLocaleDateString("en-CA",{month:"long",year:"numeric",timeZone:"UTC"})}</option>)}
      </select></label>}
      {shown.map((event,i) => (
        <div key={i} className="calendar-day">
          <time dateTime={event.date}>{calendarDate(event.date)}</time>
          <div><strong>{event.title}</strong>
            {event.start && <p>{clockTime(event.start)} to {clockTime(event.end)} · Prince George</p>}
            {event.note && <p>{event.note}</p>}
          </div>
          {!compact && <a download={"hart-" + event.date + ".ics"} href={"data:text/calendar;charset=utf-8," + encodeURIComponent(calendarFile(event))}>Add to calendar</a>}
        </div>
      ))}
      {compact && <Link to="/events">See the calendar</Link>}
    </div>
  );
}
