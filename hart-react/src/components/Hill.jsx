import { Button } from "./Button";
import { useRef, createContext, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { asset } from "../site";
import {
  checkBulletin,
  localDate,
  nextOpening,
  todayReport,
  scheduleFor,
  upcoming,
} from "../bulletin.mjs";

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
    next: !offline && (status === "Closed" || (!status && !hours))
      ? nextOpening(data.hours, day) : null,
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
