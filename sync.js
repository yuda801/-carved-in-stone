/* Saved progress: the learner's course and tour progress in their Loafr Account (optional).
   Without an account nothing here touches the network: progress stays in localStorage (carved_course, carved_progress).
   Once the learner chooses "Save my progress" (or signs in for it), this browser keeps the flag carved_sync and, on each page:
   read the saved copy → merge it with this browser's progress → write the result here → save it back if it changed.
   Changes after that are saved the same way a moment later (or at once when the page is hidden). The server side is functions/api/progress.js.

   Merge: lessons read, tour stops seen = both lists; quiz scores = the best; final exam = the best pass (its certificate id: the saved copy's);
   last lesson / last stop and the practice list ("my mistakes") = from whichever copy changed last. */
(function (root) {
  'use strict';
  var FLAG = 'carved_sync', TKEY = 'carved_sync_t', CK = 'carved_course', PK = 'carved_progress', API = '/api/progress';
  var S = { state: 'off', name: '', note: '', avail: null }, listeners = [], timer = 0, busy = false, again = 0;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }
  function emit(what) { listeners.forEach(function (f) { try { f(what, S); } catch (e) {} }); if (what === 'state') { toast(); retryLater(); } }

  // When a save fails: a short notice at the bottom of the screen ("will be saved next time"), and another try
  // when the connection comes back, the page is opened again, or after a minute. It goes away once a save works.
  // While an account is being deleted nothing may be saved: gen changes when saving stops (sign out, delete), and a round that
  // started before that drops its answer and doesn't write; cur is the round in progress, so a delete can wait for it.
  var gen = 0, cur = Promise.resolve(), wiping = false;
  var words = null, toastEl = null, shut = false, retry = 0;
  function toast() {
    var w = words && words();
    if (S.state !== 'error') shut = false;
    if (S.state === 'saving' && toastEl && !toastEl.hidden) return;   // keep it while trying again
    var show = S.state === 'error' && !shut && w;
    if (!show) { if (toastEl) toastEl.hidden = true; return; }
    if (!toastEl) {
      var st = document.createElement('style');
      st.textContent = '.sync-toast{position:fixed;inset-inline:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));margin-inline:auto;max-width:30rem;z-index:60;display:flex;align-items:center;gap:10px;' +
        'padding:10px;padding-inline-start:14px;border-radius:12px;background:#0E1426;color:#EFE6D3;border:1px solid rgba(239,230,211,.25);box-shadow:0 18px 40px -12px rgba(0,0,0,.6);font-size:.9rem;line-height:1.5}' +
        '.sync-toast[hidden]{display:none}.sync-toast p{margin:0;flex:1}.sync-toast button{flex:none;min-width:40px;min-height:40px;border-radius:8px;border:1px solid rgba(239,230,211,.25);background:none;color:#EFE6D3;font-size:1.1rem;cursor:pointer}' +
        '@media print{.sync-toast{display:none!important}}';
      document.head.appendChild(st);
      toastEl = document.createElement('div'); toastEl.className = 'sync-toast'; toastEl.setAttribute('role', 'status');
      toastEl.innerHTML = '<p></p><button type="button"><span aria-hidden="true">×</span></button>';
      toastEl.querySelector('button').onclick = function () { shut = true; toastEl.hidden = true; };
      document.body.appendChild(toastEl);
    }
    toastEl.querySelector('p').textContent = w.msg;
    toastEl.querySelector('button').setAttribute('aria-label', w.close);
    toastEl.hidden = false;
  }
  function retryLater() {
    clearTimeout(retry); retry = 0;
    if (S.state === 'error' && get(FLAG) === '1') retry = setTimeout(function () { retry = 0; if (S.state === 'error') sync(); }, 60000);
  }
  addEventListener('online', function () { if (S.state === 'error' && get(FLAG) === '1') sync(); });
  addEventListener('pageshow', function (e) { if (e.persisted && get(FLAG) === '1') sync(); });
  function localT() { return +get(TKEY) || 0; }
  function local() {
    var c = read(CK) || {}, t = read(PK) || {};
    return { course: { done: c.done || [], quiz: c.quiz || {}, last: c.last || '', final: c.final || null, miss: c.miss || [] },
      tour: { seen: t.seen || [], last: t.last || 0 } };
  }
  function union(a, b) { var o = (a || []).slice(); (b || []).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function merge(a, b, aNewer) {
    var n = aNewer ? a : b, o = aNewer ? b : a, q = {}, k;
    for (k in b.course.quiz) q[k] = b.course.quiz[k];
    for (k in a.course.quiz) q[k] = Math.max(a.course.quiz[k], q[k] == null ? -1 : q[k]);
    var fa = a.course.final, fb = b.course.final, f = fa && fb ? (fb.s > fa.s ? fb : fa) : fa || fb || null, id = fb && fb.i || fa && fa.i;
    if (f && id && f.i !== id) { f = JSON.parse(JSON.stringify(f)); f.i = id; }   // one certificate id everywhere: the saved copy's (b)
    return {
      course: { done: union(a.course.done, b.course.done), quiz: q, last: n.course.last || o.course.last,
        final: f, miss: n.course.miss.slice() },
      tour: { seen: union(a.tour.seen, b.tour.seen), last: n.tour.last || o.tour.last || 0 }
    };
  }
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  function writeLocal(d) {
    set(CK, JSON.stringify(d.course));
    set(PK, JSON.stringify(d.tour));
  }
  // when this browser last knew its progress was safe in the account (shown as "2 minutes ago" in the account menu)
  function savedNow() { set(FLAG + '_at', String(Date.now())); }
  function call(method, body) {
    return fetch(API, { method: method, credentials: 'same-origin', cache: 'no-store',
      headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  }

  // GET the saved copy. Resolves {code, name, data, t}; code 0 = offline.
  function status() {
    return call('GET').then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { code: r.status, name: j.name || '', data: j.data || null, t: j.t || 0 }; });
    }, function () { return { code: 0 }; });
  }
  // One round: read the saved copy, merge it with this browser's progress, keep the result here and save it back if it differs.
  // Every save goes through this, so two devices never overwrite each other's progress.
  // replace: save this browser's progress as it is ("Start over" on the course).
  function sync(first, replace) {
    if (wiping || !get(FLAG)) return Promise.resolve();   // saving is off (this tab or another one signed out or deleted the account)
    if (busy) { again = replace || again === 2 ? 2 : 1; return Promise.resolve(); }
    var g = gen;
    busy = true; S.state = 'saving'; emit('state');
    return cur = status().then(function (r) {
      if (g !== gen) return;
      // 401: the sign-in was cancelled (pending) or the learner signed out somewhere else
      if (r.code === 401) { S.note = get(FLAG) === '1' ? 'out' : ''; set(FLAG, null); S.state = 'off'; S.avail = 401; return; }
      if (r.code !== 200) { S.state = 'error'; return; }
      set(FLAG, '1'); S.name = r.name; S.avail = 200;
      var mine = local(), lt = localT(), merged = r.data && !replace ? merge(mine, r.data, lt >= r.t) : mine;
      if (!same(merged, mine)) { writeLocal(merged); set(TKEY, String(Math.max(lt, r.t))); emit('data'); }
      if (!localT()) set(TKEY, String(Date.now()));
      if (r.data && same(merged, r.data)) { S.state = 'on'; savedNow(); return; }
      return call('PUT', { data: merged, t: localT() }).then(function (x) {
        if (g !== gen) return;
        if (x.status === 401) { set(FLAG, null); S.state = 'off'; S.note = 'out'; } else { S.state = x.ok ? 'on' : 'error'; if (x.ok) savedNow(); }
      }, function () { S.state = 'error'; });
    }).then(function () {
      if (g !== gen) { busy = false; again = 0; return; }
      if (first && S.state === 'on') S.note = 'merged';
      busy = false; emit('state');
      if (again) { var rep = again === 2; again = 0; return sync(false, rep); }
    });
  }

  var CarvedSync = {
    state: S,
    on: function (f) { listeners.push(f); },
    // call once per page: syncs if this browser chose to save progress, or just came back from signing in for it
    start: function () { if (get(FLAG)) sync(get(FLAG) === 'pending'); },
    // a page saved progress: remember when, and save it to the account a moment later
    touch: function () {
      set(TKEY, String(Date.now()));
      if (get(FLAG) !== '1') return;
      clearTimeout(timer); timer = setTimeout(function () { timer = 0; sync(); }, 1500);
    },
    // "Start over": the saved copy becomes this browser's (empty) progress, instead of being merged back in
    replace: function () { set(TKEY, String(Date.now())); if (get(FLAG) === '1') { clearTimeout(timer); timer = 0; sync(false, true); } },
    // is saving available, and is the learner signed in? (one call to this site; no call to the account service without a session)
    probe: function () {
      if (S.avail != null) return Promise.resolve(S.avail);
      return status().then(function (r) { S.avail = r.code; if (r.code === 200) S.name = r.name; return r.code; });
    },
    // "Save my progress" while already signed in
    enable: function () { set(FLAG, 'pending'); S.note = ''; return sync(true); },
    // "Sign in to save": go to the Loafr Account sign-in; on return start() finishes the job
    signIn: function (signIn) { set(FLAG, 'pending'); signIn(location.href); },
    // signed out: this browser keeps its own progress, and stops saving it
    off: function () { gen++; clearTimeout(timer); timer = 0; set(FLAG, null); set(FLAG + '_at', null); S.state = 'off'; S.note = ''; S.avail = null; emit('state'); },
    // before "Delete my account": delete the saved copy. Resolves true when nothing is left on the server.
    wipe: function () {
      wiping = true; gen++; clearTimeout(timer); timer = 0; clearTimeout(retry); retry = 0;
      return cur.then(function () { return call('DELETE'); })   // a save already on its way lands first, so it can't bring the copy back
        .then(function (r) { return r.ok || r.status === 401 || r.status === 503; }, function () { return false; })
        .then(function (ok) { wiping = false; if (ok) CarvedSync.off(); else { S.state = 'error'; emit('state'); } return ok; });
    },
    clearNote: function () { S.note = ''; },
    // "2 minutes ago" in the page's language (Intl, no strings needed), or '' when unknown
    ago: function (lang) {
      var at = +get(FLAG + '_at'); if (!at || !window.Intl || !Intl.RelativeTimeFormat) return '';
      var s = Math.max(0, (Date.now() - at) / 1000), f = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
      return s < 45 ? f.format(0, 'second') : s < 3600 ? f.format(-Math.round(s / 60), 'minute') : s < 86400 ? f.format(-Math.round(s / 3600), 'hour') : f.format(-Math.round(s / 86400), 'day');
    },
    // "Download my saved progress": everything this site keeps in the account, as a JSON file. Resolves true when downloaded.
    download: function () {
      return status().then(function (r) {
        if (r.code !== 200) return false;
        var body = JSON.stringify({ app: 'Carved in Stone · https://history.loafr.app', savedAt: r.t ? new Date(r.t).toISOString() : null,
          note: 'Everything this site keeps with your Loafr Account: lessons read (uNlM = unit N+1, lesson M+1), best quiz scores, final exam (score, date, certificate id), practice list, tour stops seen.',
          progress: r.data }, null, 2);
        var a = document.createElement('a'), url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
        a.href = url; a.download = 'carved-in-stone-progress.json'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        return true;
      });
    },
    // the page's words for the notice when a save fails: () => ({ msg, close })
    words: function (f) { words = f; toast(); },
    _merge: merge
  };
  // leaving the page or switching apps: save now rather than in a moment
  addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); timer = 0; sync(); }
    else if (document.visibilityState === 'visible' && S.state === 'error' && get(FLAG) === '1') sync();
  });
  root.CarvedSync = CarvedSync;
})(window);
