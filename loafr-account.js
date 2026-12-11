/* loafr-account.js — the Loafr Account client, shared by every Loafr product. v1.2.0 (2026-10-22)
   Copy this file as is; don't edit it per product. Configure with window.LOAFR_ACCOUNT_CONFIG (before loading) if needed.

   await LoafrAccount.whoIsUser()     → { id, name, entitlements } | null (guest)
   await LoafrAccount.entitlements()  → ['plus', …] ([] for a guest)
   await LoafrAccount.hasPlus()       → true | false
   await LoafrAccount.has(ent)        → true | false, e.g. has('flight_sim')
   LoafrAccount.signIn(returnUrl?)    → goes to the Loafr Account sign-in, then back to returnUrl (default: this page)
   await LoafrAccount.signOut()       → { ok: true } | { error }
   await LoafrAccount.deleteAccount() → { ok: true } | { error }. Deletes the Loafr Account and its entitlements for every
                                        product (purchase records stay with Paddle so they can be restored). Delete the
                                        product's own data (saves, scores) BEFORE calling this, while you still know the user id.
   await LoafrAccount.buy(priceId)    → opens Paddle checkout for the signed-in user; resolves { ok: true } when the
                                        purchase completes (entitlements are refreshed), { error } otherwise:
                                        'signed_out' | 'owned' | 'paddle_js' | 'closed' | 'http_NNN' | 'network'
                                        Load Paddle.js on the page first: <script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script>

   Service: https://api.loafr.app (session cookie loafr_session on .loafr.app; CORS open for loafr.app with credentials).
   No tokens are stored here; the browser sends the cookie. Works from any page on loafr.app or its subdomains.
   Offline: whoIsUser() keeps the last answer, so a refunded entitlement may linger until the service is reachable. */
(function (root) {
  'use strict';
  var C = Object.assign({
    api: 'https://api.loafr.app',
    me: '/me',
    signIn: '/auth/start',
    signOut: '/auth/logout',
    checkout: '/checkout',
    deleteAccount: '/me/delete',
    plus: 'plus',            // the entitlement that means Loafr Plus
    cacheMs: 15000           // whoIsUser() reuses its last answer for this long unless asked for a fresh one
  }, root.LOAFR_ACCOUNT_CONFIG || {});
  var cache = null, cacheAt = 0;
  function url(p) { return C.api.replace(/\/$/, '') + p; }

  async function whoIsUser(fresh) {
    if (!fresh && cache && Date.now() - cacheAt < C.cacheMs) return cache.user;
    try {
      var r = await fetch(url(C.me), { credentials: 'include', headers: { accept: 'application/json' } });
      var j = r.ok ? await r.json() : null, u = j && j.user;
      var user = u && typeof u.id === 'string' && u.id
        ? { id: u.id, name: String(u.name || ''), entitlements: Array.isArray(u.entitlements) ? u.entitlements.map(String) : [] }
        : null;
      cache = { user: user }; cacheAt = Date.now();
      return user;
    } catch (e) {
      return cache ? cache.user : null;   // offline or the service is unreachable: keep what we knew, else guest
    }
  }
  async function entitlements(fresh) { var u = await whoIsUser(fresh); return u ? u.entitlements : []; }
  async function has(ent, fresh) { return (await entitlements(fresh)).indexOf(ent) >= 0; }
  async function hasPlus(fresh) { return has(C.plus, fresh); }

  async function deleteAccount() {
    try {
      var r = await fetch(url(C.deleteAccount), { method: 'POST', credentials: 'include' });
      cache = null;
      if (r.status === 401) return { error: 'signed_out' };
      return r.ok ? { ok: true } : { error: 'http_' + r.status };
    } catch (e) { return { error: 'network' }; }
  }

  var paddleReady = null;
  function initPaddle(p) {
    var P = root.Paddle;
    if (!P || !P.Initialize) return Promise.reject('paddle_js');
    if (!paddleReady) {
      try {
        if (p.environment === 'sandbox' && P.Environment) P.Environment.set('sandbox');
        P.Initialize({ token: p.clientToken });
        paddleReady = Promise.resolve();
      } catch (e) { paddleReady = null; return Promise.reject('paddle_js'); }
    }
    return paddleReady;
  }
  async function buy(priceId) {
    var r;
    try {
      r = await fetch(url(C.checkout), { method: 'POST', credentials: 'include',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ priceId: priceId }) });
    } catch (e) { return { error: 'network' }; }
    if (r.status === 401) return { error: 'signed_out' };
    if (r.status === 409) return { error: 'owned' };
    if (!r.ok) return { error: 'http_' + r.status };
    var j = await r.json();
    if (!j.paddle || !j.paddle.clientToken) return { error: 'paddle_js' };
    try { await initPaddle(j.paddle); } catch (e) { return { error: e }; }
    return new Promise(function (resolve) {
      var done = false;
      var opts = { settings: { displayMode: 'overlay' }, customData: j.customData };
      if (j.customer) opts.customer = j.customer;
      if (j.discountId) opts.discountId = j.discountId;
      if (j.mode === 'transaction' && j.transactionId) opts.transactionId = j.transactionId;
      else opts.items = j.items;
      root.Paddle.Update({ eventCallback: function (ev) {
        if (done) return;
        if (ev.name === 'checkout.completed') { done = true; cache = null; whoIsUser(true).then(function () { resolve({ ok: true }); }); }
        else if (ev.name === 'checkout.closed') { done = true; resolve({ error: 'closed' }); }
      } });
      root.Paddle.Checkout.open(opts);
    });
  }

  function signIn(returnUrl) {
    location.href = url(C.signIn) + '?return=' + encodeURIComponent(returnUrl || location.href);
  }
  async function signOut() {
    try {
      var r = await fetch(url(C.signOut), { method: 'POST', credentials: 'include' });
      cache = null;
      return r.ok ? { ok: true } : { error: 'http_' + r.status };
    } catch (e) { return { error: 'network' }; }
  }

  root.LoafrAccount = { version: '1.2.0', whoIsUser: whoIsUser, entitlements: entitlements, has: has, hasPlus: hasPlus, signIn: signIn, signOut: signOut, deleteAccount: deleteAccount, buy: buy, config: C };
})(typeof window !== 'undefined' ? window : globalThis);
