import { useLocation } from "react-router-dom";
import { useHill } from "./Hill";
import { rentalStore, school } from "../site";
import { useEffect, useState } from "react";
import { getRateTable, getConveyorRates } from "../rates";
import { hillNow, MONTH_NAMES } from "../today";

// Only collapse a fifth column that explicitly names an expired rate.
// Unrecognised dates and different tables keep the full published prices.
export function EarlyBirdRates({ headers }) {
  const [today, setToday] = useState(null);
  useEffect(() => setToday(hillNow()), []);
  if (!today || headers?.length !== 5) return null;
  const match = /^Early Bird Season Pass \(Rate ends ([A-Za-z]+) (\d+), (\d{4})\)$/i.exec(headers[4]);
  if (!match) return null;
  const month = MONTH_NAMES.indexOf(match[1]) + 1;
  const end = Date.UTC(Number(match[3]), month - 1, Number(match[2]));
  if (!month || end >= Date.UTC(today.year, today.month - 1, today.day)) return null;
  return (
    <label className="expired-prices">
      <input type="checkbox" />
      Show early bird prices (ended {match[1]} {match[2]}, {match[3]})
    </label>
  );
}

function Quantity({ label, count, change, children }) {
  return (
    <div className="ticket-row">
      <div>{children}</div>
      <button type="button" aria-label={`Remove one ${label}`}
        disabled={!count} onClick={() => change(count - 1)}>−</button>
      <span><span className="visually-hidden">{label} quantity </span>{count}</span>
      <button type="button" aria-label={`Add one ${label}`} disabled={count >= 99}
        onClick={() => change(count + 1)}>+</button>
    </div>
  );
}

const money = cents => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);
const addons = [["rental","Equipment rentals",rentalStore],["lesson","Lessons",school]];

export default function TicketEstimate({ blocks }) {
  const {hash} = useLocation();
  const {data} = useHill();
  const [period, setPeriod] = useState("full");
  const [counts, setCounts] = useState({});
  const [quotes, setQuotes] = useState({});
  const { rows } = getRateTable(blocks);
  const paid = rows.filter(row => !row.free);
  const free = rows.filter(row => row.free);
  if (!paid.length) return null;
  const tickets = paid.concat(getConveyorRates(blocks).map(row => ({
    ...row, label: "Conveyor · " + row.label, name: "Conveyor " + row.label,
  })));
  const count = key => counts[key] || 0;
  const set = key => value => setCounts(prev => ({...prev, [key]:value}));
  const subtotal = tickets.reduce((sum, row) => sum + count(row.name) * Number(row[period].slice(1)) * 100, 0);
  const quote = key => quotes[key] ?? data.extras[key] ?? "";
  const quoted = key => String(quote(key)).trim() !== "" && Number(quote(key)) >= 0 && Number(quote(key)) <= 9999;
  const incomplete = addons.some(([key]) => count(key) && !quoted(key));
  const total = addons.reduce((sum,[key]) => sum + (quoted(key) ? count(key) * Math.round(Number(quote(key))*100) : 0), subtotal);
  return (
    <details id="trip" className="ticket-estimate" tabIndex={-1} open={hash === "#trip" || undefined}>
      <summary>Calculate your trip cost</summary>
      <div className="ticket-controls">
        <fieldset>
          <legend className="visually-hidden">Ticket duration</legend>
          {["full","half"].map(key => (
            <label key={key}>
              <input type="radio" name="period" checked={period === key} onChange={() => setPeriod(key)} />
              {key === "full" ? "Full day" : "Half day or night"}
            </label>
          ))}
        </fieldset>
        {tickets.map(row => (
          <Quantity key={row.name} label={row.label + " ticket"} count={count(row.name)} change={set(row.name)}>
            <strong>{row.label}</strong> {row[period]}
            {row.detail && <small>{row.detail}</small>}
          </Quantity>
        ))}
        {free.length > 0 && <p>Free day tickets for {free.map(row => row.name).join(" and ")}.</p>}
        <h3>Rentals and lessons</h3>
        <p>Enter the price per booking from each provider. Count a group lesson once.</p>
        {addons.map(([key,label,url]) => (
          <div key={key}>
            <Quantity label={key} count={count(key)} change={set(key)}>
              <strong>{label}</strong><small><a href={url} target="_blank" rel="noreferrer">Check prices</a></small>
            </Quantity>
            {count(key) > 0 && <label className="booking-cost">
              Price per {key} ($)
              <input type="number" inputMode="decimal" min="0" max="9999" step=".01" placeholder="Enter price"
                value={quote(key)} onChange={e => setQuotes({...quotes,[key]:e.target.value})}/>
            </label>}
          </div>
        ))}
        <div className="ticket-total">
          <output aria-live="polite" aria-atomic="true">{incomplete ? "Subtotal " : "Estimated total "}{money(total)}</output>
          <button type="button" onClick={() => { setCounts({}); setQuotes({}); setPeriod("full"); }}>Reset</button>
        </div>
        {incomplete && <p role="alert">Add a price from $0 to $9,999 for each selected extra to finish your estimate.</p>}
        <p>Canadian dollars. Confirm taxes and availability with each provider.</p>
      </div>
    </details>
  );
}
