import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SearchPanel } from "./Shell";
import WinterSky from "./WinterSky";
import {
  address,
  asset,
  directions,
  email,
  mainAction,
  pathFor,
  phone,
  sections,
  school as snowSchool,
} from "../site";
import { Calendar, useHill } from "./Hill";
import { timeRange, calendarDate } from "../bulletin.mjs";
import { getConveyorRates, getRateTable, withPrices } from "../rates";
import { getSchedule } from "../hours";
import { getEvents } from "../events";
import { MONTH_NAMES, hillNow, seasonKey, shortMonth, todayAt } from "../today";
import sponsors from "../content/sponsors.json";

/*
  The home page (D-063): the hill at dusk. The headline rides a five degree
  slope, the floodlights come on once as the page opens, and everything under
  the slope is level. It has its own header and footer (HomeHeader,
  HomeFooter); the inner pages keep the kit's.

  Nothing here is retyped. Prices come from the rates page (src/rates.js),
  hours from the hours page (src/hours.js), events from the events page
  (src/events.js) and sponsors from the sponsor list. "Today" is worked out in
  the browser after the page mounts (src/today.js), so the prerendered HTML
  carries no date.

  Styles: src/home.css, every class prefixed hh-. The trees, lamps, trail
  markers and the skier are drawn in CSS; the logo and the photograph are the
  club's own.
*/

const logo = "/brand/hart-ski-hill-horizontal-reverse";
function Brand() {
  return (
    <Link className="hh-brand" to="/" aria-label="Hart Ski Hill">
      <img
        src={asset(`${logo}-280.png`)}
        srcSet={`${asset(`${logo}-280.png`)} 280w, ${asset(`${logo}-440.png`)} 440w`}
        sizes="(max-width: 639px) 150px, 198px"
        alt=""
        width="280"
        height="51"
      />
    </Link>
  );
}

// The skier (D-064, D-067) is drawn the way the trees and lamps are: plain
// shapes, no picture. Each limb is a rounded bar between two joints on a 100
// unit square, facing downhill in a tuck. src/skier.js moves it.
const SKIER = [
  ["pole", [83, 47], [28, 85], 2.5],
  ["leg", [46, 90], [60, 68], 11],
  ["leg", [60, 68], [38, 52], 13],
  ["coat", [38, 52], [60, 30], 15],
  ["coat", [60, 31], [82, 47], 8],
  ["head", [71, 16], [71, 16], 19],
];
const round = (n) => Math.round(n * 100) / 100;
function limbStyle([, [ax, ay], [bx, by], thick]) {
  const length = Math.hypot(bx - ax, by - ay) + thick;
  return {
    left: `${round((ax + bx) / 2 - length / 2)}%`,
    top: `${round((ay + by) / 2 - thick / 2)}%`,
    width: `${round(length)}%`,
    height: `${thick}%`,
    transform: `rotate(${round((Math.atan2(by - ay, bx - ax) * 180) / Math.PI)}deg)`,
  };
}

