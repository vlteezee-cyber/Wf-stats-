const ROUTES = {
  'user/stat': ['name'], 'user/achievements': ['name'],
  'clan/members': ['clan'], 'rating/top100': ['class']
};
module.exports = async (req, res) => {
  const path = String(req.query.path || '');
  if (req.method !== 'GET' || !Object.hasOwn(ROUTES, path)) return res.status(404).json({ message: 'Неизвестный запрос' });
  const q = new URLSearchParams();
  for (const k of ROUTES[path]) if (req.query[k]) q.set(k, String(req.query[k]).slice(0, 64));
  try {
    const r = await fetch(`https://api.warface.ru/${path}?${q}`, { signal: AbortSignal.timeout(8000) });
    const body = await r.text();
    res.setHeader('Cache-Control', r.ok ? 's-maxage=600, stale-while-revalidate=60' : 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ message: 'API Warface не отвечает: ' + e.message });
  }
};
