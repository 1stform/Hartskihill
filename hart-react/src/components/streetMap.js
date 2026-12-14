import { Map, Marker, MercatorCoordinate, setWorkerUrl } from "maplibre-gl";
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
  const { frost, sky, line, night, deep, blue, white, slate } = colours;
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
  // At city scale use thin street lines and reserve the labels for orientation.
  const scaleWidth = (far, near) => ["interpolate", ["exponential", 1.6], ["zoom"], 9, far, 13, near];
  // Label the city at Downtown and add context between city and street scales.
  const places = [
    ["Prince George", -122.7482, 53.9158], ["College Heights", -122.7702, 53.8612],
    ["Blackburn", -122.6359, 53.9041], ["West Bowl", -122.7933, 53.9115],
  ];
  base.sources.city = {
    type: "geojson",
    data: {
      type: "FeatureCollection",
      features: places.map(([name, ...coordinates], priority) => ({
        type: "Feature", properties: { name, priority }, geometry: { type: "Point", coordinates },
      })),
    },
  };
  base.layers.push(
    lineLayer("edges", ["interpolate", ["linear"], ["zoom"], 9, slate, 12, line],
      scaleWidth(["step", rank, 1.2, 5, .6], ["+", width, 2])),
    lineLayer("roads", white, scaleWidth(.15, width)),
    lineLayer("highway", ["interpolate", ["linear"], ["zoom"], 10, blue, 13, sky], scaleWidth(1.8, 6), { filter: ["==", rank, 2] }),
    lineLayer("approach", blue, scaleWidth(1.5, 5), { filter: ["==", rank, 1] }),
    {
      id: "city", type: "symbol", source: "city", maxzoom: 12,
      filter: ["step", ["zoom"], ["==", ["get", "priority"], 0], 10, true],
      layout: {
        "text-field": ["get", "name"], "text-font": ["Figtree"],
        "symbol-sort-key": ["get", "priority"],
        "text-size": ["case", ["==", ["get", "priority"], 0], 15, 12],
      },
      paint: { "text-color": night, "text-halo-color": white, "text-halo-width": 2 },
    },
    {
      id: "names", type: "symbol", source: "streets",
      minzoom: 10.5,
      filter: ["step", ["zoom"], ["<=", rank, 2], 12, ["<=", rank, 4], 13, ["<=", rank, 5], 14.4, true],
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

// maxBounds forces the map to *fill* the frame, cropping the city on wide screens.
// Instead, centre each axis once the entire street network fits along that axis.
function cityConstraint(bounds, container, map) {
  const nw = MercatorCoordinate.fromLngLat(bounds.getNorthWest());
  const se = MercatorCoordinate.fromLngLat(bounds.getSouthEast());
  function limit(value, start, end, half) {
    if (end - start <= 2 * half) return (start + end) / 2;
    return Math.max(start + half, Math.min(value, end - half));
  }
  return (position, requested) => {
    const zoom = Math.max(map.getMinZoom(), Math.min(requested, map.getMaxZoom()));
    const world = 512 * 2 ** zoom;
    const point = MercatorCoordinate.fromLngLat(position);
    point.x = limit(point.x, nw.x, se.x, container.clientWidth / (2 * world));
    point.y = limit(point.y, nw.y, se.y, container.clientHeight / (2 * world));
    return { center: point.toLngLat(), zoom };
  };
}

export function createLocationMap(container, pin, scale, onReady, onError, onViewChange) {
  const map = new Map({
    container, style: style(), center: hillPoint, zoom: 14,
    maxZoom: 17,
    attributionControl: false, dragRotate: false, pitchWithRotate: false,
    maxPitch: 0, touchPitch: false, cooperativeGestures: true,
    locale: { "Map.Title": "Street map of Hart Ski Hill in Prince George" },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  // Keep the approach from Hart Highway in frame, including on a phone.
  const approach = [[-122.799, 53.9826], [-122.778, 53.989]];
  const framing = { padding: 16, maxZoom: 14.3 };
  const reset = (duration = 0) => fitMapToPoints(map, approach, {
    minSpan: 0, pad: 0, ...framing, duration,
  });
  reset();
  const overview = map.getCenter();
  let approachZoom = map.getZoom();
  const isOverview = () => map.getCenter().distanceTo(overview) < 1;
  const cityFraming = { padding: 12 };
  const marker = new Marker({ element: pin, anchor: "bottom", offset: [-35, -12] }).setLngLat(hillPoint).addTo(map);
  let removed = false;
  let bounds;
  let previous = {};
  function updateView() {
    if (!bounds) return;
    const zoom = map.getZoom();
    const point = map.project(hillPoint);
    const view = {
      // The marker's label sits 12 pixels above the point.
      away: !map.getBounds().contains(hillPoint) || point.y < 12,
      atCity: zoom <= map.getMinZoom() + .001,
      atDetail: zoom >= map.getMaxZoom() - .001,
    };
    pin.classList.toggle("location-pin--small", zoom < 12);
    if (Object.keys(view).some(key => view[key] !== previous[key])) {
      previous = view;
      onViewChange(view);
    }
    const y = container.clientHeight / 2;
    const meters = greatCircleMeters(map.unproject([0, y]), map.unproject([100, y]));
    const bar = scaleBarFor(meters / 100, 100);
    if (bar) {
      scale.style.width = bar.pixels + "px";
      scale.textContent = bar.label;
    }
  }
  function resize() {
    if (!bounds) return;
    const full = map.cameraForBounds(bounds, cityFraming);
    const wasFull = previous.atCity;
    const wasApproach = isOverview() && Math.abs(map.getZoom() - approachZoom) < .001;
    approachZoom = map.cameraForBounds(approach, framing).zoom;
    map.setMinZoom(full.zoom);
    if (wasFull) map.jumpTo(full);
    else if (wasApproach) reset();
    updateView();
  }
  map.on("move", updateView);
  map.on("resize", resize);
  map.once("load", async () => {
    try {
      bounds = await map.getSource("streets").getBounds();
      if (removed) return;
      map.setTransformConstrain(cityConstraint(bounds, container, map));
      resize();
      onReady();
    } catch {
      if (!removed) onError();
    }
  });
  map.on("error", onError);
  map.on("webglcontextlost", onError);
  return {
    // The highway view is offset. Zoom in on the hill until the visitor pans.
    zoom: delta => map.easeTo({
      zoom: map.getZoom() + delta,
      center: delta > 0 && (isOverview() || previous.atCity) ? hillPoint : map.getCenter(),
    }),
    setExpanded(expanded) {
      if (expanded) map.cooperativeGestures.disable();
      else map.cooperativeGestures.enable();
      map.resize();
    },
    showCity: () => map.fitBounds(bounds, { ...cityFraming, duration: 300 }),
    reset: () => reset(300),
    remove() {
      removed = true;
      map.off("error", onError);
      marker.remove();
      map.remove();
    },
  };
}
