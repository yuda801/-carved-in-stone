/* Offline mode for the tour and the course.
   Pages: network first, the last copy when offline. Everything else from this site (scripts, text, fonts, photos):
   served from the cache at once and refreshed in the background. After a page loads it asks for a few files
   to be saved ahead (its language, the course text, the light photos), so a reader who opened the site once
   can come back on a train or a plane. Other sites (sources, Wikimedia) are never touched. */
const CACHE = 'carved-v32';
const SHELL = ['./', 'course.html', 'strings.js?v=39', 'phone.css?v=5', 'phone.js?v=3', 'newtab.js?v=2', 'sync.js?v=3', 'loafr-mobile.js?v=1.0.0',
  'fonts/fonts.css', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => save(c, u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('carved-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Store a fresh copy. A redirected response (e.g. /course.html → /course) can't answer a navigation, so keep a clean copy.
async function save(cache, url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status);
  await cache.put(url, r.redirected ? new Response(await r.blob(), { status: 200, headers: r.headers }) : r.clone());
  return r;
}
// The same page can be asked for as /, /index.html, /course or /course.html, with any ?lang=
function pageKeys(u) {
  const p = new URL(u).pathname, base = p.replace(/[^/]*$/, '');
  if (/\/(index(\.html)?)?$/.test(p)) return [base, base + 'index.html'];
  if (/\/(course(\.html)?|certificate)$/.test(p)) return [base + 'course.html', base + 'course'];
  return [p];
}
async function cachedPage(req) {
  const c = await caches.open(CACHE);
  for (const k of pageKeys(req.url)) { const r = await c.match(k, { ignoreSearch: true }); if (r) return r; }
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return;   // saved progress (sync.js) always goes to the network
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r.ok) { const c = await caches.open(CACHE); const copy = r.redirected ? new Response(await r.clone().blob(), { status: 200, headers: r.headers }) : r.clone();
          await c.put(pageKeys(req.url)[0], copy); }
        return r;
      } catch (err) {
        return (await cachedPage(req)) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});

// { warm: [urls] } from a page: save these ahead, quietly, skipping what is already saved
self.addEventListener('message', e => {
  const list = e.data && Array.isArray(e.data.warm) ? e.data.warm.filter(u => typeof u === 'string' && !/^[a-z]+:/i.test(u)) : null;
  if (!list) return;
  e.waitUntil(caches.open(CACHE).then(async c => {
    // the fonts the page draws with (Arabic ones only for Arabic readers), read from fonts.css
    try {
      const css = await (await caches.match('fonts/fonts.css') || await fetch('fonts/fonts.css')).text();
      const fonts = [...new Set([...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map(m => 'fonts/' + m[1].replace(/^['"]|['"]$/g, '')))];
      list.push(...fonts.filter(f => e.data.arabic || !/Arabic/.test(f)));
    } catch (_) {}
    return c;
  }).then(c => list.reduce((p, u) => p.then(() => c.match(u).then(h => h || save(c, u)).catch(() => {})), Promise.resolve())));
});
