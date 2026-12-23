import { createCompareRoutes } from './application/compare-routes.js';
import { createValhallaRoutingService } from './infrastructure/valhalla-routing-service.js';
import { createOsmGreenSpaceService } from './infrastructure/osm-green-space-service.js';
import { createShadeRoutesView } from './presentation/shade-routes-view.js';

const compareRoutes = createCompareRoutes(createValhallaRoutingService(), createOsmGreenSpaceService());
createShadeRoutesView({ compareRoutes }).mount();
