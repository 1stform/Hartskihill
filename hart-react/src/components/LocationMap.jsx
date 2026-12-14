import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { address, asset } from "../site";
import { Button } from "./Button";
import { MapLinks } from "./VisitTools";

export default function LocationMap() {
  const frame = useRef(null);
  const dialog = useRef(null);
  const toggle = useRef(null);
  const [surface, setSurface] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const container = useRef(null);
  const scale = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const [{ away, atCity, atDetail }, setView] = useState({});

  // Moving a stable portal keeps the WebGL canvas, camera and controls alive.
  useEffect(() => {
    const host = document.createElement("div");
    host.className = "location-surface";
    frame.current.append(host);
    setSurface(host);
    return () => host.remove();
  }, []);

  useEffect(() => {
    if (!surface) return;
    let disposed = false;
    function syncFullscreen() {
      if (document.fullscreenElement !== surface) dialog.current?.close();
    }
    surface.addEventListener("fullscreenchange", syncFullscreen);
    function fallback() {
      if (disposed) return;
      dialog.current?.close();
      setReady(false);
      map.current?.remove();
      map.current = null;
    }
    import("./streetMap").then(({ createLocationMap }) => {
      if (disposed) return;
      const pin = document.createElement("div");
      pin.className = "location-pin";
      const mark = document.createElement("img");
      mark.src = asset("/brand/hart-ski-hill-mark-blue.png");
      mark.alt = "";
      pin.append(mark, "Hart Ski Hill");
      map.current = createLocationMap(container.current, pin, scale.current, () => {
        if (!disposed) setReady(true);
      }, fallback, setView);
    }).catch(fallback);
    return () => {
      disposed = true;
      surface.removeEventListener("fullscreenchange", syncFullscreen);
      map.current?.remove();
      map.current = null;
    };
  }, [surface]);

  function openMap() {
    dialog.current.append(surface);
    dialog.current.showModal();
    setExpanded(true);
    map.current.setExpanded(true);
    toggle.current.focus({ preventScroll: true });
    // The modal already fills the viewport where native fullscreen is unavailable.
    if (document.fullscreenEnabled && surface.requestFullscreen) {
      surface.requestFullscreen().catch(() => {});
    }
  }

  function closeMap() {
    if (document.fullscreenElement === surface) {
      document.exitFullscreen().catch(() => dialog.current?.close());
    } else {
      dialog.current.close();
    }
  }

  function restoreMap() {
    frame.current.append(surface);
    setExpanded(false);
    map.current?.setExpanded(false);
    toggle.current?.focus({ preventScroll: true });
  }

  return (
    <section className="contact-location" id="map" tabIndex={-1} aria-labelledby="location-title">
      <h2 id="location-title" className="hill-title">Find the hill</h2>
      <p>{address.street}, {address.town}</p>
      <div className="location-frame" ref={frame}>
        {!ready && (
          <picture>
            <source media="(max-width: 36rem), (min-width: 761px) and (max-width: 66rem)"
              srcSet={asset("/map/hart-small.webp")} />
            <img className="location-static" src={asset("/map/hart.webp")}
              alt="Hart Ski Hill, west of Hart Highway in Prince George" />
          </picture>
        )}
        <dialog ref={dialog} className="location-dialog" aria-label="Hart Ski Hill street map"
          onClose={restoreMap} onCancel={event => { event.preventDefault(); closeMap(); }} />
        {surface && createPortal(
          <>
            <div className="location-expand" hidden={!ready}>
              <Button ref={toggle} icon={expanded ? "close" : "expand"}
                aria-haspopup={expanded ? undefined : "dialog"}
                onClick={expanded ? closeMap : openMap}>
                {expanded ? "Exit full screen" : "Full screen"}
              </Button>
            </div>
            <div ref={container} className="location-canvas" aria-hidden={!ready} inert={!ready} />
            <div className="location-controls" hidden={!ready}>
              <div className={away ? "location-back" : undefined}>
                <Button icon={away ? "pin" : "reset"} primary={away}
                  aria-label={away ? undefined : "Reset map to Hart Ski Hill"}
                  title={away ? undefined : "Reset map to Hart Ski Hill"}
                  onClick={() => map.current.reset()}>
                  {away && "Back to Hart Ski Hill"}
                </Button>
              </div>
              <Button icon="add" aria-label="Zoom in" title="Zoom in"
                disabled={atDetail} onClick={() => map.current.zoom(1)} />
              <Button icon="remove" aria-label="Zoom out" title="Zoom out"
                disabled={atCity} onClick={() => map.current.zoom(-1)} />
              <Button icon="extent" aria-label="Show all of Prince George" title="Show all of Prince George"
                disabled={atCity} onClick={() => map.current.showCity()} />
            </div>
            <div className="location-scale" hidden={!ready} ref={scale} />
          </>,
          surface,
        )}
      </div>
      <MapLinks />
    </section>
  );
}
