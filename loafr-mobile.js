/*! Loafr Mobile v1.0.0 — shared phone helpers for every Loafr game (see STUDIO.md → Phones).
 *
 * 1) Full-screen button (automatic): on touch devices, while the game is not full screen, a bold round button
 *    sits in the top corner. One tap → full screen (and the orientation lock you ask for); the button disappears.
 *    If the player leaves full screen, it comes back. On iPhone, where web pages can't go full screen,
 *    the tap shows "Add to Home Screen" instead, once per session.
 *      <script src="loafr-mobile.js?v=1.0.0" data-orientation="landscape"></script>
 *    data-orientation: landscape | portrait | (omit)   ·   data-corner: right (default) | left   ·   data-no-fs: skip the button
 *
 * 2) Control modes (the game calls it): at least three ways to steer, switched with ONE button that cycles them.
 *      const c = LoafrMobile.controls({
 *        id: 'canal-rush',                                   // remembers the choice per game
 *        modes: [ { id: 'tilt', label: 'Tilt' }, { id: 'joystick', label: 'Stick' }, { id: 'buttons', label: 'Buttons' } ],
 *        onChange: id => game.setControls(id),               // called at start and on every switch
 *        corner: 'left'                                      // where the switch sits (top corner), default 'left'
 *      });
 *      c.get() · c.set('joystick') · c.show(false)           // hide it in menus if you like
 *    Choosing a mode whose id is 'tilt' asks for motion permission (iOS) inside the tap, as Safari requires;
 *    if it's refused, the switch skips to the next mode.
 *    LoafrMobile.requestTilt() → Promise<boolean> is there if the game asks for tilt elsewhere.
 *
 * Both controls carry data-loafr="fullscreen" / data-loafr="controls" (with data-modes) so the studio audit can find them.
 */
