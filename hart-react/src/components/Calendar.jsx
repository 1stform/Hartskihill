import { Link, useLocation, useSearchParams } from "react-router-dom";
import { calendarDate, calendarFile, clockTime } from "../bulletin.mjs";
import { phone } from "../site";
import { Button, ChoiceGroup } from "./Button";
import { useHill } from "./Hill";
import Icon from "./Icon";

const monthName = new Intl.DateTimeFormat("en-CA", { month: "long", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en-CA", { weekday: "short", timeZone: "UTC" });

// Links stay the same when an earlier event drops out of the upcoming list.
function eventId({ date, title, start }) {
  const slug = title.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return ["event", date, slug, start.replace(":", "")].filter(Boolean).join("-");
}

function MonthButtons({ months, selected, choose }) {
  const monthNumbers = new Set(months.map(value => value.slice(-2)));
  const showYears = months.length > 4 || monthNumbers.size !== months.length;
  const options = [
    {
      value: "", icon: "calendar", accessibleName: "All months",
      label: <span>All<span className="month-long"> months</span></span>,
    },
    ...months.map(value => {
      const month = monthName.format(new Date(value + "-01T12:00Z"));
      const year = value.slice(0, 4);
      return {
        value,
        label: (
          <span>
            <span className="month-short">{month.slice(0, 3)}</span>
            <span className="month-full">{month}</span>
            <span className="month-year"> {year}</span>
          </span>
        ),
      };
    }),
  ];
  return (
    <ChoiceGroup
      label="Filter events by month"
      className={"month-buttons" + (showYears ? " show-years" : "")}
      options={options}
      value={selected}
      onChange={choose}
    />
  );
}

function EventDate({ date }) {
  const day = new Date(date + "T12:00Z");
  return (
    <time dateTime={date} className="event-date">
      <span className="sr-only">{calendarDate(date)}</span>
      <span aria-hidden="true" className="event-stamp">
        <span className="event-number">{day.getUTCDate()}</span>
        <span className="event-weekday">{weekday.format(day)}</span>
        <span className="event-month">{monthName.format(day).slice(0, 3)}</span>
        <span className="event-year">{day.getUTCFullYear()}</span>
      </span>
    </time>
  );
}

function EventRow({ event, id, compact, current }) {
  const { date, title, start, end, note } = event;
  const summary = (
    <>
      <EventDate date={date} />
      <div className="event-info">
        <h3>{title}</h3>
        {start && <p>{clockTime(start)} to {clockTime(end)} · Prince George</p>}
        {note && <p>{note}</p>}
      </div>
    </>
  );
  if (compact) {
    return (
      <li>
        <Link className="calendar-day" to={"/events#" + id}>
          {summary}
          <Icon name="next" />
        </Link>
      </li>
    );
  }
  return (
    <li className="calendar-day" id={id} tabIndex={-1} aria-current={current ? "location" : undefined}>
      {summary}
      <Button
        icon="calendarAdd"
        className="btn calendar-save"
        title="Add to calendar"
        aria-label={"Add to calendar — " + title + ", " + calendarDate(date)}
        download={"hart-" + date + ".ics"}
        href={"data:text/calendar;charset=utf-8," + encodeURIComponent(calendarFile(event))}
      >
        <span>Add to calendar</span>
      </Button>
    </li>
  );
}

function EventList({ events, compact, offline, ready }) {
  const { hash } = useLocation();
  if (offline) {
    return <p>Couldn’t refresh events. Call <a href={phone.href}>{phone.text}</a> to confirm.</p>;
  }
  if (!ready) return <p role="status">Checking upcoming dates…</p>;
  if (!events.length) {
    return <p>No upcoming dates confirmed. Call <a href={phone.href}>{phone.text}</a> before making plans.</p>;
  }
  const counts = new Map();
  return (
    <ul className="event-list">
      {events.map(event => {
        const base = eventId(event);
        const count = (counts.get(base) ?? 0) + 1;
        counts.set(base, count);
        const id = count === 1 ? base : base + "-" + count;
        return (
          <EventRow key={id} id={id} event={event} compact={compact} current={hash === "#" + id} />
        );
      })}
    </ul>
  );
}

export function HomeEvents() {
  const { events, offline, ready } = useHill();
  return (
    <section className="hh-wrap home-events home-section" id="events" aria-labelledby="hh-events">
      <h2 className="hh-display hh-h2" id="hh-events">What’s on at the Hart</h2>
      <EventList events={events.slice(0, 3)} compact offline={offline} ready={ready} />
      <Button primary icon="calendar" to="/events">See the calendar</Button>
    </section>
  );
}

export function Calendar() {
  const { events, offline, ready } = useHill();
  const [params, setParams] = useSearchParams();
  const months = [...new Set(events.map(event => event.date.slice(0, 7)))];
  const month = params.get("month");
  const selected = months.includes(month) ? month : "";
  const shown = selected ? events.filter(event => event.date.startsWith(selected)) : events;

  function choose(value) {
    const next = new URLSearchParams(params);
    if (value) next.set("month", value);
    else next.delete("month");
    setParams(next, { replace: true });
  }

  return (
    <div className="hill-calendar">
      <div className="calendar-toolbar">
        <h2 className="hill-title">Upcoming events</h2>
        {months.length > 1 && <MonthButtons months={months} selected={selected} choose={choose} />}
      </div>
      {ready && !offline && months.length > 1 && (
        <div className="sr-only" role="status">
          {shown.length} {shown.length === 1 ? "event" : "events"}
        </div>
      )}
      <EventList events={shown} offline={offline} ready={ready} />
    </div>
  );
}
