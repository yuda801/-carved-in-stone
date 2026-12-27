// Saved progress (sync.js + functions/api/progress.js), end to end, with the Loafr Account mocked.
// 1. The Pages Function on its own: guests, the account service down, the shapes it keeps, size and origin limits, delete.
// 2. Two mocked devices in a real browser, talking to that same function (in-memory KV): sign in from the course and from
//    the tour, progress from both devices merged, a later change reaching the other device, "Start over", a failed save
//    (notice on screen, saved after the connection returns), sign out, and "Delete my account" (also with a save still on its way).
// Run: node .github/site-checks/sync.mjs   (CHROME=/path/to/chromium to use another browser binary)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const { onRequest } = await import(path.join(ROOT, 'functions/api/progress.js'));
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const problems = []; let checks = 0;
const ok = (cond, what) => { checks++; if (!cond) problems.push(what); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- the account service, as the function sees it: loafr_session=<user id> is a signed-in user; "down" fails
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  if (!String(u).startsWith('https://api.loafr.app/me')) return realFetch(u, o);
  const m = /loafr_session=([\w-]+)/.exec((o && o.headers && o.headers.cookie) || '');
  if (m && m[1] === 'down') return new Response('x', { status: 500 });
  return new Response(JSON.stringify({ user: m ? { id: m[1], name: 'Dana', entitlements: [] } : null }), { status: m ? 200 : 401 });
};
const kv = new Map(), ttl = new Map(); let failPut = false, slow = 0;   // slow: the server takes this many ms to answer
const KV = { get: async (k, type) => kv.has(k) ? (type === 'json' ? JSON.parse(kv.get(k)) : kv.get(k)) : null,
  put: async (k, v, o) => { if (failPut) throw new Error('kv down'); kv.set(k, v); if (o && o.expirationTtl) ttl.set(k, o.expirationTtl); else ttl.delete(k); },
  delete: async k => { kv.delete(k); ttl.delete(k); },
  list: async ({ prefix }) => ({ keys: [...kv.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name, ...(ttl.has(name) ? { expiration: 1 } : {}) })), list_complete: true }) };
const call = async (method, cookie, body, origin, env = { PROGRESS: KV }) => {
  const r = await onRequest({ env, request: new Request('https://history.loafr.app/api/progress', { method, body, headers: { ...(cookie ? { cookie } : {}), ...(origin ? { origin } : {}) } }) });
  return { status: r.status, json: await r.json().catch(() => null) };
};

// ---- 1. the function
{
  // a copy saved before the 12-month expiry rule gets the expiry on the first request after deploy
  kv.set('p:old', JSON.stringify({ data: null, t: 1 }));
  ok((await call('GET', '', null, null, {})).status === 503, 'function: no PROGRESS binding should answer 503');
  ok((await call('GET', '')).status === 401, 'function: a guest should get 401');
  await wait(50);
  ok(ttl.get('p:old') === 31536000 && kv.has('m:ttl-v1'), 'function: an existing copy without expiry should be rewritten with the 12-month TTL');
  ok((await call('GET', 'loafr_session=down')).status === 502, 'function: account service down should answer 502');
  const put = await call('PUT', 'a=1; loafr_session=fn', JSON.stringify({ t: 5, data: {
    course: { done: ['u0l1', 'bad', 'u1l2'], quiz: { u0: 7, x: 3, u2: 'x' }, last: 'u0l1', final: { s: 18, n: 20, d: '2026-12-01', i: 'K7M2PQ9X', extra: 1 }, miss: ['u1q2', 7], name: 'not kept' },
    tour: { seen: [1, 2, -1, 'a'], last: 2 }, other: 'not kept' } }), 'https://history.loafr.app');
  ok(put.status === 200, 'function: PUT should be accepted');
  ok(ttl.get('p:fn') === 31536000, 'function: every write should set the 12-month expiry');
  const got = await call('GET', 'loafr_session=fn');
  ok(same(got.json, { name: 'Dana', data: { course: { done: ['u0l1', 'u1l2'], quiz: { u0: 7 }, last: 'u0l1', final: { s: 18, n: 20, d: '2026-12-01', i: 'K7M2PQ9X' }, miss: ['u1q2'] }, tour: { seen: [1, 2], last: 2 } }, t: 5 }),
    'function: should keep only the known progress shapes, got ' + JSON.stringify(got.json));
  await call('PUT', 'loafr_session=fn', JSON.stringify({ t: 6, data: { course: { final: { s: 18, n: 20, d: '2026-12-01', i: 'my name <b>' } } } }));
  ok(!('i' in (await call('GET', 'loafr_session=fn')).json.data.course.final), 'function: a certificate id of another shape should be dropped');
  ok((await call('PUT', 'loafr_session=fn', '{}', 'https://example.com')).status === 403, 'function: a write from another site should get 403');
  ok((await call('PUT', 'loafr_session=fn', 'x'.repeat(40000))).status === 413, 'function: more than 32 KB should get 413');
  ok((await call('PUT', 'loafr_session=fn', '{')).status === 400, 'function: broken JSON should get 400');
  ok((await call('POST', 'loafr_session=fn', '{}')).status === 405, 'function: POST should get 405');
  ok((await call('DELETE', 'loafr_session=fn')).status === 200 && !kv.has('p:fn'), 'function: DELETE should remove the saved copy');
}

