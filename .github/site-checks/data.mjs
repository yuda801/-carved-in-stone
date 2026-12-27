// Static checks, no browser: every language has the same text structure as English, every file the site
// refers to exists, and the offline/app files point at real files. Run: node .github/site-checks/data.mjs
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import { LESSON_PHOTO, QUIZ_PHOTO, EXTRA, courseLines } from './lesson-photos.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f.split(/[?#]/)[0]));
const errors = []; const err = m => errors.push(m);

const core = {}; vm.runInNewContext(read('strings.js') + ';this.N=LANG_NAMES;this.SV=SV;this.CV=CV', core);
const LANGS = Object.keys(core.N);
const load = (file, l) => { const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(file), c); return c.STRINGS[l]; };

// same shape: same keys, same array lengths, same kinds; URLs must match English exactly
function shape(a, b, where) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) return err(`${where}: expected a list`);
    // a glossary term's forms are how that language writes it in the text, so their number differs by language
    if (/\.gloss\[\d+\]\[2\]$/.test(where)) { if (!b.length || b.some(x => typeof x !== 'string' || !x.trim())) err(`${where}: needs one or more forms`); return; }
    if (a.length !== b.length) return err(`${where}: ${b.length} items, English has ${a.length}`);
    a.forEach((x, i) => shape(x, b[i], `${where}[${i}]`)); return;
  }
  if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object') return err(`${where}: expected an object`);
    for (const k of Object.keys(a)) if (!(k in b)) err(`${where}.${k}: missing`);
    for (const k of Object.keys(b)) if (!(k in a)) err(`${where}.${k}: not in English`);
    for (const k of Object.keys(a)) if (k in b) shape(a[k], b[k], `${where}.${k}`); return;
  }
  if (typeof a !== typeof b) return err(`${where}: ${typeof b}, English has ${typeof a}`);
  if (typeof a === 'string' && /^https?:\/\//.test(a) && a !== b) err(`${where}: link differs from English (${b})`);
  if (typeof a === 'string' && !b.trim() && a.trim()) err(`${where}: empty`);
}
const en = load('strings/en.js', 'en'), cen = load('course/en.js', 'en').course;
for (const l of LANGS) {
  if (!exists(`strings/${l}.js`)) { err(`strings/${l}.js missing`); continue; }
  const s = load(`strings/${l}.js`, l);
  if (s.ui.langName !== core.N[l]) err(`strings/${l}.js: ui.langName "${s.ui.langName}" ≠ LANG_NAMES "${core.N[l]}"`);
  const { langName: _a, ...u1 } = en.ui, { langName: _b, ...u2 } = s.ui;
  shape({ ...en, ui: u1 }, { ...s, ui: u2 }, `strings/${l}.js`);
  if (!['ltr', 'rtl'].includes(s.ui.dir)) err(`strings/${l}.js: ui.dir`);
  if (!exists(`course/${l}.js`)) err(`course/${l}.js missing`); else shape(cen, load(`course/${l}.js`, l).course, `course/${l}.js`);
  if (!exists(`manifest/${l}.webmanifest`)) err(`manifest/${l}.webmanifest missing`);
  else { const m = JSON.parse(read(`manifest/${l}.webmanifest`)); for (const i of m.icons) if (!exists(path.join('manifest', i.src))) err(`manifest/${l}: icon ${i.src} missing`); }
}
for (const f of fs.readdirSync(path.join(ROOT, 'strings'))) if (!LANGS.includes(f.replace('.js', ''))) err(`strings/${f}: not listed in LANG_NAMES`);

