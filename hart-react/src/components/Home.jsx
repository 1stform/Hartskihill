import { countAction } from "../metrics";
import { Link } from "react-router-dom";
import { asset, directions, mainAction, school as snowSchool } from "../site";
import { Calendar, StatusStrip, useHill } from "./Hill";
import { getRateTable, withPrices } from "../rates";

function Hero() {
  return (
    <section className="hh-hero" aria-labelledby="hh-title">
      <div className="hh-cover">
        <img
          className="hh-cover-photo"
          src={asset("/media/hart-winter.webp")}
          srcSet={`${asset("/media/hart-winter-750.jpg")} 750w, ${asset("/media/hart-winter.webp")} 1125w`}
          sizes="100vw"
          alt="Skiers and snowboarders lined up at the bottom of Hart Ski Hill, with the run climbing between snowy spruce behind them."
          width="1125"
          height="1500"
          fetchPriority="high"
          data-source="client"
        />
        <h1 className="hh-display hh-title" id="hh-title">
          <span>Ride the Hart</span>
        </h1>
      </div>
      <div className="hh-snowfield">
        <div className="hh-wrap">
          <div className="hh-intro">
            <p className="hh-lede">
              Ski and snowboard on 22 acres inside city limits, just 15 minutes from downtown
              Prince George.
            </p>
            <div className="hh-actions">
              <Link className="hh-btn hh-btn-primary" to={mainAction.to}>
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
