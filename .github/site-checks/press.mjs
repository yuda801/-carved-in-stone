// Remakes the press kit screenshots (press/screenshot-1..5.png, 1920×1080) from this copy of the site. All five show free content.
// Run about every two weeks, or after a visible change: node .github/site-checks/press.mjs   (CHROME=/path/to/chromium)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/api/progress') { r.writeHead(503); r.end('{}'); return; }   // no "Save your progress" box in the pictures
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}`;
const progress = { done: ['u0l0', 'u0l1', 'u0l2', 'u0l3', 'u0l4', 'u1l0', 'u1l1'], quiz: { u0: 7 }, last: 'u1l1', final: null, miss: [] };
const top = (sel, gap) => `scrollTo(0, document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top + scrollY - ${gap})`;
const SHOTS = [
  ['/?lang=en', ''],                                   // 1 the tour's opening
  ['/?lang=he#s1', ''],                                // 2 a tour stop in Hebrew
  ['/course.html?lang=en', top('.units', 90)],         // 3 the course units, with some progress
  ['/course.html?lang=en#u2-l3', top('.lphoto', 90)],  // 4 a lesson: photo, key ideas, text
  ['/course.html?lang=en#u1-quiz', `document.querySelectorAll('.mcq').forEach((f, i) => { if (i < 2) f.querySelector('.opt[data-i="0"]').click(); });` + top('.qs', 90)],   // 5 a unit quiz, answered
];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
await Promise.all(SHOTS.map(async ([u, act], i) => {
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'light', serviceWorkers: 'block' });
  await c.addInitScript(p => localStorage.setItem('carved_course', p), JSON.stringify(progress));
  const p = await c.newPage(); await p.goto(BASE + u, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); await p.waitForTimeout(1200);
  if (act) { await p.evaluate(act); await p.waitForTimeout(1200); }
  await p.screenshot({ path: path.join(ROOT, `press/screenshot-${i + 1}.png`) }); await c.close();
}));
await b.close(); srv.close(); console.log('✓ press: 5 screenshots');
