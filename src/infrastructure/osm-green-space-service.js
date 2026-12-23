const ENDPOINT = 'https://overpass-api.de/api/interpreter';
const BOUNDS = {
  tembalang: { south: -7.081, west: 110.408, north: -7.033, east: 110.462 },
  center: { south: -7.009, west: 110.399, north: -6.949, east: 110.454 },
};

export function createOsmGreenSpaceService() {
  return {
    async getMappedGreenFeatureCenters(areaKey) {
      const { south, west, north, east } = BOUNDS[areaKey];
      const bbox = `${south},${west},${north},${east}`;
      const query = `[out:json][timeout:20];(nwr["leisure"~"^(park|garden|nature_reserve)$"](${bbox});nwr["landuse"~"^(grass|forest|recreation_ground)$"](${bbox});nwr["natural"~"^(wood|scrub)$"](${bbox});node["natural"="tree"](${bbox}););out center;`;
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok) throw new Error('Data hijau OpenStreetMap belum bisa dimuat.');
      const payload = await response.json();
      return (payload.elements || [])
        .map((element) => ({ lat: element.lat ?? element.center?.lat, lon: element.lon ?? element.center?.lon }))
        .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon))
        .map((point) => [point.lat, point.lon]);
    },
  };
}
