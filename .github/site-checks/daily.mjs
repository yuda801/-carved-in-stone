// Builds press/daily.json: this course's questions for Loafr Daily (loafr.app/daily/), in all 15 languages.
// The studio's tools/build_daily.py reads that file. The questions are the unit-quiz questions listed in PICK, so their
// text is the course's own checked text. Run after changing a quiz question or PICK:
//   node .github/site-checks/daily.mjs        (data.mjs fails if the file is out of date)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// [id, unit, question], 1-based. An id stays with its question for good: add new ones at the end, never reuse a number.
// Pick questions that make sense outside the course, with one clear answer and an explanation of one sentence, 25 words at most.
export const PICK = [
  [1, 5, 2], [2, 2, 5], [3, 4, 2], [4, 8, 2], [5, 9, 2], [6, 3, 4], [7, 6, 3], [8, 7, 7], [9, 10, 2], [10, 1, 1],
  [11, 5, 5], [12, 7, 2], [13, 2, 6], [14, 8, 11], [15, 10, 13], [16, 6, 2], [17, 4, 7], [18, 9, 3], [19, 7, 5], [20, 2, 4],
  [21, 8, 7], [22, 5, 7], [23, 10, 10], [24, 6, 4], [25, 1, 3], [26, 7, 9], [27, 2, 7], [28, 8, 8], [29, 4, 4], [30, 6, 6],
  [31, 2, 3], [32, 7, 8], [33, 8, 12], [34, 7, 3], [35, 9, 7],
];
export function build() {
  const core = {}; vm.runInNewContext(read('strings.js') + ';this.N=LANG_NAMES', core); const T = {};
  for (const l of Object.keys(core.N)) { const c = { STRINGS: { [l]: {} } }; vm.runInNewContext(read(`course/${l}.js`), c); T[l] = c.STRINGS[l].course.units; }
  const QLES = JSON.parse(read('course.html').match(/^const QLES=(.*);$/m)[1]);
  const all = f => Object.fromEntries(Object.keys(T).map(l => [l, f(T[l])]));
  const list = PICK.map(([id, u, q]) => ({ id: 'history-' + String(id).padStart(3, '0'), url: `https://history.loafr.app/course?lesson=${u}-${QLES[u - 1][q - 1] + 1}`,
    q: all(t => t[u - 1].quiz[q - 1].q), a: all(t => t[u - 1].quiz[q - 1].o), x: all(t => t[u - 1].quiz[q - 1].why) }));
  return '[\n' + list.map(x => JSON.stringify(x)).join(',\n') + '\n]\n';
}
// what the studio asks of the file
export function problems(json) {
  const out = [], list = JSON.parse(json), ids = new Set();
  for (const it of list) {
    if (ids.has(it.id)) out.push(`${it.id}: used twice`); ids.add(it.id);
    if (Object.keys(it.q).length !== 15) out.push(`${it.id}: ${Object.keys(it.q).length} languages, needs 15`);
    for (const l of Object.keys(it.q)) {
      if (!it.q[l] || it.a[l].length !== 4 || new Set(it.a[l]).size !== 4 || !it.x[l]) out.push(`${it.id} ${l}: needs a question, four different answers and an explanation`);
      const words = it.x[l].split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
      if (words > 25) out.push(`${it.id} ${l}: explanation has ${words} words, 25 at most`);
    }
  }
  if (list.length < 20) out.push(`${list.length} questions, needs 20`);
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const s = build(), p = problems(s); if (p.length) { console.error(p.join('\n')); process.exit(1); }
  fs.writeFileSync(path.join(ROOT, 'press/daily.json'), s); console.log(`wrote press/daily.json (${PICK.length} questions)`);
}