// ---- 2. two devices in a browser
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer(async (q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/api/progress') {
    let body = ''; for await (const c of q) body += c;
    if (slow) await wait(slow);
    try {
      const res = await onRequest({ env: { PROGRESS: KV }, request: new Request(BASE + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD'].includes(q.method) ? undefined : body }) });
      r.writeHead(res.status, { 'content-type': 'application/json' }); r.end(await res.text());
    } catch (e) { r.writeHead(500); r.end('{}'); }
    return;
  }
  if (p === '/certificate') p = '/course.html'; if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
});
await new Promise(res => srv.listen(0, res)); const BASE = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const errors = [];
const cors = { 'access-control-allow-origin': BASE, 'access-control-allow-credentials': 'true' };
async function device(name, local) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.clear(); for (const [k, v] of Object.entries(l)) localStorage.setItem(k, JSON.stringify(v)); } }, local);
  // the Loafr Account service: sign-in sets the session cookie (user "dana") and comes straight back
  await ctx.route('https://api.loafr.app/**', async route => {
    const u = new URL(route.request().url()), signed = (await ctx.cookies(BASE)).some(c => c.name === 'loafr_session');
    if (u.pathname === '/auth/start') { await ctx.addCookies([{ name: 'loafr_session', value: 'dana', url: BASE }]); return route.fulfill({ status: 302, headers: { location: u.searchParams.get('return') } }); }
    if (u.pathname === '/me') return route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ user: signed ? { id: 'dana', name: 'Dana', entitlements: [] } : null }) });
    if (u.pathname === '/auth/logout' || u.pathname === '/me/delete') { await ctx.clearCookies(); return route.fulfill({ status: 200, headers: cors, body: '{}' }); }
    return route.fulfill({ status: 404, headers: cors, body: '' });
  });
  await ctx.route(/fonts\.gstatic|upload\.wikimedia/, route => route.abort());
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  return page;
}
const local = (page, k) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const saved = () => { const v = kv.get('p:dana'); return v ? JSON.parse(v).data : null; };
const axe = async (page, what) => {
  await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(x => x.id));
  ok(!v.length, `${what}: accessibility ${v.join(', ')}`);
};
const signIn = async (page, what) => {
  const b = page.locator('#syncBox [data-sync="signin"]');
  ok(await b.isVisible(), `${what}: the "Save your progress" sign-in button should show to a guest`);
  await b.click(); await page.waitForURL(u => !u.href.includes('api.loafr.app')); await page.waitForLoadState(); await wait(1500);
};
const markSeen = (page, n) => page.evaluate(n => { const p = JSON.parse(localStorage.getItem('carved_progress') || '{"seen":[],"last":0}'); p.seen.push(n); localStorage.setItem('carved_progress', JSON.stringify(p)); CarvedSync.touch(); }, n);

