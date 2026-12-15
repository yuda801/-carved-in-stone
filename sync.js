/* Saved progress: the learner's course and tour progress in their Loafr Account (optional).
   Without an account nothing here touches the network: progress stays in localStorage (carved_course, carved_progress).
   Once the learner chooses "Save my progress" (or signs in for it), this browser keeps the flag carved_sync and, on each page:
   read the saved copy → merge it with this browser's progress → write the result here → save it back if it changed.
   Changes after that are saved the same way a moment later (or at once when the page is hidden). The server side is functions/api/progress.js.

   Merge: lessons read, tour stops seen = both lists; quiz scores = the best; final exam = the best pass;
   last lesson / last stop and the practice list ("my mistakes") = from whichever copy changed last. */
(function (root) {
  'use strict';
  var FLAG = 'carved_sync', TKEY = 'carved_sync_t', CK = 'carved_course', PK = 'carved_progress', API = '/api/progress';
  var S = { state: 'off', name: '', note: '', avail: null }, listeners = [], timer = 0, busy = false, again = 0;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }
  function emit(what) { listeners.forEach(function (f) { try { f(what, S); } catch (e) {} }); }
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
    var fa = a.course.final, fb = b.course.final;
    return {
      course: { done: union(a.course.done, b.course.done), quiz: q, last: n.course.last || o.course.last,
        final: fa && fb ? (fb.s > fa.s ? fb : fa) : fa || fb || null, miss: n.course.miss.slice() },
      tour: { seen: union(a.tour.seen, b.tour.seen), last: n.tour.last || o.tour.last || 0 }
    };
  }
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  function writeLocal(d) {
    set(CK, JSON.stringify(d.course));
    set(PK, JSON.stringify(d.tour));
  }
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
    if (busy) { again = replace || again === 2 ? 2 : 1; return Promise.resolve(); }
    busy = true; S.state = 'saving'; emit('state');
    return status().then(function (r) {
      // 401: the sign-in was cancelled (pending) or the learner signed out somewhere else
      if (r.code === 401) { S.note = get(FLAG) === '1' ? 'out' : ''; set(FLAG, null); S.state = 'off'; S.avail = 401; return; }
      if (r.code !== 200) { S.state = 'error'; return; }
      set(FLAG, '1'); S.name = r.name; S.avail = 200;
      var mine = local(), lt = localT(), merged = r.data && !replace ? merge(mine, r.data, lt >= r.t) : mine;
      if (!same(merged, mine)) { writeLocal(merged); set(TKEY, String(Math.max(lt, r.t))); emit('data'); }
      if (!localT()) set(TKEY, String(Date.now()));
      if (r.data && same(merged, r.data)) { S.state = 'on'; return; }
      return call('PUT', { data: merged, t: localT() }).then(function (x) {
        if (x.status === 401) { set(FLAG, null); S.state = 'off'; S.note = 'out'; } else S.state = x.ok ? 'on' : 'error';
      }, function () { S.state = 'error'; });
    }).then(function () {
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
    off: function () { set(FLAG, null); S.state = 'off'; S.note = ''; S.avail = null; emit('state'); },
    // before "Delete my account": delete the saved copy. Resolves true when nothing is left on the server.
    wipe: function () {
      return call('DELETE').then(function (r) { return r.ok || r.status === 401 || r.status === 503; }, function () { return false; })
        .then(function (ok) { if (ok) CarvedSync.off(); return ok; });
    },
    clearNote: function () { S.note = ''; },
    _merge: merge
  };
  // leaving the page or switching apps: save now rather than in a moment
  addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); timer = 0; sync(); } });
  root.CarvedSync = CarvedSync;
})(window);
