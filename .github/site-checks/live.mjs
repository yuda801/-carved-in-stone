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
  const s = await get('/sync.js');
  if (!s.ok || !(await s.text()).includes('CarvedSync')) problems.push(`/sync.js should be served, got ${s.status}`);
} catch (e) { problems.push(`${SITE} could not be reached: ${e.message}`); }
if (problems.length) { console.log(`✗ live site ${SITE}: ${problems.length} problem(s):`); for (const p of problems) console.log((process.env.GITHUB_ACTIONS ? '::error::' : '  ') + p); process.exit(1); }
console.log(`✓ live site ${SITE}: saved progress is on (the function answers and its storage is bound)`);