// every local file referenced by the pages exists, and versions agree with the service worker
const sw = read('sw.js'); const shell = [...sw.match(/SHELL = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
for (const u of shell) if (!exists(u === './' ? 'index.html' : u)) err(`sw.js SHELL: ${u} missing`);
const ROUTES = new Set(exists('_redirects') ? read('_redirects').split('\n').map(l => l.trim().split(/\s+/)[0]).filter(x => x && !x.startsWith('#')) : []);
for (const page of ['index.html', 'course.html']) {
  const h = read(page);
  for (const [, u] of h.matchAll(/(?:src|href)="([^"$]+)"/g)) {
    if (/^(https?:|mailto:|#|\.\/(\?|$))/.test(u) || u.includes('${')) continue;
    if (ROUTES.has('/' + u.split('?')[0])) continue; // served through _redirects, e.g. certificate -> course.html
    if (!exists(u)) err(`${page}: ${u} missing`);
  }
  for (const [, f, v] of h.matchAll(/(?:src|href)="((?:strings|phone)\.(?:js|css))\?v=(\d+)"/g))
    if (!shell.includes(`${f}?v=${v}`)) err(`${page} loads ${f}?v=${v} but sw.js SHELL has ${shell.find(s => s.startsWith(f)) || 'nothing'}`);
}
const img = JSON.parse(read('index.html').match(/^const IMG=(.*);$/m)[1]);
img.forEach((p, i) => { for (const k of ['src', 'sm']) if (p[k] && !exists(p[k])) err(`IMG[${i}].${k}: ${p[k]} missing`); });
if (img.length !== en.st.length) err(`IMG has ${img.length} photos, strings have ${en.st.length} stops`);

// the photo that opens each lesson: every lesson has one, its files exist, its caption is written, and course.html has the current data
{ LESSON_PHOTO.forEach((u, i) => { if (u.length !== cen.units[i].lessons.length) err(`lesson-photos.mjs: unit ${i + 1} has ${u.length} photos, ${cen.units[i].lessons.length} lessons`); });
  for (const k of Object.keys(EXTRA)) { if (!cen.photos[k]) err(`course/en.js photos.${k}: caption missing`); for (const f of [`img/${k}.webp`, `img/sm/${k}.webp`]) if (!exists(f)) err(`${f} missing (lesson photo)`); }
  for (const k of Object.keys(cen.photos)) if (!EXTRA[k]) err(`course/en.js photos.${k}: no such photo in lesson-photos.mjs`);
  for (const k of LESSON_PHOTO.flat()) { const f = `img/th/${typeof k === 'number' ? 's' + k : k}.webp`; if (!exists(f)) err(`${f} missing (lesson list thumbnail)`); }
  let lines = []; try { lines = courseLines(); } catch (e) { err(e.message); }
  const h = read('course.html'); if (lines.some(l => !h.includes('\n' + l + '\n'))) err('course.html LPHOTO/UPHOTO/PHOTOS are out of date: run node .github/site-checks/lesson-photos.mjs --update'); }

// the Arabic fonts are cut down to the characters Arabic text uses: every Arabic character on the site must be in their range
{ const css = read('fonts/fonts.css'), m = css.match(/Noto Sans Arabic';[^}]*unicode-range: ([^;]+);/);
  const ok = new Set(); for (const r of m[1].split(',')) { const [a, b = a] = r.trim().slice(2).split('-'); for (let c = parseInt(a, 16); c <= parseInt(b, 16); c++) ok.add(c); }
  const files = ['index.html', 'course.html', 'strings.js', '.github/site-checks/learn/ar.txt', ...fs.readdirSync(path.join(ROOT, 'strings')).map(f => 'strings/' + f), ...fs.readdirSync(path.join(ROOT, 'course')).map(f => 'course/' + f)];
  for (const f of files) { const miss = [...new Set([...read(f)].filter(ch => { const c = ch.codePointAt(0); return (c >= 0x600 && c <= 0x8ff || c >= 0xfb50 && c <= 0xfeff && c !== 0xfeff) && !ok.has(c); }))];
    if (miss.length) err(`${f}: Arabic characters not in the Arabic font subset: ${miss.map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase()).join(' ')} (re-cut fonts/Noto*Arabic with them)`); } }

// link previews per language (functions/_meta.js) must match the current text
{ const { build } = await import('./og-meta.mjs');
  if (!exists('functions/_meta.js') || read('functions/_meta.js') !== build()) err('functions/_meta.js is out of date: run node .github/site-checks/og-meta.mjs'); }
// questions for Loafr Daily (press/daily.json) must match the course text and the studio's format
{ const { build, problems } = await import('./daily.mjs'); const now = build(); problems(now).forEach(p => err('press/daily.json ' + p));
  if (!exists('press/daily.json') || read('press/daily.json') !== now) err('press/daily.json is out of date: run node .github/site-checks/daily.mjs'); }
// question pages (/<lang>/learn/<topic>/), sitemap.xml and robots.txt must match their texts and the course
{ const { build, problems } = await import('./learn.mjs'); const p = problems(); p.forEach(err);
  if (!p.length) { const files = build(), stale = Object.keys(files).filter(f => !exists(f) || read(f) !== files[f]);
    if (stale.length) err(`${stale.length} generated file(s) out of date (${stale.slice(0, 3).join(', ')}…): run node .github/site-checks/learn.mjs`);
    for (const l of LANGS) for (const k of fs.readdirSync(path.join(ROOT, l, 'learn'))) if (!files[`${l}/learn/${k}/index.html`]) err(`${l}/learn/${k}: not in learn.mjs, delete it or add the topic`);
    for (const [f, h] of Object.entries(files)) for (const [, u] of h.matchAll(/(?:src|href)="\/([^"]*)"/g)) { const q = u.split('?')[0]; if (q && q !== 'course' && !exists(q)) err(`${f}: /${u} missing`); } } }
// share image per language (English uses og.jpg)
for (const l of LANGS) if (l !== 'en' && !exists(`og/${l}.jpg`)) err(`og/${l}.jpg missing (share image)`);
for (const l of LANGS) if (!exists(`og/exam/${l}.jpg`)) err(`og/exam/${l}.jpg missing (final exam share image)`);
for (const l of LANGS) if (!exists(`og/cert/${l}.jpg`)) err(`og/cert/${l}.jpg missing (certificate share image)`);
for (const l of LANGS) for (let n = 1; n <= 22; n++) if (!exists(`og/stops/${l}/s${n}.jpg`)) err(`og/stops/${l}/s${n}.jpg missing (tour stop share image)`);
LESSON_PHOTO.forEach((u, i) => u.forEach((_, j) => { for (const l of LANGS) if (!exists(`og/lessons/${l}/u${i + 1}-l${j + 1}.jpg`)) err(`og/lessons/${l}/u${i + 1}-l${j + 1}.jpg missing (course lesson share image)`); }));
QUIZ_PHOTO.forEach((_, i) => { for (const l of LANGS) if (!exists(`og/quizzes/${l}/u${i + 1}.jpg`)) err(`og/quizzes/${l}/u${i + 1}.jpg missing (unit quiz share image)`); });
// share cards (made outside the repo) must still show the current text
{ const { build } = await import('./cards.mjs'); const now = build();
  const saved = exists('.github/site-checks/cards.json') ? JSON.parse(read('.github/site-checks/cards.json')) : {};
  const stale = Object.keys(now).filter(k => saved[k] !== now[k]);
  if (stale.length) err(`share cards no longer match the site text: ${stale.join(', ')}. Re-render them (cards: make.js, og images: make-og.js, exam images: make-exam.mjs, certificate images: make-cert.mjs, tour stop images: make-stop.mjs, all in the project's cards/dark/), then run node .github/site-checks/cards.mjs --update`); }
// every unit-quiz question points to a real lesson of its unit (QLES in course.html)
{ const q = JSON.parse(read('course.html').match(/^const QLES=(.*);$/m)[1]);
  cen.units.forEach((u, i) => { if (!q[i] || q[i].length !== u.quiz.length) err(`course.html QLES[${i}]: ${q[i] ? q[i].length : 0} entries, unit ${i + 1} quiz has ${u.quiz.length}`);
    else q[i].forEach((l, k) => { if (!u.lessons[l]) err(`course.html QLES[${i}][${k}]: no lesson ${l}`); }); }); }
// spelling variant: English is British, Portuguese is Brazilian. Source titles ([title, url] pairs) and quotes in ALLOW keep their own spelling.
{ const VARIANT = {
    en: { name: 'British English', allow: ['recognized boundaries', 'Basel Program', 'Grayson'],
      bad: /\b(centers?|centered|neighbor(s|hood|hoods|ing)?|colors?|colored|honors?|honored|favor(s|ed|able|ite)?|labor|organiz(e|ed|es|ing|ation|ations|er|ers)|recogniz(e|ed|es|ing)|realiz(e|ed|es|ing)|civiliz(ation|ations|ed)|criticiz(e|ed|es|ing)|emphasiz(e|ed|es|ing)|apologiz(e|ed|ing)|polariz(e|ed|ation)|vocaliz(e|ed|ation)|helleniz(e|ed|ing|ation)|characteriz(e|ed|es)|defense|offense|traveled|traveling|theaters?|toward|gray|skeptic(s|al)?|analyz(e|ed|es|ing)|program|programs)\b/gi },
    pt: { name: 'Brazilian Portuguese', allow: [],
      bad: /\b(ADN|regressos?|facto|equipas?|ecrã|telemóvel|registo|contactos?|actual|Irão)\b|à volta d[aeo]s?\b|\bfê-l[oa]s?\b|\bcontinu\w+ a \w+(ar|er|ir)\b|\b(de|em) (Espanha|França|Itália|Inglaterra)\b/g } };
  const walk = (v, out) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) { if (v.length === 2 && typeof v[0] === 'string' && typeof v[1] === 'string' && /^(https?:|$)/.test(v[1])) return; v.forEach(x => walk(x, out)); } else if (v && typeof v === 'object') Object.values(v).forEach(x => walk(x, out)); };
  for (const [l, V] of Object.entries(VARIANT)) for (const f of [`strings/${l}.js`, `course/${l}.js`, `.github/site-checks/learn/${l}.txt`]) {
    const all = []; walk(f.endsWith('.txt') ? read(f) : load(f, l), all);
    for (let t of all) { for (const a of V.allow) t = t.split(a).join(''); for (const m of t.matchAll(V.bad)) err(`${f}: "${m[0]}" is not ${V.name}`); } } }
// the course title must use the same name as the tour
for (const l of LANGS) { const s = load(`strings/${l}.js`, l), c = load(`course/${l}.js`, l).course;
  if (c && !c.ui.pageTitle.includes(s.ui.brand)) err(`course/${l}.js: pageTitle "${c.ui.pageTitle}" does not use the name "${s.ui.brand}"`); }
if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n` + errors.slice(0, 200).map(e => '  ' + e).join('\n')); process.exit(1); }
console.log(`✓ data: ${LANGS.length} languages match English, all referenced files exist`);
