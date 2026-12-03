// All on-screen text of the app, one table per language (STUDIO.md, Loafr Learn rule 8).
// Each language lives in strings/<lang>.js and sets STRINGS.<lang>, so a visitor downloads only the language they read.
// ui = interface, st[i] = stop i (deb = where scholars disagree, persp = perspectives, cw = content note),
// alt[i] = photo description, src[i] = sources [label, url or "" for a book], q = questions and evidence.
// To add a language: add strings/<lang>.js with the same keys as strings/en.js, and its native name to LANG_NAMES (menu order).
const STRINGS={};
const LANG_NAMES={"en":"English","ar":"العربية","ru":"Русский","es":"Español","pt":"Português","de":"Deutsch","fr":"Français","tr":"Türkçe","id":"Bahasa Indonesia","ja":"日本語","ko":"한국어","zh":"简体中文","it":"Italiano","nl":"Nederlands","he":"עברית"};
const SV=7; // bump when any strings/*.js changes, to refresh caches
// needLang("he","en") → Promise that resolves once those languages are in STRINGS (each file is fetched once)
function needLang(...ls){
  return Promise.all([...new Set(ls)].map(l=>STRINGS[l]?null:(needLang.p[l]||(needLang.p[l]=new Promise((ok,no)=>{
    const s=document.createElement("script");s.src="strings/"+l+".js?v="+SV;
    s.onload=()=>STRINGS[l]?ok():no(new Error(l));
    s.onerror=()=>{delete needLang.p[l];s.remove();no(new Error(l))};
    document.head.appendChild(s)})))))}
needLang.p={};
