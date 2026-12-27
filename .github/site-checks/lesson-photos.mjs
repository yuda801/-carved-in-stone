import fs from 'node:fs'; import path from 'node:path';
// Which photo opens each course lesson, on the page and on its share image (og/lessons/<lang>/u<U>-l<L>.jpg).
// A number is a tour stop (1-22): that stop's photo, caption (strings alt) and credit. A name is one of the extra photos below, used where
// no stop fits the lesson or the lesson beside it already shows that stop: img/<name>.webp, the 4:3 crop the page shows in img/sm/<name>.webp,
// 252x189 thumbnail for the lesson list in img/th/<name>.webp
// (tour stops: img/th/s<N>.webp), caption in course/<lang>.js (course.photos). The larger originals for the share images are in the project's cards/dark/lesson-photos/<name>.jpg.
// After a change here run `node .github/site-checks/lesson-photos.mjs --update`: it rewrites the LPHOTO, UPHOTO and PHOTOS lines of course.html.
export const LESSON_PHOTO = [
  ['land', 'amarna', 1, 'jericho', 'philistines'],
  [2, 'jehu', 'sargon', 3, 4],
  ['ration', 'cyrus', 5, 'ezra'],
  ['issus', 'antiochus', 6, 'isaiah'],
  [7, 'theodotos', 8, 'yavne', 9],
  [10, 11, 'sepulchre', 'madaba'],
  ['dome', 12, 'acre', 13, 'maimonides'],
  ['qaytbay', 14, 15, 'mishkenot', 'pekiin', 'hebron', 'jazzar', 'transito'],
  [16, 17, 'peel', 'names', 'partition'],
  [18, 19, 20, 21, 'skyline', 'solomon', 'knesset', 'nazareth', 'geula', 'habima'],
];
// the photo on each unit's card on the course page and on its quiz share image (og/quizzes/<lang>/u<U>.jpg), same values
export const QUIZ_PHOTO = [1, 3, 5, 6, 9, 11, 12, 14, 16, 18];
export const EXTRA = {
  land: {  by: 'NASA', lic: 'PD', file: 'Palestine in 2003 NASA satellite image (cropped).jpeg' },
  amarna: {  by: 'Osama Shukir Muhammed Amin FRCP(Glasg)', lic: 'CC BY-SA 4.0', file: 'One of the Amarna letters. A letter from Abdi-Heba of Jerusalem to the Egyptian Pharaoh Amenhotep III. 1st half of the 14th century BCE. From Tell el-Amarna, Egypt. Vorderasiatisches Museum, Berlin.jpg' },
  jericho: { by: 'A. Sobkowski', lic: 'PD', file: 'Jerycho8.jpg' },
  philistines: { by: 'Faucher-Gudin / Insinger', lic: 'PD', file: 'Philistine captives at Medinet Habu.jpg' },
  jehu: { by: 'Steven G. Johnson', lic: 'CC BY-SA 3.0', file: 'Jehu-Obelisk-cropped.jpg' },
  sargon: { pos: '50% 12%', by: 'Marie-Lan Nguyen (Jastrow)', lic: 'PD', file: 'Sargon II and dignitary.jpg' },
  ration: { by: 'Scallaham', lic: 'CC BY-SA 4.0', file: 'Jehoiachin Ration Tablet detail.jpg' },
  cyrus: { by: 'Prioryman', lic: 'CC BY-SA 3.0', file: 'Cyrus Cylinder front.jpg' },
  ezra: { pos: '50% 0%', by: 'Gillman slide collection', lic: 'PD', file: 'DuraSyn-III-Jeremiah.jpg' },
  issus: {  pos: '14% 50%', by: 'Berthold Werner', lic: 'PD', file: 'Battle of Issus mosaic - Museo Archeologico Nazionale - Naples 2013-05-16 16-25-06 BW.jpg' },
  antiochus: { fit: 'contain', bg: '#fff', by: 'Classical Numismatic Group (CNG)', lic: 'CC BY-SA 3.0', file: 'Antiochos IV Epiphanes.jpg' },
  isaiah: {  by: 'Ardon Bar Hama', lic: 'PD', file: 'Great Isaiah Scroll.jpg' },
  theodotos: { by: 'Sodabottle', lic: 'CC BY-SA 3.0', file: 'Theodotus inscription.jpg' },
  yavne: { by: 'Bukvoed', lic: 'CC BY 4.0', file: 'Tel-Yavne-V2-327.jpg' },
  sepulchre: { by: 'Gerd Eichmann', lic: 'CC BY-SA 4.0', file: 'Church of the Holy Sepulchre by Gerd Eichmann (cropped).jpg' },
  madaba: {  by: 'Verity Cridland', lic: 'CC BY 2.0', file: 'Jerusalem madaba Map.jpg' },
  dome: { by: 'Godot13', lic: 'CC BY-SA 4.0', file: 'Jerusalem-2013(2)-Temple Mount-Dome of the Rock (SE exposure).jpg' },
  acre: { pos: '50% 85%', by: 'Berthold Werner', lic: 'PD', file: 'Akko BW 5.JPG' },
  qaytbay: { pos: '50% 30%', by: 'Yair Haklai', lic: 'CC BY-SA 4.0', file: 'Fountain of Qayt Bay.jpg' },
  mishkenot: { by: 'Moataz1997', lic: 'CC BY-SA 4.0', file: "Mishkenot Sha'ananim.jpg" },
  pekiin: {  by: 'Willem van de Poll / Nationaal Archief', lic: 'CC0', file: "Het dorp Peki'in in Opper Galilea. Interieur van de synagoge met ingemetselde st, Bestanddeelnr 255-3766.jpg" },
  hebron: { by: 'Djampa', lic: 'CC BY-SA 4.0', file: 'Hebron Cave of the Patriarchs.jpg' },
  peel: { fit: 'contain', bg: '#fff', by: 'UK Government', lic: 'PD', file: 'PeelMap.png' },
  names: {  by: 'Ehud Amir', lic: 'CC BY-SA 4.0', file: 'ספר השמות ביד ושם 01.jpg' },
  partition: { fit: 'contain', bg: '#fff', by: 'United Nations', lic: 'PD', file: 'UN Palestine Partition Versions 1947.jpg' },
  skyline: {  by: 'Ynhockey', lic: 'CC BY-SA 4.0', file: 'Tel Aviv Skyline 03.jpg' },
  solomon: { pos: '50% 72%', by: 'Tsvika Israeli / GPO', lic: 'CC BY-SA 3.0', file: 'Flickr - Government Press Office (GPO) - LINE OF ETHIOPIAN IMMIGRANTS STREAMING OUT OF THE HERCULES.jpg' },
  knesset: { by: 'Fallaner', lic: 'CC BY-SA 4.0', file: 'Holy Land 2018 (2) P146 Jerusalem Knesset building.jpg' },
  nazareth: { by: 'Hans Johnson', lic: 'CC BY 2.0', file: 'Nazareth (10372381414).jpg' },
  geula: { pos: '60% 50%', by: 'Yoninah', lic: 'CC BY-SA 3.0', file: 'Malkhei Yisrael strip.JPG' },
  jazzar: { by: 'Guus Gorter', lic: 'CC BY-SA 4.0', file: '1971-04-15 Akko - Moskee van Jazzar foto 2.jpg' },
  maimonides: { pos: '50% 60%', by: 'Willem van de Poll / Nationaal Archief', lic: 'CC0', file: 'Een vrouw legt een briefje neer bij de graftombe van de filosoof en arts rabbi …, Bestanddeelnr 255-4107.jpg' },
  transito: { by: 'Fernando', lic: 'CC BY-SA 4.0', file: 'Sinagoga del Tránsito - Sala Oración.jpg' },
  habima: { by: 'xiquinhosilva', lic: 'CC BY 2.0', file: '110708-Tel-Aviv (16064921518).jpg' },
};
// the data lines of course.html (LPHOTO, UPHOTO, PHOTOS): the photos the lessons and unit cards use, with their size, crop and credit
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const LU = { CC0: '../publicdomain/zero/1.0', 'CC BY 2.0': 'by/2.0', 'CC BY 4.0': 'by/4.0', 'CC BY-SA 3.0': 'by-sa/3.0', 'CC BY-SA 4.0': 'by-sa/4.0' };
const webpSize = f => { // width and height from the file's own header (lossy and extended WebP)
  const b = fs.readFileSync(path.join(ROOT, f)), t = b.toString('latin1', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(f + ': unexpected WebP kind ' + t); };
export function courseLines() {
  const IMG = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/^const IMG=(.*);$/m)[1]), out = {};
  for (const k of [...new Set([...LESSON_PHOTO.flat(), ...QUIZ_PHOTO])]) {
    if (typeof k === 'number') { const { src, file, by, lic, lu, w, h, pos, fit, bg, sm, sw, sh } = IMG[k - 1]; out[k] = { src, file: file.replace(/^File:/, ''), by, lic, lu, w, h, pos, fit, bg, sm, sw, sh }; continue; }
    const e = EXTRA[k]; if (!e) throw new Error('no photo called ' + k);
    if (e.lic !== 'PD' && !LU[e.lic]) throw new Error(k + ': no licence address for ' + e.lic);
    const src = 'img/' + k + '.webp', sm = 'img/sm/' + k + '.webp', [w, h] = webpSize(src), [sw, sh] = webpSize(sm);
    out[k] = { src, file: e.file, by: e.by, lic: e.lic, lu: e.lic === 'PD' ? '' : 'https://creativecommons.org/licenses/' + LU[e.lic] + '/', w, h, pos: e.pos, fit: e.fit, bg: e.bg, sm, sw, sh };
  }
  return ['const LPHOTO=' + JSON.stringify(LESSON_PHOTO) + ';', 'const UPHOTO=' + JSON.stringify(QUIZ_PHOTO) + ';', 'const PHOTOS=' + JSON.stringify(out) + ';'];
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname && process.argv.includes('--update')) {
  const f = path.join(ROOT, 'course.html'); let s = fs.readFileSync(f, 'utf8');
  for (const l of courseLines()) { const start = l.slice(0, l.indexOf('=') + 1); s = s.replace(new RegExp('^' + start + '.*$', 'm'), () => l); }
  fs.writeFileSync(f, s); console.log('wrote LPHOTO, UPHOTO and PHOTOS in course.html');
}
