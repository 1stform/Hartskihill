import {
  Ticket,
  MountainSnow,
  MapPin,
  HandHeart,
  Clock3,
  Footprints,
  Mountain,
  CalendarDays,
  Trees,
} from "lucide-react";
import { directions, donate } from "../site";
import { HoursLink } from "./Shell";
import SupporterCarousel from "./SupporterCarousel";

const visits = [
  {
    title: "Tickets & passes",
    copy: "Day tickets, night skiing and season passes.",
    path: "/rates.html",
    icon: Ticket,
    theme: "ticket",
  },
  {
    title: "Snow school",
    copy: "Ski and snowboard lessons for every level.",
    path: "/snow-school.html",
    icon: MountainSnow,
    theme: "school",
  },
  {
    title: "Equipment rentals",
    copy: "Find your size and reserve your gear.",
    path: "/rentals.html",
    icon: Footprints,
    theme: "gear",
  },
];
export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-photo">
          <img
            src="/media/hart-winter.webp"
            alt="Skiers at the tow below the snow-covered evergreens at Hart Ski Hill"
            fetchPriority="high"
          />
        </div>
        <div className="hero-shade"></div>
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="location">
              <MapPin size={16} />
              Prince George, British Columbia
            </p>
            <h1 id="hero-title">
              Ride the
              <br />
              <em>Hart.</em>
            </h1>
            <p className="hero-intro">
              Your community ski and snowboard hill, just 15 minutes from
              downtown Prince George.
            </p>
            <div className="hero-actions">
              <a href="#plan" className="button primary">
                Plan your visit
              </a>
              <HoursLink />
            </div>
          </div>
        </div>
      </section>
      <div className="fact-strip">
        <div className="wrap facts">
          <div>
            <Mountain size={26} />
            <span>
              <b>22+ acres</b> of terrain
            </span>
          </div>
          <div>
            <Trees size={25} />
            <span>
              <b>15 minutes</b> from downtown
            </span>
          </div>
          <div>
            <HandHeart size={26} />
            <span>
              <b>Community</b> run
            </span>
          </div>
        </div>
      </div>
      <section id="plan" className="wrap plan-section">
        <div className="section-top">
          <div>
            <p className="kicker">
              <span />
              Visitor guide
            </p>
            <h2>
              Plan your day<span>.</span>
            </h2>
          </div>
          <a className="text-link" href="/hours.html">
            <Clock3 size={16} />
            View hill hours
          </a>
        </div>
        <div className="visit-grid">
          {visits.map(({ title, copy, path, icon: Icon, theme }) => (
            <a className={"visit-card " + theme} href={path} key={path}>
              <div className="card-art" aria-hidden="true">
                <Icon size={66} strokeWidth={1.6} />
              </div>
              <div className="card-body">
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className="club-section wrap">
        <div className="club-emblem">
          <img alt="Hart Ski Hill" src="/media/hart-ski-hill-blue-logo.png" />
        </div>
        <div>
          <p className="kicker">
            <span />
            Hart Highlands Winter Club
          </p>
          <h2>A hill built by a community.</h2>
          <p>
            For 57 years, the Hart Highlands Winter Club has brought winter fun
            to Prince George. Our not-for-profit hill has ski and snowboard
            trails, a terrain park, and a snow school for all ages.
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
      </section>
      <section className="wrap local-links">
        <a href="/events.html">
          <CalendarDays /> Events at the Hart
        </a>
        <a href="/memorial-park.html">
          <Trees /> Memorial Park
        </a>
        <a href={directions}>
          <MapPin /> Get directions
        </a>
      </section>
      <SupporterCarousel />
    </>
  );
}
