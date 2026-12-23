import { greenProximityScore, summarizeRoute } from '../domain/route.js';

export function createCompareRoutes(routingService, greenSpaceService) {
  return async function compareRoutes(origin, destination, areaKey) {
    if (!origin || !destination || origin === destination) {
      throw new Error('Pilih titik awal dan tujuan yang berbeda.');
    }
    const routes = await routingService.getWalkingRoutes(origin, destination);
    if (!routes.length) throw new Error('Rute jalan kaki tidak ditemukan untuk pasangan titik ini.');
    let features = [];
    let featureRequestFailed = false;
    try {
      features = await greenSpaceService.getMappedGreenFeatureCenters(areaKey);
    } catch {
      featureRequestFailed = true;
    }
    const scored = routes.map((route) => ({ ...route, greenScore: greenProximityScore(route, features) }));
    const shortest = [...scored].sort((a, b) => a.distance - b.distance)[0];
    const greener = [...scored].sort((a, b) => (b.greenScore ?? -1) - (a.greenScore ?? -1) || a.distance - b.distance)[0];
    let greenStatus = 'available';
    if (featureRequestFailed) greenStatus = 'request_failed';
    else if (!features.length) greenStatus = 'no_mapped_features';
    else if (scored.length < 2) greenStatus = 'no_alternative';
    else if ((greener.greenScore ?? -1) <= (shortest.greenScore ?? -1)) greenStatus = 'no_better_alternative';
    return {
      shortest,
      greener: greenStatus === 'available' ? greener : null,
      greenStatus,
      featureCount: features.length,
      routeCount: scored.length,
      retrievedAt: new Date().toISOString(),
      summary: summarizeRoute(shortest),
      greenerSummary: greenStatus === 'available' ? summarizeRoute(greener) : null,
    };
  };
}
