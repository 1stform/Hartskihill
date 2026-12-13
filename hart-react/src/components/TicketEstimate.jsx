import Icon from "./Icon";
import { countAction } from "../metrics";
import { familyComparison } from "../planning";
import { scheduleFor, timeRange, clockTime, calendarDate } from "../bulletin.mjs";
import { Link } from "react-router-dom";
import { useHill } from "./Hill";
import { rentalStore, school } from "../site";
import { useEffect, useRef, useState } from "react";
import { getRateTable, getConveyorRates } from "../rates";
import { hillNow, MONTH_NAMES } from "../today";

// Only omit a fifth column that explicitly names an expired rate.
// Unrecognised dates and different tables keep the full published prices.
export function EarlyBirdRates({ headers }) {
  const [today, setToday] = useState(null);
  useEffect(() => setToday(hillNow()), []);
  if (!today || headers?.length !== 5) return null;
  const match = /^Early Bird Season Pass \(Rate ends ([A-Za-z]+) (\d+), (\d{4})\)$/i.exec(
    headers[4],
  );
  if (!match) return null;
  const month = MONTH_NAMES.indexOf(match[1]) + 1;
  const end = Date.UTC(Number(match[3]), month - 1, Number(match[2]));
  if (!month || end >= Date.UTC(today.year, today.month - 1, today.day)) return null;
  return (
    <p className="expired-prices">
      Early bird pricing ended {match[1]} {match[2]}, {match[3]}.
    </p>
  );
}

function Quantity({ label, count, change, children }) {
  return (
    <div className="ticket-row">
      <div>{children}</div>
      <button
        type="button"
        aria-label={`Remove one ${label}`}
        disabled={!count}
        onClick={() => change(count - 1)}
      >
        <Icon name="remove" />
      </button>
      <span>
        <span className="visually-hidden">{label} quantity </span>
        {count}
      </span>
      <button
        type="button"
        aria-label={`Add one ${label}`}
        disabled={count >= 99}
        onClick={() => change(count + 1)}
      >
        <Icon name="add" />
      </button>
    </div>
  );
}

const money = (cents) => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);
const addons = [
  [
    "rental",
    "Equipment rentals",
    rentalStore,
    [
      ["ski", "Ski package"],
      ["board", "Snowboard package"],
    ],
  ],
  [
    "lesson",
    "Lessons",
    school,
    [
      ["private", "Private lesson"],
      ["group", "Group lesson"],
    ],
  ],
];

const storageKey = "hart-trip-v1";
const fresh = {
  period: "full",
  counts: {},
  quotes: {},
  packages: {},
  date: "",
  level: "First visit",
};

function useTrip() {
  const [trip, setTrip] = useState(fresh);
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey));
      if (
        stored &&
        ["full", "half"].includes(stored.period) &&
        stored.counts &&
        stored.quotes &&
        Object.values(stored.counts).every((n) => Number.isInteger(n) && n >= 0 && n <= 99) &&
        Object.values(stored.quotes).every((v) => typeof v === "string") &&
        typeof stored.date === "string" &&
        typeof stored.level === "string"
      ) {
        const packages = {};
        for (const [key, , , choices] of addons) {
          if (choices.some(([option]) => option === stored.packages?.[key]))
            packages[key] = stored.packages[key];
        }
        setTrip({ ...stored, packages });
      }
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, []);
  useEffect(() => {
    if (saved) {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(trip));
      } catch {
        setSaved(false);
      }
    }
  }, [trip, saved]);
  return [trip, (patch) => setTrip((prev) => ({ ...prev, ...patch })), saved];
}

