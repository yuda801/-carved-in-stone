# Site checks

Run on every pull request and push to `main` by `.github/workflows/site-checks.yml`:

- `data.mjs`: every language in `strings/` and `course/` has the same structure and links as English; every file the pages, the offline service worker and the app manifests refer to exists; script versions match `sw.js`.
- `daily.mjs` and `learn.mjs`: generators for `press/daily.json` and for the question pages, `sitemap.xml` and `robots.txt`. `data.mjs` fails when their output is out of date, a description is over 160 characters, or a translation's figures differ from English.
- `browser.mjs`: all 15 languages × tour, course, unit, lesson, quiz and a question page, on a 320px phone and a Pixel 7 (light and dark): no script errors or missing files, no sideways scrolling, nothing sticking out, no input under 16px (iPhone zoom), tap targets at least 40px, axe-core accessibility rules, and text contrast measured directly (4.5:1, 3:1 for large text).
- `phone360.mjs`: every screen at 360 px in all 15 languages (every lesson and quiz, the exam, the certificate as a guest, without Plus and with Plus, the account menu): nothing cut off or sticking out, and Hebrew and Arabic right to left. About half a minute.
- `sound.mjs`: the course's feedback sounds: right and wrong differ, the off switch works and is remembered, leaving the window stops them, and questions from lessons with a content note stay silent.
- `press.mjs` (not a check): remakes the press kit screenshots.
- `sync.mjs`: saved progress end to end with the Loafr Account mocked: the Pages Function `functions/api/progress.js` on its own (guests, account service down, kept shapes, size/origin limits, delete), then two devices in a real browser using that function with an in-memory KV (sign in from the course and the tour, merge both ways, a later change, a failed save and its notice, Start over, sign out, Delete my account). Runs as its own job ("sync"), so it runs even when the browser job fails.
- `live.mjs` (Mondays and on demand: Actions → Site checks → Run workflow): the live site's saved progress. `/api/progress` without a sign-in must answer 401; 503 means the Workers KV binding `PROGRESS` is missing on the Pages project, so "Save your progress" is hidden. Also checks it refuses writes from other sites; that reading, saving and deleting without a sign-in, or with a made-up session cookie, get 401; that other methods get 405; and that `sync.js` is served.
- `links.mjs`: source links answer. On a pull request only the links it adds are checked; every Monday all links are checked. A 404/410 or a vanished site fails; 401/403/429/5xx are listed as "could not confirm" (often bot protection).

Run locally from the repository root: `cd .github/site-checks && npm install && npx playwright install chromium && cd ../.. && node .github/site-checks/data.mjs && node .github/site-checks/browser.mjs && node .github/site-checks/sync.mjs` (`LANGS=he,en` to narrow).
