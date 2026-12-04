// All on-screen text of the app, one table per language (STUDIO.md, Loafr Learn rule 8).
// Each language lives in strings/<lang>.js and sets STRINGS.<lang>, so a visitor downloads only the language they read.
// ui = interface, st[i] = stop i (deb = where scholars disagree, persp = perspectives, cw = content note),
// alt[i] = photo description, src[i] = sources [label, url or "" for a book], q = questions and evidence.
// To add a language: add strings/<lang>.js with the same keys as strings/en.js, and its native name to LANG_NAMES (menu order).
const STRINGS={};
const LANG_NAMES={"en":"English","ar":"العربية","ru":"Русский","es":"Español","pt":"Português","de":"Deutsch","fr":"Français","tr":"Türkçe","id":"Bahasa Indonesia","ja":"日本語","ko":"한국어","zh":"简体中文","it":"Italiano","nl":"Nederlands","he":"עברית"};
const SV=8; // bump when any strings/*.js changes, to refresh caches
const CV=29; // bump when course/*.js changes (used by course.html, and by the tour to save the course for offline reading)
// needLang("he","en") → Promise that resolves once those languages are in STRINGS (each file is fetched once)
function needLang(...ls){
  return Promise.all([...new Set(ls)].map(l=>STRINGS[l]?null:(needLang.p[l]||(needLang.p[l]=new Promise((ok,no)=>{
    const s=document.createElement("script");s.src="strings/"+l+".js?v="+SV;
    s.onload=()=>STRINGS[l]?ok():no(new Error(l));
    s.onerror=()=>{delete needLang.p[l];s.remove();no(new Error(l))};
    document.head.appendChild(s)})))))}
needLang.p={};
// Offline mode (sw.js): register the service worker, then ask it to save these files ahead.
// Photos are skipped when the reader has asked their browser to save data.
function keepOffline(urls){
  if(!("serviceWorker" in navigator)||location.protocol!=="https:"&&location.hostname!=="localhost")return;
  const save=navigator.connection&&navigator.connection.saveData;
  navigator.serviceWorker.register("sw.js").then(()=>navigator.serviceWorker.ready).then(r=>{
    if(r.active)r.active.postMessage({warm:urls.filter(u=>!(save&&/^img\//.test(u))),arabic:document.documentElement.lang==="ar"})}).catch(()=>{})}
// Home-screen app (manifest/<lang>.webmanifest): the installed app gets the reader's language for its name and start page
function appLang(l){const m=document.getElementById("manifest"),t=document.getElementById("appTitle");
  if(m)m.href="manifest/"+l+".webmanifest";if(t&&STRINGS[l])t.content=STRINGS[l].ui.brand}
// Accessibility helpers shared by both pages
function a11yChrome(u){const a=u.a11y||STRINGS.en.ui.a11y;
  const sk=document.getElementById("skip");if(sk)sk.textContent=a.skip;
  const lg=document.querySelector("nav.legal");if(lg)lg.setAttribute("aria-label",a.legal);
  const r=document.getElementById("ruler");if(r){r.setAttribute("role","group");r.setAttribute("aria-label",a.timeline)}
  document.querySelectorAll(".brand span").forEach(s=>s.setAttribute("aria-hidden","true"))}
// Source titles stay English: mark them as English on pages in a non-Latin script so screen readers switch voice
const latinOnly=t=>!/[^\u0000-\u024F\u1E00-\u1EFF\u2000-\u206F\u20A0-\u20CF]/.test(t);
function srcLang(t){return ["he","ar","ru","ja","ko","zh"].includes(document.documentElement.lang)&&latinOnly(t)?' lang="en" dir="ltr"':""}
