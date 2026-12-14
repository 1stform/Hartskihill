import { useEffect, useRef, useState } from "react";
import { address, asset } from "../site";
import { Button } from "./Button";
import { MapLinks } from "./VisitTools";

const licence = "https://pgmapinfo.princegeorge.ca/opendata/CityofPrinceGeorge_Open_Government_License_Open_Data.pdf";

export default function LocationMap() {
  const container = useRef(null);
  const scale = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let disposed = false;
    function fallback() {
      if (disposed) return;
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
      }, fallback);
    }).catch(fallback);
    return () => {
      disposed = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  return (
    <section className="contact-location" id="map" tabIndex={-1} aria-labelledby="location-title">
      <h2 id="location-title" className="hill-title">Find the hill</h2>
      <p>{address.street}, {address.town}</p>
      <div className="location-frame">
        {!ready && (
          <picture>
            <source media="(max-width: 36rem), (min-width: 52rem) and (max-width: 66rem)"
              srcSet={asset("/map/hart-small.webp")} />
            <img className="location-static" src={asset("/map/hart.webp")}
              alt="Hart Ski Hill, west of Hart Highway in Prince George" />
          </picture>
        )}
        <div ref={container} className="location-canvas" aria-hidden={!ready} inert={!ready} />
        <div className="location-controls" hidden={!ready}>
          <Button icon="add" aria-label="Zoom in" onClick={() => map.current.zoom(1)} />
          <Button icon="remove" aria-label="Zoom out" onClick={() => map.current.zoom(-1)} />
          <Button icon="reset" aria-label="Reset map to Hart Ski Hill" onClick={() => map.current.reset()} />
        </div>
        <div className="location-scale" hidden={!ready} ref={scale} />
      </div>
      <p className="location-source">Contains information licensed under the{" "}
        <a href={licence}>Open Government License – City of Prince George</a>.
      </p>
      <MapLinks destination="hill" />
    </section>
  );
}
