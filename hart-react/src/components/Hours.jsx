import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { calendarDate, clockTime, scheduleFor, timeRange } from "../bulletin.mjs";
import { phone } from "../site";
import { Button } from "./Button";
import { useHill } from "./Hill";
import Icon from "./Icon";

const Outlook = lazy(() => import("./Outlook"));
const camera = import.meta.env.VITE_WEBCAM_URL;
const shortDate = new Intl.DateTimeFormat("en-CA", {
  month: "short", day: "numeric", timeZone: "UTC",
});
const weekday = new Intl.DateTimeFormat("en-CA", { weekday: "short", timeZone: "UTC" });

function NextOpening({ next }) {
  const date = new Date(next.date + "T12:00Z");
  return (
    <span className="next-opening">
      Next<span className="next-long"> scheduled</span><span className="next-label"> opening</span>{" "}
      <time dateTime={next.date}>
        <span className="next-long">{weekday.format(date)}, </span>{shortDate.format(date)} at {clockTime(next.open)}
      </time>
    </span>
  );
}

// Both views use the club's report for a live status. A scheduled window
// alone never implies that lifts are running.
function statusText({ status, hours, offline, ready, day }) {
  if (offline) return "Offline";
  if (!ready) return "Checking hours…";
  if (status) return status;
  if (hours) return timeRange(hours);
  return day ? "No hours posted" : "Check hours";
}

export function StatusStrip({ adult }) {
  const hill = useHill();
  const { report, hours, offline, status, next } = hill;
  const closed = status === "Closed";
  const weather = report && report.temperature !== "" ? report.temperature + " °C" : null;
  return (
    <aside className="hh-today" aria-label="Today at the hill">
      <div className="hh-wrap">
        <Link className="strip-hours" to="/hours">
          <Icon name="clock" />
          <span className="strip-summary">
            {(status || !next) && (
              <strong>
                <span className={status || !hours ? "sr-only" : undefined}>Today</span> {statusText(hill)}
              </strong>
            )}
            {next && <NextOpening next={next} />}
            {hours && status === "Open" && <span>Until {clockTime(hours.close)}</span>}
          </span>
        </Link>
        <Link className="strip-weather" to="/hours#weather">
          <Icon name="forecast" />
          <span className="sr-only">Weather</span>
          <strong>{weather || "Forecast"}</strong>
        </Link>
        {!closed && !next && (report?.lifts ? (
          <Link className="strip-lifts" to="/hours#report-title">
            <Icon name="lift" /><span className="sr-only">Lifts</span>
            <strong>{report.lifts}</strong>
          </Link>
        ) : (
          <a className="strip-lifts" href={phone.href}>
            <Icon name="lift" /><span>Lifts</span> <strong>Call to check</strong>
          </a>
        ))}
        {report && report.snow !== "" && (
          <Link className="strip-snow" to="/hours#report-title">
            <Icon name="snow" /><span className="sr-only">Snow depth</span>
            <strong>{report.snow} cm</strong>
          </Link>
        )}
        {adult && !offline && (
          <Link className="strip-ticket" to="/rates">
            <Icon name="ticket" /><span>Day ticket</span> <strong>{adult.full} adult</strong>
          </Link>
        )}
        <Link className="strip-schedule" to="/hours#schedule">
          Full schedule <Icon name="next" />
        </Link>
      </div>
      {report?.note && <p className="hh-wrap">{report.note}</p>}
    </aside>
  );
}

export function TodaySummary() {
  const hill = useHill();
  const { day, hours, status, next, offline, ready } = hill;
  return (
    <div className={next && status ? "hours-today has-next" : "hours-today"}>
      <p className="eyebrow">Today{day && " · " + calendarDate(day)}</p>
      <p className="report-line">{statusText(hill)}</p>
      {offline ? <p>Call the hill to confirm today’s hours.</p>
        : next ? <NextOpening next={next} />
        : !ready ? null
        : hours && status !== "Closed" ? (
          <p>
            {status && <>Scheduled {timeRange(hours)}. </>}
            {hours.half ? <>Half-day tickets from {clockTime(hours.half)}.</> : "Check lift status before you leave."}
          </p>
        ) : <p>Call the hill for the latest schedule.</p>}
    </div>
  );
}

