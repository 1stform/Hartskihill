import Icon from "./Icon";
import { useState } from "react";
import { calendarDate } from "../bulletin.mjs";

const forecast =
  "https://api.open-meteo.com/v1/forecast?latitude=53.9836&longitude=-122.7925&daily=temperature_2m_max,temperature_2m_min,snowfall_sum&timezone=America%2FVancouver&forecast_days=3";

export default function Outlook() {
  const [days, setDays] = useState(null);
  const [loading, setLoading] = useState(false);
  async function load() {
    setLoading(true);
    try {
      const response = await fetch(forecast, {
        referrerPolicy: "no-referrer",
        credentials: "omit",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw Error();
      const { daily } = await response.json();
      const rows = daily.time.map((date, i) => {
        const values = [
          daily.temperature_2m_min[i],
          daily.temperature_2m_max[i],
          daily.snowfall_sum[i],
        ];
        if (!values.every(Number.isFinite)) throw Error();
        return { date, values };
      });
      if (!rows.length) throw Error();
      setDays(rows);
    } catch {
      setDays([]);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="forecast">
      <button type="button" className="tool-button" onClick={load} disabled={loading}>
        <Icon name={days ? "reset" : "forecast"} />
        {loading ? "Loading forecast…" : days ? "Refresh forecast" : "Show 3-day forecast"}
      </button>
      <p>
        Forecast by <a href="https://open-meteo.com/">Open-Meteo</a> for the hill. Loading it
        contacts their service.
      </p>
      <div aria-live="polite">
        {days?.length === 0 && (
          <p>
            Forecast unavailable.{" "}
            <a href="https://weather.gc.ca/en/location/index.html?coords=53.98,-122.79">
              Check Environment Canada
            </a>
            .
          </p>
        )}
        {days?.map(({ date, values: [low, high, snow] }) => (
          <div key={date} className="opening-row">
            <time dateTime={date}>{calendarDate(date)}</time>
            <strong>
              {low} to {high} °C · {snow} cm new snow
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}
