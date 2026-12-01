# חקוק באבן · Carved in Stone

A free Loafr Learn app: 3,200 years of Jewish history in the Land of Israel in 22 stops, 1208 BCE to today, with sources, scholarly debates and the main perspectives on the modern period. In 15 languages.

Static site, no build step, deployed with Cloudflare Pages from `main` (output directory `/`). Address: https://history.loafr.app/ (keep unlisted until the owner says it is ready).

- `strings.js`: every on-screen word, one table per language. To add a language, add a full block with the same keys; the language menu lists every block present.
- `course.html` + `course/<lang>.js`: the course (10 units of short lessons with sources, debates and quizzes). Each course file adds `STRINGS.<lang>.course`; languages listed in `COURSE_LANGS` have their own text, others see English with a note. In every question the first option is the right one; the page shuffles them. Course progress is in `localStorage` (`carved_course`).
- `index.html`: layout, data that is not text (years, inscriptions, photos), and the app code.
- Language pick order: `?lang=` → `loafr_lang` cookie → saved choice → browser → English.
- Progress (stops seen, last stop) is stored only in `localStorage` (`carved_progress`).
- `loafr-mobile.js` v1.0.0: copied unchanged from the studio (`shared/`), adds the phone full-screen button.
- `press/`: press kit and image credits.
