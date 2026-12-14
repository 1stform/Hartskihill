import { Map, Marker, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";
import { geojsonBasemapStyle } from "../../vendor/geo-toolkit/offline-basemap";
import { fitMapToPoints } from "../../vendor/geo-toolkit/map-fit";
import { greatCircleMeters, scaleBarFor } from "../../vendor/geo-toolkit/map-scale";
import colours from "../map-palette.json";
import { asset, hillPoint } from "../site";

// Same worker setup as PGMaps, loaded only with the contact map.
setWorkerUrl(workerUrl);

function style() {
  const { frost, sky, line, night, deep, blue, white } = colours;
  const base = geojsonBasemapStyle({
    land: asset("/map/parks.geojson"), water: frost, landColor: sky, borderWidth: 0,
  });
  base.layers.find(layer => layer.id === "basemap-land").paint["fill-opacity"] = 0.52;
  base.sources.streets = { type: "geojson", data: asset("/map/streets.geojson") };
  base["font-faces"] = { Figtree: asset("/fonts/figtree-latin-wght-normal.woff2") };
  const rank = ["get", "rank"];
  const lineLayer = (id, colour, width, extra = {}) => ({
    id, source: "streets", type: "line",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": colour, "line-width": width },
    ...extra,
  });
  const width = ["step", rank, 9, 3, 7, 5, 5, 6, 3.5];
  base.layers.push(
    lineLayer("edges", line, ["+", width, 2]),
    lineLayer("roads", white, width),
    lineLayer("highway", sky, 6, { filter: ["==", rank, 2] }),
    lineLayer("approach", blue, 5, { filter: ["==", rank, 1] }),
    {
      id: "names", type: "symbol", source: "streets",
      filter: ["step", ["zoom"], ["<=", rank, 5], 14.4, true],
      layout: {
        "symbol-placement": "line", "symbol-spacing": 210,
        "symbol-sort-key": rank, "text-field": ["get", "name"],
        "text-font": ["Figtree"], "text-size": ["step", ["zoom"], 11, 13.8, ["step", rank, 14, 3, 12, 6, 11]],
        "text-padding": 4, "text-max-angle": 32,
      },
      paint: {
        "text-color": ["case", ["<=", rank, 2], deep, night],
        "text-halo-color": white, "text-halo-width": 2,
      },
    },
  );
  return base;
}

export function createLocationMap(container, pin, scale, onReady, onError) {
  const map = new Map({
    container, style: style(), center: hillPoint, zoom: 14,
    maxBounds: [[-122.821, 53.968], [-122.759, 53.999]], maxZoom: 17, minZoom: 13,
    attributionControl: false, dragRotate: false, pitchWithRotate: false,
    maxPitch: 0, touchPitch: false, cooperativeGestures: true,
    locale: { "Map.Title": "Street map of Hart Ski Hill in Prince George" },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  // Keep the approach from Hart Highway in frame, including on a phone.
  const reset = (duration = 0) => fitMapToPoints(map, [[-122.799, 53.9826], [-122.778, 53.989]], {
    minSpan: 0, pad: 0, padding: 16, maxZoom: 14.3, duration,
  });
  reset();
  const overview = map.getCenter();
  const isOverview = () => map.getCenter().distanceTo(overview) < 1;
  const marker = new Marker({ element: pin, anchor: "bottom", offset: [-35, -12] }).setLngLat(hillPoint).addTo(map);
  function updateScale() {
    const y = container.clientHeight / 2;
    const meters = greatCircleMeters(map.unproject([0, y]), map.unproject([100, y]));
    const bar = scaleBarFor(meters / 100, 100);
    if (bar) {
      scale.style.width = bar.pixels + "px";
      scale.textContent = bar.label;
    }
  }
  map.on("move", updateScale);
  map.on("resize", () => {
    if (isOverview()) reset();
    updateScale();
  });
  map.once("load", () => {
    updateScale();
    onReady();
  });
  map.on("error", onError);
  map.on("webglcontextlost", onError);
  return {
    // The highway view is offset. Zoom in on the hill until the visitor pans.
    zoom: delta => map.easeTo({
      zoom: map.getZoom() + delta,
      center: delta > 0 && isOverview() ? hillPoint : map.getCenter(),
    }),
    reset: () => reset(300),
    remove() {
      map.off("error", onError);
      marker.remove();
      map.remove();
    },
  };
}
