export function summarizeRoute(route) {
  if (!route || !Number.isFinite(route.distance) || !Number.isFinite(route.duration)) {
    throw new TypeError('Route geometry is incomplete.');
  }
  return { distanceKm: route.distance / 1000, durationMinutes: route.duration / 60 };
}

export function formatDistance(kilometers) {
  return kilometers < 1 ? `${Math.round(kilometers * 1000)} m` : `${kilometers.toFixed(1)} km`;
}

export function formatDuration(minutes) {
  const rounded = Math.max(1, Math.round(minutes));
  return rounded < 60 ? `${rounded} menit jalan kaki` : `${Math.floor(rounded / 60)} j ${rounded % 60} mnt`;
}

function haversineMeters(a, b) {
  const rad = (degree) => (degree * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const lat1 = rad(a[0]);
  const lat2 = rad(b[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function greenProximityScore(route, features) {
  if (!Array.isArray(features) || !features.length || !Array.isArray(route.coordinates)) return null;
  const stride = Math.max(1, Math.floor(route.coordinates.length / 90));
  const samples = route.coordinates.filter((_, index) => index % stride === 0);
  const proximity = samples.map((point) => {
    const nearest = features.reduce((best, feature) => Math.min(best, haversineMeters(point, feature)), Infinity);
    return Math.max(0, 1 - nearest / 120);
  });
  return Math.round((proximity.reduce((sum, score) => sum + score, 0) / proximity.length) * 100);
}
