# Data and methodology

## Product question

For selected origin–destination pairs in Tembalang and the Simpang Lima–Kota Lama corridor, can a pedestrian choose between the shortest route and a Valhalla-provided alternative that is more proximate to mapped green features?

This is an urban-data exploration prototype. It does not estimate street-level temperature or certify a safe route.

## Sources

| Source | Fields used | Access | Main limitation |
|---|---|---|---|
| OpenStreetMap | Public road network for pedestrian routing; mapped parks, gardens, grass, forest, recreation grounds, scrub, and tree nodes | Valhalla public demo and Overpass API; queried on route request | Contributor mapping completeness varies by place and feature; not a complete tree inventory |
| OpenStreetMap tiles | Background street map | `tile.openstreetmap.org` | Tile service use policy applies; attribution is shown on map |
| Valhalla | Pedestrian route distance, estimated duration, and route geometry, including available alternatives | Public FOSSGIS demo endpoint | Community demo availability/coverage is best-effort; route quality follows OSM graph and profile rules |

No Google Maps data is extracted, copied, or used to create derived route data.

## Area bounds

- Tembalang query window: latitude −7.081 to −7.033; longitude 110.408 to 110.462.
- Central Semarang query window: latitude −7.009 to −6.949; longitude 110.399 to 110.454.

These are analysis windows for this prototype, not administrative boundaries. They include the selected sample routes and nearby mapped green features.

## Green proximity proxy

1. Request a pedestrian route and any alternatives returned by Valhalla.
2. Request mapped green-feature center points in the selected area from Overpass.
3. Sample each route geometry at a maximum of roughly 90 evenly distributed points.
4. For each sample point, find the nearest mapped green-feature center using great-circle distance.
5. Convert distance `d` to a proximity score `max(0, 1 - d / 120m)` and average it over samples. The displayed percentage is the rounded average multiplied by 100.
6. Select the available route with the highest proxy score as the “closer to mapped green features” option. The shortest-distance route remains the baseline.

The route choice is only among alternatives returned by Valhalla; the app does not invent a path when no alternative exists. The result distinguishes four cases: green data request failure, no mapped green features in the query, no route alternative returned, and alternatives returned with no higher proxy score. If green data cannot be fetched or no features are returned, the proxy is unavailable and should not be interpreted as zero shade. The UI never labels a duplicate baseline route as a greener alternative.

## What this proxy does not measure

- Tree canopy area, crown width, sidewalk-side tree placement, building shade, or shade at a specific time of day.
- Air temperature, mean radiant temperature, humidity, heat index, pavement temperature, or satellite land-surface temperature.
- Sidewalk existence/accessibility, crossing safety, road closure, or live pedestrian conditions.
- Whether a route is cooler or safer in the field.

Green-feature centers are used as a deliberately simple and inspectable signal. A large park represented by its center may be near a route while its boundary is farther away. Tree nodes may be sparse. A future research version should replace this proxy with validated canopy geometry, sidewalk-side analysis, and independent field observations; it must publish observation dates and uncertainty.

## Reproducibility and responsible use

Queries are live, so results can change as OSM and routing data change. Each comparison should be recorded with retrieval timestamp, bounds, provider, route geometry, and feature count before being used in a report. Public demo endpoints can rate-limit or be unavailable. The app sends only preset coordinates for the route currently requested and does not access device geolocation.

## Attribution

OpenStreetMap data is © OpenStreetMap contributors and is available under the Open Database License (ODbL). Attribution is displayed in the map; data users should review the [OSM copyright and licence page](https://www.openstreetmap.org/copyright). Valhalla is an open-source routing engine; the public demo is hosted by the community. See [Valhalla public-demo guidance](https://valhalla.github.io/valhalla/start/introduction/) and [route API reference](https://valhalla.github.io/valhalla/api/route/api-reference/).
