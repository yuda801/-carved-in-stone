// Tells screen readers that a link opens in a new tab (the visible cue is only an arrow).
(function(){
const NT={he:"נפתח בלשונית חדשה",en:"opens in a new tab",ar:"يُفتح في علامة تبويب جديدة",es:"se abre en una pestaña nueva",pt:"abre em uma nova aba",fr:"s’ouvre dans un nouvel onglet",de:"öffnet in einem neuen Tab",it:"si apre in una nuova scheda",nl:"opent in een nieuw tabblad",ru:"откроется в новой вкладке",tr:"yeni sekmede açılır",id:"terbuka di tab baru",ja:"新しいタブで開きます",ko:"새 탭에서 열립니다",zh:"在新标签页中打开"};
const st=document.createElement("style");st.textContent=".nt-vh{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}";document.head.appendChild(st);
function tag(root){const pl=(document.documentElement.lang||"en").slice(0,2),l=NT[pl]||NT.en,pd=document.documentElement.dir||"ltr";
  (root.querySelectorAll?root:document).querySelectorAll('a[target="_blank"]').forEach(a=>{let s=a.querySelector(":scope>.nt-vh");
    if(!s){s=document.createElement("span");s.className="nt-vh";a.appendChild(s)}
    const t=" ("+l+")";if(s.textContent!==t)s.textContent=t;
    // the note is in the page language even inside a Latin source title marked lang="en" dir="ltr"
    if(s.lang!==pl){s.lang=pl;s.dir=pd}})}
let q=0;new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;tag(document)})}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["lang"]});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>tag(document));else tag(document);
})();
