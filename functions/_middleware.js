// Link previews in the reader's language. Social crawlers don't run the page's script, so a shared
// https://history.loafr.app/?lang=fr link would otherwise show the English title and description.
// For / and /course.html with a known ?lang= (and / with ?stop=N for one stop, /course with ?lesson=U-L for one lesson, ?quiz=U for a quiz, ?exam=1 for the final exam), rewrite <html lang/dir>, <title>, description, og:* (image og/<lang>.jpg) and canonical.
// /certificate?lang=fr (the certificate screen, course.html under its own address) gets the certificate's own title, text and image.
// Only those paths reach this function (see _routes.json); on any error the page is served unchanged.
import { META } from './_meta.js';
const SITE = 'https://history.loafr.app';
export async function onRequest(ctx) {
  const cert = new URL(ctx.request.url).pathname === '/certificate';
  // ask for the course page directly, so /certificate doesn't depend on _redirects being applied behind a Function
  const res = cert ? await ctx.env.ASSETS.fetch(new Request(new URL('/course', ctx.request.url), ctx.request)) : await ctx.next();
  try {
    const url = new URL(ctx.request.url), lang = url.searchParams.get('lang'), m = lang && META[lang];
    if (!m || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    const course = /^\/course(\.html)?$/.test(url.pathname);
    // ?stop=N (1–22) on the tour: that stop's title, text and image (og/stops/<lang>/s<N>.jpg)
    const n = +url.searchParams.get('stop'), stop = !course && !cert && n >= 1 && n <= m.stops.length ? n : 0;
    // ?lesson=U-L on the course: that lesson's title, text and image (og/lessons/<lang>/u<U>-l<L>.jpg)
    const lm = course && /^(\d+)-(\d+)$/.exec(url.searchParams.get('lesson') || ''), ls = lm && (m.lessons[lm[1] - 1] || [])[lm[2] - 1];
    // ?quiz=U (a shared quiz result; image og/quizzes/<lang>/u<U>.jpg) and ?exam=1 (the final exam) on the course
    const qn = course && !ls ? +url.searchParams.get('quiz') : 0, qz = qn >= 1 && m.quizzes[qn - 1], ex = course && !ls && !qz && url.searchParams.get('exam') === '1';
    const [title, desc] = cert ? m.cert : stop ? m.stops[n - 1] : ls ? ls : qz ? qz : ex ? m.exam : course ? m.course : m.home;
    const page = SITE + (cert ? '/certificate' : course ? '/course' : '/') + '?lang=' + lang + (stop ? '&stop=' + stop : '') + (ls ? '&lesson=' + lm[1] + '-' + lm[2] : '') + (qz ? '&quiz=' + qn : '') + (ex ? '&exam=1' : '');
    const image = stop ? SITE + '/og/stops/' + lang + '/s' + stop + '.jpg?v=1' : ls ? SITE + '/og/lessons/' + lang + '/u' + +lm[1] + '-l' + +lm[2] + '.jpg?v=2' : qz ? SITE + '/og/quizzes/' + lang + '/u' + qn + '.jpg?v=1' : ex ? SITE + '/og/exam/' + lang + '.jpg?v=1' : cert ? SITE + '/og/cert/' + lang + '.jpg?v=1' : lang === 'en' ? SITE + '/og.jpg?v=2' : SITE + '/og/' + lang + '.jpg?v=1';
    const set = v => ({ element(e) { e.setAttribute('content', v); } });
    return new HTMLRewriter()
      .on('html', { element(e) { e.setAttribute('lang', lang); e.setAttribute('dir', m.dir); } })
      .on('title', { element(e) { e.setInnerContent(title); } })
      .on('meta[name="description"]', set(desc))
      .on('meta[property="og:title"]', set(title))
      .on('meta[property="og:description"]', set(desc))
      .on('meta[property="og:url"]', set(page))
      .on('meta[property="og:image"]', set(image))
      .on('meta[property="og:type"]', { element(e) { e.after(`<meta property="og:locale" content="${m.locale}">`, { html: true }); } })
      .on('link[rel="canonical"]', { element(e) { e.setAttribute('href', page); } })
      .transform(res);
  } catch (e) { return res; }
}
