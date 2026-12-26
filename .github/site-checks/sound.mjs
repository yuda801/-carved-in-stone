// Feedback sounds in the course: nothing plays before an answer; a right and a wrong answer play different sounds; the off switch
// silences them and is remembered; leaving the window stops them; questions from lessons with a content note stay silent.
// The browser's real Web Audio runs; the check only listens to which notes are started and stopped.
// Run: node .github/site-checks/sound.mjs   (CHROME=/path/to/chromium)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
await new Promise(ok => srv.listen(0, ok)); const URL_ = `http://localhost:${srv.address().port}/course.html?lang=he`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await b.newContext({ serviceWorkers: 'block' }); const p = await ctx.newPage(); const bad = [];
p.on('pageerror', e => bad.push('script error: ' + e.message));
await ctx.addInitScript(() => { window.notes = []; window.stops = 0; window.ctxs = [];
  const A = window.AudioContext; window.AudioContext = class extends A { constructor() { super(); ctxs.push(this); } };
  const P = OscillatorNode.prototype, start = AudioScheduledSourceNode.prototype.start, stop = AudioScheduledSourceNode.prototype.stop;
  P.start = function (t) { notes.push(Math.round(this.frequency.value)); return start.call(this, t); };
  P.stop = function (t) { if (t === undefined) stops++; return stop.apply(this, arguments); }; });
const is = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) bad.push(name); };
const open = async h => { await p.goto('about:blank'); await p.goto(URL_ + h); await p.waitForSelector('html.ready .mcq'); };
const notes = () => p.evaluate(() => notes.splice(0).join());
const tap = (q, right) => p.locator('.mcq').nth(q).locator(right ? '.opt[data-i="0"]' : '.opt[data-i="1"]').click();

await open('#u1-quiz');
is('no audio before an answer', await p.evaluate(() => ctxs.length === 0 && notes.length === 0));
is('switch starts on', await p.locator('.snd').getAttribute('aria-checked') === 'true');
await tap(0, true); const r = await notes(); await tap(1, false); const w = await notes();
is(`right (${r}) and wrong (${w}) both play, differently`, r && w && r !== w);
is('audio really runs', await p.waitForFunction(() => ctxs[0].state === 'running', null, { timeout: 3000 }).then(() => true, () => false));
await p.evaluate(() => { window.stops = 0; }); await tap(2, true); await p.evaluate(() => { window.stops = 0; window.dispatchEvent(new Event('blur')); });
is('leaving the window stops the sound', await p.evaluate(() => stops === 2)); await notes();
is('audio rests afterwards', await p.waitForFunction(() => ctxs[0].state === 'suspended', null, { timeout: 3000 }).then(() => true, () => false));
await tap(3, true); await notes();
is('plays again after coming back, then rests by itself', await p.waitForFunction(() => ctxs[0].state === 'running').then(() => p.waitForFunction(() => ctxs[0].state === 'suspended', null, { timeout: 4000 })).then(() => true, () => false));
await p.locator('.snd').click(); await tap(4, true); await tap(5, false);
is('switch off: silent', await notes() === '' && await p.locator('.snd').getAttribute('aria-checked') === 'false');
await open('#u1-l1'); await tap(0, true);
is('off is remembered on a lesson', await notes() === '' && await p.locator('.snd').getAttribute('aria-checked') === 'false');
await p.locator('.snd').click(); is('switching on plays a sample', await notes() === r);
await open('#u1-l2'); await tap(0, false); is('lesson question plays when on', await notes() === w);
await open('#u9-l4'); await tap(0, true); is('Holocaust lesson: silent, no switch', await notes() === '' && await p.locator('.snd').count() === 0);
await open('#u9-quiz'); const k = await p.evaluate(() => C().units[8].quiz.map((_, i) => hushed('u8q' + i)));
for (let i = 0; i < k.length; i++) { await tap(i, true); const n = await notes(); if (k[i] ? n !== '' : n !== r) bad.push('unit 9 question ' + (i + 1)); }
is('unit 9 quiz: only the questions on the Holocaust lesson are silent (' + k.map((x, i) => x ? i + 1 : 0).filter(Boolean) + ')', k.some(Boolean) && !k.every(Boolean) && !bad.some(x => x.startsWith('unit 9')));
await open('#final'); await tap(0, true); is('final exam has the switch', await p.locator('.snd').count() === 1);
await b.close(); srv.close();
if (bad.length) { console.error('\n' + bad.join('\n')); process.exit(1); } console.log('\nsounds: all good');
