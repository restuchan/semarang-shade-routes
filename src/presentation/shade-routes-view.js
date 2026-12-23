import { formatDistance, formatDuration } from '../domain/route.js';

const LOCATIONS = {
  tembalang: { lat: -7.0522, lng: 110.4381, label: 'UNDIP Tembalang' },
  taman: { lat: -7.0678, lng: 110.4213, label: 'Taman Tirto Agung' },
  simpang: { lat: -6.9904, lng: 110.4229, label: 'Simpang Lima' },
  kotalama: { lat: -6.9681, lng: 110.4277, label: 'Kota Lama' },
};

const AREAS = {
  tembalang: { center: [-7.0572, 110.4328], zoom: 14, title: 'Tembalang, Semarang', origin: 'tembalang', destination: 'taman' },
  center: { center: [-6.9791, 110.4253], zoom: 14, title: 'Simpang Lima → Kota Lama', origin: 'simpang', destination: 'kotalama' },
};

export function createShadeRoutesView({ compareRoutes }) {
  let map;
  let routeLayer;
  let greenerLayer;
  let markers;
  let currentArea = 'tembalang';
  const byId = (id) => document.getElementById(id);

  function setStatus(message, error = false) {
    const status = byId('status');
    status.textContent = message;
    status.classList.toggle('error', error);
  }

  function updateArea(areaKey) {
    currentArea = areaKey;
    const area = AREAS[areaKey];
    byId('origin').value = area.origin;
    byId('destination').value = area.destination;
    byId('map-area-title').textContent = area.title;
    document.querySelectorAll('.area-tab').forEach((button) => button.classList.toggle('active', button.dataset.area === areaKey));
    map.setView(area.center, area.zoom);
    if (routeLayer) map.removeLayer(routeLayer);
    if (greenerLayer) map.removeLayer(greenerLayer);
    if (markers) map.removeLayer(markers);
    setStatus('Pilih pasangan titik untuk memuat rute jalan kaki.');
    resetMetrics();
  }

  function resetMetrics() {
    byId('fast-distance').textContent = '—';
    byId('fast-duration').textContent = 'Pilih rute dulu';
    byId('fast-km').textContent = '—';
    byId('fast-bar').style.width = '0%';
    byId('cool-distance').textContent = '—';
    byId('cool-duration').textContent = 'Pilih rute dulu';
    byId('cool-score').textContent = '—';
    byId('cool-bar').style.width = '0%';
  }

  async function renderRoute() {
    const origin = LOCATIONS[byId('origin').value];
    const destination = LOCATIONS[byId('destination').value];
    byId('compare-button').disabled = true;
    byId('compare-button').classList.add('loading');
    setStatus('Menghitung rute jalan kaki…');
    try {
      const result = await compareRoutes(origin, destination, currentArea);
      if (routeLayer) map.removeLayer(routeLayer);
      if (greenerLayer) map.removeLayer(greenerLayer);
      if (markers) map.removeLayer(markers);
      routeLayer = L.polyline(result.shortest.coordinates, { color: '#e06d45', weight: 5, opacity: 0.92, lineCap: 'round' }).addTo(map);
      if (result.greener !== result.shortest) {
        greenerLayer = L.polyline(result.greener.coordinates, { color: '#39816a', weight: 5, opacity: 0.9, dashArray: '8 7', lineCap: 'round' }).addTo(map);
      }
      markers = L.featureGroup([
        L.circleMarker([origin.lat, origin.lng], { radius: 7, color: '#fff', weight: 3, fillColor: '#1f6259', fillOpacity: 1 }),
        L.circleMarker([destination.lat, destination.lng], { radius: 7, color: '#fff', weight: 3, fillColor: '#df714b', fillOpacity: 1 }),
      ]).addTo(map);
      map.fitBounds(routeLayer.getBounds(), { padding: [70, 70], maxZoom: 16 });
      byId('fast-distance').textContent = formatDistance(result.summary.distanceKm);
      byId('fast-duration').textContent = formatDuration(result.summary.durationMinutes);
      byId('fast-km').textContent = `${result.summary.distanceKm.toFixed(1)} km`;
      const longerDistance = Math.max(result.shortest.distance, result.greener.distance);
      byId('fast-bar').style.width = `${longerDistance ? Math.round((result.shortest.distance / longerDistance) * 100) : 100}%`;
      byId('cool-distance').textContent = formatDistance(result.greenerSummary.distanceKm);
      byId('cool-duration').textContent = formatDuration(result.greenerSummary.durationMinutes);
      byId('cool-score').textContent = result.greener.greenScore === null ? 'N/A' : `${result.greener.greenScore}%`;
      byId('cool-bar').style.width = `${result.greener.greenScore || 0}%`;
      const featureMessage = result.featureCount ? `${result.featureCount} fitur hijau OSM dipakai sebagai proksi` : 'fitur hijau OSM tidak tersedia untuk area ini';
      const routeMessage = result.routeCount > 1 ? 'alternatif dipilih berdasarkan proksi kehijauan' : 'provider hanya mengembalikan satu rute; belum ada alternatif untuk dibandingkan';
      const retrievedAt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(result.retrievedAt));
      setStatus(`Data diperoleh ${retrievedAt}: ${featureMessage}; ${routeMessage}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Rute gagal dimuat.', true);
    } finally {
      byId('compare-button').disabled = false;
      byId('compare-button').classList.remove('loading');
    }
  }

  function mount() {
    map = L.map('map', { zoomControl: false, scrollWheelZoom: true }).setView(AREAS.tembalang.center, AREAS.tembalang.zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    document.querySelectorAll('.area-tab').forEach((button) => button.addEventListener('click', () => updateArea(button.dataset.area)));
    byId('origin').addEventListener('change', () => setStatus('Titik berubah. Tekan Bandingkan rute untuk memperbarui.'));
    byId('destination').addEventListener('change', () => setStatus('Titik berubah. Tekan Bandingkan rute untuk memperbarui.'));
    byId('compare-button').addEventListener('click', renderRoute);
    byId('close-method').addEventListener('click', () => byId('method').classList.add('hidden'));
  }

  return { mount };
}
