import { useState } from "react";
import { Link } from "react-router-dom";
import sponsors from "../content/sponsors.json";
import { asset } from "../site";

// A continuously scrolling row of supporter logos (D-037). The first list is
// what assistive technology reads; the second is a visual copy that makes the
// loop seamless and is hidden from it. Motion pauses on hover, on a tap or
// click on the strip, and through a Pause button that stays visually hidden
// until it receives keyboard focus (WCAG 2.2.2; D-042). It is off entirely
// under reduced motion.
function LogoList({ copy }) {
  return (
    <ul
      id={copy ? undefined : "supporter-logos"}
      className={copy ? "supporter-list supporter-list-copy" : "supporter-list"}
      aria-label={copy ? undefined : "Supporter logos"}
      aria-hidden={copy ? "true" : undefined}
    >
      {sponsors.map(({ name, src, darkBackground }) => (
        <li
          className={
            darkBackground ? "supporter-logo dark-logo" : "supporter-logo"
          }
          key={src}
        >
          <img src={asset(src)} alt={copy ? "" : name} decoding="async" />
        </li>
      ))}
    </ul>
  );
}

export default function SupporterStrip() {
  const [paused, setPaused] = useState(false);
  return (
    <section
      id="supporters"
      className="supporters"
      aria-labelledby="supporter-title"
    >
      <div className="wrap section-top">
        <h2 id="supporter-title">Our supporters</h2>
        <div className="supporter-actions">
          <button
            type="button"
            className="motion-toggle"
            aria-controls="supporter-logos"
            onClick={() => setPaused(!paused)}
          >
            {paused ? "Play logos" : "Pause logos"}
          </button>
          <Link className="text-link" to="/all-pages?group=Sponsors">
            Sponsor archive
          </Link>
        </div>
      </div>
      <div
        className={paused ? "supporter-marquee is-paused" : "supporter-marquee"}
        onClick={() => setPaused(!paused)}
      >
        <div className="supporter-rail">
          <LogoList />
          <LogoList copy />
        </div>
      </div>
    </section>
  );
}
