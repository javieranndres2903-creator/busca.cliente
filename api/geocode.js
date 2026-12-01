export default async function handler(req, res) {
  const q = typeof req.query?.q === 'string' ? req.query.q.trim() : '';
  if (!q) return res.status(400).json({ error: 'Falta la zona a buscar.' });
  const url = 'https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&accept-language=es&q=' + encodeURIComponent(q);
  const response = await fetch(url, { headers: { 'User-Agent': 'VoltCode-Buscador/1.0' } });
  if (!response.ok) return res.status(response.status).json({ error: 'El servicio de mapas respondió ' + response.status });
  return res.status(200).json(await response.json());
}