function DateRange({ row }) {
  const { from, to, days } = row;
  let dates = calendarDate(from);
  if (to !== from) {
    if (from.slice(0, 7) === to.slice(0, 7)) {
      dates = shortDate.format(new Date(from + "T12:00Z")) + "–" + Number(to.slice(-2)) + ", " + to.slice(0, 4);
    } else {
      dates += " – " + calendarDate(to);
    }
  }
  return <>{dates}{days !== "Daily" && from !== to && <small>{days}</small>}</>;
}

function LiftSchedule() {
  const { data, day, hours, next, ready, offline } = useHill();
  const highlighted = next ? scheduleFor(data.hours, next.date) : hours;
  const rows = data.hours.filter(row => row.to >= day).sort((a, b) => a.from.localeCompare(b.from));
  return (
    <section className="lift-schedule" aria-labelledby="schedule">
      <h2 className="hill-title" id="schedule" tabIndex={-1}>Lift schedule</h2>
      <p>All times are local to Prince George. Dates and hours may change.</p>
      {rows.length > 0 && (
        <table className="lift-times" aria-labelledby="schedule">
          <thead>
            <tr><th scope="col">Dates</th><th scope="col">Lift hours</th><th scope="col">Half-day starts</th></tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                className="opening-row"
                key={index}
                aria-current={row === hours ? "date" : undefined}
                data-highlight={row === highlighted || undefined}
              >
                <th scope="row">
                  <DateRange row={row} />
                  {next && row === highlighted && <small>Next opening</small>}
                </th>
                <td><strong>{timeRange(row)}</strong></td>
                <td>{row.half && !row.closed ? clockTime(row.half) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!ready && <p>Checking the schedule…</p>}
      {ready && !rows.length && !data.extras.scheduleNote && (
        <p>{offline ? "The schedule is temporarily unavailable." : "No upcoming dates posted."}{" "}
          Call <a href={phone.href}>{phone.text}</a> before travelling.
        </p>
      )}
      {data.extras.scheduleNote && <p className="schedule-note">{data.extras.scheduleNote}</p>}
    </section>
  );
}

function LiftReport() {
  const { watching, toggleAlerts, report, offline, status } = useHill();
  return (
    <section className="lift-report" aria-labelledby="report-title">
      <h2 className="hill-title" id="report-title" tabIndex={-1}>Lift report</h2>
      {report && <p>Updated at {report.time} in Prince George.</p>}
      {report?.note && <p className="report-note">{report.note}</p>}
      {report && (report.temperature !== "" || report.snow !== "" || report.lifts) && (
        <dl className="measurements">
          {report.temperature !== "" && <div><dt>Temperature</dt><dd>{report.temperature} °C</dd></div>}
          {report.snow !== "" && <div><dt>Snow depth</dt><dd>{report.snow} cm</dd></div>}
          {report.lifts && <div><dt>Lifts running</dt><dd>{report.lifts}</dd></div>}
        </dl>
      )}
      {!report?.lifts && (
        <p>
          {offline && "Live updates are unavailable. "}
          Call <a href={phone.href}>{phone.text}</a> {status === "Closed"
            ? "for the latest snow conditions." : "to check lift and snow conditions."}
        </p>
      )}
      <div className="alert-controls">
        <Button icon="bell" aria-pressed={!!watching} onClick={toggleAlerts}>
          {watching ? "Stop lift alerts" : "Watch for lift changes"}
        </Button>
        <Button icon="pin" to="/plan#map">Hill map</Button>
      </div>
      {watching && <p className="report-help">Keep this tab open for updates. Allow browser notifications for desktop alerts. Background alerts may be delayed.</p>}
      {camera?.startsWith("https://") && <p><a href={camera}>View the live hill webcam</a></p>}
    </section>
  );
}

export function Conditions() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="conditions">
      <LiftSchedule />
      <div className="conditions-tools">
        <LiftReport />
        <section className="hill-weather" aria-labelledby="weather">
          <h2 className="hill-title" id="weather" tabIndex={-1}>Mountain weather</h2>
          {mounted && (
            <Suspense fallback={<p>Loading weather tools…</p>}>
              <Outlook />
            </Suspense>
          )}
        </section>
      </div>
    </div>
  );
}
