// Link previews in the reader's language. Social crawlers don't run the page's script, so a shared
// https://history.loafr.app/?lang=fr link would otherwise show the English title and description.
// For / and /course.html with a known ?lang=, rewrite <html lang/dir>, <title>, description, og:* (image og/<lang>.jpg) and canonical.
// Only those two paths reach this function (see _routes.json); on any error the page is served unchanged.
import { META } from './_meta.js';
const SITE = 'https://history.loafr.app';
export async function onRequest(ctx) {
  const res = await ctx.next();
  try {
    const url = new URL(ctx.request.url), lang = url.searchParams.get('lang'), m = lang && META[lang];
    if (!m || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    const course = /^\/course(\.html)?$/.test(url.pathname);
    const [title, desc] = course ? m.course : m.home;
    const page = SITE + (course ? '/course.html' : '/') + '?lang=' + lang;
    const set = v => ({ element(e) { e.setAttribute('content', v); } });
    return new HTMLRewriter()
      .on('html', { element(e) { e.setAttribute('lang', lang); e.setAttribute('dir', m.dir); } })
      .on('title', { element(e) { e.setInnerContent(title); } })
      .on('meta[name="description"]', set(desc))
      .on('meta[property="og:title"]', set(title))
      .on('meta[property="og:description"]', set(desc))
      .on('meta[property="og:url"]', set(page))
      .on('meta[property="og:image"]', set(lang === 'en' ? SITE + '/og.jpg?v=2' : SITE + '/og/' + lang + '.jpg?v=1'))
      .on('meta[property="og:type"]', { element(e) { e.after(`<meta property="og:locale" content="${m.locale}">`, { html: true }); } })
      .on('link[rel="canonical"]', { element(e) { e.setAttribute('href', page); } })
      .transform(res);
  } catch (e) { return res; }
}
