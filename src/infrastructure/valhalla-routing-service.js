const ENDPOINT = 'https://valhalla1.openstreetmap.de/route';

function decodePolyline(encoded, precision = 6) {
  let index = 0;
  let latitude = 0;
  let longitude = 0;
  const coordinates = [];
  const factor = 10 ** precision;
  while (index < encoded.length) {
    const deltas = [];
    for (let axis = 0; axis < 2; axis += 1) {
      let result = 0;
      let shift = 0;
      let byte;
      do {
        if (index >= encoded.length) throw new Error('Geometri rute tidak lengkap.');
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      deltas.push((result & 1) ? ~(result >> 1) : (result >> 1));
    }
    latitude += deltas[0];
    longitude += deltas[1];
    coordinates.push([latitude / factor, longitude / factor]);
  }
  return coordinates;
}

export function createValhallaRoutingService() {
  return {
    async getWalkingRoutes(origin, destination) {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Client-Id': 'semarang-shade-routes-portfolio' },
        body: JSON.stringify({
          locations: [origin, destination].map(({ lat, lng }) => ({ lat, lon: lng })),
          costing: 'pedestrian',
          units: 'kilometers',
          alternates: 2,
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error('Layanan rute sedang tidak tersedia. Coba lagi sebentar.');
      const payload = await response.json();
      const trips = [payload.trip, ...(payload.alternates || []).map((alternate) => alternate.trip)].filter(Boolean);
      return trips.flatMap((trip) => {
        if (!Array.isArray(trip.legs) || !trip.legs.length || !trip.summary) return [];
        const coordinates = trip.legs.flatMap((leg) => decodePolyline(leg.shape));
        if (coordinates.length < 2) return [];
        return [{ distance: trip.summary.length * 1000, duration: trip.summary.time, coordinates }];
      });
    },
  };
}
