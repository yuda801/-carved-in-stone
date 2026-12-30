// Builds the question pages for search engines: /<lang>/learn/<topic>/index.html, 12 topics in every language, plus sitemap.xml and robots.txt.
// The answers are written by hand in learn/<lang>.txt (English is the master; format below). Title, photo, caption, credit, exercise and sources
// come from the course, so run this after changing a text here, or a lesson or quiz question the pages use:
// It also writes the ask:{…} line in course/<lang>.js, which gives the matching lessons a link to their question page (then bump CV in strings.js).
//   node .github/site-checks/learn.mjs        (data.mjs fails if a page is out of date)
// learn/<lang>.txt: "@start/@show/@more/@free <label>" lines, then for each topic "# slug", the question (title and h1), the meta description, and 2–4 paragraphs.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import { LESSON_PHOTO } from './lesson-photos.mjs';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), SITE = 'https://history.loafr.app', V = 1;   // V: version of learn/learn.css and learn.js
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// topic → its lesson, and the exercise: 'c' = that lesson's own question, [unit, question] = a unit-quiz question, 'cU.L' = another lesson's. All 1-based.
export const TOPICS = {
  'philistines': ['1-5', 'c', [1, 8], [1, 6]],
  'merneptah-stele': ['1-3', 'c', [1, 2], [1, 3]],
  'king-david': ['2-1', 'c', [2, 1], [2, 2]],
  'hezekiahs-tunnel': ['2-4', 'c', [2, 5], [2, 6]],
  'babylonian-exile': ['3-1', 'c', [3, 1], [3, 4]],
  'maccabean-revolt': ['4-2', 'c', [4, 3], [4, 4]],
  'dead-sea-scrolls': ['4-4', 'c', [4, 7]],
  'western-wall': ['5-1', 'c', [5, 1], [5, 2]],
  'second-temple-destruction': ['5-3', 'c', [5, 4], [5, 6]],
  'bar-kokhba-revolt': ['5-5', 'c', [5, 8]],
  'mishnah-and-talmud': ['6-1', 'c', [6, 2], 'c6.2'],
  'balfour-declaration': ['9-2', 'c', [9, 4]],
};
// lessons that link to a question page: each topic's own lesson, and others that answer the same question
const ALSO = { '6-2': 'mishnah-and-talmud' };
// that list in a course file, on one generated line: ask:{"lesson":["topic","the question"]}
const ASK = /^ ask:\{.*\},$/m;
function askLine(t) { const at = Object.fromEntries([...Object.entries(TOPICS).map(([k, v]) => [v[0], k]), ...Object.entries(ALSO)]);
  return ` ask:${JSON.stringify(Object.fromEntries(Object.entries(at).map(([a, k]) => [a, [k, t.topics[k].q]])))},`; }
const esc = t => String(t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);

