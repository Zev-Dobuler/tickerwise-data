/* Tickerwise data loader: public bundle for everyone; the private (portfolio) bundle is encrypted and only opens with the owner's key. */
(function () {
  var BASE = window.TW_BASE != null ? window.TW_BASE : 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/';
  var KEY = null; try { KEY = localStorage.getItem('tw_key'); } catch (e) {}
  window.TW_AUTH = !!KEY;
  /* GitHub's cache can serve the old 'main' files for minutes after a push, so load the latest commit's exact files instead (falls back to main). */
  var F = window.TW_BASE == null && window.TWF, dec = function (b) { return new TextDecoder().decode(b); };
  var REF = window.TW_BASE != null || F ? Promise.resolve(BASE) : fetch('https://api.github.com/repos/Zev-Dobuler/tickerwise-data/commits/main', { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (s) { s = s.trim(); if (!/^[0-9a-f]{40}$/.test(s)) throw 0; return BASE.replace('/main/', '/' + s + '/'); }).catch(function () { return BASE; });
  /* The files of one commit never change, so the browser may keep them (December 29th, 2026): a second visit does not download 4 MB again. Only the fallback ('main') is asked fresh every time. */
  function get(b, u) { return /\/[0-9a-f]{40}\/$/.test(b) ? fetch(b + u, { cache: 'force-cache' }) : fetch(b + u + (b ? '?t=' + Date.now() : ''), { cache: 'no-store' }); }
  /* the four base scripts start downloading now and run in order later */
  var APPV = '?v=' + Math.floor(Date.now() / 6e5); if (!F) ['app.js', 'app2.js', 'app3.js', 'app4.js'].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = f + APPV; document.head.appendChild(l); });
  function bytes(u) { if (F) return F.get(u); return REF.then(function (b) { return get(b, u); }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }); }
  function gunzip(buf) { return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(JSON.parse); }
  function b64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function b64u(a) { var s = ''; a.forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function open(buf, key) {
    var u = new Uint8Array(buf), k = b64(key);
    if (String.fromCharCode(u[0], u[1], u[2]) !== 'TW1' || k.length !== 96) return Promise.reject(new Error('bad key or file'));
    var S = crypto.subtle, jwk = { kty: 'EC', crv: 'P-256', d: b64u(k.slice(0, 32)), x: b64u(k.slice(32, 64)), y: b64u(k.slice(64, 96)), ext: true };
    return Promise.all([S.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']),
      S.importKey('raw', u.slice(3, 68), { name: 'ECDH', namedCurve: 'P-256' }, false, [])]).then(function (ks) {
      return S.deriveBits({ name: 'ECDH', public: ks[1] }, ks[0], 256);
    }).then(function (bits) { return S.importKey('raw', bits, 'HKDF', false, ['deriveKey']); })
      .then(function (hk) { return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: new TextEncoder().encode('tickerwise-v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (ak) { return S.decrypt({ name: 'AES-GCM', iv: u.slice(68, 80) }, ak, u.slice(80)); }).then(gunzip);
  }
  window.TW_OPEN = open;
  var BUNDLE = F ? F.get('site/bundle.js').then(dec).catch(function () { return null; }) : REF.then(function (b) { return get(b, 'site/bundle.js'); }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).catch(function () { return null; });
  function loadRemote(p) { return REF.then(function (b) { return get(b, p); }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (x) { var s = document.createElement('script'); s.textContent = x; document.body.appendChild(s); }).catch(function () {}); }
  function run(x) { var s = document.createElement('script'); s.textContent = x; document.body.appendChild(s); }
  function base(f) { return F ? F.get(f).then(function (b) { run(dec(b)); }).catch(function () { return load(f); }) : load(f + APPV); }
  function load(src) { return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.body.appendChild(s); }); }
  /* Hero text lives here too (Nov 22, 2026): the page code on Wix draws the hero first, so set the current headline the moment it appears (no flash of old text). */
  (function () {
    var st = document.createElement('style'); st.textContent = '#app .hero h1:not([data-tw]),#app .hero p.lead:not([data-tw]){visibility:hidden}'; document.head.appendChild(st);
    function fix() { var h = document.querySelector('#app section.hero h1'), l = document.querySelector('#app section.hero p.lead');
      if (h && !h.dataset.tw) { h.dataset.tw = 1; h.innerHTML = 'Stop guessing.<br>Start <em>knowing</em>.'; }
      if (l && !l.dataset.tw) { l.dataset.tw = 1; l.innerHTML = '<b style="color:#fff">Tickerwise</b> scores every stock 1–10, the way the pros size up a stock. One score, five reasons, no noise.'; } }
    var el = document.getElementById('app'); if (el && window.MutationObserver) new MutationObserver(fix).observe(el, { childList: true, subtree: true });
    setTimeout(function () { st.textContent = ''; }, 8000);
  })();
  var app = document.getElementById('app');
  /* While loading: grey blocks in the shape of a page, no footer. A slow connection gets a line of text after 6 seconds. */
  (function () { var st = document.createElement('style'); st.textContent = '.tw-boot footer.foot{display:none!important}.bt i{display:block;border-radius:14px;background:linear-gradient(90deg,#E9EEF7 25%,#F5F8FD 50%,#E9EEF7 75%) 0 0/300% 100%;animation:btm 1.3s linear infinite}@keyframes btm{from{background-position:100% 0}to{background-position:0 0}}.bt{padding:26px 0 60vh}.bt .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin:18px 0}@media(prefers-reduced-motion:reduce){.bt i{animation:none}}'; document.head.appendChild(st); document.documentElement.classList.add('tw-boot'); })();
  if (app) app.innerHTML = '<section class="sec"><div class="wrap bt" role="status" aria-label="Loading"><i style="height:34px;width:62%"></i><i style="height:16px;width:88%;margin-top:14px"></i><div class="g"><i style="height:96px"></i><i style="height:96px"></i><i style="height:96px"></i><i style="height:96px"></i></div><i style="height:260px"></i><p id="tw-slow" class="muted" style="text-align:center;margin:20px 0 0"></p></div></section>';
  setTimeout(function () { var e = document.getElementById('tw-slow'); if (e) e.textContent = 'Your connection is slow. Still loading…'; }, 6000);
  var jobs = [bytes('pub.json.gz').then(gunzip)];
  if (KEY) jobs.push(bytes('priv.bin').then(function (b) { return open(b, KEY); }).catch(function (e) { if (window.console) console.error(e); try { localStorage.removeItem('tw_key'); } catch (x) {} window.TW_AUTH = false; window.TW_KEYFAIL = true; return null; }));
  Promise.all(jobs).then(function (res) {
    var P = res[0], Q = res[1] || null;
    if (Q) {
      P.R.forEach(function (a) { if (Q.run[a[0]]) a[14] = Q.run[a[0]]; });
      Object.keys(Q.X).forEach(function (t) { P.X[t] = Object.assign(P.X[t] || {}, Q.X[t]); });
    }
    var TW = window.TW = { asof: P.asof, sectors: P.sectors, RK: P.RK, R: P.R, X: P.X, BENCH: P.BENCH, MK: P.MK, F: P.F, PX: P.PX || null, AN: P.AN || {}, QS: P.QS || {}, QSd: P.QSd || null, BB: P.BB || {}, BBd: P.BBd || null, ZS: P.ZS || {}, ZSd: P.ZSd || null, WH: P.WH || {}, WHd: P.WHd || null, QH: P.QH || {}, QHd: P.QHd || null, NX: P.NX || {}, PRIV: Q };
    window.__TWD = Q ? Q.D : {};
    TW.tf = function (c, k) { var u = String(c || '').replace('#', '').toUpperCase(); if (!u) return null; if (k === 'Next ER Date') return '#CFE0FF';
      return { 'FFFF00': '#FFD60A', 'FFC000': '#FFEE99', '92D050': '#8FD9AC', 'FFCCFF': '#FBD3D9', 'ECD5E9': '#FBD3D9', 'FF0000': '#F49AA7' }[u] || null; };
    TW.tfLegend = '<div class="tf-leg"><span><i style="background:#FFD60A"></i>Top tier</span><span><i style="background:#FFEE99"></i>Second tier</span><span><i style="background:#8FD9AC"></i>Third tier</span><span><i style="background:#fff;border:1px solid #CBD5E1"></i>No color = below the bar</span><span><i style="background:#FBD3D9"></i>Weak</span><span><i style="background:#F49AA7"></i>Very weak</span><span><i style="background:#CFE0FF"></i>Earnings within 14 days</span><span><b class="up">Green</b> / <b class="dn">red</b> text = positive / negative signal</span></div>';
    var RK = TW.RK;
    TW.stocks = TW.R.map(function (a) {
      var T = a[5], R = a[6], E = a[7], M = a[9], V = a[10], G = a[12], K = a[13], U = a[14], Pp = a[15];
      var o = { t: a[0], n: a[1], th: a[2], sec: a[3], beta: a[4], tech: { off: T[0], up: T[1], v50: T[2], v200: T[3], x: T[4], rsi: T[5], pos: T[6] },
        ret: { r1m: R[0], r3m: R[1], r6m: R[2], rytd: R[3], r1y: R[4], vq: R[5] },
        earn: { l4: E[0], l8: E[1], last: E[2], streak: E[3], div: E[4], mt: E[5], rt: E[6], et: E[7], yoy: E[8], prof4: E[9], next: E[10], h: E[11].map(function (h) { return { q: h[0], d: h[1], e: h[2], ee: h[3], eb: h[4], rb: h[5], rs: h[6], mv: h[7], ra: h[8], re: h[9] }; }), rl4: E[12], rl8: E[13], x: E[14] || null },
        fq: a[8].map(function (f) { return { p: f[0], k: f[1] ? 'E' : 'A', rev: f[2], npm: f[3], y: f[4] }; }), mg: { gross: M[0], op: M[1], net: M[2], fcf: M[3] }, val: { fpe: V[0], ps: V[1], peg: V[2] }, rg: a[11], news: [],
        P: { m: Pp[0], e: Pp[1], g: Pp[2], p: Pp[3], b: Pp[4] }, ws: a[16] };
      if (G) { var v = G[9]; o.gw = { s: G[0], f: G[1], gia: G[2], g4: G[3], 'new': G[4], imp: G[5], note: G[6], tr: v.map(function (x, i) { return [i === 0 ? G[7] : i === v.length - 1 ? G[8] : '', x]; }) }; }
      if (K) { var r = {}; K[2].forEach(function (x) { r[RK[x[0]]] = { e: x[1], s: x[2], w: x[3] || '' }; }); o.risk = { sum: K[0] || null, top: K[1], r: r }; }
      if (U) { o.run = { p: !!U[0], m: U[1] }; }
      return o;
    });
    if (app) app.innerHTML = '';
    /* No flash of the home page on refresh (Zev, Dec 12, 2026): keep the page area hidden until the add-on bundle has drawn the right page. */
    var shown = 0, show = function () { if (shown) return; shown = 1; document.documentElement.classList.remove('tw-boot'); if (app) app.style.visibility = ''; if (F) F.up(); };
    if (app) app.style.visibility = 'hidden'; setTimeout(show, 4000);
    return ['app.js', 'app2.js', 'app3.js', 'app4.js'].reduce(function (p, f) { return p.then(function () { return base(f); }); }, Promise.resolve()).then(function () { return BUNDLE.then(function (x) { if (x) { var s = document.createElement('script'); s.textContent = x; document.body.appendChild(s); return; } return ['site/app5.js', 'site/app6.js', 'site/app7.js', 'site/app8.js', 'site/app9.js', 'site/app10.js'].reduce(function (p, f) { return p.then(function () { return loadRemote(f); }); }, Promise.resolve());; }); }).then(show, show);
  }).catch(function (e) {
    document.documentElement.classList.remove('tw-boot');
    /* a damaged kept copy: throw it away and load everything again, once */
    try { if (F && F.from() !== 'network' && !sessionStorage.getItem('tw_fix')) { sessionStorage.setItem('tw_fix', '1'); localStorage.removeItem('tw_files'); caches.delete('tw-files-1').then(function () { location.reload(); }); return; } } catch (x) {}
    if (app) app.style.visibility = '';
    if (app) app.innerHTML = '<section class="sec"><div class="wrap"><p style="padding:80px 0;text-align:center;color:#F0324F">Could not load the data: ' + String(e.message || e) + '</p><p style="text-align:center"><button type="button" class="btn primary" onclick="location.reload()">Try Again</button></p></div></section>';
  });
})();