(function () {
  'use strict';
  var VERSION = '1.0.0';
  var script = document.currentScript;
  var cfg = script ? script.dataset : {};

  var T = {
    en: ['Full screen', 'For full screen: Share → Add to Home Screen', 'Controls'],
    he: ['מסך מלא', 'למסך מלא: שיתוף ← הוסף למסך הבית', 'שליטה'],
    ar: ['ملء الشاشة', 'لملء الشاشة: مشاركة ← إضافة إلى الشاشة الرئيسية', 'التحكم'],
    ru: ['Во весь экран', 'Во весь экран: Поделиться → На экран «Домой»', 'Управление'],
    es: ['Pantalla completa', 'Para pantalla completa: Compartir → Añadir a pantalla de inicio', 'Controles'],
    pt: ['Tela cheia', 'Para tela cheia: Compartilhar → Adicionar à Tela de Início', 'Controles'],
    de: ['Vollbild', 'Für Vollbild: Teilen → Zum Home-Bildschirm', 'Steuerung'],
    fr: ['Plein écran', 'Pour le plein écran : Partager → Sur l’écran d’accueil', 'Commandes'],
    tr: ['Tam ekran', 'Tam ekran için: Paylaş → Ana Ekrana Ekle', 'Kontroller'],
    id: ['Layar penuh', 'Untuk layar penuh: Bagikan → Tambah ke Layar Utama', 'Kontrol'],
    ja: ['全画面', '全画面にするには:共有 → ホーム画面に追加', '操作'],
    ko: ['전체 화면', '전체 화면: 공유 → 홈 화면에 추가', '조작'],
    it: ['Schermo intero', 'Per lo schermo intero: Condividi → Aggiungi alla schermata Home', 'Comandi'],
    nl: ['Volledig scherm', 'Voor volledig scherm: Deel → Zet op beginscherm', 'Besturing']
  };
  function t(i) {
    var l = (document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
    return (T[l] || T.en)[i];
  }

  var touch = window.matchMedia && (matchMedia('(pointer: coarse)').matches || matchMedia('(hover: none)').matches) || 'ontouchstart' in window;
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function canFullscreen() { var d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); }
  function standalone() {
    return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
  }

  var css = '' +
    '.loafr-fs{position:fixed;top:calc(12px + env(safe-area-inset-top));z-index:2147483000;width:60px;height:60px;border-radius:50%;' +
    'border:3px solid #fff;background:#F2C14E;color:#22313A;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;' +
    'box-shadow:0 6px 22px rgba(0,0,0,.45);animation:loafr-pulse 1.6s ease-in-out infinite;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.loafr-fs svg{width:30px;height:30px}.loafr-fs[hidden]{display:none}' +
    '.loafr-fs.r{right:calc(12px + env(safe-area-inset-right))}.loafr-fs.l{left:calc(12px + env(safe-area-inset-left))}' +
    '@keyframes loafr-pulse{0%,100%{transform:scale(1);box-shadow:0 6px 22px rgba(0,0,0,.45),0 0 0 0 rgba(242,193,78,.7)}50%{transform:scale(1.08);box-shadow:0 6px 22px rgba(0,0,0,.45),0 0 0 12px rgba(242,193,78,0)}}' +
    '@media (prefers-reduced-motion:reduce){.loafr-fs{animation:none}}' +
    '.loafr-tip{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483001;max-width:90vw;' +
    'background:#22313A;color:#fff;font:600 15px/1.35 system-ui,sans-serif;padding:12px 16px;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.5);text-align:center}' +
    '.loafr-ctl{position:fixed;top:calc(12px + env(safe-area-inset-top));z-index:2147482999;min-width:56px;height:44px;border-radius:22px;padding:0 14px;' +
    'border:2px solid rgba(255,255,255,.85);background:rgba(34,49,58,.82);color:#fff;font:700 14px/1 system-ui,sans-serif;display:flex;align-items:center;gap:8px;' +
    'cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '.loafr-ctl[hidden]{display:none}.loafr-ctl.l{left:calc(12px + env(safe-area-inset-left))}.loafr-ctl.r{right:calc(12px + env(safe-area-inset-right))}' +
    '.loafr-ctl i{display:inline-flex;gap:3px}.loafr-ctl i b{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.35)}.loafr-ctl i b.on{background:#F2C14E}';
  function addCss() {
    if (document.getElementById('loafr-mobile-css')) return;
    var s = document.createElement('style'); s.id = 'loafr-mobile-css'; s.textContent = css; document.head.appendChild(s);
  }

  // ---------- full-screen button ----------
  var fsBtn = null, tipShown = false;
  function tip(text) {
    var d = document.createElement('div'); d.className = 'loafr-tip'; d.setAttribute('role', 'status'); d.textContent = text;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 6000);
    d.addEventListener('click', function () { d.remove(); });
  }
  function updateFs() {
    if (!fsBtn) return;
    fsBtn.hidden = !touch || !!fsElement() || standalone() || (!canFullscreen() && tipShown);
  }
  function goFullscreen() {
    var d = document.documentElement;
    if (!canFullscreen()) { tipShown = true; try { sessionStorage.setItem('loafr_fs_tip', '1'); } catch (e) {} tip(t(1)); updateFs(); return; }
    var p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen();
    Promise.resolve(p).then(function () {
      if (cfg.orientation && screen.orientation && screen.orientation.lock) screen.orientation.lock(cfg.orientation).catch(function () {});
    }).catch(function () {}).then(updateFs);
  }
  function fullscreenButton() {
    if (fsBtn || cfg.noFs !== undefined) return fsBtn;
    addCss();
    try { tipShown = sessionStorage.getItem('loafr_fs_tip') === '1'; } catch (e) {}
    fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'loafr-fs ' + (cfg.corner === 'left' ? 'l' : 'r');
    fsBtn.setAttribute('data-loafr', 'fullscreen');
    fsBtn.setAttribute('aria-label', t(0)); fsBtn.title = t(0);
    fsBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    fsBtn.addEventListener('click', function (e) { e.stopPropagation(); goFullscreen(); });
    ['pointerdown', 'touchstart'].forEach(function (ev) { fsBtn.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(fsBtn);
    document.addEventListener('fullscreenchange', updateFs);
    document.addEventListener('webkitfullscreenchange', updateFs);
    updateFs();
    return fsBtn;
  }

  // ---------- tilt permission ----------
  function requestTilt() {
    var D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      return D.requestPermission().then(function (s) { return s === 'granted'; }).catch(function () { return false; });
    }
    return Promise.resolve(!!D);
  }

  // ---------- control-mode switch ----------
  function controls(opts) {
    opts = opts || {};
    var modes = opts.modes || [];
    if (modes.length < 3 && window.console) console.warn('[LoafrMobile] STUDIO.md asks for at least three control modes on phones; got ' + modes.length);
    addCss();
    var key = 'loafr_controls_' + (opts.id || location.hostname);
    var cur = 0;
    try { var saved = localStorage.getItem(key); modes.forEach(function (m, i) { if (m.id === saved) cur = i; }); } catch (e) {}
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'loafr-ctl ' + (opts.corner === 'right' ? 'r' : 'l');
    btn.setAttribute('data-loafr', 'controls');
    btn.setAttribute('data-modes', modes.map(function (m) { return m.id; }).join(','));
    function render() {
      var m = modes[cur] || {};
      btn.innerHTML = '';
      var span = document.createElement('span'); span.textContent = m.label || m.id || ''; btn.appendChild(span);
      var dots = document.createElement('i');
      modes.forEach(function (_, i) { var b = document.createElement('b'); if (i === cur) b.className = 'on'; dots.appendChild(b); });
      btn.appendChild(dots);
      btn.setAttribute('aria-label', t(2) + ': ' + (m.label || m.id));
      btn.setAttribute('data-mode', m.id || '');
    }
    function apply(i, fromTap, tries) {
      tries = tries || 0;
      if (tries >= modes.length) return;
      var m = modes[i];
      var go = function () {
        cur = i; render();
        try { localStorage.setItem(key, m.id); } catch (e) {}
        if (opts.onChange) opts.onChange(m.id);
      };
      if (m && m.id === 'tilt' && fromTap) {
        requestTilt().then(function (ok) { ok ? go() : apply((i + 1) % modes.length, true, tries + 1); });
      } else go();
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); apply((cur + 1) % modes.length, true); });
    ['pointerdown', 'touchstart'].forEach(function (ev) { btn.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    if (!touch && !opts.alwaysShow) btn.hidden = true;
    document.body.appendChild(btn);
    apply(cur, false);
    return {
      get: function () { return modes[cur] && modes[cur].id; },
      set: function (id) { modes.forEach(function (m, i) { if (m.id === id) apply(i, true); }); },
      show: function (on) { btn.hidden = !on || (!touch && !opts.alwaysShow); },
      element: btn
    };
  }

  window.LoafrMobile = { version: VERSION, fullscreenButton: fullscreenButton, controls: controls, requestTilt: requestTilt, isTouch: touch };
  if (document.body) fullscreenButton(); else document.addEventListener('DOMContentLoaded', fullscreenButton);
})();
