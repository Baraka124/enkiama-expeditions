/* ══════════════════════════════════════════════════════════
   Enkiama — shared client
   Supabase connection, privacy-respecting analytics,
   and helpers used by the public forms.
   ══════════════════════════════════════════════════════════ */
(function () {
  var URL_  = 'https://trhwjbavwiiqujcsjppo.supabase.co';
  var ANON  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRyaHdqYmF2d2lpcXVqY3NqcHBvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4NzcyMDgsImV4cCI6MjEwMDQ1MzIwOH0.mUudEPwBTBR8paCM2Zd0NH5eX61YJ10DP6k9SXejwPQ';

  /* minimal REST helper — no SDK needed for insert/select */
  function api(table, method, body, query) {
    return fetch(URL_ + '/rest/v1/' + table + (query || ''), {
      method: method,
      headers: {
        'apikey': ANON,
        'Authorization': 'Bearer ' + ANON,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: body ? JSON.stringify(body) : undefined,
      keepalive: !!body && JSON.stringify(body).length < 30000   /* a word sent while the page closes still arrives */
    });
  }

  window.Enkiama = {
    url: URL_,
    key: ANON,
    insert: function (table, row) { return api(table, 'POST', row); },
    select: function (table, query) {
      return fetch(URL_ + '/rest/v1/' + table + (query || ''), {
        headers: { 'apikey': ANON, 'Authorization': 'Bearer ' + ANON }
      }).then(function (r) { return r.ok ? r.json() : []; });
    },
    rpc: function (fn, args) {
      return fetch(URL_ + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: { 'apikey': ANON, 'Authorization': 'Bearer ' + ANON, 'Content-Type': 'application/json' },
        body: JSON.stringify(args || {})
      }).then(function (r) { return r.ok ? r.json() : []; });
    }
  };


  /* ── HONEYPOT ──────────────────────────────────────────
     A field only a bot will fill. Invisible, unlabelled,
     never focusable, and ignored by password managers.     */
  window.Enkiama.honeypot = function (formEl) {
    if (!formEl || formEl.querySelector('.enk-hp')) return;
    var wrap = document.createElement('div');
    wrap.className = 'enk-hp';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden;';
    wrap.innerHTML = '<label>Do not fill this in<input type="text" name="company_website" tabindex="-1" autocomplete="off"></label>';
    formEl.appendChild(wrap);
  };
  window.Enkiama.isBot = function (formEl) {
    if (!formEl) return false;
    var f = formEl.querySelector('.enk-hp input');
    return !!(f && f.value);
  };

  /* ── WHO IS COUNTED ───────────────────────────────────
     Only the real site, only people who have not asked to be left alone,
     and never the founder's own devices: signing in to the desk marks a
     device as ours, and it stays ours after signing out.   */
  function counted(){
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return false;
    if (!/(^|\.)enkiama\.com$/.test(location.hostname) || navigator.webdriver) return false;
    if (/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent)) return false;
    try { if (localStorage.getItem('enkiama.ours') || localStorage.getItem('sb-trhwjbavwiiqujcsjppo-auth-token')) return false; } catch (e) {}
    return true;
  }
  /* A step is a word from a short list and, at most, the answers of a drawing. Never a name, never an address. */
  var SKEY = 'enk_s', DONE = 'enk_steps';
  function session(){
    var s = sessionStorage.getItem(SKEY);
    if (!s) { s = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 18); sessionStorage.setItem(SKEY, s); }
    return s;
  }
  window.Enkiama.step = function (step, detail) {
    try {
      if (!counted()) return;
      var id = step + '|' + (detail || ''), done = JSON.parse(sessionStorage.getItem(DONE) || '[]');
      if (done.indexOf(id) > -1 || done.length > 40) return;
      done.push(id); sessionStorage.setItem(DONE, JSON.stringify(done));
      api('visit_steps', 'POST', { session_key: session(), step: step, detail: detail || null, lang: document.documentElement.lang === 'es' ? 'es' : 'en' }).catch(function () {});
    } catch (e) {}
  };
  /* a hand, not a machine: the first touch, scroll or key of the visit */
  ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(function (n) {
    addEventListener(n, function () { window.Enkiama.step('person'); }, { passive: true, once: true });
  });

  /* ── ANALYTICS ────────────────────────────────────────
     No cookies. No persistent identifier. A random key per
     browser session only, so repeat views in one visit are
     not double-counted. Nothing personal is recorded.      */
  try {
    if (!counted()) return;

    var KEY = 'enk_s';
    var sess = sessionStorage.getItem(KEY);
    if (!sess) {
      sess = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 18);
      sessionStorage.setItem(KEY, sess);
    }

    var ref = '';
    try {
      if (document.referrer) {
        var h = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (h && h !== location.hostname.replace(/^www\./, '')) ref = h;
      }
    } catch (e) {}

    var w = window.innerWidth;
    var device = w < 700 ? 'mobile' : (w < 1100 ? 'tablet' : 'desktop');

    var path = location.pathname.replace(/\/index\.html$/, '/').replace(/^(.*\/[\w-]+)$/, '$1.html') || '/';   /* counted under the name it has always had */

    /* record each path at most once per browser session — a real visitor
       moving between pages still counts; accidental re-fires and casual
       spoofing from one session do not. The DB rate-limit trigger is the
       real backstop; this is a courteous client-side guard. */
    var SEEN = 'enk_seen';
    var seen = [];
    try { seen = JSON.parse(sessionStorage.getItem(SEEN) || '[]'); } catch (e) { seen = []; }
    if (seen.indexOf(path) !== -1) return;
    seen.push(path);
    try { sessionStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {}

    /* Language + region, read from the visitor's own browser settings.
       No IP geolocation, no third-party service, no cookies — in keeping
       with the privacy promise. 'es-ES' tells us a Spanish speaker in Spain. */
    var lang = null, country = null;
    try {
      lang = (navigator.languages && navigator.languages[0]) || navigator.language || null;
      if (lang) {
        lang = String(lang).slice(0, 12);
        var parts = lang.split('-');
        if (parts.length > 1 && parts[1].length === 2) country = parts[1].toUpperCase();
      }
      /* fall back to the timezone's region when the language carries no country */
      if (!country && window.Intl && Intl.DateTimeFormat) {
        var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        if (tz.indexOf('/') > -1) country = tz.split('/')[0].slice(0, 12);
      }
    } catch (e) {}

    /* fire and forget — never block the page */
    var send = function () {
      return api('page_views', 'POST', {
        path: path,
        referrer_host: ref,
        device: device,
        session_key: sess,
        lang: lang,
        country: country
      }).catch(function (e) {
        /* never block the page; but surface breakage instead of swallowing it */
        if (window.console && console.warn) console.warn('Enkiama analytics: page view not recorded', e);
      });
    };
    if (document.documentElement.hasAttribute('data-door')) window.EnkCounted = send();   /* an address said in a film: counted before it leads on */
    else if ('requestIdleCallback' in window) requestIdleCallback(send, { timeout: 2500 });
    else setTimeout(send, 1200);
  } catch (e) {}
})();
