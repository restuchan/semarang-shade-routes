# Semarang Shade Routes

Web prototype for comparing pedestrian route alternatives and proximity to mapped green features in Tembalang and the Simpang Lima–Kota Lama corridor.

## Current scope

This is an exploratory prototype, not an official weather or heat-safety service. It compares the shortest route with Valhalla pedestrian alternatives using a proximity proxy based on green features mapped in OpenStreetMap. That proxy is **not** shade, canopy cover, air temperature, or land-surface temperature. OpenStreetMap completeness varies, and a mapped park centroid is not a measurement of shade along a sidewalk. See [methodology and data limits](docs/METHODOLOGY.md).

## Architecture

- `src/domain`: route scoring rules and domain types
- `src/application`: use cases
- `src/infrastructure`: external routing and OpenStreetMap adapters
- `src/presentation`: UI, map, and event handling
- `src/main.js`: composition root

## Run locally

Serve this folder with any static file server. Map tiles, routes, and green-feature requests need an internet connection. Public Valhalla and Overpass instances are best-effort community services, not production SLAs. Requests use preset points only; the app does not request browser geolocation.

## Data and attribution

- Map tiles and green feature data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), retrieved through [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API)
- Pedestrian route geometry: [Valhalla public demo](https://valhalla.openstreetmap.de/)
- Detailed source definitions and limitations: [docs/METHODOLOGY.md](docs/METHODOLOGY.md)

## Security notes

No secrets, credentials, or user location are stored. Route requests are made only after a user selects a preset route. External endpoints are fixed in the routing adapter; user input is not interpolated into URLs.