function Itinerary({ trip, update }) {
  const { data, day, offline, events, status } = useHill();
  const date = trip.date || day;
  const hours = !offline && date && scheduleFor(data.hours, date);
  const closed = hours?.closed || (date === day && status === "Closed");
  const half = trip.period === "half";
  const first = trip.level === "First visit";
  const relevant = events.filter((e) => e.date === date);
  return (
    <section className="itinerary">
      <h3>Your day at the Hart</h3>
      <div className="fields">
        <label>
          Visit date
          <input
            type="date"
            min={day}
            value={date}
            onChange={(e) => update({ date: e.target.value })}
          />
        </label>
        <label>
          Experience
          <select value={trip.level} onChange={(e) => update({ level: e.target.value })}>
            <option>First visit</option>
            <option>Returning rider</option>
            <option>Confident rider</option>
          </select>
        </label>
      </div>
      {date && (
        <p>
          <strong>{calendarDate(date)}</strong> ·{" "}
          {date < day
            ? "Choose a future date."
            : closed
              ? "Closed. Choose another day."
              : !hours
                ? "Hours unconfirmed."
                : half
                  ? hours.half
                    ? clockTime(hours.half) + " to " + clockTime(hours.close)
                    : "Half-day start unconfirmed."
                  : timeRange(hours)}
        </p>
      )}
      {date === day && status === "Delayed" && (
        <p>Opening delayed. Check with staff before leaving.</p>
      )}
      {!closed && date >= day && (
        <ol>
          <li>
            Check <Link to="/hours">conditions and lift hours</Link> before you leave.
          </li>
          {!!trip.counts.rental && (
            <li>
              <Link to="/rentals">Reserve equipment</Link> 24 hours ahead. Pick it up beside the
              magic carpet.
            </li>
          )}
          <li>Buy tickets at the rental shop or upstairs concession.</li>
          {!!trip.counts.lesson && (
            <li>
              <Link to="/snow-school">Confirm your lesson</Link> and meeting time with the
              school.
            </li>
          )}
          <li>
            {first
              ? "Start at the beginner conveyor."
              : trip.level === "Returning rider"
                ? "Warm up on a familiar run."
                : "Check terrain park access with patrol before riding."}{" "}
            <Link to="/plan#map">View hill map</Link>
          </li>
          {relevant.map((e, i) => (
            <li key={i}>
              {e.start && clockTime(e.start) + " · "}
              {e.title}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function TicketEstimate({ blocks }) {
  const used = useRef(false);
  const { data, offline } = useHill();
  const [trip, update, saved] = useTrip();
  const { period, counts, quotes, packages } = trip;
  const [eligible, confirm] = useState(false);
  const { rows } = getRateTable(blocks);
  const paid = rows.filter((row) => !row.free);
  const free = rows.filter((row) => row.free);
  if (!paid.length) return null;
  const tickets = paid.concat(
    getConveyorRates(blocks).map((row) => ({
      ...row,
      label: "Conveyor · " + row.label,
      name: "Conveyor " + row.label,
    })),
  );
  const count = (key) => counts[key] || 0;
  const set = (key) => (value) => {
    confirm(false);
    update({ counts: { ...counts, [key]: value } });
  };
  const family = familyComparison(rows, period, counts);
  const subtotal = tickets.reduce(
    (sum, row) => sum + count(row.name) * Number(row[period].slice(1)) * 100,
    0,
  );
  const quoteKey = (key) => packages[key] || key;
  const quote = (key) => quotes[quoteKey(key)] ?? data.extras[quoteKey(key)] ?? "";
  const quoted = (key) =>
    String(quote(key)).trim() !== "" && Number(quote(key)) >= 0 && Number(quote(key)) <= 9999;
  const incomplete = addons.some(([key]) => count(key) && !quoted(key));
  const total = addons.reduce(
    (sum, [key]) => sum + (quoted(key) ? count(key) * Math.round(Number(quote(key)) * 100) : 0),
    subtotal,
  );
  return (
    <section
      id="trip"
      className="ticket-estimate"
      tabIndex={-1}
      aria-labelledby="trip-title"
      onFocus={(event) => {
        if (!used.current && event.target !== event.currentTarget) {
          countAction("calculator");
          used.current = true;
        }
      }}
    >
      <h2 id="trip-title" className="hill-title">Calculate your trip cost</h2>
      <div className="trip-layout">
        <div className="ticket-controls">
          <fieldset>
            <legend className="visually-hidden">Ticket duration</legend>
            {["full", "half"].map((key) => (
              <label key={key}>
                <input
                  type="radio"
                  name="period"
                  checked={period === key}
                  onChange={() => update({ period: key })}
                />
                {key === "full" ? "Full day" : "Half day or night"}
              </label>
            ))}
          </fieldset>
          {tickets.map((row) => (
            <Quantity
              key={row.name}
              label={row.label + " ticket"}
              count={count(row.name)}
              change={set(row.name)}
            >
              <strong>{row.label}</strong> {row[period]}
              {row.detail && <small>{row.detail}</small>}
            </Quantity>
          ))}
          {free.length > 0 && (
            <p>Free day tickets for {free.map((row) => row.name).join(" and ")}.</p>
          )}
          {family && (
            <div className="family-check">
              <label>
                <input
                  type="checkbox"
                  checked={eligible}
                  onChange={(e) => confirm(e.target.checked)}
                />
                The club confirmed one family ticket covers all {family.size} selected riders.
              </label>
              {eligible &&
                (family.saving > 0 ? (
                  <button
                    type="button"
                    className="tool-button"
                    onClick={() => {
                      update({ counts: family.replacement });
                      confirm(false);
                    }}
                  >
                    <Icon name="ticket" />Switch to a family ticket and save ${family.saving}
                  </button>
                ) : (
                  <p>
                    Individual tickets cost{" "}
                    {family.saving ? "$" + -family.saving + " less." : "the same."}
                  </p>
                ))}
            </div>
          )}
          <h3>Rentals and lessons</h3>
          <p>
            Choose a package and check the price per booking. For mixed rentals, enter the
            average cost per rider. Count a group lesson once.
          </p>
          {addons.map(([key, label, url, choices]) => (
            <div key={key}>
              <Quantity label={key} count={count(key)} change={set(key)}>
                <strong>{label}</strong>
                <small>
                  <a href={url} target="_blank" rel="noreferrer">
                    Check prices
                  </a>
                </small>
              </Quantity>
              {count(key) > 0 && (
                <>
                  <label className="booking-cost">
                    {key === "rental" ? "Equipment" : "Lesson format"}
                    <select
                      value={packages[key] || ""}
                      onChange={(e) =>
                        update({ packages: { ...packages, [key]: e.target.value } })
                      }
                    >
                      <option value="">General quote</option>
                      {choices.map(([id, name]) => (
                        <option value={id} key={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="booking-cost">
                    Price per {key} ($)
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="9999"
                      step=".01"
                      placeholder="Enter price"
                      value={quote(key)}
                      onChange={(e) =>
                        update({ quotes: { ...quotes, [quoteKey(key)]: e.target.value } })
                      }
                    />
                  </label>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="trip-summary">
          <div className="ticket-total">
            <output aria-live="polite" aria-atomic="true">
              {incomplete ? "Subtotal " : "Estimated total "}
              {money(total)}
            </output>
            <button
              type="button"
              onClick={() => {
                update(fresh);
                confirm(false);
              }}
            >
              <Icon name="reset" />Reset
            </button>
          </div>
          {incomplete && (
            <p role="alert">
              Add a price from $0 to $9,999 for each selected extra to finish your estimate.
            </p>
          )}
          <p>Canadian dollars. Confirm taxes and availability with each provider.</p>
          <p>
            {saved === false
              ? "Your browser is blocking saved estimates."
              : "Selections stay in this tab. Reset to clear them."}
          </p>
          {offline && <p>Using the published price list. Live rates are unavailable.</p>}
          <Itinerary trip={trip} update={update} />
        </div>
      </div>
    </section>
  );
}
