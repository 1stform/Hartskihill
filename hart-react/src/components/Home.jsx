import { Link } from "react-router-dom";
import { asset, directions, donate } from "../site";
import { getDayRates, getFreeRates } from "../rates";
import { HoursLink } from "./Shell";
import { club } from "./Club";
import SiteLink from "./SiteLink";
import SupporterStrip from "./SupporterStrip";

// The rest of a visit, one line each. A row with `href` leaves the site.
const plan = [
  {
    title: "Snow school",
    copy: "Ski and snowboard lessons for every level.",
    href: "/snow-school",
  },
  {
    title: "Equipment rentals",
    copy: "Find your size and reserve your gear.",
    href: "/rentals",
  },
  {
    title: "Events at the Hart",
    copy: "Live music, courses and family days through the season.",
    href: "/events",
  },
  {
    title: "Memorial Park",
    copy: "A bench and a view, in memory of Thea May Palmer.",
    href: "/memorial-park",
  },
  {
    title: "Get directions",
    copy: "3740 Winslow Crescent, Prince George.",
    href: directions,
  },
];

function DayRates({ rates, free }) {
  if (!rates.length) return null;
  return (
    <section className="day-rates" aria-labelledby="day-rates-title">
      <h2 id="day-rates-title">Day tickets</h2>
      <table className="rate-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">Ticket</span>
            </th>
            <th scope="col">Full day</th>
            <th scope="col">Half day / night</th>
          </tr>
        </thead>
        <tbody>
          {rates.map(({ label, full, half }) => (
            <tr key={label}>
              <th scope="row" className="rate-label">
                {label}
              </th>
              <td className="rate-price">{full}</td>
              <td className="rate-price">{half}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {free.length > 0 && (
        <p className="rate-free">Free all day: {free.join(" and ")}.</p>
      )}
      <Link className="text-link" to="/rates">
        All rates &amp; season passes
      </Link>
    </section>
  );
}

export default function Home({
  dayRates = getDayRates(),
  freeRates = getFreeRates(),
}) {
  return (
    <>
      <div className="home-top">
        <div className="home-column">
          <section className="hero" aria-labelledby="hero-title">
            <h1 id="hero-title">
              <span>Ride the</span> <span>Hart.</span>
            </h1>
            <p className="hero-intro">
              Your community ski and snowboard hill, just 15 minutes from
              downtown Prince George.
            </p>
            <div className="hero-actions">
              <Link to="/rates" className="button button-primary">
                Tickets &amp; passes
              </Link>
              <HoursLink />
            </div>
          </section>
          <DayRates rates={dayRates} free={freeRates} />
          <section id="plan" className="plan" aria-labelledby="plan-title">
            <h2 id="plan-title">Plan your day</h2>
            <ul className="plan-list">
              {plan.map(({ title, copy, href }) => (
                <li key={href}>
                  <SiteLink href={href}>
                    <span className="plan-title">{title}</span>
                    <span className="plan-copy">{copy}</span>
                  </SiteLink>
                </li>
              ))}
            </ul>
          </section>
        </div>
        {/* The hill stays in view beside the column while it scrolls. */}
        <figure className="hill-view">
          <img
            src={asset("/media/hart-winter.webp")}
            alt="Skiers at the tow below the snow-covered evergreens at Hart Ski Hill"
            fetchPriority="high"
            width="1125"
            height="1500"
          />
        </figure>
      </div>
      <section className="club on-blue" aria-labelledby="club-title">
        <div className="wrap club-layout">
          <h2 id="club-title">{club.title}</h2>
          <div className="club-copy">
            <p>{club.body}</p>
            <div className="link-row">
              <Link className="text-link" to="/about">
                About the club
              </Link>
              <a className="text-link" href={donate}>
                Donate to the hill
              </a>
            </div>
          </div>
        </div>
      </section>
      <SupporterStrip />
    </>
  );
}
