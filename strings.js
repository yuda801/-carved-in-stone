// All on-screen text of the app, one table per language (STUDIO.md, Loafr Learn rule 8).
// Each language lives in strings/<lang>.js and sets STRINGS.<lang>, so a visitor downloads only the language they read.
// ui = interface, st[i] = stop i (deb = where scholars disagree, persp = perspectives, cw = content note),
// alt[i] = photo description, src[i] = sources [label, url or "" for a book], q = questions and evidence.
// To add a language: add strings/<lang>.js with the same keys as strings/en.js, and its native name to LANG_NAMES (menu order).
const STRINGS={};
const LANG_NAMES={"en":"English","ar":"العربية","ru":"Русский","es":"Español","pt":"Português","de":"Deutsch","fr":"Français","tr":"Türkçe","id":"Bahasa Indonesia","ja":"日本語","ko":"한국어","zh":"简体中文","it":"Italiano","nl":"Nederlands","he":"עברית"};
const SV=29; // bump when any strings/*.js changes, to refresh caches
const CV=65; // bump when course/*.js changes (used by course.html, and by the tour to save the course for offline reading)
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
// Start fetching the reader's language as soon as this file runs (it is loaded in <head>), same order as the pages:
// ?lang= → loafr_lang cookie → saved choice → browser → English. The pages' own pickLang() reuses this request.
(function(){if(typeof document==="undefined")return;const ok=l=>{l=(l||"").slice(0,2).toLowerCase();if(l==="iw")l="he";return LANG_NAMES[l]?l:null};let l=null;
  try{l=ok(new URLSearchParams(location.search).get("lang"))||ok((document.cookie.match(/(?:^|;\s*)loafr_lang=([a-zA-Z-]+)/)||[])[1])||ok(localStorage.getItem("lang"))}catch(e){}
  if(!l)for(const b of (navigator.languages||[navigator.language])){if((l=ok(b)))break}
  l=l||"en";needLang(l).catch(()=>{});
  // the fonts the first screen is drawn with, fetched now instead of after the styles are read
  const F={he:["Heebo-400-hebrew","FrankRuhlLibre-400-hebrew","Heebo-400-basic"],ar:["NotoSansArabic-400-arabic","NotoNaskhArabic-400-arabic"],ja:[],ko:[],zh:[],ru:["Heebo-400-basic"]}[l]||["Heebo-400-latin","FrankRuhlLibre-400-latin","Heebo-400-basic"];
  for(const f of F){const p=document.createElement("link");p.rel="preload";p.as="font";p.type="font/woff2";p.crossOrigin="anonymous";p.href="fonts/"+f+".woff2";document.head.appendChild(p)}
  if(/course/.test(location.pathname)){const p=document.createElement("link");p.rel="preload";p.as="script";p.href="course/"+l+".js?v="+CV;document.head.appendChild(p)}})();
// Glossary (STRINGS.<lang>.gloss = [[term, explanation, [forms]]], in strings/<lang>.js): the first time a term appears
// in a stop or lesson it becomes a button that opens a short explanation (#gpop). In a form, each * stands for up to five more
// letters (inflected endings); a form that starts with / is a regular expression. Hebrew and Arabic words may carry one-letter prefixes (ו, ה, ב… / و, ب, ل…), which stay outside the button.
function glossRe(l){const c=glossRe.c;if(c.has(l))return c.get(l);const G=STRINGS[l]&&STRINGS[l].gloss;let re=null;
  if(G&&G.length){const alts=[];G.forEach(([t,,f],i)=>(f||[t]).forEach((x,k)=>alts.push([x,`g${i}_${k}`])));
    alts.sort((a,b)=>b[0].length-a[0].length);
    const body=alts.map(([x,n])=>`(?<${n}>${x[0]==="/"?x.slice(1):x.replace(/[.*+?^${}()|[\]\\]/g,m=>m==="*"?m:"\\"+m).replace(/\*/g,"\\p{L}{0,5}")})`).join("|");
    const pre=l==="he"?"(?<![\\p{L}\\p{M}])[ובלמשכה]{0,3}":l==="ar"?"(?<![\\p{L}\\p{M}])(?:[وفبلك]|ال){0,2}":/^(ja|zh)$/.test(l)?"":l==="ko"?"(?<![\\p{L}])":"(?<![\\p{L}\\p{M}\\p{N}])";
    const post=/^(ja|zh|ko)$/.test(l)?"":"(?![\\p{L}\\p{M}])";
    re=new RegExp(pre+"(?:"+body+")"+post,l==="en"?"gu":"giu")}
  c.set(l,re);return re}
glossRe.c=new Map();
// h = text that is already HTML-escaped (no tags); seen = Set of terms already marked in this stop or lesson
function glossify(h,l,seen){const re=glossRe(l);if(!re)return h;
  return h.replace(re,(...a)=>{const g=a[a.length-1],m=a[0],k=Object.keys(g).find(n=>g[n]!=null),i=+k.slice(1,k.indexOf("_"));
    if(seen.has(i))return m;seen.add(i);const w=g[k];
    return m.slice(0,m.length-w.length)+`<button type="button" class="gt" data-gl="${l}" data-gi="${i}" aria-expanded="false" aria-controls="gpop">${w}</button>`})
    // a prefix or punctuation mark that touches the button must not land on another line (.gw)
    .replace(/([\p{L}\p{M}]*)(<button type="button" class="gt"[^>]*>[^<]*<\/button>)([.,;:!?…)»”״،؛؟]*)/gu,(m,a,b,c)=>{const k=/^(he|ar)$/.test(l)?a:"";
      return k||c?`${k?"":a}<span class="gw">${k}${b}${c}</span>`:m})}
function glossClose(focus){const p=document.getElementById("gpop");if(!p||p.hidden)return;p.hidden=true;
  const b=document.querySelector('button.gt[aria-expanded="true"]');if(b){b.setAttribute("aria-expanded","false");b.removeAttribute("aria-describedby");if(focus)b.focus()}}
function glossOpen(b){glossClose();const l=b.dataset.gl,S=STRINGS[l],e=S&&S.gloss&&S.gloss[+b.dataset.gi];if(!e)return;
  let p=document.getElementById("gpop");if(!p){p=document.createElement("div");p.id="gpop";p.className="gpop";p.setAttribute("role","note");document.body.appendChild(p)}
  const x=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
  p.lang=l;p.dir=S.ui.dir;p.innerHTML=`<b>${x(e[0])}</b> ${x(e[1])}`+(/course/.test(location.pathname)&&location.hash==="#glossary"?"":` <a href="course.html?lang=${l}#glossary">${x(S.ui.glossAll||STRINGS.en.ui.glossAll)}</a>`);
  p.hidden=false;b.setAttribute("aria-expanded","true");b.setAttribute("aria-describedby","gpop");
  const r=b.getBoundingClientRect(),w=p.offsetWidth,vw=document.documentElement.clientWidth;
  let left=S.ui.dir==="rtl"?r.right-w:r.left;left=Math.max(8,Math.min(left,vw-w-8));
  p.style.left=(left+scrollX)+"px";p.style.top=(r.bottom+scrollY+6)+"px"}
if(typeof document!=="undefined"){
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button.gt");
    if(b){e.preventDefault();e.stopPropagation();if(b.getAttribute("aria-expanded")==="true")glossClose();else glossOpen(b);return}
    const p=document.getElementById("gpop");if(p&&!p.hidden&&!p.contains(e.target))glossClose()},true);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")glossClose(true)});
  addEventListener("resize",()=>glossClose());addEventListener("hashchange",()=>glossClose())}