export function parse(l) {
  const out = { ui: {}, topics: {} }; let cur;
  for (const line of fs.readFileSync(path.join(HERE, 'learn', l + '.txt'), 'utf8').split('\n')) {
    const m = /^([@#])\s*(\S+)\s*(.*)$/.exec(line);
    if (m && m[1] === '@') out.ui[m[2]] = m[3];
    else if (m) cur = out.topics[m[2]] = [];
    else if (line.trim()) cur.push(line.trim());
  }
  for (const k in out.topics) { const [q, desc, ...body] = out.topics[k]; out.topics[k] = { q, desc, body }; }
  return out;
}
function load() {
  const core = {}; vm.runInNewContext(read('strings.js') + ';this.N=LANG_NAMES', core); const T = {};
  for (const l of Object.keys(core.N)) { const c = { STRINGS: {} }; vm.createContext(c); for (const d of ['strings', 'course']) vm.runInContext(read(`${d}/${l}.js`), c); T[l] = { name: core.N[l], s: c.STRINGS[l], t: parse(l) }; }
  return T;
}
const url = (l, k) => `${SITE}/${l}/learn/${k}/`;

// the options in a fixed mixed order, the same in every language (the course lists the right answer first)
function mixed(o, seed) { let h = 7; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = o.map((t, i) => [t, i]); for (let i = r.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }

function page(T, PH, l, k) {
  const { s, t } = T[l], [at, ...ex] = TOPICS[k], [u, n] = at.split('-').map(Number), units = s.course.units, lesson = units[u - 1].lessons[n - 1], x = t.topics[k], cu = s.course.ui, ui = s.ui, langs = Object.keys(T);
  const pk = LESSON_PHOTO[u - 1][n - 1], ph = PH[pk], cap = typeof pk === 'number' ? s.alt[pk - 1] : s.course.photos[pk], image = `${SITE}/og/lessons/${l}/u${u}-l${n}.jpg`, start = `/course?lang=${l}&amp;lesson=${at}`;
  const ld = { '@context': 'https://schema.org', '@type': 'LearningResource', name: x.q, description: x.desc, url: url(l, k), inLanguage: l, image, learningResourceType: 'Article', educationalUse: 'self-study', isAccessibleForFree: true,
    provider: { '@type': 'Organization', name: 'Loafr', url: 'https://loafr.app/' }, isPartOf: { '@type': 'Course', name: s.course.ui.cert.course, description: s.course.ui.lead, url: `${SITE}/course?lang=${l}`, provider: { '@type': 'Organization', name: 'Loafr', url: 'https://loafr.app/' } } };
  const qs = ex.map(e => { if (typeof e !== 'string') return units[e[0] - 1].quiz[e[1] - 1]; const m = /^c(\d+)\.(\d+)$/.exec(e); return m ? units[m[1] - 1].lessons[m[2] - 1].check : lesson.check; });
  const mcq = (q, i) => { const o = mixed(q.o, k + i);
    return `<div class="mcq" data-a="${o.findIndex(p => p[1] === 0)}"><p class="q">${esc(q.q)}</p>
<ul>${o.map(p => `<li>${esc(p[0])}</li>`).join('')}</ul>
<details><summary>${esc(t.ui.show)}</summary><p class="why"><b>${esc(q.o[0])}</b><br><span>${esc(q.why)}</span></p></details></div>`; };
  const credit = `${esc(ui.photo)}: <bdi>${esc(ph.by)}</bdi> · ${ph.lic === 'PD' ? esc(ui.pd) : `<a href="${ph.lu}" rel="noopener"><bdi>${esc(ph.lic)}</bdi></a>`} · <a href="https://commons.wikimedia.org/wiki/${encodeURIComponent(ph.file.replace(/ /g, '_'))}" rel="noopener">${esc(ui.via)}</a>`;
  const style = [['pos', ph.pos], ['fit', ph.fit], ['bg', ph.bg]].filter(p => p[1]).map(p => `--${p[0]}:${p[1]}`).join(';');
  return `<!doctype html>
<html lang="${l}" dir="${ui.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(x.q)} · ${esc(ui.brand)}</title>
<meta name="description" content="${esc(x.desc)}">
<link rel="canonical" href="${url(l, k)}">
${langs.map(a => `<link rel="alternate" hreflang="${a}" href="${url(a, k)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('en', k)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(x.q)}">
<meta property="og:description" content="${esc(x.desc)}">
<meta property="og:url" content="${url(l, k)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A0F1F">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/learn/learn.css?v=${V}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body data-right="${esc(cu.right)}" data-wrong="${esc(cu.wrong)}">
<a class="skip" href="#main">${esc(ui.a11y.skip)}</a>
<header class="night">
<div class="bar"><div class="wrap"><a class="brand" href="/?lang=${l}">${esc(ui.brand)}</a><a class="nav" href="/course?lang=${l}">${esc(ui.navCourse)}</a></div></div>
<div class="head"><div class="wrap"><p class="eyebrow">${esc(lesson.yrs)}</p><h1>${esc(x.q)}</h1></div></div>
</header>
<main class="wrap" id="main">
<article>
<p>${esc(x.body[0])}</p>
<figure${style ? ` style="${esc(style)}"` : ''}><img src="/${ph.sm}" alt="${esc(cap)}" width="${ph.sw}" height="${ph.sh}" decoding="async"><figcaption>${esc(cap)}<span class="credit">${credit}</span></figcaption></figure>
${x.body.slice(1).map(p => `<p>${esc(p)}</p>`).join('\n')}
</article>
<section aria-labelledby="ex"><h2 id="ex">${esc(cu.check)}</h2>
${qs.map(mcq).join('\n')}
</section>
<section class="go night" aria-labelledby="go"><h2 id="go">${esc(lesson.t)}</h2><p>${esc(t.ui.free)}</p><a class="btn" href="${start}">${esc(t.ui.start)}</a></section>
<section class="srcs"><h2>${esc(ui.src)}</h2><ul>
${lesson.src.map(([a, b]) => `<li>${b ? `<a href="${esc(b)}" rel="noopener">${esc(a)}</a>` : esc(a)}</li>`).join('\n')}
</ul></section>
<section aria-labelledby="mo"><h2 id="mo">${esc(t.ui.more)}</h2><ul class="links">
${Object.keys(TOPICS).filter(o => o !== k).map(o => `<li><a href="/${l}/learn/${o}/">${esc(t.topics[o].q)}</a></li>`).join('\n')}
</ul></section>
</main>
<footer class="night"><div class="wrap">
<nav aria-label="${esc(ui.langLabel)}">${langs.map(a => `<a href="/${a}/learn/${k}/" hreflang="${a}" lang="${a}" dir="${T[a].s.ui.dir}"${a === l ? ' aria-current="page"' : ''}>${esc(T[a].name)}</a>`).join('')}</nav>
<nav aria-label="${esc(ui.a11y.legal)}"><a href="https://loafr.app/">${esc(ui.by)}</a><a href="https://loafr.app/terms/">${esc(ui.terms)}</a><a href="https://loafr.app/privacy/">${esc(ui.privacy)}</a><a href="https://loafr.app/refunds/">${esc(ui.refunds)}</a></nav>
</div></footer>
<script src="/learn/learn.js?v=${V}" defer></script>
</body>
</html>
`;
}

// every generated file: { path: text }
export function build() {
  const T = load(), langs = Object.keys(T), PH = JSON.parse(read('course.html').match(/^const PHOTOS=(.*);$/m)[1]), out = {};
  for (const l of langs) { const f = `course/${l}.js`; out[f] = read(f).replace(ASK, () => askLine(T[l].t)); }
  for (const l of langs) for (const k of Object.keys(TOPICS)) out[`${l}/learn/${k}/index.html`] = page(T, PH, l, k);
  const group = (of, def) => langs.map(l => `<url><loc>${esc(of(l))}</loc>${langs.map(a => `<xhtml:link rel="alternate" hreflang="${a}" href="${esc(of(a))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${esc(def)}"/></url>`);
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[
    ...group(l => `${SITE}/?lang=${l}`, SITE + '/'), ...group(l => `${SITE}/course?lang=${l}`, SITE + '/course'), ...Object.keys(TOPICS).flatMap(k => group(l => url(l, k), url('en', k)))].join('\n')}\n</urlset>\n`;
  out['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return out;
}

// the texts: every topic in every language, 2–4 paragraphs, a description that fits a search result, and the same years and figures as English
const nums = t => new Set([...t.replace(/(\d+)\s?[万만]/g, (_, n) => n + '0000').replace(/(\d)[.,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').matchAll(/\d{3,}/g)].map(m => m[0]));
export function problems() {
  const T = load(), out = [], en = T.en.t;
  for (const l of Object.keys(T)) { const { ui, topics } = T[l].t, bad = m => out.push(`learn/${l}.txt ${m}`);
    for (const k of Object.keys(en.ui)) if (!ui[k]) bad(`@${k} missing`);
    if (Object.keys(topics).join() !== Object.keys(TOPICS).join()) { bad('topics differ from TOPICS in learn.mjs'); continue; }
    for (const [k, x] of Object.entries(topics)) {
      if (x.body.length < 2 || x.body.length > 4 || x.body.length !== en.topics[k].body.length) bad(`${k}: ${x.body.length} paragraphs`);
      if (x.desc.length > 160) bad(`${k}: description has ${x.desc.length} characters, 160 at most`);
      x.body.forEach((p, i) => { const a = nums(en.topics[k].body[i]), b = nums(p), d = [...a].filter(v => !b.has(v)).map(v => '-' + v).concat([...b].filter(v => !a.has(v)).map(v => '+' + v)); if (d.length) bad(`${k} paragraph ${i + 1}: numbers differ from English (${d.join(' ')})`); });
    } }
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const p = problems(); if (p.length) { console.error(p.join('\n')); process.exit(1); }
  const files = build(); for (const [f, s] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); }
  console.log(`wrote ${Object.keys(files).length} files (question pages, sitemap.xml, robots.txt)`);
}
