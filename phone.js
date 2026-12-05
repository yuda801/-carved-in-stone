/* Phone layer, shared by index.html and course.html.
   1) The sticky header tucks away while reading down (the time ruler stays) and returns on the way up.
   2) On touch screens the whole ruler is a scrubber: tap or drag along it to jump between stops. */
(function () {
  'use strict';
  var root = document.documentElement, bar = document.querySelector('.bar');
  if (!bar) return;
  var small = matchMedia('(max-width:760px),(max-height:500px)');
  var ruler = document.getElementById('ruler');
  var hid = false, last = scrollY, scrubbing = false;

  function measure() {
    var keep = ruler ? ruler.offsetHeight + 10 : 0;
    root.style.setProperty('--bar-shift', Math.max(0, bar.offsetHeight - keep) + 'px');
    root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
    root.style.setProperty('--bar-min', (ruler ? keep : 0) + 'px');
  }
  function set(h) { if (h === hid) return; hid = h; root.classList.toggle('bar-hid', h); }
  addEventListener('scroll', function () {
    var y = scrollY, d = y - last;
    if (!small.matches || y < bar.offsetHeight) { set(false); last = y; return; }
    if (scrubbing || Date.now() < hold || Math.abs(d) < 8) { if (Date.now() < hold) last = y; return; }
    set(d > 0); last = y;
  }, { passive: true });
  bar.addEventListener('focusin', function () { if (Date.now() > hold) set(false); });
  // jumps to a stop (ruler, "see stop" buttons) scroll on their own: keep the header tucked so it doesn't cover the stop
  var hold = 0;
  function tuck() { if (!small.matches) return; hold = Date.now() + 2500; set(true); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-go],#ruler')) tuck(); }, true);
  // stops off screen skip layout until needed (index.html); before any jump, lay them all out so it lands exactly
  function full() { root.classList.add('full'); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href*="#"],[data-go],#ruler')) full(); }, true);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(bar);
  addEventListener('resize', measure);
  measure();

  if (!ruler || !matchMedia('(pointer:coarse)').matches) return;
  var tip = document.createElement('div'), cur = -1, moved = false, x0 = 0, pd = 0;
  tip.className = 'scrub-tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true');
  function dots() { return [].slice.call(ruler.querySelectorAll('.dot')); }
  function nearest(x) {
    var ds = dots(), best = -1, bd = 1e9;
    ds.forEach(function (d, i) { var b = d.getBoundingClientRect(), dd = Math.abs(b.left + b.width / 2 - x); if (dd < bd) { bd = dd; best = i; } });
    return best;
  }
  function show(i) {
    var d = dots()[i]; if (!d) return;
    if (!tip.parentNode) ruler.appendChild(tip);
    var rb = ruler.getBoundingClientRect(), db = d.getBoundingClientRect(), x = db.left + db.width / 2 - rb.left;
    tip.textContent = d.getAttribute('aria-label') || d.title;
    tip.hidden = false;
    if (root.dir === 'rtl') { tip.style.left = ''; tip.style.right = Math.min(Math.max(rb.width - x, 60), rb.width - 60) + 'px'; }
    else { tip.style.right = ''; tip.style.left = Math.min(Math.max(x, 60), rb.width - 60) + 'px'; }
  }
  function jump(i, smooth) {
    var st = document.getElementById('s' + i); if (!st) return;
    full(); st.classList.remove('pre'); tuck();
    var top = scrollY + st.getBoundingClientRect().top - (parseFloat(getComputedStyle(st).scrollMarginTop) || 0);
    scrollTo({ top: top, behavior: smooth ? 'smooth' : 'auto' });
  }
  ruler.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    full(); scrubbing = true; moved = false; pd = Date.now(); x0 = e.clientX; cur = nearest(e.clientX); show(cur);
    try { ruler.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  ruler.addEventListener('pointermove', function (e) {
    if (!scrubbing) return;
    if (Math.abs(e.clientX - x0) > 6) moved = true;
    var i = nearest(e.clientX);
    if (i !== cur && i >= 0) { cur = i; show(i); if (moved) jump(i, false); }
  });
  function end() {
    if (!scrubbing) return;
    if (cur >= 0) {
      if (moved) { var c = cur; setTimeout(function () { jump(c, false); }, 150); } // settle again once lazy images above have loaded
      else jump(cur, !matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    setTimeout(function () { scrubbing = false; last = scrollY; }, 400);
    setTimeout(function () { tip.hidden = true; }, 700);
  }
  ruler.addEventListener('pointerup', end);
  ruler.addEventListener('pointercancel', end);
  // the dots' own click would fire too after a tap; the scrubber already handled it
  ruler.addEventListener('click', function (e) { if (Date.now() - pd < 1000) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();