try {
  // device A: some course progress, signs in from the course (Hebrew)
  const A = await device('A', { carved_course: { done: ['u0l0', 'u0l1'], quiz: { u0: 6 }, last: 'u0l1', final: null, miss: ['u2q3'] }, carved_progress: { seen: [0, 1, 2], last: 2 } });
  await A.goto(BASE + '/course.html?lang=he'); await wait(1000);
  await axe(A, 'course, guest box');
  await signIn(A, 'course');
  ok(same(saved() && saved().course.done, ['u0l0', 'u0l1']), 'A: course progress should be saved after signing in, got ' + JSON.stringify(saved()));
  ok((await A.locator('#syncBox').innerText()).includes('✓'), 'A: the "saved" note should show after signing in');
  await A.click('#acct summary');
  ok(await A.locator('#acct [data-cert="signout"]').isVisible(), 'A: the account menu should open with Sign out');
  { const t = await A.locator('#acct').innerText(), want = new Intl.RelativeTimeFormat('he', { numeric: 'auto' }).format(0, 'second');
    ok(t.includes(want), `A: the menu should say when progress was last saved ("${want}"), got ${JSON.stringify(t)}`); }
  await axe(A, 'course, account menu open');
  // passing the final exam while signed in: the result screen says the score is saved in the account
  await A.click('#acct summary');
  await A.goto(BASE + '/course.html?lang=he#final'); await wait(800);
  await A.evaluate(() => document.querySelectorAll('.mcq').forEach(f => f.querySelector('.opt[data-i="0"]').click())); await wait(2500);
  { const t = await A.locator('#fsync').innerText().catch(() => ''), on = await A.evaluate(() => '✓ ' + SY().on);
    ok(t === on, `A: after passing the final exam the result should say the score is saved, got ${JSON.stringify(t)}`);
    ok(saved().course.final && saved().course.final.s === saved().course.final.n, 'A: the final exam pass should be in the saved copy');
    ok(/^[2-9A-HJKMNP-Z]{8}$/.test(saved().course.final.i), 'A: the certificate id should be made on passing and saved, got ' + saved().course.final.i); }
  const certId = saved().course.final.i;
  await axe(A, 'final exam result, saved line');

  // device B: other progress, signs in from the tour (English); both devices' progress is merged
  const B = await device('B', { carved_course: { done: ['u1l0'], quiz: { u0: 8 }, last: 'u1l0', final: { s: 17, n: 20, d: '2026-12-10' }, miss: [] }, carved_progress: { seen: [10], last: 10 } });
  await B.goto(BASE + '/?lang=en'); await wait(1500);
  await axe(B, 'tour, guest line');
  ok(await B.locator('#syncEnd [data-sync="signin"]').count() === 1, 'B: the end of the tour should offer a guest to save progress');
  // a guest who passes the final exam is offered to save it on the result screen
  await B.goto(BASE + '/course.html?lang=en#final'); await wait(800);
  await B.evaluate(() => document.querySelectorAll('.mcq').forEach(f => f.querySelector('.opt[data-i="0"]').click())); await wait(800);
  ok(await B.locator('#fsave [data-sync="signin"]').isVisible(), 'B: a guest who passed the final exam should be offered to save progress');
  await axe(B, 'final exam result, guest offer');
  await B.evaluate(() => { const p = JSON.parse(localStorage.getItem('carved_course')); p.final = { s: 17, n: 20, d: '2026-12-10' }; localStorage.setItem('carved_course', JSON.stringify(p)); });
  await B.goto(BASE + '/?lang=en'); await wait(1500);
  await signIn(B, 'tour');
  const bc = await local(B, 'carved_course'), bt = await local(B, 'carved_progress');
  ok(same([...bc.done].sort(), ['u0l0', 'u0l1', 'u1l0']), 'B: lessons from both devices, got ' + bc.done);
  ok(bc.quiz.u0 === 8 && bc.final && bc.final.s === 20, 'B: best quiz score and the best final exam pass (A: 20, B: 17) should be kept, got ' + JSON.stringify(bc));
  ok(bc.final.i === certId && saved().course.final.i === certId, `B: both devices should have one certificate id (${certId}), got ` + bc.final.i);
  ok(same([...bt.seen].sort((a, b) => a - b), [0, 1, 2, 10]), 'B: tour stops from both devices, got ' + bt.seen);
  ok(same(saved().course.done.slice().sort(), ['u0l0', 'u0l1', 'u1l0']), 'B: the merged progress should be saved');
  await A.reload(); await wait(1500);
  ok((await local(A, 'carved_course')).done.includes('u1l0'), 'A: progress from B should arrive on reload');

  // a later change on B reaches the saved copy without losing A's
  await markSeen(B, 15); await wait(2500);
  ok(same(saved().tour.seen.slice().sort((a, b) => a - b), [0, 1, 2, 10, 15]), 'B: a new stop should be saved a moment later, got ' + saved().tour.seen);

  // a failed save: notice on screen, then saved once the connection is back
  failPut = true; await markSeen(B, 16); await wait(2500);
  const toast = B.locator('.sync-toast');
  ok(await toast.isVisible(), 'B: a failed save should show a notice');
  await axe(B, 'tour, failed-save notice');
  failPut = false; await B.evaluate(() => dispatchEvent(new Event('online'))); await wait(1500);
  ok(!(await toast.isVisible()) && saved().tour.seen.includes(16), 'B: after the connection returns the stop should be saved and the notice gone');

  // a signed-in learner who has seen every stop is told at the end of the tour that it is saved
  ok(await B.locator('#syncEnd p.fin').count() === 0, 'B: the end-of-tour "saved" line should wait until every stop is seen');
  await B.evaluate(() => { const p = JSON.parse(localStorage.getItem('carved_progress')); p.seen = [...Array(22).keys()]; localStorage.setItem('carved_progress', JSON.stringify(p)); CarvedSync.touch(); });
  await wait(1500); await B.reload(); await wait(2500);
  { const t = await B.locator('#syncEnd p.fin').innerText().catch(() => ''), on = await B.evaluate(() => '✓ ' + CT().sync.on);
    ok(t === on, `B: after the whole tour the end should say progress is saved, got ${JSON.stringify(t)}`);
    ok(saved().tour.seen.length === 22, 'B: all 22 stops should be in the saved copy');
    await axe(B, 'tour end, saved line'); }

  // "Start over" on the course replaces the saved course progress (it is not merged back in)
  await A.goto(BASE + '/course.html?lang=he'); await wait(1200);
  await A.click('[data-act="reset"]'); await wait(1500);
  ok(saved().course.done.length === 0 && saved().tour.seen.length > 0, 'A: Start over should clear the saved course progress and keep the tour, got ' + JSON.stringify(saved()));

  // "Download my saved progress" gives a JSON file with the saved copy
  await A.click('#acct summary');
  const [dl] = await Promise.all([A.waitForEvent('download'), A.click('#acct [data-cert="export"]')]);
  const file = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok(dl.suggestedFilename() === 'carved-in-stone-progress.json' && same(file.progress, saved()), 'A: the download should hold exactly the saved progress, got ' + JSON.stringify(file).slice(0, 200));
  await A.click('#acct summary');
  // sign out on A: saving stops, progress stays on the device
  await A.click('#acct summary'); await A.click('#acct [data-cert="signout"]'); await wait(1000);
  ok(await A.evaluate(() => localStorage.getItem('carved_sync')) === null && await A.locator('#acct').isHidden(), 'A: sign out should stop saving and hide the menu');
  ok((await local(A, 'carved_progress')).seen.length > 0, 'A: sign out should keep the progress on this device');

  // the same download from the tour menu
  await B.click('#acct summary');
  const [dl2] = await Promise.all([B.waitForEvent('download'), B.click('#acct [data-sync="export"]')]);
  ok(same(JSON.parse(fs.readFileSync(await dl2.path(), 'utf8')).progress, saved()), 'B: the tour download should hold the saved progress');
  await B.click('#acct summary');
  // a change saved just before "Delete my account" (still waiting, or already on its way) must not bring the copy back afterwards
  for (const [ms, what] of [[0, 'waiting'], [1510, 'on its way']]) {
    slow = 400; await markSeen(B, 17); await wait(ms);
    ok(await B.evaluate(() => CarvedSync.wipe()), `B: delete with a save ${what} should succeed`);
    await wait(2500); slow = 0;
    ok(!kv.has('p:dana') && await B.evaluate(() => localStorage.getItem('carved_sync')) === null, `B: a save ${what} when the account is deleted must not bring the copy back`);
    await B.evaluate(() => CarvedSync.enable()); await wait(800);
    ok(kv.has('p:dana'), 'B: saving can be turned on again');
  }
  // delete on B (tour): saved copy first, then this device, then the account
  await B.click('#acct summary'); await B.click('#acct [data-sync="del"]'); await B.click('#acct [data-sync="delyes"]'); await wait(1500);
  ok(!kv.has('p:dana'), 'B: Delete my account should delete the saved progress');
  ok(await local(B, 'carved_progress') === null && await local(B, 'carved_course') === null, 'B: Delete my account should clear progress on this device');
} catch (e) { problems.push('run stopped: ' + e.message.split('\n')[0]); }
await browser.close(); srv.close();
for (const e of errors) problems.push('script error ' + e);

if (problems.length) { console.log(`✗ saved progress: ${problems.length} problem(s) in ${checks} checks:`); for (const p of problems) console.log('  ' + p); process.exit(1); }
console.log(`✓ saved progress: ${checks} checks, no problems`);
