# Hart Ski Hill location map

The three TypeScript files and LICENSE here are unmodified copies of the map modules
in [PGMaps Geo Toolkit](https://github.com/ahzs645/geo-toolkit/tree/4557c9ddb62118c247ce293d6ae8edc60744f845/src/map)
at commit `4557c9ddb62118c247ce293d6ae8edc60744f845`. They provide the GeoJSON
basemap, fit-to-points camera and metric scale. Only the map route loads MapLibre.
The build needs no sibling checkouts or tile service.

## Refreshing the local data

Run `node scripts/contact-map.mjs` from hart-react with PGMaps and Brands alongside
Hartskihill. PGMaps needs its usual dependencies (including proj4 and
@turf/simplify) and local City datasets. The script exports the active road
segments and park polygons across Prince George and copies the Hart Ski Hill
palette. It keeps the original detail near the hill and simplifies distant curves.
The street layer defines the full map extent at each screen size. The initial
view and reset show the approach from Hart Highway. No visitor locations or form values are used.

- [City of Prince George open data](https://www.princegeorge.ca/city-hall/maps-access-information)
  via PGMaps checkout `0e26533ef72ed7db171082f6e9aac6cc0ae4a7f3`.
  Label positions use the bounding box centres of Downtown, College Heights,
  Blackburn and West Bowl from `public/data/citypg/community_boundaries.geojson`.
  The local inputs are `public/data/citypg/roads.geojson` and
  `public/data/walkability/source/data/public_gis/parks.json` (NAD83 / UTM zone 10N).
  Contains information licensed under the [Open Government License – City of Prince George](https://pgmapinfo.princegeorge.ca/opendata/CityofPrinceGeorge_Open_Government_License_Open_Data.pdf).
- [Hart Ski Hill](https://www.hartskihill.com/contact.html) supplies the map pin and street address.
  The City names the approach Winslow Dr. Keep the club’s published address for display.
- [Hart Ski Hill identity](https://github.com/1stform/Brands/tree/4f064e2135e66c51be21bf0996912d18f3275a47/brands/hart-ski-hill)
  provides the map colours and the blue mountain mark already in public/brand.

If the geography or styling changes, refresh `public/map/hart.webp` and
`hart-small.webp` with lossless WebP captures of the loaded map at 1440 and 390
CSS pixels viewport width and 2× pixel density. Capture only the map canvas
container and its pin. Exclude the interactive controls and scale.

The contact form only previews values in React state. It has no configured
recipient or submission endpoint. The phone and email links are separate from the form.
