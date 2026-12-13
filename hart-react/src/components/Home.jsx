import { countAction } from "../metrics";
import { Link } from "react-router-dom";
import WinterSky from "./WinterSky";
import { asset, directions, mainAction, school as snowSchool } from "../site";
import { Calendar, StatusStrip, useHill } from "./Hill";
import { getRateTable, withPrices } from "../rates";

const TREES = [
  [74.5, 0.78],
  [79, 1],
  [83.5, 0.66],
  [87.5, 0.9],
  [98.5, 0.82],
];
const LAMPS = [67, 93];

function Hero() {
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
              Ski and snowboard on 22 acres inside city limits, just 15 minutes from downtown
              Prince George.
            </p>
            <div className="hh-actions">
              <Link className="hh-btn hh-btn-flood" to={mainAction.to}>
                {mainAction.label}
              </Link>
              <a
                className="hh-btn"
                href={snowSchool}
                onClick={() => countAction("school-booking")}
              >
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
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { data } = useHill();
  const adult = getRateTable(withPrices(undefined, data.prices)).rows.find(
    (row) => row.label === "Adult",
  );
  return (
    <div className="hh hh-home">
      <StatusStrip adult={adult} />
      <Hero />
      <section className="hh-club" aria-labelledby="hh-club">
        <img
          className="hh-club-photo"
          src={asset("/media/hart-winter.webp")}
          srcSet={`${asset("/media/hart-winter-750.jpg")} 750w, ${asset("/media/hart-winter.webp")} 1125w`}
          sizes="100vw"
          alt="Skiers and snowboarders lined up at the bottom of Hart Ski Hill, with the run climbing between snowy spruce behind them."
          width="1125"
          height="1500"
          loading="lazy"
          data-source="client"
        />
        <div className="hh-wrap home-links">
          <div>
            <p className="eyebrow">Community skiing · Prince George</p>
            <h2 className="hh-display hh-h2" id="hh-club">
              Your day on the hill
            </h2>
          </div>
          <nav aria-label="Visit guides">
            <Link to="/plan">First visit &amp; hill map</Link>
            <Link to="/rates#trip">Plan a trip &amp; estimate costs</Link>
            <Link to="/rates#season-passes">Buy a season pass</Link>
            <Link to="/about">About the club</Link>
          </nav>
        </div>
      </section>
      <section className="hh-wrap home-events" id="events" aria-labelledby="hh-events">
        <h2 className="hh-display hh-h2" id="hh-events">
          What’s on at the Hart
        </h2>
        <Calendar compact />
      </section>
    </div>
  );
}
