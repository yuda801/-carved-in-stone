// Extra browser checks for states the regular run does not reach (final exam done, quiz done, practice list, search results,
// the certificate with Loafr Plus, a unit page), with saved progress and a mocked Loafr Account. Not run in CI. Run: node .github/site-checks/qa-extra.mjs
// Browser checks on a local copy of the site, in every language:
// no script errors or missing files, no sideways scrolling on small phones, no iOS zoom on inputs,
// tap targets of 40px, axe-core accessibility rules, and text contrast measured directly (axe skips
// text on the textured background). Run: node .github/site-checks/browser.mjs  (LANGS=he,en to narrow)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium, devices } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
const missing = new Set();
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/api/progress') { r.writeHead(401, { 'content-type': 'application/json' }); r.end('{"error":"signed_out"}'); return; } // saved progress: a guest, so the "Save your progress" box shows
  if (p === '/certificate') p = '/course.html'; if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { missing.add(p); r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}`;

const core = fs.readFileSync(path.join(ROOT, 'strings.js'), 'utf8');
const ALL = Object.keys(JSON.parse(core.match(/const LANG_NAMES=(\{[^}]+\})/)[1]));
const LANGS = process.env.LANGS ? process.env.LANGS.split(',') : ALL;
const VIEWS = [
  ['unit', '/course.html#u8', ''],
  ['final done', '/course.html#final', 'document.querySelectorAll(".mcq").forEach(f=>f.querySelector(\'.opt[data-i="0"]\').click())'],
  ['quiz done', '/course.html#u3-quiz', 'document.querySelectorAll(".mcq").forEach(f=>f.querySelector(\'.opt[data-i="1"]\').click())'],
  ['mistakes', '/course.html#miss', ''],
  ['search', '/course.html', 'const q=document.getElementById("cq");q.value=C().gloss[0][0].slice(0,4);search(q.value)'],
  ['cert plus', '/certificate', 'document.getElementById("cname").value="Dana Levi";document.getElementById("cname").dispatchEvent(new Event("input",{bubbles:true}));document.querySelector("#acct summary").click()'],
];
const PHONES = [['320px phone', { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }], ['Pixel 7', devices['Pixel 7']]];

function pageChecks() { // runs in the page
  const out = []; const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrolls sideways (${document.documentElement.scrollWidth}px > ${vw}px)`);
  const parse = s => { const n = (s.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return s.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : n; };
  const lum = c => c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
  const page = parse(getComputedStyle(document.body).backgroundColor);
  const bg = el => { const st = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor), a = c[3] ?? 1; if (a > 0) st.push([c, a]); if (a >= 1) break; }
    return st.reverse().reduce((r, [c, a]) => [0, 1, 2].map(i => c[i] * a + r[i] * (1 - a)), page); };
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[aria-hidden=true],dialog:not([open]),.skip')) continue;
    const b = el.getBoundingClientRect(); if (!b.width) continue; const name = `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
    if (cs.position !== 'fixed' && (b.right > vw + 1 || b.left < -1) && !el.closest('.lb')) out.push(`${name} sticks out of the screen`);
    if (el.matches('select,input,textarea') && parseFloat(cs.fontSize) < 16) out.push(`${name} font under 16px (iPhone zooms in)`);
    if (el.matches('a,button,summary,select') && !el.matches('.dot') && !el.closest('p,li,.credit,figcaption,.lb p') && b.height < 40) out.push(`${name} "${el.textContent.trim().slice(0, 20)}" only ${Math.round(b.height)}px tall to tap`);
    if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && +cs.opacity !== 0) {
      let fg = parse(cs.color); const a = fg[3] ?? 1, B = bg(el); fg = [0, 1, 2].map(i => fg[i] * a + B[i] * (1 - a));
      const [x, y] = [lum(fg), lum(B)].sort((p, q) => q - p), ratio = (x + .05) / (y + .05), fs = parseFloat(cs.fontSize), need = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < need) out.push(`${name} "${el.textContent.trim().slice(0, 20)}" contrast ${ratio.toFixed(2)}:1, needs ${need}:1`);
    }
  }
  return out;
}

const b = await chromium.launch(); const problems = new Map(); let runs = 0;
const add = (k, where) => { if (!problems.has(k)) problems.set(k, new Set()); problems.get(k).add(where); };
for (const [pn, dev] of PHONES) for (const scheme of ['light', 'dark']) for (const l of LANGS) for (const [vn, u, act] of VIEWS) {
  if (scheme === 'dark' && pn !== 'Pixel 7') continue;
  const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  await ctx.addInitScript(() => localStorage.setItem('carved_course', JSON.stringify({ done: [], quiz: {}, last: '', final: { s: 18, n: 20, d: '2026-12-11' }, miss: ['u0q1', 'u4q3', 'u8q2'] })));
  await ctx.route('https://api.loafr.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': BASE, 'access-control-allow-credentials': 'true' }, body: JSON.stringify({ user: { id: 'u1', name: 'Dana', entitlements: ['plus'] } }) }));
  const p = await ctx.newPage();
  const where = `${l} ${vn} (${pn}${scheme === 'dark' ? ', dark' : ''})`;
  p.on('pageerror', e => add(`script error: ${e.message}`, where));
  await p.goto(BASE + u.replace(/^([^#]*)/, '$1?lang=' + l), { waitUntil: 'networkidle' }); await p.waitForTimeout(vn === 'cert plus' ? 900 : 250);
  if (act) await p.evaluate(act); await p.waitForTimeout(350);
  if (!(await p.evaluate(() => document.querySelector('h1')?.textContent.trim()))) add('page shows no heading (text did not load)', where);
  for (const m of await p.evaluate(pageChecks)) add(m, where);
  if (pn === 'Pixel 7') { await p.addScriptTag({ content: AXE });
    for (const v of await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.help} (${v.nodes[0].target.join(' ')})`))) add(`accessibility ${v}`, where); }
  runs++; await ctx.close();
}
for (const f of missing) add(`missing file requested: ${f}`, 'site');
await b.close(); srv.close();
if (problems.size) {
  console.error(`✗ ${problems.size} problem(s) in ${runs} page views:`);
  for (const [k, w] of problems) console.error(`  ${k}\n      ${[...w].slice(0, 4).join('; ')}${w.size > 4 ? ` and ${w.size - 4} more` : ''}`);
  process.exit(1);
}
console.log(`✓ browser: ${runs} page views in ${LANGS.length} languages, no problems`);
