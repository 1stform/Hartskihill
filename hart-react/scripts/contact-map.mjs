// Regenerate the small, fixed neighbourhood extract from a local PGMaps checkout.
// Run from hart-react with: node scripts/contact-map.mjs ../../PGMaps
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const { colours } = JSON.parse(readFileSync("../../Brands/brands/hart-ski-hill/brand.json", "utf8"));
writeFileSync("src/map-palette.json", JSON.stringify(colours, null, 2) + "\n");

const root = resolve(process.argv[2] ?? "../../PGMaps");
const proj4 = createRequire(resolve(root, "package.json"))("proj4");
const wgs = proj4("+proj=utm +zone=10 +datum=NAD83 +units=m +no_defs", "WGS84");
const data = path => JSON.parse(readFileSync(resolve(root, "public/data", path), "utf8"));
const nearby = ([x, y]) => x > -122.825 && x < -122.755 && y > 53.965 && y < 54.002;
const round = pair => pair.map(n => Number(n.toFixed(5)));
function save(name, features) {
  if (!features.length) throw new Error("Missing " + name);
  writeFileSync("public/map/" + name + ".geojson", JSON.stringify({ type: "FeatureCollection", features }) + "\n");
}

const roads = [];
for (const { properties: p, geometry } of data("citypg/roads.geojson").features) {
  if (!geometry || p.LifeCycleStatus !== "ACT" || !geometry.coordinates.some(nearby)) continue;
  const name = p.FullName || "";
  const rank = name === "Winslow Dr" ? 1 : p.RoadClass;
  roads.push({
    type: "Feature", properties: { name, rank },
    geometry: { type: "LineString", coordinates: geometry.coordinates.map(round) },
  });
}
save("streets", roads);

const parks = [];
for (const { geometry } of data("walkability/source/data/public_gis/parks.json")) {
  if (!geometry?.rings) continue;
  const coordinates = geometry.rings.map(ring => ring.map(point => round(wgs.forward(point))));
  if (coordinates.some(ring => ring.some(nearby))) {
    parks.push({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates } });
  }
}
save("parks", parks);
