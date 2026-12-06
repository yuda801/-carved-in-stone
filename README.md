# חקוק באבן · Carved in Stone

A free Loafr Learn app: 3,200 years of Jewish history in the Land of Israel in 22 stops, 1208 BCE to today, with sources, scholarly debates and the main perspectives on the modern period. In 15 languages.

Static site, no build step, deployed with Cloudflare Pages from `main` (output directory `/`). Address: https://history.loafr.app/ (keep unlisted until the owner says it is ready).

- `strings.js` + `strings/<lang>.js`: every on-screen word, one file per language (a visitor downloads only theirs). To add a language, add `strings/<lang>.js` with the same keys as `strings/en.js` and its name to `LANG_NAMES` in `strings.js`.
- `course.html` + `course/<lang>.js`: the course (10 units of short lessons with sources, debates and quizzes). Each course file adds `STRINGS.<lang>.course`; languages listed in `COURSE_LANGS` have their own text, others see English with a note. In every question the first option is the right one; the page shuffles them. Course progress is in `localStorage` (`carved_course`).
- `index.html`: layout, data that is not text (years, inscriptions, photos), and the app code.
- Language pick order: `?lang=` → `loafr_lang` cookie → saved choice → browser → English.
- Progress (stops seen, last stop) is stored only in `localStorage` (`carved_progress`).
- `loafr-mobile.js` v1.0.0: copied unchanged from the studio (`shared/`), adds the phone full-screen button.
- `press/`: press kit and image credits.
- `sw.js`: offline mode. Pages are network first (last copy when offline); other files from this site are served from the cache and refreshed in the background. After loading, each page asks it to save the reader's language, the course text, the light photos and fonts. Bump `CACHE` in `sw.js` to drop everything saved. `_headers` keeps `sw.js` itself uncached so updates reach readers.
- `manifest/<lang>.webmanifest`: home-screen app (installable, own icon, standalone). Pages point the manifest link at the reader's language (`appLang()` in `strings.js`), so the installed app is named and opens in that language. Regenerate from `ui.brand` / `ui.courseCta` when those change.
- `.github/site-checks/` + `.github/workflows/site-checks.yml`: automatic checks on every pull request (languages in step with English, files exist, phone layout, accessibility, contrast, new source links) and a weekly check of all source links. See `.github/site-checks/README.md`.
- `functions/_middleware.js` + `functions/_meta.js` + `_routes.json`: link previews in the reader's language. For `/` and `/course.html` with `?lang=xx`, a Cloudflare Pages Function rewrites the title, description, `og:*` and canonical (crawlers don't run the page's script). `_meta.js` is generated from `ui.pageTitle`/`ui.lead` and the course's `pageTitle`/`lead`: run `node .github/site-checks/og-meta.mjs` after changing them (`data.mjs` fails otherwise). Each language also gets its own share image `og/<lang>.jpg` (English keeps `og.jpg`), rendered from that language's `ui.eyebrow`, `ui.brand`, `ui.h1`, `ui.ticks` and `ui.stats`; re-render them if those change (bump `?v=` in the function).
