// Regenerate the citywide street and park layers from a local PGMaps checkout.
// Run from hart-react with: node scripts/contact-map.mjs ../../PGMaps
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const { colours } = JSON.parse(readFileSync("../../Brands/brands/hart-ski-hill/brand.json", "utf8"));
writeFileSync("src/map-palette.json", JSON.stringify(colours, null, 2) + "\n");

const root = resolve(process.argv[2] ?? "../../PGMaps");
const requirePG = createRequire(resolve(root, "package.json"));
const proj4 = requirePG("proj4");
const simplify = requirePG("@turf/simplify").default;
const wgs = proj4("+proj=utm +zone=10 +datum=NAD83 +units=m +no_defs", "WGS84");
const data = path => JSON.parse(readFileSync(resolve(root, "public/data", path), "utf8"));
// Preserve fine detail around the hill. Elsewhere simplify curves within a
// few metres, keeping junctions and road names for the wider views.
function coordinates(geometry) {
  const lines = geometry.type === "LineString" ? [geometry.coordinates] : geometry.coordinates;
  const nearby = lines.some(line => line.some(([x, y]) =>
    x > -122.825 && x < -122.755 && y > 53.965 && y < 54.002));
  return nearby ? geometry.coordinates : simplify(geometry, { tolerance: .00004 }).coordinates;
}
const round = pair => pair.map(n => Number(n.toFixed(5)));
function save(name, features) {
  if (!features.length) throw new Error("Missing " + name);
  writeFileSync("public/map/" + name + ".geojson", JSON.stringify({ type: "FeatureCollection", features }) + "\n");
}

const roads = [];
for (const { properties: p, geometry } of data("citypg/roads.geojson").features) {
  if (!geometry || p.LifeCycleStatus !== "ACT") continue;
  const name = p.FullName || "";
  const rank = name === "Winslow Dr" ? 1 : p.RoadClass;
  const paths = coordinates(geometry);
  // A handful of the City's roads consist of separate segments.
  for (const line of geometry.type === "MultiLineString" ? paths : [paths]) roads.push({
    type: "Feature", properties: { name, rank },
    geometry: { type: "LineString", coordinates: line.map(round) },
  });
}
save("streets", roads);

const parks = [];
for (const { geometry } of data("walkability/source/data/public_gis/parks.json")) {
  if (!geometry?.rings) continue;
  const rings = geometry.rings.map(ring => ring.map(point => wgs.forward(point)));
  const polygon = coordinates({ type: "Polygon", coordinates: rings });
  parks.push({
    type: "Feature", properties: {},
    geometry: { type: "Polygon", coordinates: polygon.map(ring => ring.map(round)) },
  });
}
save("parks", parks);