// The skier lives in a layer over the header, so it can come in at the top
// left, touch the logo's mountain and go on down to the headline and the
// snow. It stays hidden until the script has measured the run, and it says
// nothing, so it is hidden from readers. A mark at the end of the headline
// (.hh-skier-mark, in Hero) tells the script where the letters are.
function Skier() {
  const figure = useRef(null);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    let gone = false;
    let stop = () => {};
    import("../skier").then(({ default: ride }) => {
      if (!gone) stop = ride(figure.current);
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  return (
    <div className="hh-skier" aria-hidden="true">
      <i className="hh-skier-fig" ref={figure}>
        <i className="hh-skier-body">
          {SKIER.map((part, i) => (
            <i key={i} className={`hh-limb hh-limb-${part[0]}`} style={limbStyle(part)} />
          ))}
        </i>
        <i className="hh-skier-skis" />
      </i>
    </div>
  );
}

const words = [
  ["hours", "Hours"],
  ["snow-school", "Lessons"],
  ["rentals", "Rentals"],
  ["events", "Events"],
  ["plan", "First visit"],
  ["about", "The club"],
];

export function HomeHeader() {
  const [panel, setPanel] = useState(null);
  const header = useRef(null);
  const menuButton = useRef(null);
  const searchButton = useRef(null);
  const open = panel === "menu";
  useEffect(() => {
    if (!panel) return;
    const outside = (event) => {
      if (!header.current?.contains(event.target)) setPanel(null);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      setPanel(null);
      (open ? menuButton : searchButton).current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel, open]);
  return (
    <header className="hh hh-top" ref={header}>
      <a className="hh-skip" href="#main">
        Skip to content
      </a>
      <Brand />
      <button
        type="button"
        ref={menuButton}
        className="hh-menu-btn"
        aria-expanded={open}
        aria-controls="hh-nav"
        onClick={() => setPanel(open ? null : "menu")}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav className={"hh-nav" + (open ? " is-open" : "")} id="hh-nav" aria-label="Main">
        {words.map(([key, word]) => (
          <Link key={key} to={pathFor(key)}>
            {word}
          </Link>
        ))}
        <Link to="/contact">Contact</Link>
        <Link className="hh-nav-pass" to={mainAction.to}>
          {mainAction.label}
        </Link>
      </nav>
      <button
        type="button"
        className="hh-search"
        ref={searchButton}
        aria-controls="site-search"
        aria-expanded={panel === "search"}
        onClick={() => setPanel(panel === "search" ? null : "search")}
      >
        Search
      </button>
      {panel === "search" && (
        <SearchPanel onClose={(refocus) => {
          setPanel(null);
          if (refocus === true) searchButton.current?.focus();
        }} />
      )}
      <Skier />
    </header>
  );
}

// "Dec 20", "Jan 19 to 22", or the month alone for a line with no date.
function when(event) {
  const month = shortMonth(event.month);
  if (!event.day) return month;
  return `${month} ${event.day}` + (event.endDay ? ` to ${event.endDay}` : "");
}
const eventKey = (event) => seasonKey(event.month, event.endDay || event.day || 31);

const TREES = [
  [74.5, 0.78],
  [79, 1],
  [83.5, 0.66],
  [87.5, 0.9],
  [98.5, 0.82],
];
const LAMPS = [67, 93];

function Hero({ cells }) {
  return (
    <section className="hh-hero" aria-labelledby="hh-title">
      <div className="hh-sky">
        <WinterSky />
        <div className="hh-run">
          <h1 className="hh-display hh-title" id="hh-title">
            <span>
              Ride the Hart
              <i className="hh-skier-mark" aria-hidden="true" />
            </span>
          </h1>
        </div>
        <div className="hh-ridge" aria-hidden="true">
          <div className="hh-prop hh-lamp" style={{ "--x": LAMPS[0] }}>
            <i />
          </div>
          {TREES.slice(0, 4).map(([x, s]) => (
            <div className="hh-prop hh-tree" key={x} style={{ "--x": x, "--s": s }} />
          ))}
          <div className="hh-prop hh-lamp hh-lamp-b" style={{ "--x": LAMPS[1] }}>
            <i />
          </div>
          <div className="hh-prop hh-tree" style={{ "--x": TREES[4][0], "--s": TREES[4][1] }} />
        </div>
      </div>
      <div className="hh-snowfield">
        <div className="hh-pool" style={{ "--x": LAMPS[0] }} aria-hidden="true" />
        <div className="hh-pool hh-pool-b" style={{ "--x": LAMPS[1] }} aria-hidden="true" />
        <div className="hh-wrap">
          <div className="hh-intro">
            <p className="hh-lede">
              Ski and snowboard on 22 acres inside city limits, just 15 minutes from downtown Prince George.
            </p>
            <div className="hh-actions">
              <Link className="hh-btn hh-btn-flood" to={mainAction.to}>
                {mainAction.label}
              </Link>
              <a className="hh-btn" href={snowSchool}>
                Book a lesson
              </a>
            </div>
          </div>
          <nav className="hh-shortcuts" aria-label="Plan your visit">
            <Link to="/hours">Hours</Link>
            <Link to="/rentals">Rentals</Link>
            <Link to="/events">Events</Link>
            <a href={directions}>Directions</a>
          </nav>
          <div className="hh-today">
            {cells.map((cell) => (
              <div className="hh-today-cell" key={cell.label}>
                <p className="hh-today-label">{cell.label}</p>
                <p className="hh-today-value">{cell.value}</p>
                <p className="hh-today-note">{cell.note}</p>
                {cell.href ? (
                  <a className="hh-more" href={cell.href}>{cell.link}</a>
                ) : (
                  <Link className="hh-more" to={cell.to}>{cell.link}</Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Ways({ table, conveyor, events }) {
  const row = (label) => table.rows.find((r) => r.label === label);
  const adult = row("Adult");
  const family = row("Family");
  const [liftAdult, liftChild] = conveyor;
  const buddy = events.find((e) => /buddy week/i.test(e.name));
  const jam = events.find((e) => /railjam|rail jam/i.test(e.name));
  return (
    <section className="hh-band" aria-labelledby="hh-ways">
      <div className="hh-wrap">
        <div className="hh-band-head">
          <h2 className="hh-display hh-h2" id="hh-ways">
            Plan your visit
          </h2>
          <p>Day tickets are sold at the hill. You can buy a season pass online.</p>
          <div className="hh-plan-nav">
            <Link to="/plan">First visit guide</Link><Link to="/plan#map">Hill map</Link>
            <Link to="/rates#trip">Trip calculator</Link>
          </div>
        </div>
        <div className="hh-ways">
          <article className="hh-way">
            <span className="hh-mark hh-mark-green" aria-hidden="true" />
            <h3 className="hh-display hh-h3">First time on snow</h3>
            <p>
              Hart Snow School teaches skiing and snowboarding to all ages and ability levels.
              {liftAdult &&
                ` A conveyor-only ticket keeps you on the beginner lift for ${liftAdult.full} a day` +
                  (liftChild ? ` (${liftChild.label}: ${liftChild.full}).` : ".")}
            </p>
            <p className="hh-way-links">
              <a href={snowSchool}>Book a lesson</a>
              <Link to="/pre-book-equipment">Reserve rentals</Link>
            </p>
          </article>
          <article className="hh-way">
            <span className="hh-mark hh-mark-blue" aria-hidden="true" />
            <h3 className="hh-display hh-h3">A day or a night out</h3>
            <p>
              Choose a full day, a half day or a night ticket.
              {adult &&
                ` A full day is ${adult.full} for adults. For a half day or night, it’s ${adult.half}.`}
            </p>
            <p className="hh-way-links">
              <Link to="/rates">See all rates</Link>
            </p>
          </article>
          <article className="hh-way">
            <span className="hh-mark hh-mark-black" aria-hidden="true" />
            <h3 className="hh-display hh-h3">Here all winter</h3>
            <p>
              {adult?.season && `A season pass is ${adult.season} for adults`}
              {adult?.season && family?.season && ` and ${family.season} for a family`}
              {adult?.season && "."}
              {buddy
                ? ` During Buddy Week in ${MONTH_NAMES[buddy.month - 1]}, pass holders can bring a friend for free once a day.`
                : " An adult must sign the waiver when picking up a pass."}
            </p>
            <p className="hh-way-links">
              <Link to="/rates#season-passes">Buy a season pass</Link>
            </p>
          </article>
          <article className="hh-way">
            <span className="hh-mark hh-mark-park" aria-hidden="true" />
            <h3 className="hh-display hh-h3">Into the park</h3>
            <p>
              The terrain park hosts the Hart Slam Rail Jam.
              {jam ? ` Check with the club before heading out on ${MONTH_NAMES[jam.month - 1]} ${jam.day}.`
                : " Check the events calendar for competitions and night sessions."}
            </p>
            <p className="hh-way-links">
              <Link to="/events">See what’s on</Link>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

// A price cell; a ticket that costs nothing reads "Free".
const costsNothing = (value) => Number(value.slice(1)) === 0;
const price = (value) =>
  value ? (
    <td className={"hh-num" + (costsNothing(value) ? " hh-free" : "")}>
      {costsNothing(value) ? "Free" : value}
    </td>
  ) : (
    <td />
  );

function Board({ table, conveyor, schedule, today }) {
  const hill = useHill();
  const marked = today.state === "before" ? today.index : today.row ? today.index : -1;
  const tag = today.state === "before" ? "Opening day" : "Today";
  return (
    <section className="hh-band hh-paper" aria-label="Rates and hours">
      <div className="hh-wrap hh-board">
        {table.rows.length > 0 && (
          <div id="rates">
            <h2 className="hh-display hh-h2">Rates{table.season ? ` for ${table.season}` : ""}</h2>
            <details className="hh-fold"><summary>Compare ticket prices</summary>
            <table className="hh-table">
              <thead>
                <tr>
                  <th scope="col">Ticket</th>
                  <th scope="col">Full day</th>
                  <th scope="col">Half day or night</th>
                  <th scope="col">Season pass</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">
                      {r.label}
                      {r.detail && <small>{r.detail}</small>}
                    </th>
                    {price(r.full)}
                    {price(r.half)}
                    {price(r.season)}
                  </tr>
                ))}
                {conveyor.length > 0 && (
                  <tr className="hh-sub">
                    <th scope="col">Conveyor only</th>
                    <th scope="col">Full day</th>
                    <th scope="col">Half day or night</th>
                    <td />
                  </tr>
                )}
                {conveyor.map((r) => (
                  <tr key={"lift-" + r.label}>
                    <th scope="row">{r.label}</th>
                    {price(r.full)}
                    {price(r.half)}
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
            </details>
            <div className="hh-table-foot">
              <p>
                Season passes are not refundable or transferable, and an adult signs the waiver at
                pick-up. We take cash, cheque, credit and debit.
              </p>
              <Link className="hh-btn hh-btn-flood" to={mainAction.to}>
                {mainAction.label}
              </Link>
            </div>
          </div>
        )}
        {schedule && (
          <div id="hours">
            <h2 className="hh-display hh-h2">Hours</h2>
            <p className="hh-table-more"><Link to="/hours">See the hours page</Link></p>
            {!hill.data.hours.length && <details className="hh-fold"><summary>Published schedule · {schedule.season}</summary>
            <table className="hh-table hh-hours">
              <caption>
                {schedule.season ? `The ${schedule.season} schedule. ` : ""}Hours and dates are
                subject to change.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Days</th>
                  <th scope="col">Opens</th>
                  <th scope="col">Closes</th>
                </tr>
              </thead>
              <tbody>
                {schedule.rows.map((r, i) => (
                  <tr key={r.days} className={i === marked ? "is-today" : undefined}>
                    <th scope="row">
                      {r.days}
                      {i === marked && <span className="hh-tag">{tag}</span>}
                    </th>
                    {r.closed ? (
                      <td colSpan="2">Closed</td>
                    ) : (
                      <>
                        <td>{r.open}</td>
                        <td>{r.close}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            </details>}
          </div>
        )}
      </div>
    </section>
  );
}

function Events({ events, todayKey }) {
  if (!events.length) return null;
  const past = (e) => todayKey !== null && eventKey(e) < todayKey;
  const days = events.filter((e) => !e.music);
  const music = events.filter((e) => e.music);
  return (
    <section className="hh-band" id="events" aria-labelledby="hh-events">
      <div className="hh-wrap">
        <div className="hh-band-head">
          <h2 className="hh-display hh-h2" id="hh-events">
            What’s on at the Hart
          </h2>
          <Calendar compact />
        </div>
        <details className="hh-fold"><summary>Event archive · unconfirmed dates</summary>
        <div className="hh-events">
          <div>
            <ul className="hh-event-list">
              {days.map((e, i) => (
                <li key={i} className={past(e) ? "is-past" : undefined}>
                  <span className="hh-event-date">{when(e)}</span>
                  <div>
                    <p className="hh-event-name">{e.name}</p>
                    {e.note && <p className="hh-event-note">{e.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <p className="hh-table-more">
              <Link to="/events">See all events</Link>
            </p>
          </div>
          {music.length > 0 && (
            <div className="hh-music">
              <h3 className="hh-display hh-h3">Live music nights</h3>
              <p>{music[0].time}, while the lifts are still running.</p>
              <ul>
                {music.map((e, i) => (
                  <li key={i} className={past(e) ? "is-past" : undefined}>
                    <span className="hh-event-date">{when(e)}</span>
                    <span>{e.music}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        </details>
      </div>
    </section>
  );
}

function Club() {
  return (
    <section className="hh-band hh-club" aria-labelledby="hh-club">
      <div className="hh-wrap hh-club-grid">
        <img
          className="hh-club-photo"
          src={asset("/media/hart-winter.webp")}
          srcSet={`${asset("/media/hart-winter-750.jpg")} 750w, ${asset("/media/hart-winter.webp")} 1125w`}
          sizes="(max-width: 640px) 100vw, 40vw"
          alt="Skiers and snowboarders lined up at the bottom of Hart Ski Hill, with the run climbing between snowy spruce behind them."
          width="1125"
          height="1500"
          loading="lazy"
          data-source="client"
        />
        <div>
          <h2 className="hh-display hh-h2" id="hh-club">
            A club, not a resort
          </h2>
          <p>
            The Hart Highlands Winter Club is a not-for-profit society. It has been getting Prince
            George out on snow for 57 years, on the only ski and snowboard hill inside city limits.
          </p>
          <p>
            You’ll find us in the Hart, on Winslow Crescent, with a rental shop and a snow school
            that also runs programs for School District 57.
          </p>
          <p>
            <Link to="/about">About the club</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export function HomeFooter() {
  return (
    <footer className="hh hh-foot" id="visit">
      <div className="hh-wrap">
        <h2 className="hh-display hh-h2">We’d love to have you visit</h2>
        <div className="hh-visit">
          <div>
            <h3>The hill</h3>
            <address>
              <a href={directions}>
                {address.street}
                <br />
                {address.town}
              </a>
            </address>
            <p>
              <a href="https://www.facebook.com/HartSkiHill/">Facebook</a>
              <br />
              <a href="https://www.instagram.com/hart_ski_hill_hhwc/">Instagram</a>
            </p>
          </div>
          <div>
            <h3>Call or write</h3>
            <p>
              <a className="hh-big" href={phone.href}>
                {phone.text}
              </a>
            </p>
            <p>
              <a href={"mailto:" + email}>{email}</a>
            </p>
          </div>
          {sections.map((group) => (
            <nav aria-labelledby={"hh-foot-" + group.id} key={group.id}>
              <h3 id={"hh-foot-" + group.id}>{group.title}</h3>
              <ul>
                {group.links.map(([key, text]) => (
                  <li key={key}>
                    <Link to={pathFor(key)}>{text}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="hh-foot-base">
          <details className="hh-thanks">
            <summary>Our community sponsors</summary>
            <p>{sponsors.map((s) => s.name).join(", ")}.</p>
          </details>
          <p className="hh-foot-legal">
            <span suppressHydrationWarning>
              © {new Date().getFullYear()} Hart Highlands Winter Club
            </span>
            <Link to="/all-pages">All pages</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

// The first of the three cells under the hero, for the state `today`
// describes. With no clock yet (the prerendered HTML and the
// first render) they say where to look instead.
function todayWords(today, schedule) {
  const o = today.opening;
  const openingDay = o && `${MONTH_NAMES[o.month - 1]} ${o.day}`;
  const season = schedule?.season ? `the ${schedule.season} schedule` : "the schedule";
  switch (today.state) {
    case "unconfirmed":
      return {
        value: <a href={phone.href}>{phone.text}</a>,
        note: `Call for current hours. The posted schedule is for ${schedule.season}.`,
      };
    case "before":
      return {
        value: `Open from ${openingDay}`,
        note: `Lifts run ${o.row.open} to ${o.row.close} on opening day.`,
      };
    case "after":
      return {
        value: "Closed for the season",
        note: "Season passes for next winter are on the rates page.",
      };
    case "closed":
      return { value: "Closed today", note: `From ${season}.` };
    case "open":
      return {
        value: `${today.row.open} to ${today.row.close}`,
        note: `From ${season}.`,
      };
    default:
      return {
        value: "Check the schedule",
        note: "Hours change over the holidays.",
      };
  }
}

export default function Home({
  table: initialTable,
  conveyor = getConveyorRates(),
  schedule = getSchedule(),
  events = getEvents(),
  now: given = null,
}) {
  // The clock is read after mounting, so the first render matches the
  // prerendered HTML (D-062).
  const hill = useHill();
  const table = initialTable || getRateTable(withPrices(undefined, hill.data.prices));
  const [now, setNow] = useState(given);
  useEffect(() => {
    if (given) return;
    const update = () => setNow(hillNow());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [given]);

  const lastMonth = events.length
    ? events.reduce((last, e) => (seasonKey(e.month) > seasonKey(last) ? e.month : last), events[0].month)
    : 3;
  const today = now ? todayAt(schedule, now, lastMonth) : { state: null };
  const todayKey = now && today.state && today.state !== "unconfirmed"
    ? seasonKey(now.month, now.day) : null;
  const words = todayWords(today, schedule);
  const report = hill.report;
  const live = hill.offline ? null : report?.status || (hill.hours && timeRange(hill.hours));
  const update = report ? [hill.hours && live === "Open" && timeRange(hill.hours), report.note, report.temperature !== "" && report.temperature + " °C",
    report.snow !== "" && report.snow + " cm of snow", "Updated " + report.time].filter(Boolean).join(" · ") : "";

  const adult = table.rows.find((r) => r.label === "Adult");
  const child = table.rows.find((r) => r.label === "Child");
  const next =
    todayKey !== null && today.state !== "after"
      ? events
          .filter((e) => e.day && eventKey(e) >= todayKey)
          .sort((a, b) => seasonKey(a.month, a.day) - seasonKey(b.month, b.day))[0]
      : null;

  const cells = [
    {
      label: live ? "Lifts today" : today.state === "unconfirmed" ? "Lift hours" : "Lifts today",
      value: live || words.value,
      note: update || (live ? "Scheduled hours in Prince George." : words.note),
      to: "/hours",
      link: "See all hours",
    },
    adult && {
      label: "Day ticket",
      value: `${adult.full} adult` + (child ? `, ${child.full} child` : ""),
      note: "Buy at the rental shop or upstairs at the concession.",
      to: "/rates",
      link: "See all rates",
    },
    hill.events.length ? {
      label: "Next at the hill",
      value: hill.events[0].title,
      note: calendarDate(hill.events[0].date),
      to: "/events",
      link: "See all events",
    } : next ? {
      label: "Next at the hill",
      value: next.name,
      note: `${when(next)}.` + (next.note ? ` ${next.note}${/[.!?]$/.test(next.note) ? "" : "."}` : ""),
      to: "/events",
      link: "See all events",
    } : {
      label: "Getting here",
      value: address.street,
      note: address.town,
      href: directions,
      link: "Get directions",
    },
  ].filter(Boolean);

  return (
    <div className="hh hh-home">
      <Hero cells={cells} />
      <Ways table={table} conveyor={conveyor} events={todayKey === null ? [] : events} />
      <Board table={table} conveyor={conveyor} schedule={schedule} today={today} />
      <Events events={events} todayKey={today.state === "after" ? null : todayKey} />
      <Club />
    </div>
  );
}
