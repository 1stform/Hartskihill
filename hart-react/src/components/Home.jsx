import Icon from "./Icon";
import { countAction } from "../metrics";
import { Link } from "react-router-dom";
import { address, asset, directions, mainAction, school as snowSchool } from "../site";
import { Calendar, StatusStrip, useHill } from "./Hill";
import { MapLinks } from "./VisitTools";
import { usePageAnchor } from "./usePageAnchor";
import { Community, Supporters } from "./Community";
import { getRateTable, withPrices } from "../rates";

function Hero() {
  return (
    <section className="hh-hero" aria-labelledby="hh-title">
      <div className="hh-cover">
        <img
          className="hh-cover-photo"
          src={asset("/media/hart-winter.webp")}
          srcSet={asset("/media/hart-winter-750.jpg") + " 750w, " + asset("/media/hart-winter.webp") + " 1125w"}
          sizes="(max-width: 760px) 100vw, 54vw"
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
        <div className="hh-intro">
          <p className="hh-lede">
            Ski and snowboard on over 22 acres in Prince George, just 15 minutes from downtown.
          </p>
          <div className="hh-actions">
            <Link className="hh-btn hh-btn-primary" to={mainAction.to}>
              <Icon name="ticket" />{mainAction.label}
            </Link>
            <a className="hh-btn" href={snowSchool} onClick={() => countAction("school-booking")}>
              <Icon name="lesson" />Book a lesson
            </a>
          </div>
        </div>
        <nav className="hh-shortcuts" aria-label="Plan your visit">
          <Link to="/hours"><Icon name="clock" />Hours</Link>
          <Link to="/rentals"><Icon name="goggles" />Rentals</Link>
          <Link to="/events"><Icon name="calendar" />Events</Link>
          <a href={directions}><Icon name="pin" />Directions</a>
        </nav>
      </div>
    </section>
  );
}

function Visit() {
  return (
    <section className="hh-club hh-wrap home-section" aria-labelledby="hh-club">
      <div className="home-links">
        <div>
          <h2 className="hh-display hh-h2" id="hh-club">Your day on the hill</h2>
          <p>
            Start on the magic carpet, explore the trails or head to the terrain park.
            Our <Link to="/snow-school">Snow School</Link> teaches skiers and snowboarders
            of every age and skill level.
          </p>
          <p>Pay at the hill with cash, cheque, credit or debit.</p>
        </div>
        <nav aria-label="Visit guides">
          <Link to="/plan">First visit &amp; hill map</Link>
          <Link to="/rates#trip">Plan a trip &amp; estimate costs</Link>
          <Link to="/rates#season-passes">Buy a season pass</Link>
          <Link to="/about">About the club</Link>
        </nav>
      </div>
      <div className="visit-address">
        <address>
          <strong>Visit Hart Ski Hill</strong>
          {address.street}, {address.town}
        </address>
        <address>
          <strong>Mailing address</strong>
          {address.mailing}
        </address>
        <MapLinks />
      </div>
    </section>
  );
}

export default function Home() {
  const { data, ready } = useHill();
  // The calendar above the sponsor section changes height on the first refresh.
  usePageAnchor(ready);
  const adult = getRateTable(withPrices(undefined, data.prices)).rows.find(
    (row) => row.label === "Adult",
  );
  return (
    <div className="hh hh-home">
      <StatusStrip adult={adult} />
      <Hero />
      <Community />
      <Visit />
      <section className="hh-wrap home-events home-section" id="events" aria-labelledby="hh-events">
        <h2 className="hh-display hh-h2" id="hh-events">What’s on at the Hart</h2>
        <Calendar compact />
      </section>
      <Supporters />
    </div>
  );
}
