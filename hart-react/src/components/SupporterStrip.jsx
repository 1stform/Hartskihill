import { useState } from "react";
import { Pause, Play } from "lucide-react";
import sponsors from "../content/sponsors.json";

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
          <img src={src} alt={copy ? "" : name} decoding="async" />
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
        <h2 id="supporter-title">
          Our supporters<span>.</span>
        </h2>
        <div className="supporter-actions">
          <button
            type="button"
            className="motion-toggle"
            aria-controls="supporter-logos"
            onClick={() => setPaused(!paused)}
          >
            {paused ? (
              <Play size={16} aria-hidden="true" />
            ) : (
              <Pause size={16} aria-hidden="true" />
            )}
            {paused ? "Play logos" : "Pause logos"}
          </button>
          <a className="text-link" href="/all-pages.html?group=Sponsors">
            Sponsor archive
          </a>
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
