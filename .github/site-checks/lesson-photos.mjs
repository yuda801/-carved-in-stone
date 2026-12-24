// Which photo each course lesson's share image (og/lessons/<lang>/u<U>-l<L>.jpg) shows.
// A number is a tour stop (1-22): that stop's photo, description (strings alt) and credit. A name is one of the extra photos below,
// used where no stop fits the lesson; their files live with the template, in the project's cards/dark/lesson-photos/<name>.jpg.
export const LESSON_PHOTO = [
  ['land', 'amarna', 1, 1, 2],
  [2, 2, 3, 3, 4],
  [4, 5, 5, 5],
  ['issus', 6, 6, 'isaiah'],
  [7, 7, 8, 8, 9],
  [10, 11, 11, 'madaba'],
  [12, 12, 13, 13],
  [13, 14, 15, 15, 'pekiin', 14],
  [16, 17, 17, 'names', 18],
  [18, 19, 20, 21, 'skyline'],
];
// the photo on each unit quiz's share image (og/quizzes/<lang>/u<U>.jpg), same values
export const QUIZ_PHOTO = [1, 3, 5, 6, 9, 11, 12, 14, 16, 18];
const obj = (...t) => Object.fromEntries('en,he,ar,es,pt,fr,de,it,nl,ru,tr,id,ja,ko,zh'.split(',').map((l, i) => [l, t[i]]));
export const EXTRA = {
  land: { by: 'NASA', lic: 'PD', file: 'Palestine in 2003 NASA satellite image (cropped).jpeg', obj: obj('Satellite image', 'תצלום לוויין', 'صورة من القمر الصناعي', 'Imagen de satélite', 'Imagem de satélite', 'Image satellite', 'Satellitenbild', 'Immagine satellitare', 'Satellietfoto', 'Спутниковый снимок', 'Uydu görüntüsü', 'Citra satelit', '衛星画像', '위성 사진', '卫星图像') },
  amarna: { by: 'Osama Shukir Muhammed Amin FRCP(Glasg)', lic: 'CC BY-SA 4.0', file: 'One of the Amarna letters. A letter from Abdi-Heba of Jerusalem to the Egyptian Pharaoh Amenhotep III. 1st half of the 14th century BCE. From Tell el-Amarna, Egypt. Vorderasiatisches Museum, Berlin.jpg', obj: obj('Amarna letter', 'מכתב אל־עמארנה', 'رسالة من تل العمارنة', 'Carta de Amarna', 'Carta de Amarna', 'Lettre d’Amarna', 'Amarna-Brief', 'Lettera di Amarna', 'Amarnabrief', 'Амарнское письмо', 'Amarna mektubu', 'Surat Amarna', 'アマルナ文書', '아마르나 서신', '阿马尔纳书信') },
  issus: { pos: '14% 50%', by: 'Berthold Werner', lic: 'PD', file: 'Battle of Issus mosaic - Museo Archeologico Nazionale - Naples 2013-05-16 16-25-06 BW.jpg', obj: obj('Alexander Mosaic, Pompeii', 'פסיפס אלכסנדר, פומפיי', 'فسيفساء الإسكندر، بومبي', 'Mosaico de Alejandro, Pompeya', 'Mosaico de Alexandre, Pompeia', 'Mosaïque d’Alexandre, Pompéi', 'Alexandermosaik, Pompeji', 'Mosaico di Alessandro, Pompei', 'Alexandermozaïek, Pompeï', 'Мозаика с Александром, Помпеи', 'İskender Mozaiği, Pompei', 'Mosaik Aleksander, Pompeii', 'アレクサンドロス・モザイク、ポンペイ', '알렉산드로스 모자이크, 폼페이', '亚历山大马赛克，庞贝') },
  isaiah: { by: 'Ardon Bar Hama', lic: 'PD', file: 'Great Isaiah Scroll.jpg' /* a few columns of it */, obj: obj('Great Isaiah Scroll', 'מגילת ישעיהו השלמה', 'مخطوطة إشعياء الكبرى', 'Gran Rollo de Isaías', 'Grande Rolo de Isaías', 'Grand Rouleau d’Isaïe', 'Große Jesajarolle', 'Grande rotolo di Isaia', 'Grote Jesajarol', 'Большой свиток Исаии', 'Büyük Yeşaya Tomarı', 'Gulungan Besar Yesaya', '大イザヤ書巻', '대이사야 두루마리', '大以赛亚书卷') },
  madaba: { by: 'Verity Cridland', lic: 'CC BY 2.0', file: 'Jerusalem madaba Map.jpg', obj: obj('Jerusalem on the Madaba Map', 'ירושלים במפת מידבא', 'القدس في خريطة مادبا', 'Jerusalén en el mapa de Madaba', 'Jerusalém no mapa de Madaba', 'Jérusalem sur la carte de Madaba', 'Jerusalem auf der Madaba-Karte', 'Gerusalemme sulla mappa di Madaba', 'Jeruzalem op de kaart van Madaba', 'Иерусалим на карте из Мадабы', 'Madaba Haritası’nda Kudüs', 'Yerusalem di Peta Madaba', 'マダバ地図のエルサレム', '마다바 지도 속 예루살렘', '马达巴地图上的耶路撒冷') },
  pekiin: { by: 'Willem van de Poll / Nationaal Archief', lic: 'CC0', file: "Het dorp Peki'in in Opper Galilea. Interieur van de synagoge met ingemetselde st, Bestanddeelnr 255-3766.jpg", obj: obj('Peki\'in synagogue', 'בית הכנסת בפקיעין', 'كنيس البقيعة', 'Sinagoga de Peki\'in', 'Sinagoga de Peki\'in', 'Synagogue de Peki’in', 'Synagoge von Peki\'in', 'Sinagoga di Peki\'in', 'Synagoge van Peki\'in', 'Синагога в Пкиине', 'Peki\'in Sinagogu', 'Sinagoge Peki\'in', 'ペキイーンのシナゴーグ', '페키인 회당', '佩基因会堂') },
  names: { by: 'Ehud Amir', lic: 'CC BY-SA 4.0', file: 'ספר השמות ביד ושם 01.jpg', obj: obj('Book of Names, Yad Vashem', 'ספר השמות, יד ושם', 'كتاب الأسماء، ياد فاشيم', 'Libro de los Nombres, Yad Vashem', 'Livro dos Nomes, Yad Vashem', 'Livre des Noms, Yad Vashem', 'Buch der Namen, Yad Vashem', 'Libro dei Nomi, Yad Vashem', 'Boek van de Namen, Yad Vashem', 'Книга Имён, Яд Вашем', 'İsimler Kitabı, Yad Vashem', 'Buku Nama-Nama, Yad Vashem', '名前の書、ヤド・ヴァシェム', '이름의 책, 야드 바셈', '姓名之书，犹太大屠杀纪念馆') },
  skyline: { by: 'Ynhockey', lic: 'CC BY-SA 4.0', file: 'Tel Aviv Skyline 03.jpg', obj: obj('Tel Aviv', 'תל אביב', 'تل أبيب', 'Tel Aviv', 'Tel Aviv', 'Tel Aviv', 'Tel Aviv', 'Tel Aviv', 'Tel Aviv', 'Тель-Авив', 'Tel Aviv', 'Tel Aviv', 'テルアビブ', '텔아비브', '特拉维夫') },
};
