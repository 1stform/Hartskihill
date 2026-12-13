import { Button } from "./Button";
import { lazy, Suspense, useRef, createContext, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { asset, directions, phone } from "../site";
import {
  checkBulletin,
  localDate,
  calendarDate,
  clockTime,
  todayReport,
  scheduleFor,
  timeRange,
  upcoming,
} from "../bulletin.mjs";

const Outlook = lazy(() => import("./Outlook"));
const camera = import.meta.env.VITE_WEBCAM_URL;
const empty = { hours: [], events: [], prices: {}, extras: {} };
const HillContext = createContext({
  data: empty, day: "", events: [], ready: true, offline: false,
});
export const useHill = () => useContext(HillContext);

export function HillProvider({ children }) {
  const [data, setData] = useState(empty);
  const [now, setNow] = useState(null);
  const [watching, watch] = useState(false);
  const previous = useRef(null);
  const [alert, setAlert] = useState("");
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (import.meta.env.MODE === "test") return;
    let active = true;
    let controller;
    let queued = false;
    async function refresh() {
      if (!active || (document.hidden && !watching)) return;
      // If the tab regains focus during a request, check again once it settles.
      if (controller) {
        queued = true;
        return;
      }
      setNow(new Date());
      controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(import.meta.env.VITE_HILL_FEED || asset("/hill.json"), {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const next = await response.json();
        if (checkBulletin(next)) throw new Error();
        if (active) {
          setData((prev) => (prev.updated === next.updated ? prev : next));
          setOffline(false);
        }
      } catch {
        if (active) setOffline(true);
      } finally {
        clearTimeout(timer);
        controller = null;
        if (active && queued) {
          queued = false;
          void refresh();
        }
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
  }, [watching]);
  const day = now ? localDate(now) : "";
  const hours = day && !offline ? scheduleFor(data.hours, day) : null;
  const report = offline ? null : todayReport(data, now);
  const time =
    now &&
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Vancouver",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(now);
  const afterClose = hours && !hours.closed && time >= hours.close;
  if (report && (hours?.closed || report.status === "Closed" || afterClose)) {
    report.status = "Closed";
    report.lifts = "";
  }
  const status = report?.status || (hours?.closed || afterClose ? "Closed" : "");
  useEffect(() => {
    if (!watching || !status || offline) return;
    if (previous.current !== status) {
      const message = "Hart Ski Hill · " + status;
      setAlert(status);
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          new Notification(message, { body: report?.note || "Check the latest lift report." });
        } catch {
          /* In-page notice remains available on mobile. */
        }
      }
    }
    previous.current = status;
  }, [status, watching, offline, report?.note]);
  const toggleAlerts = () => {
    previous.current = status;
    setAlert("");
    if (!watching && "Notification" in window && Notification.permission === "default")
      Notification.requestPermission().catch(() => {});
    watch(!watching);
  };
  const events = offline
    ? []
    : upcoming(data.events, day).filter((e) => e.date !== day || !e.end || e.end > time);
  const value = {
    data: offline ? empty : data,
    ready: data !== empty || offline,
    day,
    offline,
    report,
    hours,
    events,
    status,
    watching,
    toggleAlerts,
    alert,
    setAlert,
  };
  return (
    <HillContext.Provider value={value}>
      {alert && alert === status && (
        <div role="alert" className="hill-alert">
          Hart Ski Hill · {alert} <Link to="/hours">View report</Link>
          <Button icon="close" onClick={() => setAlert("")}>Dismiss</Button>
        </div>
      )}
      {children}
    </HillContext.Provider>
  );
}

