import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { landmarkAt, mapPins, places, views } from "../hillMap";

export default function HillMap() {
  const canvas = useRef(null);
  const [view, setView] = useState("hill");
  const [selected, select] = useState(0);
  const [failed, setFailed] = useState(false);
  const place = places[selected];

  useEffect(() => {
    if (typeof Path2D === "undefined" || !canvas.current.getContext("2d")) {
      setFailed(true);
      return;
    }
    let active = true;
    // Keep the illustration off the critical path for other visitor pages.
    import("../drawHillMap")
      .then(({ default: draw }) => {
        if (active) draw(canvas.current, view);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [view]);

  function changeView(next) {
    if (next !== "hill" && place.area !== next)
      select(places.findIndex((p) => p.area === next));
    setView(next);
  }

  function locate(event) {
    const rect = canvas.current.getBoundingClientRect();
    return landmarkAt(view, rect.width, event.clientX - rect.left, event.clientY - rect.top);
  }

  function choose(index) {
    if (index === null) return;
    select(index);
    if (view !== "hill") setView(places[index].area);
  }

  return (
    <section id="map" tabIndex={-1} aria-labelledby="map-title">
      <div className="map-header">
        <h2 id="map-title" className="hill-title">
          Explore the hill
        </h2>
        <div className="map-views" hidden={failed} role="group" aria-label="Map view">
          {Object.entries(views).map(([id, { label }]) => (
            <button
              type="button"
              key={id}
              aria-pressed={view === id}
              onClick={() => changeView(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p>
        <a href="https://skimap.org/skiareas/view/2204">
          Ski development proposal · SkiMap.org
        </a>
        . Check signs at the hill for current routes and closures.
      </p>
      <div className="map-layout">
        <div>
          <div
            className="hill-map"
            hidden={failed}
            role="group"
            aria-label={views[view].label + " landmarks"}
          >
            <canvas
              ref={canvas}
              width="1800"
              height="1215"
              aria-hidden="true"
              onClick={(event) => choose(locate(event))}
              onPointerMove={(event) => {
                const index = locate(event);
                event.currentTarget.style.cursor = index === null ? "" : "pointer";
              }}
            />
            {view === "hill" && (
              <div className="map-stamp" aria-hidden="true">
                <strong>Hart Ski Hill</strong>
                <span>Aerial map</span>
              </div>
            )}
            {mapPins(view).map(({ index, left, top }) => (
              <button
                type="button"
                key={index}
                aria-label={`${index + 1} ${places[index].name}`}
                aria-pressed={selected === index}
                aria-controls="map-details"
                title={places[index].name}
                style={{ left: left * 100 + "%", top: top * 100 + "%" }}
                onClick={() => choose(index)}
              >
                <span>{index + 1}{" "}</span>
                <b className={"pin-name pin-" + places[index].edge}>{places[index].name}</b>
              </button>
            ))}
          </div>
          {failed && (
            <p role="status">The illustration couldn’t load. Select a landmark for details.</p>
          )}
          <div className="map-symbols">
            <span>Lift line</span>
            {view !== "park" && <span>Magic carpet</span>}
            <Link to="/hours">Lift status</Link>
          </div>
        </div>
        <div className="map-legend">
          <div className="map-locations" role="group" aria-label="Select a landmark">
            {places.map(({ name }, i) => (
              <button
                type="button"
                key={name}
                aria-pressed={selected === i}
                aria-controls="map-details"
                onClick={() => choose(i)}
              >
                <b>{i + 1}</b> {name}
              </button>
            ))}
          </div>
          <div id="map-details" aria-live="polite" aria-atomic="true" className="place-info">
            <strong>{place.category}</strong>
            <h3>{place.name}</h3>
            <p>{place.text}</p>
            <Link to={place.to}>{place.action}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
