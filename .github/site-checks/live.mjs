// The live site's saved progress (functions/api/progress.js on Cloudflare Pages). Runs weekly and on demand, not on pull requests
// (a pull request isn't live yet). Without a sign-in the function should answer 401 "signed_out": that means it runs and its
// Workers KV binding PROGRESS is there. 503 "not_configured" means the binding is missing, so learners see no "Save your progress".
// Run: node .github/site-checks/live.mjs   (SITE=https://… to check another address, e.g. a preview)
const SITE = (process.env.SITE || 'https://history.loafr.app').replace(/\/$/, '');
const problems = [];
async function get(path, init) {
  for (let i = 0; i < 3; i++) {
    try { return await fetch(SITE + path, { redirect: 'manual', ...init }); }
    catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 5000)); }
  }
}
try {
  const r = await get('/api/progress', { headers: { accept: 'application/json' } });
  const j = await r.json().catch(() => null), e = j && j.error;
  if (r.status === 503 && e === 'not_configured') problems.push('/api/progress: the Workers KV binding PROGRESS is missing on the Pages project "history" (Settings → Bindings), so saving progress is off');
  else if (r.status !== 401 || e !== 'signed_out') problems.push(`/api/progress without a sign-in: expected 401 signed_out, got ${r.status} ${JSON.stringify(j)}`);
  if (r.headers.get('cache-control') !== 'no-store') problems.push('/api/progress should be sent with cache-control: no-store');
  const w = await get('/api/progress', { method: 'PUT', headers: { origin: 'https://example.com', 'content-type': 'application/json' }, body: '{}' });
  if (r.status === 401 && w.status !== 403) problems.push(`/api/progress should refuse a write from another site (403), got ${w.status}`);
  // the other ways in: no account means no reading, writing or deleting anyone's copy; unknown methods refused
  if (r.status === 401) {
    const d = await get('/api/progress', { method: 'DELETE' });
    if (d.status !== 401) problems.push(`/api/progress DELETE without a sign-in should get 401, got ${d.status}`);
    const p = await get('/api/progress', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: 1, data: { course: {}, tour: {} } }) });
    if (p.status !== 401) problems.push(`/api/progress PUT without a sign-in should get 401, got ${p.status}`);
    const fake = await get('/api/progress', { headers: { cookie: 'loafr_session=not-a-real-session' } });
    if (fake.status !== 401) problems.push(`/api/progress with a made-up session should get 401 (the account service must reject it), got ${fake.status}`);
    const x = await get('/api/progress', { method: 'POST', body: '{}' });
    if (x.status !== 405) problems.push(`/api/progress POST should get 405, got ${x.status}`);
  }
  const s = await get('/sync.js'), sj = s.ok ? await s.text() : '';
  if (!sj.includes('CarvedSync')) problems.push(`/sync.js should be served, got ${s.status}`);
  else if (!sj.includes('ago:')) problems.push('/sync.js is an old copy (no "saved 2 minutes ago")');
  // the pages that show saving are the current ones: offers and "saved" lines on the tour end and the final exam result
  for (const [path, marks] of [['/', ['id="syncBox"', 'id="syncEnd"', 'function endSync', 'id="acct"']], ['/course', ['id="syncBox"', 'function finalSync', 'function finalSave', 'id="acct"']]]) {
    const pg = await get(path, { redirect: 'follow' }), html = pg.ok ? await pg.text() : '';
    if (!pg.ok) { problems.push(`${path} should load, got ${pg.status}`); continue; }
    const miss = marks.filter(m => !html.includes(m));
    if (miss.length) problems.push(`${path} is missing ${miss.join(', ')} (an old copy is live?)`);
    const v = (html.match(/sync\.js\?v=\d+/) || [])[0];
    if (!v) problems.push(`${path} should load sync.js`);
    else { const r2 = await get('/' + v); if (!r2.ok) problems.push(`${path} loads /${v}, which answers ${r2.status}`); }
  }
} catch (e) { problems.push(`${SITE} could not be reached: ${e.message}`); }
if (problems.length) { console.log(`✗ live site ${SITE}: ${problems.length} problem(s):`); for (const p of problems) console.log((process.env.GITHUB_ACTIONS ? '::error::' : '  ') + p); process.exit(1); }
console.log(`✓ live site ${SITE}: saved progress is on (the function answers, its storage is bound, and nobody can read, write or delete without a real sign-in)`);