export function StatusStrip({ adult }) {
  const { report, hours, offline, status } = useHill();
  const closed = status === "Closed";
  const weather = report && report.temperature !== "" ? report.temperature + " °C" : null;
  const snow = report && report.snow !== "" ? report.snow + " cm" : null;
  return (
    <aside className="hh-today" aria-label="Today at the hill">
      <div className="hh-wrap">
        <Link to="/hours">
          <span>Today</span>
          <strong>
            {offline ? "Offline" : status || (hours ? timeRange(hours) : "Check hours")}
          </strong>
        </Link>
        <Link to="/hours#weather">
          <span>Weather</span>
          <strong>{weather || "Forecast"}</strong>
        </Link>
        {closed || report?.lifts ? (
          <Link to="/hours#report-title">
            <span>Lifts</span>
            <strong>{closed ? "Closed" : report.lifts}</strong>
          </Link>
        ) : (
          <a href={phone.href}>
            <span>Lifts</span>
            <strong>Call to check</strong>
          </a>
        )}
        {snow && (
          <Link to="/hours">
            <span>Snow depth</span>
            <strong>{snow}</strong>
          </Link>
        )}
        {adult && !offline && (
          <Link to="/rates">
            <span>Day ticket</span>
            <strong>{adult.full} adult</strong>
          </Link>
        )}
        {!status && !hours ? (
          <a href={directions}>Get directions</a>
        ) : (
          <Link to="/hours">{report ? "Updated " + report.time : "Full schedule"}</Link>
        )}
      </div>
      {report?.note && <p className="hh-wrap">{report.note}</p>}
    </aside>
  );
}

export function Conditions() {
  const { watching, toggleAlerts, report, data, day, hours, offline, status } = useHill();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const schedule = data.hours
    .filter((row) => row.to >= day)
    .sort((a, b) => a.from.localeCompare(b.from));
  return (
    <section className="conditions" aria-labelledby="report-title">
      <h2 className="hill-title" id="report-title" tabIndex={-1}>
        Today at the hill
      </h2>
      <p className="report-date">
        {day && calendarDate(day)}
        {report && " · Updated " + report.time + " in Prince George"}
      </p>
      {offline && <p>Live updates are unavailable. Call before travelling.</p>}
      <p className="report-line">
        {status || (hours ? "Scheduled hours" : "Hours unconfirmed")}
        {hours && status !== "Closed" && " · " + timeRange(hours)}
      </p>
      {report?.note && <p>{report.note}</p>}
      {report && (
        <dl className="measurements">
          {report.temperature !== "" && (
            <div>
              <dt>Temperature</dt>
              <dd>{report.temperature} °C</dd>
            </div>
          )}
          {report.snow !== "" && (
            <div>
              <dt>Snow depth</dt>
              <dd>{report.snow} cm</dd>
            </div>
          )}
          {report.lifts && (
            <div>
              <dt>Lifts running</dt>
              <dd>{report.lifts}</dd>
            </div>
          )}
        </dl>
      )}
      {!report && (
        <p>
          Call <a href={phone.href}>{phone.text}</a> for lift status and snow conditions.
        </p>
      )}
      <div className="alert-controls">
        <Button
          icon="bell"
          className="tool-button"
          aria-pressed={!!watching}
          onClick={toggleAlerts}
        >
          {watching ? "Stop lift alerts" : "Watch for lift changes"}
        </Button>
        <p>
          Keep this tab open for changes to the posted lift status. Background updates can be
          delayed. Allow browser notifications for desktop alerts.
        </p>
      </div>
      <Link to="/plan#map">Explore the hill map</Link>
      {camera?.startsWith("https://") && (
        <p>
          <a href={camera}>View the live hill webcam</a>
        </p>
      )}
      <h2 className="hill-title" id="weather" tabIndex={-1}>
        Mountain weather
      </h2>
      {mounted && (
        <Suspense fallback={<p>Loading weather tools…</p>}>
          <Outlook />
        </Suspense>
      )}
      {(schedule.length > 0 || data.extras.scheduleNote) && (
        <>
          <h2 className="hill-title">Lift schedule</h2>
          {schedule.map((row, i) => (
            <div key={i} className="opening-row">
              <span>
                {calendarDate(row.from)}
                {row.from !== row.to && " – " + calendarDate(row.to) + " · " + row.days}
              </span>
              <strong>
                {timeRange(row)}
                {!row.closed && row.half && " · Half day from " + clockTime(row.half)}
              </strong>
            </div>
          ))}
          {data.extras.scheduleNote && <p className="schedule-note">{data.extras.scheduleNote}</p>}
        </>
      )}
    </section>
  );
}
