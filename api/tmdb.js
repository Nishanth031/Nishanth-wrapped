// Looks films up on TMDB with the site owner's key, so visitors do not need one.
// Set TMDB_KEY in Vercel (Project > Settings > Environment Variables), then redeploy.
module.exports = async (req, res) => {
  const key = process.env.TMDB_KEY;
  if (!key) return res.status(501).json({ ready: false });
  const { path, query, year } = req.query;
  if (!path) return res.status(200).json({ ready: true });
  // only the two lookups the app makes, so this cannot be used for anything else
  if (path !== '/search/movie' && !/^\/movie\/\d+$/.test(path)) return res.status(400).json({ error: 'not allowed' });
  const url = new URL('https://api.themoviedb.org/3' + path);
  if (path === '/search/movie') {
    url.searchParams.set('query', String(query || '').slice(0, 200));
    if (/^\d{4}$/.test(year)) url.searchParams.set('year', year);
  } else { url.searchParams.set('append_to_response', 'credits,images'); url.searchParams.set('include_image_language', 'en,ta,hi,te,ml,kn,ko,ja,fr,es,zh,cn,de,it,pt,th,null'); }
  const token = key.startsWith('eyJ');
  if (!token) url.searchParams.set('api_key', key);
  try {
    const r = await fetch(url, token ? { headers: { Authorization: 'Bearer ' + key } } : {});
    if (r.ok) res.setHeader('Cache-Control', 's-maxage=86400');
    res.status(r.status).json(await r.json());
  } catch {
    res.status(502).json({ error: 'TMDB did not answer' });
  }
};
