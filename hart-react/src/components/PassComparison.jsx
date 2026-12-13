import { useState } from "react";
import { comparePass } from "../planning";
import { getRateTable } from "../rates";
import { clockTime } from "../bulletin.mjs";
import { phone } from "../site";
import { useHill } from "./Hill";

export default function PassComparison({ blocks }) {
  const { data, hours, offline, status } = useHill();
  const { rows, season } = getRateTable(blocks);
  const [category, choose] = useState("Adult");
  const [period, setPeriod] = useState("full");
  const [visits, setVisits] = useState(12);
  const options = rows.filter((r) => r.season);
  const selected = options.find((r) => r.label === category) || options[0];
  const cost = comparePass(selected, period, visits);
  if (!cost) return null;
  const { family, ageFive } = data.extras;
  return (
    <>
      <section
        className="pass-compare"
        id="savings"
        aria-labelledby="pass-heading"
        tabIndex={-1}
      >
        <div>
          <p className="eyebrow">{season} · Canadian dollars</p>
          <h2 className="hill-title" id="pass-heading">
            Day tickets or a pass?
          </h2>
          <div className="fields">
            <label>
              Rider
              <select value={selected.label} onChange={(e) => choose(e.target.value)}>
                {options.map((row) => (
                  <option key={row.name} value={row.label}>
                    {row.label}
                    {row.detail && " · " + row.detail}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ticket type
              <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="full">Full day</option>
                <option value="half">Half day or night</option>
              </select>
            </label>
          </div>
          <label className="visits">
            Visits this season <strong>{visits}</strong>
            <input
              type="range"
              min="1"
              max="60"
              value={visits}
              onChange={(e) => setVisits(+e.target.value)}
            />
          </label>
        </div>
        <div className="comparison-result" aria-live="polite" aria-atomic="true">
          <p className="eyebrow">
            {cost.difference > 0
              ? "Season pass savings"
              : cost.difference < 0
                ? "Day ticket savings"
                : "Same price"}
          </p>
          <strong>${Math.abs(cost.difference)}</strong>
          <p>
            {visits} × {selected[period]} = ${cost.dayTotal} in tickets
            <br />
            Season pass · ${cost.pass}
          </p>
          <p>
            {cost.breakEven === null
              ? "Day tickets are free."
              : cost.breakEven === 0
                ? "The pass is free."
                : "A pass pays off at " +
                  cost.breakEven +
                  (cost.breakEven === 1 ? " visit." : " visits.")}
          </p>
          {selected.label === "Family" && (
            <p>Confirm eligibility with the club before buying.</p>
          )}
        </div>
      </section>
      <div className="rate-rules">
        {offline && (
          <p role="alert">Prices couldn’t be refreshed. Check with the club before purchase.</p>
        )}
        <p>
          <strong>Half day or night. </strong>
          {status === "Closed" ? (
            "The hill is closed."
          ) : hours?.half ? (
            "Today’s half day starts at " + clockTime(hours.half) + " in Prince George."
          ) : (
            <>
              Today’s start time is unconfirmed. Call <a href={phone.href}>{phone.text}</a>.
            </>
          )}
        </p>
        <p>
          <strong>Family. </strong>
          {family ||
            "Ask the club which adults and children qualify together before selecting a family ticket."}
        </p>
        <p>
          <strong>Age five. </strong>
          {ageFive ||
            "The club lists under 5 and ages 6–12 separately. Call to confirm the rate for a five-year-old."}
        </p>
      </div>
    </>
  );
}
