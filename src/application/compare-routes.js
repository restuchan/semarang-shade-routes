import { greenProximityScore, summarizeRoute } from '../domain/route.js';

export function createCompareRoutes(routingService, greenSpaceService) {
  return async function compareRoutes(origin, destination, areaKey) {
    if (!origin || !destination || origin === destination) {
      throw new Error('Pilih titik awal dan tujuan yang berbeda.');
    }
    const routes = await routingService.getWalkingRoutes(origin, destination);
    if (!routes.length) throw new Error('Rute jalan kaki tidak ditemukan untuk pasangan titik ini.');
    let features = [];
    try {
      features = await greenSpaceService.getMappedGreenFeatureCenters(areaKey);
    } catch {
      features = [];
    }
    const scored = routes.map((route) => ({ ...route, greenScore: greenProximityScore(route, features) }));
    const shortest = [...scored].sort((a, b) => a.distance - b.distance)[0];
    const greener = [...scored].sort((a, b) => (b.greenScore ?? -1) - (a.greenScore ?? -1) || a.distance - b.distance)[0];
    return { shortest, greener, featureCount: features.length, routeCount: scored.length, retrievedAt: new Date().toISOString(), summary: summarizeRoute(shortest), greenerSummary: summarizeRoute(greener) };
  };
}
