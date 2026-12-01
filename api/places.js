const SEARCHES = {
  comida: 'restaurant', cafe: 'cafe bakery', barberia: 'barber hairdresser',
  belleza: 'beauty salon spa', ropa: 'clothes shoes', ferre: 'hardware',
  gym: 'fitness gym', salud: 'clinic dentist doctor', auto: 'car repair',
  hotel: 'hotel hostel guest house'
};

function distanceKm(aLat, aLon, bLat, bLon) {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLon = (bLon - aLon) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const lat = Number(body?.lat);
  const lon = Number(body?.lon);
  const radius = Math.min(Math.max(Number(body?.radius) || 5000, 500), 10000);
  const q = SEARCHES[body?.cat] || 'business';
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return res.status(400).json({ error: 'Coordenadas inválidas.' });

  const url = 'https://photon.komoot.io/api/?' + new URLSearchParams({ q, lat: String(lat), lon: String(lon), limit: '100', lang: 'en' });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'VoltCode-Buscador/1.0' }, signal: controller.signal });
    if (!response.ok) return res.status(response.status).json({ error: 'El servicio de negocios respondió ' + response.status });
    const json = await response.json();
    const elements = (json.features || []).map((feature, index) => {
      const p = feature.properties || {};
      const coords = feature.geometry?.coordinates || [];
      const itemLat = Number(coords[1]);
      const itemLon = Number(coords[0]);
      const kind = String(p.osm_value || p.type || '').toLowerCase();
      const tags = { name: p.name, phone: p.phone, website: p.website, email: p.email,
        opening_hours: p.opening_hours, 'addr:street': p.street, 'addr:housenumber': p.housenumber,
        'addr:city': p.city, amenity: kind };
      return { type: 'node', id: p.osm_id || index, lat: itemLat, lon: itemLon, tags };
    }).filter(item => item.tags.name && Number.isFinite(item.lat) && Number.isFinite(item.lon)
      && distanceKm(lat, lon, item.lat, item.lon) <= radius / 1000);
    return res.status(200).json({ elements });
  } catch (error) {
    return res.status(504).json({ error: 'El servicio de negocios tardó demasiado en responder.' });
  } finally {
    clearTimeout(timer);
  }
}
