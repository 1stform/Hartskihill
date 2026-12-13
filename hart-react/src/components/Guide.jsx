import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { asset, directions, address, school } from "../site";
import { PageHeader } from "./ContentPage";
import { MapLinks, Questions } from "./VisitTools";
import HillMap from "./HillMap";

export default function Guide() {
  const {hash} = useLocation();
  useEffect(() => {
    if (hash === "#map") {
      const map = document.getElementById("map");
      map.scrollIntoView();
      map.focus({preventScroll:true});
    }
  }, [hash]);
  return (
    <>
      <PageHeader title="Your first visit" pageKey="plan"
        summary="What to bring, where to collect your gear and how to find your first lift." />
      <div className="wrap guide">
        <nav aria-label="Trip tools">
          <a href="#map">Hill map</a><Link to="/rates#trip">Trip calculator</Link>
          <Link to="/hours">Conditions</Link><a href={directions}>Directions</a>
        </nav>
        <div className="arrival">
          <img width="750" height="1000" src={asset("/media/hart-winter-750.jpg")} alt="The base of Hart Ski Hill on a winter day" />
          <section>
            <h2 className="hill-title">Before you leave</h2>
            <p>Check <Link to="/hours">lift hours and conditions</Link>. Wear warm layers, waterproof pants and gloves, one pair of ski socks, a helmet and goggles. Bring dry mittens for the ride home.</p>
            <p><Link to="/pre-book-equipment">Reserve gear</Link> 24 hours ahead. Anyone under 18 needs a parent or guardian to sign. <a href={school}>Book lessons</a> with Hart Snow School.</p>
            <h2 className="hill-title">When you arrive</h2>
            <p>Head to <a href={directions}>{address.street}</a> and follow the parking signs. Buy tickets at the rental shop or the upstairs concession. Collect reserved gear at the pickup line beside the magic carpet.</p>
            <p>Helping a child on the snow? You’ll need a hill pass too. You can watch from the lodge without one.</p>
          </section>
        </div>
        <MapLinks />
        <HillMap />
        <Questions />
        <section className="album">
          <h2 className="hill-title">Around the Hart</h2>
          <div>
            {[
              ["1","Two people beside a snow gun at the hill","Making snow"],
              ["11","Snowmaking under the lights after dark","Under the lights"],
              ["111","Snacks and drinks at the concession","Upstairs concession"],
            ].map(([file,alt,caption]) => (
              <figure key={file}><img loading="lazy" src={asset("/media/" + file + ".jpg")} alt={alt}/>
                <figcaption>{caption}</figcaption></figure>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
