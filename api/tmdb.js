// Looks films up on TMDB with the site owner's key, so visitors do not need one.
// Set TMDB_KEY in Vercel (Project > Settings > Environment Variables), then redeploy.
module.exports = async (req, res) => {
  // only this site's own pages may spend the key
  if (!ours(req.headers)) return res.status(403).json({ error: 'not allowed' });
  const key = process.env.TMDB_KEY;
  if (!key) return res.status(501).json({ ready: false });
  const { path, query, year, ids } = req.query;
  if (!path) {
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json({ ready: true });
  }
  // only the lookups the app makes, so this cannot be used for anything else
  if (path === '/batch') return batch(key, String(ids || ''), res);
  if (path === '/lookup') return lookup(key, String(query || '').slice(0, 200), year, res);
  if (path !== '/search/movie' && !/^\/movie\/\d+$/.test(path)) return res.status(400).json({ error: 'not allowed' });
  const url = new URL('https://api.themoviedb.org/3' + path);
  if (path === '/search/movie') {
    url.searchParams.set('query', String(query || '').slice(0, 200));
    if (/^\d{4}$/.test(year)) url.searchParams.set('year', year);
  } else { url.searchParams.set('append_to_response', 'credits,images'); url.searchParams.set('include_image_language', 'en,ta,hi,te,ml,kn,ko,ja,fr,es,zh,cn,de,it,pt,th,null'); }
  const token = key.startsWith('eyJ');
  if (!token) url.searchParams.set('api_key', key);
  try {
    const r = await ask(url, token ? { headers: { Authorization: 'Bearer ' + key } } : {});
    if (r.ok) res.setHeader('Cache-Control', 's-maxage=86400');
    res.status(r.status).json(await r.json());
  } catch {
    res.status(502).json({ error: 'TMDB did not answer' });
  }
};

const DETAILS = { append_to_response: 'credits,images', include_image_language: 'en,ta,hi,te,ml,kn,ko,ja,fr,es,zh,cn,de,it,pt,th,null' };

// only the parts of a TMDB film that the app reads
function compact(m) {
  const cast = m.credits?.cast || [];
  const best = {};
  for (const i of m.images?.backdrops || []) if (i.iso_639_1 && !(best[i.iso_639_1]?.vote_average >= i.vote_average)) best[i.iso_639_1] = { iso_639_1: i.iso_639_1, file_path: i.file_path, vote_average: i.vote_average };
  return {
    id: m.id, title: m.title,
    genres: (m.genres || []).slice(0, 1), runtime: m.runtime, original_language: m.original_language,
    poster_path: m.poster_path, backdrop_path: m.backdrop_path, images: { backdrops: Object.values(best) },
    production_companies: (m.production_companies || []).slice(0, 1).map(c => ({ name: c.name })),
    credits: {
      cast: [2, 1].map(g => cast.find(c => c.gender === g)).filter(Boolean).map(c => ({ gender: c.gender, name: c.name })),
      crew: (m.credits?.crew || []).filter(c => c.job === 'Director').slice(0, 1).map(c => ({ job: c.job, name: c.name })),
    },
  };
}

// when TMDB says "too many requests", wait as long as it asks (a few seconds at most) and try again
async function ask(url, options) {
  for (let tries = 0; ; tries++) {
    const r = await fetch(url, options);
    if (r.status !== 429 || tries === 2) return r;
    const wait = Math.min(Number(r.headers?.get('retry-after')) || 1, 3);
    await new Promise(ok => setTimeout(ok, wait * 1000 + Math.random() * 500));
  }
}

const getter = key => async (path, params) => {
    const url = new URL('https://api.themoviedb.org/3' + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const token = key.startsWith('eyJ');
    if (!token) url.searchParams.set('api_key', key);
    const r = await ask(url, token ? { headers: { Authorization: 'Bearer ' + key } } : {});
    if (!r.ok) throw r.status;
    return r.json();
};

// a shared link carries only film ids, so the page that opens it asks for them all here
async function batch(key, ids, res) {
  if (!/^\d{1,8}(,\d{1,8}){0,39}$/.test(ids)) return res.status(400).json({ error: 'not allowed' });
  const get = getter(key);
  const got = await Promise.all(ids.split(',').map(id => get('/movie/' + id, DETAILS).then(compact, () => null)));
  if (got.every(m => !m)) return res.status(502).json({ error: 'TMDB did not answer' });
  if (got.every(Boolean)) res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=86400');
  res.status(200).json({ films: got.filter(Boolean) });
}

async function lookup(key, query, year, res) {
  const get = getter(key);
  try {
    let hit = (await get('/search/movie', /^\d{4}$/.test(year) ? { query, year } : { query })).results[0];
    if (!hit && year) hit = (await get('/search/movie', { query })).results[0];
    res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=86400');
    if (!hit) return res.status(200).json({ none: true });
    res.status(200).json(compact(await get('/movie/' + hit.id, DETAILS)));
  } catch (e) {
    res.status(typeof e === 'number' ? e : 502).json({ error: 'TMDB did not answer' });
  }
}

// browsers say where a request comes from; older ones only send the page address
function ours(h) {
  if (h['sec-fetch-site']) return h['sec-fetch-site'] === 'same-origin';
  try { return new URL(h.referer).host === h.host; } catch { return false; }
}
