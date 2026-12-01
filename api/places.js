export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  const query = typeof req.body?.query === 'string' ? req.body.query : '';
  if (!query) return res.status(400).json({ error: 'Falta la consulta.' });
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'VoltCode-Buscador/1.0' },
    body: 'data=' + encodeURIComponent(query)
  });
  if (!response.ok) return res.status(response.status).json({ error: 'Overpass respondió ' + response.status });
  return res.status(200).json(await response.json());
}
