// Saved progress for learners who sign in with their Loafr Account (optional; without an account progress stays in the browser).
// GET    /api/progress → { name, data, t } · 401 not signed in · 503 storage not set up yet
// PUT    /api/progress   body { data, t } (the merged course + tour progress, at most 32 KB) → { ok, t }
// DELETE /api/progress → { ok } (before "Delete my account", and nothing else)
// Who the learner is comes only from the Loafr Account service: this function forwards the browser's loafr_session cookie
// to api.loafr.app/me and stores under that user id. Stored: lessons read, quiz/exam scores, the certificate's random id, practice list, tour stops seen.
// No name, e-mail or free text is stored. Storage: Workers KV namespace bound to this Pages project as PROGRESS, key p:<Loafr Account id>.
// Expiry (Loafr studio rule, 23 Dec 2026): every write sets expirationTtl = 12 months, so a copy nobody writes to for a year is
// deleted by KV itself. Copies written before that rule had no expiry: the first request after this deploy rewrites them once
// with the same TTL (marker key m:ttl-v1, which holds no player data).
const ME = 'https://api.loafr.app/me', MAX = 32768, TTL = 31536000, MARK = 'm:ttl-v1';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function whoIs(request) {
  const cookie = request.headers.get('cookie') || '';
  if (!/(^|;\s*)loafr_session=/.test(cookie)) return null;
  const r = await fetch(ME, { headers: { cookie, accept: 'application/json' } });
  if (r.status === 401 || r.status === 403) return null;
  if (!r.ok) throw new Error('me_' + r.status);
  const j = await r.json(), u = j && j.user;
  return u && typeof u.id === 'string' && u.id ? { id: u.id, name: String(u.name || '') } : null;
}

// Keep only the shapes the pages write, so nothing else can be stored.
const str = (v, re) => typeof v === 'string' && re.test(v);
function clean(d) {
  if (!d || typeof d !== 'object') return null;
  const c = d.course || {}, t = d.tour || {}, out = { course: {}, tour: {} };
  out.course.done = Array.isArray(c.done) ? c.done.filter(k => str(k, /^u\d{1,2}l\d{1,2}$/)).slice(0, 500) : [];
  out.course.quiz = {};
  if (c.quiz && typeof c.quiz === 'object') for (const [k, v] of Object.entries(c.quiz)) if (/^u\d{1,2}$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 100) out.course.quiz[k] = v;
  out.course.last = str(c.last, /^u\d{1,2}l\d{1,2}$/) ? c.last : '';
  out.course.final = c.final && Number.isInteger(c.final.s) && Number.isInteger(c.final.n) && str(c.final.d, /^\d{4}-\d\d-\d\d$/) ? { s: c.final.s, n: c.final.n, d: c.final.d, ...(str(c.final.i, /^[2-9A-HJKMNP-Z]{8}$/) ? { i: c.final.i } : {}) } : null;   // i: the certificate's random id
  out.course.miss = Array.isArray(c.miss) ? c.miss.filter(k => str(k, /^u\d{1,2}q\d{1,2}$/)).slice(0, 500) : [];
  out.tour.seen = Array.isArray(t.seen) ? t.seen.filter(n => Number.isInteger(n) && n >= 0 && n < 200).slice(0, 200) : [];
  out.tour.last = Number.isInteger(t.last) && t.last >= 0 && t.last < 200 ? t.last : 0;
  return out;
}

// One-time: give every saved copy written without an expiry the 12-month TTL. KV's list() reports each key's expiration.
let migrating = null;
async function addExpiry(kv) {
  if (await kv.get(MARK)) return;
  let cursor;
  do {
    const page = await kv.list({ prefix: 'p:', cursor });
    for (const k of page.keys) if (!k.expiration) { const v = await kv.get(k.name); if (v != null) await kv.put(k.name, v, { expirationTtl: TTL }); }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  await kv.put(MARK, new Date().toISOString());
}

export async function onRequest({ request, env, waitUntil }) {
  if (!env.PROGRESS) return json({ error: 'not_configured' }, 503);
  if (!migrating) { migrating = addExpiry(env.PROGRESS).catch(() => { migrating = null; }); if (waitUntil) waitUntil(migrating); }
  const m = request.method;
  if (!['GET', 'PUT', 'DELETE'].includes(m)) return json({ error: 'method' }, 405);
  // writes only from this site's own pages
  if (m !== 'GET') { const o = request.headers.get('origin'); if (o && o !== new URL(request.url).origin) return json({ error: 'origin' }, 403); }
  let user;
  try { user = await whoIs(request); } catch (e) { return json({ error: 'account_unreachable' }, 502); }
  if (!user) return json({ error: 'signed_out' }, 401);
  const key = 'p:' + user.id;
  if (m === 'GET') {
    const v = await env.PROGRESS.get(key, 'json');
    return json({ name: user.name, data: v ? v.data : null, t: v ? v.t : 0 });
  }
  if (m === 'DELETE') { await env.PROGRESS.delete(key); return json({ ok: true }); }
  const text = await request.text();
  if (text.length > MAX) return json({ error: 'too_big' }, 413);
  let body; try { body = JSON.parse(text); } catch (e) { return json({ error: 'json' }, 400); }
  const data = clean(body && body.data);
  if (!data) return json({ error: 'shape' }, 400);
  const t = Number.isFinite(body.t) ? Math.min(Date.now(), body.t) : Date.now();
  await env.PROGRESS.put(key, JSON.stringify({ data, t }), { expirationTtl: TTL });   // renewed on every write
  return json({ ok: true, t });
}
