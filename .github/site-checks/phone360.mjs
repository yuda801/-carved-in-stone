// Every screen of the site at 360 px wide, in every language (Loafr studio rule: nothing cut off on a 360 px phone; he and ar right to left):
// the tour with everything open, course home, all units, lessons and quizzes (answered), the final exam and its result, practice list,
// glossary, search, the question pages, and the certificate as a guest, without Plus and with Plus (Loafr Account mocked), with the account menu open.
// It fails on: sideways scrolling, anything sticking out of the screen, text cut by its own box, and a wrong page direction.
// Run: node .github/site-checks/phone360.mjs   (LANGS=he,en to narrow, CHROME=/path/to/chromium, WORKERS=4)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
const NAME = 'Alexandria Montgomery-Featherstonehaugh';   // a long name in the account menu and on the certificate
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/api/progress') { const on = /loafr_session/.test(q.headers.cookie || ''); r.writeHead(on ? 200 : 401, { 'content-type': 'application/json' }); r.end(on ? JSON.stringify({ name: NAME, data: null, t: 0, ok: true }) : '{}'); return; }
  if (p === '/certificate') p = '/course.html'; if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}`;
const ALL = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'strings.js'), 'utf8').match(/const LANG_NAMES=(\{[^}]+\})/)[1]));
const LANGS = process.env.LANGS ? process.env.LANGS.split(',') : ALL;

function look(rtl) { // runs in the page
  const out = [], vw = innerWidth, seen = new Set(), add = t => { if (!seen.has(t)) { seen.add(t); out.push(t); } };
  if ((getComputedStyle(document.body).direction === 'rtl') !== rtl) add('wrong page direction');
  if (document.documentElement.scrollWidth > vw + 1) add(`page scrolls sideways (${document.documentElement.scrollWidth}px)`);
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('[aria-hidden=true],dialog:not([open]),.skip,.vh,svg')) continue;
    const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
    const name = el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : ''), t = () => `${name} "${el.textContent.trim().slice(0, 40)}"`;
    if (b.right > vw + 1 || b.left < -1) add(t() + ' sticks out of the screen');
    if (!el.textContent.trim()) continue;
    // .spine clips only the big outlined years behind the stops (decoration, aria-hidden)
    if (cs.overflowX !== 'visible' && !el.matches('.spine') && el.scrollWidth > el.clientWidth + 1 && !el.matches('select,input')) add(t() + ` text cut sideways (${el.scrollWidth} > ${el.clientWidth})`);
    if (cs.overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 2) add(t() + ` text cut at the bottom (${el.scrollHeight} > ${el.clientHeight})`);
  }
  return out;
}

const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), problems = new Map(); let views = 0;
const add = (k, where) => { if (!problems.has(k)) problems.set(k, new Set()); problems.get(k).add(where); };
async function run(l) {
  const rtl = l === 'he' || l === 'ar';
  const device = async (signedIn, plus, store) => {
    const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
    if (signedIn) await ctx.addCookies([{ name: 'loafr_session', value: 'x', url: BASE }]);
    await ctx.route('https://api.loafr.app/**', r => r.fulfill({ status: signedIn ? 200 : 401, headers: { 'access-control-allow-origin': BASE, 'access-control-allow-credentials': 'true' }, json: { user: signedIn ? { id: 'x', name: NAME, entitlements: plus ? ['plus'] : [] } : null } }));
    await ctx.addInitScript(s => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) == null) localStorage.setItem(k, v); }, store);
    const p = await ctx.newPage(); p.on('pageerror', e => add('script error: ' + e.message, l)); return p;
  };
  const check = async (p, where) => { await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); views++; for (const m of await p.evaluate(look, rtl)) add(m, `${l} ${where}`); };
  const open = async (p, u) => { await p.goto(BASE + u, { waitUntil: 'load' }); await p.waitForSelector('html.ready', { state: 'attached' }); await p.waitForTimeout(200); };
  const passed = JSON.stringify({ done: ['u0l0'], quiz: { u0: 6 }, last: 'u0l0', final: { s: 18, n: 20, d: '2026-12-01' }, miss: ['u0q1', 'u4q2'] });

  const p = await device(false, false, {});
  await open(p, '/?lang=' + l); await p.evaluate(() => { document.documentElement.classList.add('full'); document.querySelectorAll('details:not(#acct)').forEach(d => d.open = true); }); await check(p, 'tour');
  await open(p, '/course.html?lang=' + l); await check(p, 'course home');
  await p.fill('#cq', await p.evaluate(() => C().units[0].lessons[2].t.slice(0, 4))); await p.waitForTimeout(250); await check(p, 'search');
  const go = async h => { await p.evaluate(h => new Promise(r => { addEventListener('hashchange', () => setTimeout(r, 0), { once: true }); location.hash = h; }), h); await p.evaluate(() => { document.querySelectorAll('main details').forEach(d => d.open = true); document.querySelectorAll('.mcq').forEach(f => { const o = f.querySelector('.opt:not([disabled])'); if (o) o.click(); }); }); await check(p, h); };
  for (const h of await p.evaluate(() => C().units.flatMap((u, i) => [`u${i + 1}`, ...u.lessons.map((_, j) => `u${i + 1}-l${j + 1}`), `u${i + 1}-quiz`]))) await go(h);
  await go('final'); await go('miss'); await go('glossary');
  { const bad = await p.evaluate(() => Promise.all(Object.entries(C().ask).map(async ([a, [k]]) => { const [u, n] = a.split('-').map(Number); lessonView(u - 1, n - 1); const h = document.querySelector(`.lesson a[href$="/learn/${k}/"]`); return h && (await fetch(h.href)).ok ? '' : a; })).then(x => x.filter(Boolean)));
    if (bad.length) add('lesson without a working link to its question page: ' + bad.join(', '), l); }
  // the question pages, each question answered (the wrong option next to the right one)
  for (const k of fs.readdirSync(path.join(ROOT, l, 'learn'))) { await p.goto(`${BASE}/${l}/learn/${k}/`, { waitUntil: 'load' }); await p.evaluate(() => document.querySelectorAll('.mcq').forEach(m => m.querySelectorAll('.opt')[(+m.dataset.a + 1) % 4].click()));
    if (await p.locator('.why').count() !== await p.locator('.mcq').count()) add(`question page ${k}: an answer without its explanation`, l); await check(p, 'question page ' + k); }
  await p.context().close();

  for (const [signedIn, plus, what] of [[false, false, 'guest'], [true, false, 'signed in, no Plus'], [true, true, 'Plus']]) {
    const q = await device(signedIn, plus, { carved_course: passed, ...(signedIn ? { carved_sync: '1' } : {}) });
    if (what !== 'guest') { await open(q, '/course.html?lang=' + l); await q.waitForSelector('#acct:not([hidden])'); await q.click('#acct summary'); await q.click('#acct [data-cert="del"]'); await check(q, 'course home, account menu, ' + what); }
    // the save screens: the final exam result (guest: the offer; signed in: "saved in your account"), and for a signed-in
    // learner the tour with every stop seen (end line), its account menu open, and the failed-save notice
    if (!plus) {
      await open(q, '/course.html?lang=' + l + '#final'); await q.evaluate(() => document.querySelectorAll('.mcq').forEach(f => f.querySelector('.opt[data-i="0"]').click())); await q.waitForTimeout(600);
      if (!(await q.locator(signedIn ? '#fsync' : '#fsave button').count())) add(`final exam result, ${what}: the save line is missing`, l);
      await check(q, 'final exam result, ' + what);
    }
    if (what === 'signed in, no Plus') {
      await q.evaluate(() => localStorage.setItem('carved_progress', JSON.stringify({ seen: [...Array(22).keys()], last: 21 })));
      await open(q, '/?lang=' + l); await q.waitForSelector('#acct:not([hidden])'); await q.waitForTimeout(400);
      if (!(await q.locator('#syncEnd p.fin').count())) add('tour end: the "saved" line is missing', l);
      await q.click('#acct summary'); await check(q, 'tour, every stop seen, account menu, ' + what);
      await q.route('**/api/progress', r => r.request().method() === 'PUT' ? r.fulfill({ status: 500, body: '{}' }) : r.fallback());
      await q.evaluate(() => CarvedSync.touch()); await q.waitForSelector('.sync-toast', { state: 'visible', timeout: 8000 }).catch(() => add('tour: the failed-save notice did not show', l));
      await check(q, 'tour, failed-save notice'); await q.unroute('**/api/progress');
    }
    await open(q, '/certificate?lang=' + l); await q.waitForFunction(() => document.getElementById('certBody')?.getAttribute('aria-busy') === 'false');
    if (plus) { await q.fill('#cname', NAME); if (!(await q.isVisible('#cert')) || await q.isDisabled('[data-cert="print"]')) add('Plus: the certificate or its print button is missing', l);
      const id = await q.textContent('#cId'), u = new URL(await q.getAttribute('#cLinked', 'href')), g = k => u.searchParams.get(k);
      if (!/^[2-9A-HJKMNP-Z]{8}$/.test(id) || g('certId') !== id || (await q.evaluate(() => JSON.parse(localStorage.getItem('carved_course')).final.i)) !== id) add(`certificate id: ${id} shown, ${g('certId')} sent to LinkedIn`, l);
      if (u.origin + u.pathname !== 'https://www.linkedin.com/profile/add' || g('startTask') !== 'CERTIFICATION_NAME' || !g('name') || g('organizationName') !== 'Loafr' || g('issueYear') !== '2026' || g('issueMonth') !== '12' || g('certUrl') !== 'https://history.loafr.app/course') add('wrong LinkedIn address: ' + u, l); }
    else if (await q.locator('#cert').count()) add('the certificate shows without Plus', l);
    await check(q, 'certificate, ' + what); await q.context().close();
  }
}
const left = [...LANGS]; await Promise.all(Array.from({ length: +process.env.WORKERS || 4 }, async () => { while (left.length) { const l = left.shift(); try { await run(l); } catch (e) { add('run stopped: ' + e.message.split('\n')[0], l); } } }));
await b.close(); srv.close();
if (problems.size) {
  console.error(`✗ ${problems.size} problem(s) in ${views} screens at 360 px:`);
  for (const [k, w] of problems) console.error(`  ${k}\n      ${[...w].slice(0, 4).join('; ')}${w.size > 4 ? ` and ${w.size - 4} more` : ''}`);
  process.exit(1);
}
console.log(`✓ phone360: ${views} screens in ${LANGS.length} languages, nothing cut off`);
