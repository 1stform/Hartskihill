import Icon from "./Icon";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { asset, donate } from "../site";
import supporters from "../supporters.json";

// All five frames are part of one original club photograph strip. Share
// the file and keep the individual framing in CSS, including the full view.
const photos = [
  ["On the snow together", "Four skiers in colourful jackets pose together on the hill."],
  ["Goggles up", "A young rider in a red jacket smiles under pink goggles."],
  ["Above the park", "A skier turns upside down in midair, skis crossed."],
  ["Between runs", "Two children in helmets rest in the snow beside their skis."],
  ["With friends at the Hart", "Three riders stand together at the edge of a snowy trail."],
];

function ClubPhoto({ index }) {
  return (
    <span className={"club-frame frame-" + index}>
      <img
        src={asset("/media/community/hart-family.webp")}
        width="1981"
        height="402"
        alt={photos[index][1]}
        loading="lazy"
        decoding="async"
        data-source="client"
      />
    </span>
  );
}

function FamilyGallery() {
  const [current, setCurrent] = useState(0);
  const viewer = useRef(null);
  const step = (delta) => setCurrent((n) => (n + delta + photos.length) % photos.length);
  return (
    <>
      <div className="family-photos" role="group" aria-label="Hart family photos">
        {photos.map(([name], i) => (
          <button
            key={name}
            type="button"
            aria-haspopup="dialog"
            aria-label={"View photo " + (i + 1) + " of " + photos.length + ", " + name}
            onClick={() => {
              setCurrent(i);
              viewer.current.showModal();
            }}
          >
            <ClubPhoto index={i} />
          </button>
        ))}
      </div>
      <dialog
        className="photo-viewer"
        ref={viewer}
        aria-label="Hart family photos"
        onClick={(event) => {
          if (event.target === viewer.current) viewer.current.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        <div>
          <button className="viewer-close" type="button" aria-label="Close" onClick={() => viewer.current.close()}>
            <Icon name="close" />
          </button>
          <figure aria-live="polite" aria-atomic="true">
            <ClubPhoto index={current} />
            <figcaption>{photos[current][0]}</figcaption>
          </figure>
          <div className="viewer-nav">
            <button type="button" aria-label="Previous" onClick={() => step(-1)}><Icon name="previous" /></button>
            <span>{current + 1} / {photos.length}</span>
            <button type="button" aria-label="Next" onClick={() => step(1)}><Icon name="next" /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function Community() {
  return (
    <section className="hh-wrap family" aria-labelledby="family-title">
      <div className="family-intro">
        <h2 className="hh-display hh-h2" id="family-title">58 years at the Hart</h2>
        <p>
          The Hart Highlands Winter Club is the local not-for-profit behind Prince George’s
          only ski and snowboard hill inside city limits. Volunteers, lift operators and
          patrollers keep the hill running.
        </p>
      </div>
      <FamilyGallery />
      <div className="family-links">
        <div>
          <Link to="/about#team">Meet the team</Link>
          <Link to="/about#volunteer">Volunteer</Link>
          <a href={donate}>Donate to the club</a>
        </div>
        <a className="family-tags" href="https://www.instagram.com/hart_ski_hill_hhwc/">
          #58years &nbsp; #RideTheHart &nbsp; #HartFamily
        </a>
      </div>
    </section>
  );
}

function Logos({ entries }) {
  return (
    <ul className="club-logos">
      {entries.map(({ name, src, darkBackground }) => (
        <li key={name}>
          <img src={asset(src)} alt={name} loading="lazy" decoding="async"
            className={darkBackground ? "reverse-art" : undefined} />
        </li>
      ))}
    </ul>
  );
}

export function Supporters() {
  return (
    <section className="hh-wrap supporters home-section" aria-labelledby="supporters-title">
      <div className="partners">
        <div>
          <p className="eyebrow">Community partners &amp; sponsors</p>
          <h2 className="hh-display hh-h2" id="supporters-title">Behind the hill</h2>
        </div>
        <Logos entries={supporters.partners} />
      </div>
      {supporters.tiers.map(({ name, marker, logos }) => (
        <div className="sponsor-row" key={marker}>
          <h3>
            <span className={"trail-marker " + marker} aria-hidden="true" />
            {name} <span className="sr-only">sponsors</span>
          </h3>
          <Logos entries={logos} />
        </div>
      ))}
      <div className="sponsor-links">
        <Link to="/about#sponsor">Sponsor the hill</Link>
        <Link to="/all-pages?group=Sponsors">Past sponsors</Link>
      </div>
    </section>
  );
}
