// Source links: every https link in strings/*.js and course/*.js must still answer.
// Fails on a page that is gone (404/410) or a site that no longer exists; only warns on 401/403/429/5xx
// and timeouts, which are usually bot protection or a short outage.
// ONLY_NEW=<git ref>: check only links not present at that ref (used on pull requests).
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const files = ['strings', 'course'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).map(f => `${d}/${f}`));
const urlsIn = t => [...t.matchAll(/https?:\/\/[^\s"'`<>\\]+/g)].map(m => m[0].replace(/[.,;)]+$/, ''));
let urls = [...new Set(files.flatMap(f => urlsIn(fs.readFileSync(path.join(ROOT, f), 'utf8'))))];
if (process.env.ONLY_NEW) {
  const old = new Set(files.flatMap(f => { try { return urlsIn(execSync(`git show ${process.env.ONLY_NEW}:${f}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 })); } catch { return []; } }));
  urls = urls.filter(u => !old.has(u));
}
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 link-check';
async function check(u) {
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': UA, accept: 'text/html,application/pdf,*/*' }, signal: AbortSignal.timeout(25000) });
      r.body?.cancel();
      if ([404, 410].includes(r.status)) return ['broken', r.status];
      if (r.ok) return ['ok', r.status, r.url];
      if (t === 2) return ['warn', r.status];
    } catch (e) {
      const code = e.cause?.code || e.name;
      if (['ENOTFOUND', 'EAI_NONAME'].includes(code)) return ['broken', 'site not found'];
      if (t === 2) return ['warn', code];
    }
    await new Promise(ok => setTimeout(ok, 3000 * (t + 1)));
  }
}
const res = []; const queue = [...urls];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) { const u = queue.shift(); res.push([u, ...(await check(u))]); } }));
const broken = res.filter(r => r[1] === 'broken'), warn = res.filter(r => r[1] === 'warn');
// moved: the link works but lands on another page (ignoring http→https, www, and a trailing slash); worth updating, not a failure
const norm = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const moved = res.filter(r => r[1] === 'ok' && r[3] && norm(r[3]) !== norm(r[0]));
const where = u => files.filter(f => fs.readFileSync(path.join(ROOT, f), 'utf8').includes(u)).join(', ');
let md = `### Source links\n\n${urls.length} checked: ${broken.length} broken, ${warn.length} could not be confirmed.\n`;
if (broken.length) md += `\n**Broken**\n\n${broken.map(([u, , s]) => `- ${u} (${s}) in ${where(u)}`).join('\n')}\n`;
if (moved.length) md += `\n**Moved** (still works; consider using the new address)\n\n${moved.map(([u, , , to]) => `- ${u} → ${to}`).join('\n')}\n`;
if (warn.length) md += `\n**Could not confirm** (often bot protection; check by hand)\n\n${warn.map(([u, , s]) => `- ${u} (${s})`).join('\n')}\n`;
console.log(md); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
process.exit(broken.length ? 1 : 0);
