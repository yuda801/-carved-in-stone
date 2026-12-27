// The share cards and per-language share images og/<lang>.jpg (dark series, made outside this repo: 9 questions + stops 19-22 in all 15 languages) are
// pictures of site text. cards.json records a fingerprint of the exact text each card shows; data.mjs
// fails when the site text changes so the cards get re-rendered. After re-rendering them:
//   node .github/site-checks/cards.mjs --update
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto';
import { LESSON_PHOTO, QUIZ_PHOTO, EXTRA } from './lesson-photos.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const CORE = {}; vm.runInNewContext(read('strings.js') + ';this.N=LANG_NAMES', CORE);
export const CARD_LANGS = Object.keys(CORE.N), STOPS = [18, 19, 20, 21];
const IMG = JSON.parse(read('index.html').match(/const IMG=(\[.*?\]);/)[1]);
const Q_ST = JSON.parse(read('index.html').match(/const Q_ST=(\[.*?\]);/)[1]);
const hash = o => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 12);
export function build() {
  const out = {};
  for (const l of CARD_LANGS) {
    const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(`strings/${l}.js`), c);
    if (fs.existsSync(path.join(ROOT, `course/${l}.js`))) vm.runInNewContext(read(`course/${l}.js`), c); // stop cards show the course's "Stop {n}" label
    const T = c.STRINGS[l], u = T.ui, ev = T.course && T.course.ui && T.course.ui.evStop, base = [u.brand, u.clEy, u.lim, u.pd, u.via];
    T.q.forEach((q, i) => { const im = Q_ST[i][0]; out[`q-${i + 1}-${l}`] = hash([base, q.q, q.a, q.lim, T.alt[im], IMG[im].src, IMG[im].by, IMG[im].lic, Q_ST[i]]); });
    for (const s of STOPS) { const st = T.st[s]; out[`stop-${s + 1}-${l}`] = hash([base, ev, st.yr, st.t, st.p, st.f.slice(0, 3), T.alt[s], IMG[s].src, IMG[s].by, IMG[s].lic]); }
  }
  // share images og/<lang>.jpg (every language but English, which keeps og.jpg)
  const core = {}; vm.runInNewContext(read('strings.js') + ';this.N=LANG_NAMES', core);
  for (const l of Object.keys(core.N)) if (l !== 'en') {
    const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(`strings/${l}.js`), c); const u = c.STRINGS[l].ui;
    out[`og-${l}`] = hash([u.eyebrow, u.brand, u.h1, u.ticks[0], u.ticks[u.ticks.length - 1], u.stats[1], u.dir]);
  }
  // final-exam and certificate share images og/exam/<lang>.jpg, og/cert/<lang>.jpg (templates: the project's cards/dark/make-exam.mjs, make-cert.mjs)
  for (const l of Object.keys(core.N)) {
    const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(`strings/${l}.js`) + read(`course/${l}.js`), c); const u = c.STRINGS[l].ui, cu = c.STRINGS[l].course.ui;
    const { certId, linkedin, ...cert } = cu.cert;   // not on the images
    out[`exam-${l}`] = hash([u.brand, cu.eyebrow, cu.final, cu.finalLead, cert, u.dir]);
    out[`cert-${l}`] = hash([u.brand, cu.eyebrow, cert, u.dir]);
  }
  // tour-stop share images og/stops/<lang>/s<N>.jpg (template: the project's cards/dark/make-stop.mjs)
  for (const l of Object.keys(core.N)) {
    const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(`strings/${l}.js`) + read(`course/${l}.js`), c); const T = c.STRINGS[l], u = T.ui;
    T.st.forEach((s, i) => { const im = IMG[i]; out[`og-stop-${i + 1}-${l}`] = hash([u.brand, u.dir, u.pd, u.via, T.course.ui.evStop, s.yr, s.t, s.obj, im.src, im.by, im.lic, im.pos, im.fit, im.bg]); });
  }
  // course-lesson and unit-quiz share images og/lessons/<lang>/u<U>-l<L>.jpg, og/quizzes/<lang>/u<U>.jpg (template: the project's cards/dark/make-lesson.mjs)
  for (const l of Object.keys(core.N)) {
    const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(`strings/${l}.js`) + read(`course/${l}.js`), c); const T = c.STRINGS[l], u = T.ui;
    const photo = k => { const im = typeof k === 'number' ? IMG[k - 1] : EXTRA[k]; return im && [typeof k === 'number' ? [T.alt[k - 1], im.src] : T.course.photos[k], im.by, im.lic, im.pos, im.fit, im.bg]; };
    T.course.units.forEach((x, i) => {
      const im = photo(QUIZ_PHOTO[i]);
      if (!im) throw new Error(`lesson-photos.mjs has no photo for quiz ${i + 1}`);
      out[`og-quiz-${i + 1}-${l}`] = hash([u.brand, u.dir, u.pd, u.via, T.course.ui.quiz, T.course.ui.quizLead, x.yrs, x.t, x.quiz.length, QUIZ_PHOTO[i], im]);
    });
    T.course.units.forEach((x, i) => x.lessons.forEach((s, j) => {
      const k = (LESSON_PHOTO[i] || [])[j], im = typeof k === 'number' ? IMG[k - 1] : EXTRA[k];
      if (!im) throw new Error(`lesson-photos.mjs has no photo for lesson ${i + 1}-${j + 1}`);
      out[`og-lesson-${i + 1}-${j + 1}-${l}`] = hash([u.brand, u.dir, u.pd, u.via, T.course.ui.unit, s.yrs, s.t, x.t, k, typeof k === 'number' ? [T.alt[k - 1], im.src] : T.course.photos[k], im.by, im.lic, im.pos, im.fit, im.bg]);
    }));
  }
  return out;
}
if (process.argv.includes('--update')) {
  fs.writeFileSync(path.join(ROOT, '.github/site-checks/cards.json'), JSON.stringify(build(), null, 1) + '\n');
  console.log('wrote .github/site-checks/cards.json');
}
