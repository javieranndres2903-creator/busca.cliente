export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const query = typeof body?.query === 'string'
    ? body.query.replaceAll('nwr[', 'node[').replace('tags 300', 'tags 100')
    : '';
  if (!query) return res.status(400).json({ error: 'Falta la consulta.' });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://overpass.kumi.systems/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'VoltCode-Buscador/1.0' },
      body: 'data=' + encodeURIComponent(query),
      signal: controller.signal
    });
    if (!response.ok) return res.status(response.status).json({ error: 'El servicio de mapas respondió ' + response.status });
    return res.status(200).json(await response.json());
  } catch (error) {
    return res.status(504).json({ error: 'El mapa tardó demasiado en responder.' });
  } finally {
    clearTimeout(timer);
  }
}
