import {
  Ticket,
  MountainSnow,
  MapPin,
  HandHeart,
  Clock3,
  Footprints,
  Mountain as MountainIcon,
  CalendarDays,
  Trees,
} from "lucide-react";
import { directions, donate } from "../site";
import { getDayRates } from "../rates";
import { HoursLink } from "./Shell";
import { MountainClip, PatternLayer } from "./Mountain";
import SupporterCarousel from "./SupporterCarousel";

const visits = [
  {
    title: "Tickets & passes",
    copy: "Day tickets, night skiing and season passes.",
    path: "/rates.html",
    icon: Ticket,
  },
  {
    title: "Snow school",
    copy: "Ski and snowboard lessons for every level.",
    path: "/snow-school.html",
    icon: MountainSnow,
  },
  {
    title: "Equipment rentals",
    copy: "Find your size and reserve your gear.",
    path: "/rentals.html",
    icon: Footprints,
  },
];

function DayRates({ rates }) {
  if (!rates.length) return null;
  return (
    <section className="day-rates on-night" aria-labelledby="day-rates-title">
      <div className="wrap day-rates-inner">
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
      </div>
    </section>
  );
}

export default function Home({ dayRates = getDayRates() }) {
  return (
    <>
      <MountainClip />
      <section className="hero pattern-range" aria-labelledby="hero-title">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="location label">
              <MapPin size={16} aria-hidden="true" />
              Prince George, British Columbia
            </p>
            <h1 id="hero-title">
              Ride the
              <br />
              Hart.
            </h1>
            <p className="hero-intro">
              Your community ski and snowboard hill, just 15 minutes from
              downtown Prince George.
            </p>
            <div className="hero-actions">
              <a href="/rates.html" className="button button-primary">
                <Ticket size={18} aria-hidden="true" />
                Tickets &amp; passes
              </a>
              <a href="#plan" className="button button-dark">
                Plan your visit
              </a>
              <HoursLink />
            </div>
          </div>
          <div className="hero-photo">
            <img
              src="/media/hart-winter.webp"
              alt="Skiers at the tow below the snow-covered evergreens at Hart Ski Hill"
              fetchPriority="high"
              width="1125"
              height="1500"
            />
          </div>
        </div>
        <PatternLayer className="hero-range" />
      </section>
      <div className="fact-strip">
        <div className="wrap facts">
          <div>
            <MountainIcon size={24} aria-hidden="true" />
            <span>
              <b>22+ acres</b> of terrain
            </span>
          </div>
          <div>
            <Trees size={24} aria-hidden="true" />
            <span>
              <b>15 minutes</b> from downtown
            </span>
          </div>
          <div>
            <HandHeart size={24} aria-hidden="true" />
            <span>
              <b>Community</b> run
            </span>
          </div>
        </div>
      </div>
      <DayRates rates={dayRates} />
      <section
        id="plan"
        className="wrap plan-section"
        aria-labelledby="plan-title"
      >
        <div className="section-top">
          <div>
            <p className="kicker label">Visitor guide</p>
            <h2 id="plan-title">
              Plan your day<span>.</span>
            </h2>
          </div>
          <a className="text-link" href="/hours.html">
            <Clock3 size={16} aria-hidden="true" />
            View hill hours
          </a>
        </div>
        <div className="visit-grid">
          {visits.map(({ title, copy, path, icon: Icon }) => (
            <a className="visit-card" href={path} key={path}>
              <Icon size={34} strokeWidth={1.75} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{copy}</p>
            </a>
          ))}
        </div>
      </section>
      <section
        className="club on-night pattern-night-run"
        aria-labelledby="club-title"
      >
        <div className="wrap club-layout">
          <div className="club-logo">
            <img
              alt="Hart Ski Hill"
              src="/brand/hart-ski-hill-primary-night.svg"
            />
          </div>
          <div className="club-copy">
            <p className="kicker label">Hart Highlands Winter Club</p>
            <h2 id="club-title">A hill built by a community.</h2>
            <p>
              For 57 years, the Hart Highlands Winter Club has brought winter
              fun to Prince George. Our not-for-profit hill has ski and
              snowboard trails, a terrain park, and a snow school for all ages.
            </p>
            <div className="link-row">
              <a className="text-link" href="/about.html">
                About the club
              </a>
              <a className="text-link" href={donate}>
                Donate to the hill
              </a>
            </div>
          </div>
          <PatternLayer className="club-night-run" />
        </div>
      </section>
      <section className="local pattern-treeline" aria-label="Around the hill">
        <div className="wrap local-inner">
          <div className="local-links">
            <a href="/events.html">
              <CalendarDays aria-hidden="true" /> Events at the Hart
            </a>
            <a href="/memorial-park.html">
              <Trees aria-hidden="true" /> Memorial Park
            </a>
            <a href={directions}>
              <MapPin aria-hidden="true" /> Get directions
            </a>
          </div>
          <PatternLayer className="local-treeline" />
        </div>
      </section>
      <SupporterCarousel />
    </>
  );
}
