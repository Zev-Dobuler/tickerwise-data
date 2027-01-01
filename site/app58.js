/* Tickerwise app58 (Dec 14, 2026, Zev approved the 5 navigation upgrades from the teardown):
   1. Search: every result shows price and day move next to the Tickerwise score; an empty search box shows Recently Viewed stocks.
   2. Personal shortcuts: the ⭐ button opens a drop-down with your top watchlist stocks and Recently Viewed (desktop; tap still opens My Watchlist).
   3. Where you are: a breadcrumb on deep pages (e.g. Home › Markets › Sentiment), built from the menus themselves.
   4. Keyboard and screen readers: menus open with Enter/Space/↓, arrow keys move, Esc closes and returns focus, Tab out closes; skip link; visible focus rings.
   5. Phone menu: bigger thumb-sized rows (the groups and descriptions already match the desktop menus).
   Recently Viewed is kept in this browser only (localStorage tw-recent, last 8 stock pages opened). */
(function () {
  if (window.TW_APP58) return; window.TW_APP58 = 1;
  const X = () => window.TWX || {}, BY = () => X().BY || {};
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const recent = () => ls('tw-recent', []).filter(t => BY()[t]);
  const watch = () => ls('tw-watchlist', []).map(t => String(t).toUpperCase()).filter(t => BY()[t]);
  const price = t => { try { const s = X().pxSeries && X().pxSeries(t); return s && s.length ? s[s.length - 1].c : null; } catch (e) { return null; } };
  const day = t => { try { return X().chgP ? X().chgP(t, '1D') : null; } catch (e) { return null; } };
  const fmtP = v => v == null ? '' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtD = v => v == null || !isFinite(v) ? '' : `<i class="${v > 0 ? 'up' : v < 0 ? 'dn' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%</i>`;
  const scol = w => w >= 8 ? '#00B86B' : w >= 6 ? '#2F6BFF' : w >= 4 ? '#F5A524' : '#F0324F';
  /* Logos load fast in every stock list (Zev, January 1st, 2027: "they don't load immediately"). Before: each keystroke rebuilt the list with
     lazy-loaded pictures, and the square stayed blank white until the picture came. Now: the ticker letters show at once, pictures load
     right away (first 14 first), every logo that loaded once is remembered for the visit, and the most-used ones are fetched in the background. */
  const LGU = t => 'https://financialmodelingprep.com/image-stock/' + encodeURIComponent(t) + '.png', LGS = window.__twLGS || (window.__twLGS = {});
  /* white or very light logos on a clear background (ANET, SMH) get the navy square, like everywhere else on the site (app30) */
  const LIGHT = window.__twLGL || (window.__twLGL = {}), light = img => { try { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data; let n = 0, w = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 40) { n++; if (d[k] * .299 + d[k + 1] * .587 + d[k + 2] * .114 > 235) w++; } return n > 0 && n < 1560 && w / n >= 0.6; } catch (e) { return false; } };
  window.__twLGok = (img, t) => { LGS[t] = 1; if (LIGHT[t] == null) LIGHT[t] = light(img); const b = img.parentElement; if (b) { b.classList.add('lg-ok'); if (LIGHT[t]) b.classList.add('tw-lgd'); const x = b.querySelector('.lg-t'); if (x) x.remove(); } };
  window.__twLGbad = (img, t) => { LGS[t] = 0; img.remove(); };
  { const c3 = document.createElement('style'); c3.textContent = '.logo.lg2 .lg-t{font:800 10px/1 Inter,sans-serif;color:#475569;letter-spacing:-.02em}.logo.lg2:not(.lg-ok) img{position:absolute;opacity:0}.logo.lg2{position:relative}'; document.head.appendChild(c3);
    if (!document.querySelector('link[href*="financialmodelingprep"]')) { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = 'https://financialmodelingprep.com'; l.crossOrigin = 'anonymous'; document.head.appendChild(l); } }
  const warm = L => { const q = L.filter(t => LGS[t] == null && !warm.on[t]); let n = 0; const next = () => { const t = q.shift(); if (!t) return; warm.on[t] = 1; const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { LGS[t] = 1; next(); }; im.onerror = () => { LGS[t] = 0; next(); }; im.src = LGU(t); }; while (n++ < 6) next(); }; warm.on = {};
  const warmTop = () => { try { const R = JSON.parse(localStorage.getItem('tw-recent') || '[]'); warm([...R, ...(window.TWFEAT || []), ...((window.TWX || {}).S || []).filter(s => s.ws >= 7).map(s => s.t)].slice(0, 220)); } catch (e) {} };
  (window.requestIdleCallback || (f => setTimeout(f, 3000)))(warmTop, { timeout: 6000 });
  document.addEventListener('focusin', e => { if (e.target && e.target.matches && e.target.matches('input[data-twpick], #navq, input[type="search"]')) warmTop(); }, { once: true });
  document.addEventListener('input', e => { if (e.target && e.target.matches && e.target.matches('input[data-twpick], #navq')) { const v = (e.target.value || '').trim().toUpperCase(); if (v) warm(((window.TWX || {}).S || []).filter(s => s.t.startsWith(v) || (s.n || '').toUpperCase().includes(v)).slice(0, 40).map(s => s.t)); } });
  const row = (t, cls) => { const s = BY()[t] || {}, w = s.ws; return `<a href="#/stock/${esc(t)}" class="${cls || ''}" role="option"><div class="logo tw-lg lg2${LGS[t] === 1 ? ' lg-ok' : ''}${LIGHT[t] ? ' tw-lgd' : ''}" data-lg="${esc(t)}" title="${esc(t)}">${LGS[t] === 1 ? '' : `<span class="lg-t">${esc(t.replace(/-.*/, '').slice(0, 4))}</span>`}${LGS[t] === 0 ? '' : `<img alt="" crossorigin="anonymous" decoding="async" src="${LGU(t)}" onload="window.__twLGok(this,'${esc(t)}')" onerror="window.__twLGbad(this,'${esc(t)}')">`}</div><span class="tk">${esc(t)}</span><span class="nm">${esc(s.n || '')}</span><span class="tw-sx"><b>${fmtP(price(t))}</b>${fmtD(day(t))}</span>${w != null ? `<span class="badge" style="background:${scol(w)}1A;color:${scol(w)}">${w}/10</span>` : ''}</a>`; };

  const css = document.createElement('style'); css.id = 'tw-app58';
  css.textContent = `#navac .tw-sx{margin-left:auto;display:inline-flex;align-items:baseline;gap:6px;white-space:nowrap;font:600 12.5px Inter,sans-serif;color:#0B1B3F}#navac .tw-sx i{font-style:normal;font-weight:800;font-size:12px;color:#64748B}#navac .tw-sx i.up{color:#00A35C}#navac .tw-sx i.dn{color:#E11D48}
#navac{min-width:400px;max-width:calc(100vw - 24px)}#navac a{display:flex;align-items:center;gap:8px}#navac a .nm{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#navac a .tw-sx+.badge{margin-left:0}
#navac .tw-ach{display:flex;justify-content:space-between;align-items:center;padding:8px 12px 4px;font:700 11px Inter,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#64748B}#navac .tw-ach button{all:unset;cursor:pointer;font:600 12px Inter,sans-serif;letter-spacing:0;text-transform:none;color:#2F6BFF}
@media(max-width:700px){#navac{min-width:0!important;max-width:calc(100vw - 24px)}#navac .tw-sx b{display:none}#navac a .nm{display:none}}
.tw-wlp{position:fixed;z-index:1001;width:380px;max-height:calc(100vh - 90px);overflow-y:auto;background:#fff;border:1px solid var(--line,#E2E8F0);border-radius:16px;box-shadow:0 22px 50px -16px rgba(11,27,63,.35);padding:8px;display:none}.tw-wlp.open{display:block}
.tw-wlp h6{margin:6px 8px 4px;font:700 11px Inter,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#64748B;display:flex;justify-content:space-between}.tw-wlp h6 a{font:600 12px Inter,sans-serif;letter-spacing:0;text-transform:none;color:#2F6BFF;text-decoration:none}
.tw-wlp a.r{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:10px;text-decoration:none;color:#0B1B3F}.tw-wlp a.r:hover,.tw-wlp a.r:focus-visible{background:#F1F5FB}.tw-wlp .tk{font:800 13.5px Inter,sans-serif;min-width:50px}.tw-wlp .nm{flex:1;min-width:0;font:500 12.5px Inter,sans-serif;color:#64748B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tw-wlp .tw-sx{display:inline-flex;gap:6px;font:600 12.5px Inter,sans-serif;white-space:nowrap}.tw-wlp .tw-sx i{font-style:normal;font-weight:800;font-size:12px;color:#64748B}.tw-wlp .tw-sx i.up{color:#00A35C}.tw-wlp .tw-sx i.dn{color:#E11D48}
.tw-wlp .wt{font:700 12px Inter,sans-serif;color:#475569;white-space:nowrap;min-width:44px;text-align:right}.tw-wlp .badge{font:800 11.5px Inter,sans-serif;padding:2px 7px;border-radius:7px}.tw-wlp .logo{display:none}.tw-wlp p{margin:6px 8px 8px;font:500 12.5px Inter,sans-serif;color:#64748B}
.tw-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px;font:600 12.5px Inter,sans-serif;color:#64748B}.tw-crumb a{color:#475569;text-decoration:none}.tw-crumb a:hover{color:#2F6BFF;text-decoration:underline}.tw-crumb span[aria-current]{color:#0B1B3F}.tw-crumb i{font-style:normal;color:#CBD5E1}
.sp-head .tw-crumb{margin:0 0 10px}
.tw-skip{position:absolute;left:-9999px;top:8px;z-index:3000;background:#0B1B3F;color:#fff;padding:10px 14px;border-radius:10px;font:700 14px Inter,sans-serif;text-decoration:none}.tw-skip:focus{left:12px}
#tw-nav2 a:focus-visible,#tw-nav2 button:focus-visible,#tw-wl:focus-visible,#tw-pf:focus-visible,#navq:focus-visible,#navlinks a:focus-visible,#navlinks .nl-h:focus-visible,.tw-crumb a:focus-visible{outline:3px solid #7C3AED;outline-offset:2px;border-radius:10px}
@media(max-width:980px){#navlinks a[data-g].sh{min-height:52px;padding:10px 16px!important}#navlinks a[data-g] .pi{width:34px!important;height:34px!important;font-size:16px!important}#navlinks .nl-h{min-height:50px;padding:14px 16px!important}#navlinks>a:not([data-g]){min-height:48px;display:flex!important;align-items:center}}`;
  css.textContent += '@media(max-width:720px){#navac{left:-50px!important;right:-54px!important;width:auto!important;max-width:none!important}}';
  document.head.appendChild(css);

  /* 1b. The same list under any other stock box (Zev, December 30th, 2026: "the same exact thing, just like in the search bar"). Put data-twpick on the input:
     every match shows while typing (tickers first), an empty box shows Recently Viewed. A pick writes the ticker and fires a normal change event. */
  { const c2 = document.createElement('style'); c2.textContent = `.tw-pk{position:fixed;z-index:100000;overflow-y:auto;overscroll-behavior:contain;background:#fff;border:1px solid var(--line,#E2E8F0);border-radius:14px;box-shadow:0 18px 40px -8px rgba(11,27,63,.28);padding:6px;box-sizing:border-box}.tw-pk a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;text-decoration:none;color:#0B1B3F;cursor:pointer;font:500 14px Inter,sans-serif}.tw-pk a.hi,.tw-pk a:hover{background:#EEF4FF}.tw-pk .logo{flex:none;width:30px;height:30px;border-radius:9px}.tw-pk .tk{flex:none;min-width:48px;font-weight:800}.tw-pk .nm{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#51607A}.tw-pk .tw-sx{margin-left:auto;display:inline-flex;align-items:baseline;gap:8px;white-space:nowrap;font-weight:600}.tw-pk .tw-sx i{font-style:normal;font-weight:800;font-size:13px;color:#64748B;min-width:48px;text-align:right}.tw-pk .tw-sx i.up{color:#00A35C}.tw-pk .tw-sx i.dn{color:#E11D48}.tw-pk .badge{flex:none;min-width:44px;text-align:center;border-radius:999px;padding:3px 8px;font-weight:800;font-size:12.5px;box-sizing:border-box}.tw-pk p{margin:0!important;padding:8px 10px;font:700 12px Inter,sans-serif;color:#64748B}@media(max-width:700px){.tw-pk a{gap:8px;padding:8px 6px}.tw-pk .nm{display:none}.tw-pk .tw-sx{gap:4px}}`; document.head.appendChild(c2);
    let IN = null, BX = null, AT = 0; const shut = () => { if (BX) BX.remove(); BX = null; IN = null; };
    const find = q => { q = q.trim().toUpperCase().replace(/^\$/, ''); const A = X().S || []; if (!q) return recent(); const rk = s => { const t = s.t.toUpperCase(), n = (s.n || '').toUpperCase(); return t === q ? 0 : t.startsWith(q) ? 1 : n.startsWith(q) ? 2 : n.split(/[\s.\-&]+/).some(w => w.startsWith(q)) ? 3 : q.length > 1 && n.includes(q) ? 4 : 9; }; return A.map(s => [rk(s), s]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || (a[1].t < b[1].t ? -1 : 1)).map(x => x[1].t); };
    const paint = () => { if (!IN || !IN.isConnected) return shut(); const L = find(IN.value), e = !IN.value.trim(); if (!L.length && (e || IN.dataset.twpick)) { if (BX) BX.remove(); BX = null; return; } { const P = IN.closest('dialog[open]') || document.body; if (BX && BX.parentElement !== P) { BX.remove(); BX = null; } } if (!BX) { BX = document.createElement('div'); BX.className = 'tw-pk'; BX.setAttribute('role', 'listbox'); BX.addEventListener('mousedown', v => v.preventDefault()); BX.addEventListener('click', v => { v.preventDefault(); v.stopPropagation(); const a = v.target.closest('a'); if (a) take(a.dataset.pk); }); (IN.closest('dialog[open]') || document.body).appendChild(BX); }
      AT = 0; BX.scrollTop = 0; BX.innerHTML = (e ? '<p>Recently Viewed</p>' : '') + (L.length ? L.map((t, i) => row(t, i ? '' : 'hi').replace(`href="#/stock/${esc(t)}"`, `data-pk="${esc(t)}"`).replace('<img ', i < 14 ? '<img fetchpriority="high" ' : '<img ')).join('') : '<p>We don’t cover that stock yet.</p>'); place(); };
    /* fixed, so no card or table can cut it off. Narrow boxes get a wider list; it opens upwards when there is no room below */
    const place = () => { if (!BX) return; if (!IN || !IN.isConnected) return shut(); const r = IN.getBoundingClientRect(), W = document.documentElement.clientWidth, H = window.visualViewport ? Math.min(innerHeight, visualViewport.height + visualViewport.offsetTop) : innerHeight, w = Math.min(Math.max(r.width, 440), W - 20), dn = H - r.bottom - 14, up = r.top - 14, u = dn < 200 && up > dn, h = Math.max(120, Math.min(348, u ? up : dn)); BX.style.cssText = `width:${w}px;left:${Math.max(10, Math.min(r.left, W - w - 10))}px;max-height:${h}px;` + (u ? `bottom:${innerHeight - r.top + 6}px` : `top:${r.bottom + 6}px`); };
    addEventListener('scroll', e => { if (BX && e.target !== BX) place(); }, true); addEventListener('resize', place); if (window.visualViewport) visualViewport.addEventListener('resize', place);
    /* every older stock box (a plain datalist of our tickers) turns into this one when it is first tapped. Not Tickerdle: the price and score would give the answer away */
    const old = i => { if (i.tagName !== 'INPUT' || i.dataset.twpick != null) return; const l = i.getAttribute('list'), d = l && l !== 'r2-tdl' && document.getElementById(l), o = d && d.querySelector('option'); if ((o && BY()[o.value]) || i.id === 'tg-q' || i.getAttribute('aria-label') === 'Compare with any ticker') { i.dataset.twpick = 'old'; i.removeAttribute('list'); i.removeAttribute('maxlength'); i.setAttribute('autocomplete', 'off'); } };
    const take = t => { const i = IN; shut(); if (!i) return; i.value = t; i.dispatchEvent(new Event('input', { bubbles: true })); shut(); i.dispatchEvent(new Event('change', { bubbles: true })); };
    const isP = e => e.target && e.target.matches && e.target.matches('input[data-twpick]');
    document.addEventListener('focusin', e => { old(e.target); if (isP(e)) { IN = e.target; if (!IN.value.trim()) paint(); } });
    document.addEventListener('input', e => { if (isP(e) && e.isTrusted) { IN = e.target; paint(); } });
    document.addEventListener('focusout', e => { if (isP(e)) setTimeout(() => { if (document.activeElement !== IN) shut(); }, 0); });
    document.addEventListener('keydown', e => { if (!isP(e) || !BX) return; const A = $$('a', BX), k = e.key; if (k === 'Enter' && BY()[IN.value.trim().toUpperCase()] && !AT) { const i = IN; i.value = i.value.trim().toUpperCase(); BX.remove(); BX = null; return; } if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (BX) BX.remove(); BX = null; return; } if (!A.length) return; if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); A[AT].classList.remove('hi'); AT = (AT + (k === 'ArrowDown' ? 1 : A.length - 1)) % A.length; A[AT].classList.add('hi'); A[AT].scrollIntoView({ block: 'nearest' }); } else if (k === 'Enter' && IN.value.trim()) { e.preventDefault(); e.stopPropagation(); take(A[AT].dataset.pk); } }, true); }

  /* Recently Viewed: remember stock pages as they are opened */
  const track = () => { const m = location.hash.match(/^#\/stock\/([^/?#]+)/); if (!m) return; const t = decodeURIComponent(m[1]).toUpperCase(); if (!BY()[t]) return;
    const L = [t, ...ls('tw-recent', []).filter(x => x !== t)].slice(0, 8); try { localStorage.setItem('tw-recent', JSON.stringify(L)); } catch (e) {} };
  window.addEventListener('hashchange', track); setTimeout(track, 1500);

  /* 1. Search: price + day move on every result; Recently Viewed when the box is empty */
  const enrich = () => { const ac = $('#navac'); if (!ac) return; $$('a', ac).forEach(a => { if (a.querySelector('.tw-sx')) return; const tk = a.querySelector('.tk'); if (!tk) return; const t = tk.textContent.trim().toUpperCase(); if (!BY()[t]) return;
      const sp = document.createElement('span'); sp.className = 'tw-sx'; sp.innerHTML = `<b>${fmtP(price(t))}</b>${fmtD(day(t))}`; const b = a.querySelector('.badge'); b ? b.before(sp) : a.appendChild(sp); }); };
  const empty = () => { const q = $('#navq'), ac = $('#navac'); if (!q || !ac || q.value.trim() || document.activeElement !== q) return; const R = recent(); if (!R.length) return;
    ac.innerHTML = `<div class="tw-ach">Recently Viewed <button type="button" data-twclr>Clear</button></div>` + R.slice(0, 6).map((t, i) => row(t, i ? '' : 'hi')).join(''); ac.classList.add('show'); ac.setAttribute('role', 'listbox'); };
  let ob = 0; const hook = () => { const q = $('#navq'), ac = $('#navac'); if (!q || !ac || q.dataset.tw58) return !!(q && ac); q.dataset.tw58 = 1;
    q.setAttribute('aria-label', 'Search stocks and themes'); q.setAttribute('aria-controls', 'navac'); q.setAttribute('aria-autocomplete', 'list');
    q.addEventListener('focus', () => setTimeout(empty, 30)); q.addEventListener('input', () => setTimeout(() => { empty(); enrich(); }, 30));
    ac.addEventListener('mousedown', e => { if (e.target.closest('[data-twclr]')) { e.preventDefault(); try { localStorage.removeItem('tw-recent'); } catch (x) {} ac.classList.remove('show'); ac.innerHTML = ''; } });
    /* a tapped result opens its page, so the list closes (Zev, Dec 26, 2026: it stayed open over the page). Links made here have no handler in app.js pick() */
    const shut = () => { ac.classList.remove('show'); q.value = ''; q.blur(); };
    ac.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(shut, 0); }); window.addEventListener('hashchange', shut);
    new MutationObserver(() => { if (!ob) ob = setTimeout(() => { ob = 0; enrich(); }, 30); }).observe(ac, { childList: true }); return true; };
  if (!hook()) { const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 20000); }

  /* 2. ⭐ and 💼 drop-downs (Zev, Dec 14, 2026): the top 10 stocks by weight, each with price, day move and score.
     My Portfolio: weight = share of the portfolio's value (shares × last price). My Watchlist has no position sizes, so weight = market cap
     (the same sizing the heatmap uses for My Watchlist). The ⭐ also lists up to 3 Recently Viewed stocks. Desktop hover / keyboard; a click still opens the page. */
  const fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cap = t => { try { return X().cap ? X().cap(t) : null; } catch (e) { return null; } };
  const port = () => { try { const P = ls('tw_port', null); if (!P || !P.list || !P.list.length) return []; const pf = P.list.find(x => x.id === P.cur) || P.list[0], Q = {}, LP = {};
      (pf.tx || []).slice().sort((a, b) => String(a.d).localeCompare(String(b.d))).forEach(x => { const t = String(x.t || '').toUpperCase(); if (!t) return; Q[t] = (Q[t] || 0) + (x.k === 's' ? -1 : 1) * (+x.q || 0); if (+x.p) LP[t] = +x.p; });
      const H = Object.keys(Q).filter(t => Q[t] > 1e-9).map(t => { const px = price(t) || LP[t]; return { t, v: px ? Q[t] * px : 0 }; }).filter(x => x.v > 0), tot = H.reduce((a, b) => a + b.v, 0);
      return H.map(x => ({ t: x.t, w: tot ? x.v / tot * 100 : null })).sort((a, b) => b.w - a.w); } catch (e) { return []; } };
  const wlist = () => watch().map(t => ({ t, c: cap(t) || 0 })).sort((a, b) => b.c - a.c);
  const capF = c => !c ? '' : c >= 1e12 ? '$' + (c / 1e12).toFixed(2) + 'T' : c >= 1e9 ? '$' + Math.round(c / 1e9) + 'B' : '$' + Math.round(c / 1e6) + 'M';
  const r2 = (t, extra) => { const s = BY()[t] || {}, w = s.ws; return `<a class="r" href="#/stock/${esc(t)}" role="menuitem"><span class="tk">${esc(t)}</span><span class="nm">${esc(s.n || '')}</span>${extra != null ? `<span class="wt">${extra}</span>` : ''}<span class="tw-sx"><b>${fmtP(price(t))}</b>${fmtD(day(t))}</span>${w != null ? `<span class="badge" style="background:${scol(w)}1A;color:${scol(w)}">${w}/10</span>` : ''}</a>`; };
  const KIND = {
    wl: { btn: '#tw-wl', id: 'tw-wlp', label: 'My Watchlist', paint: () => { const W = wlist(), top = W.slice(0, 10).map(x => x.t), R = recent().filter(t => !top.includes(t)).slice(0, 3);
        return `<h6>My Watchlist · by market cap <a href="#/watchlist">See all${W.length > 10 ? ' ' + W.length : ''} →</a></h6>${W.length ? W.slice(0, 10).map(x => r2(x.t, capF(x.c))).join('') : '<p>Tap the ☆ on any stock page to add it here.</p>'}`
          + (R.length ? `<h6 style="margin-top:10px">Recently Viewed</h6>${R.map(t => r2(t)).join('')}` : ''); } },
    pf: { btn: '#tw-pf', id: 'tw-pfp', label: 'My Portfolio', paint: () => { const H = port();
        return `<h6>My Portfolio · by weight <a href="#/myportfolio">See all${H.length > 10 ? ' ' + H.length : ''} →</a></h6>${H.length ? H.slice(0, 10).map(x => r2(x.t, x.w != null ? x.w.toFixed(1) + '%' : '')).join('') : '<p>Add your holdings in My Portfolio to see them here.</p>'}`; } } };
  const POP = {}, PT = {};
  const closeP = (k, ms) => { const ks = k ? [k] : Object.keys(KIND); ks.forEach(k2 => { clearTimeout(PT[k2]); PT[k2] = setTimeout(() => { if (POP[k2]) POP[k2].classList.remove('open'); const b = $(KIND[k2].btn); if (b) b.setAttribute('aria-expanded', 'false'); }, ms); }); };
  const openP = k => { const K = KIND[k], b = $(K.btn); if (!b) return; Object.keys(KIND).forEach(o => { if (o !== k) closeP(o, 0); }); clearTimeout(PT[k]); let p = POP[k];
    if (!p) { p = POP[k] = document.createElement('div'); p.className = 'tw-wlp'; p.id = K.id; p.setAttribute('role', 'menu'); p.setAttribute('aria-label', K.label); document.body.appendChild(p);
      p.addEventListener('mouseenter', () => clearTimeout(PT[k])); p.addEventListener('mouseleave', () => closeP(k, 250)); p.addEventListener('click', e => { if (e.target.closest('a')) closeP(k, 0); });
      p.addEventListener('keydown', e => { const L = $$('a', p), i = L.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[0]).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (L[i - 1] || L[L.length - 1]).focus(); } else if (e.key === 'Escape') { closeP(k, 0); b.focus(); } });
      p.addEventListener('focusout', e => { if (!p.contains(e.relatedTarget) && e.relatedTarget !== b) closeP(k, 0); }); }
    p.innerHTML = K.paint(); const r = b.getBoundingClientRect(), vw = document.documentElement.clientWidth; p.style.top = Math.round(r.bottom + 8) + 'px'; p.style.left = Math.round(Math.max(12, Math.min(r.right - 380, vw - 392))) + 'px';
    p.classList.add('open'); b.setAttribute('aria-expanded', 'true'); };
  const wire = () => Object.keys(KIND).forEach(k => { const b = $(KIND[k].btn); if (!b || b.dataset.tw58) return; b.dataset.tw58 = 1; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', KIND[k].id);
    if (fine) { b.addEventListener('mouseenter', () => { if (innerWidth > 980) openP(k); }); b.addEventListener('mouseleave', () => closeP(k, 250)); }
    b.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === ' ') && innerWidth > 980) { e.preventDefault(); openP(k); const a = POP[k] && POP[k].querySelector('a'); if (a) a.focus(); } else if (e.key === 'Escape') closeP(k, 0); }); });
  window.addEventListener('hashchange', () => closeP(null, 0)); window.addEventListener('scroll', () => closeP(null, 0), { passive: true });

  /* 3. Breadcrumb on deep pages, using the menus to name the section */
  const NAMES = { stock: 'Stocks', markets: 'Markets', screener: 'Screener', insights: 'News', paper: 'Paper Trading', social: 'Social Trading', theme: 'Themes', investors: 'Famous Investors', community: 'Community' };
  const LAND = { stock: '#/screener', theme: '#/themes', social: '#/social', paper: '#/paper', insights: '#/insights', markets: '#/markets', screener: '#/screener', investors: '#/investors', community: '#/community' };
  const group = h => { const a = $$('#tw-nav2 .dd[data-mk] a[href]').find(x => x.getAttribute('href') === h); return a ? a.closest('.dd').dataset.mk : ''; };
  const crumbs = () => { const raw = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0], p = raw.split('/').filter(Boolean), k = p[0] || ''; if (!k) return null;
    const h = '#/' + p.slice(0, 2).join('/'), g = group(h) || group('#/' + k);
    if (k === 'stock') return null; /* stock pages already have their own breadcrumb (Home / sector / ticker) */
    { const ck = p.length < 2 && window.TWCKPATH && window.TWCKPATH(k), t1 = ck && $('#app .page-h h1'); if (ck) return t1 ? [['#/', 'Home'], ck, ['', t1.childNodes[0].textContent.trim()]] : null; } /* app108 */
    if (p.length < 2 && !g) return null;
    const h1 = $('#app .page-h h1'), title = h1 ? h1.childNodes[0] && h1.childNodes[0].textContent.trim() || h1.textContent.trim() : '';
    const C = [['#/', 'Home']]; if (g) C.push(['', g]);
    if (p.length >= 2 && NAMES[k] && !(g && g === NAMES[k])) C.push([LAND[k] || '#/' + k, NAMES[k]]);
    if (title && (!C.length || C[C.length - 1][1] !== title)) C.push(['', title]); return C.length > 2 ? C : null; };
  const crumb = () => { const C = crumbs(); $$('.tw-crumb').forEach(e => { if (!C || e.dataset.k !== location.hash) e.remove(); }); if (!C) return;
    const tgt = $('#app .page-h .wrap'); if (!tgt || $('.tw-crumb', tgt)) return;
    const n = document.createElement('nav'); n.className = 'tw-crumb'; n.setAttribute('aria-label', 'Breadcrumb'); n.dataset.k = location.hash;
    n.innerHTML = C.map((c, i) => i === C.length - 1 ? `<span aria-current="page">${esc(c[1])}</span>` : c[0] ? `<a href="${c[0]}"${window.TWCKPATH && window.TWCKPATH(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]) && c[0] !== '#/' ? ' data-tooltab' : ''}>${esc(c[1])}</a>` : `<span>${esc(c[1])}</span>`).join('<i aria-hidden="true">›</i>');
    tgt.prepend(n); };

  /* 4. Keyboard and screen-reader access for the header menus */
  const kb = () => { const n = $('#tw-nav2'); if (!n || n.dataset.tw58) return; n.dataset.tw58 = 1;
    $$('.dd', n).forEach((d, i) => { const b = d.querySelector(':scope > button'), m = d.querySelector('.mn'); if (!b || !m) return; m.id = m.id || 'tw-mn-' + i; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-controls', m.id); });
    const tops = () => $$(':scope > a, :scope > .dd > button', n);
    const links = d => $$('.mn a[href]', d).filter(a => a.offsetParent !== null);
    const open = d => { if (!d.classList.contains('open')) d.querySelector(':scope > button').click(); };
    const close = (d, focus) => { d.classList.remove('open'); const b = d.querySelector(':scope > button'); b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); };
    n.addEventListener('keydown', e => { const t = e.target, d = t.closest('.dd'), T = tops(), ti = T.indexOf(t);
      if (ti >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); const nx = T[(ti + (e.key === 'ArrowRight' ? 1 : T.length - 1)) % T.length]; $$('.dd.open', n).forEach(x => close(x)); nx.focus(); return; }
      if (d && t.matches('.dd > button') && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(d); setTimeout(() => { const L = links(d); if (L[0]) L[0].focus(); }, 30); return; }
      if (d && t.closest('.mn')) { const L = links(d), i = L.indexOf(t);
        if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[0]).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (L[i - 1] || L[L.length - 1]).focus(); }
        else if (e.key === 'Home') { e.preventDefault(); L[0].focus(); } else if (e.key === 'End') { e.preventDefault(); L[L.length - 1].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); close(d, true); } }
      else if (d && e.key === 'Escape') { close(d, true); } });
    n.addEventListener('focusout', e => { const d = e.target.closest('.dd'); if (d && !d.contains(e.relatedTarget)) setTimeout(() => { if (!d.contains(document.activeElement)) close(d); }, 0); });
    /* phone menu: section headers act as buttons */
    const nl = $('#navlinks'); if (nl) { const fixH = () => $$('.nl-h', nl).forEach(h => { if (h.dataset.tw58) { h.setAttribute('aria-expanded', h.classList.contains('op')); return; } h.dataset.tw58 = 1; h.tabIndex = 0; h.setAttribute('role', 'button'); h.setAttribute('aria-expanded', h.classList.contains('op'));
        h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.click(); } }); });
      fixH(); new MutationObserver(fixH).observe(nl, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } };
  const skip = () => { if ($('.tw-skip')) return; const a = document.createElement('a'); a.className = 'tw-skip'; a.href = '#app'; a.textContent = 'Skip to content';
    a.addEventListener('click', e => { e.preventDefault(); const m = document.getElementById('app'); if (m) { m.tabIndex = -1; m.focus(); } }); document.body.prepend(a); };

  let t0 = 0; const run = () => { t0 = 0; wire(); kb(); skip(); crumb(); };
  const app = document.getElementById('app'); if (app) new MutationObserver(() => { if (!t0) t0 = setTimeout(run, 300); }).observe(app, { childList: true, subtree: true });
  window.addEventListener('hashchange', () => setTimeout(run, 450)); setTimeout(run, 1200); setTimeout(run, 3000);
})();
;/* Browsers put the saved login email in the stock search (Zev, December 26th, 2026). Cause: the old hidden sign-up form (#mform in index.html, unused since the Wix login) has a password box, so the search looked like its user name box.
   The password box becomes a plain one, the searches say what they are, and an email that nobody typed is cleared. */
(function () {
if (window.TWNOFILL) return; window.TWNOFILL = 1; const IDS = ['navq', 'heroq', 'cq'], typed = new WeakSet(), MAIL = /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/;
document.addEventListener('beforeinput', e => { if (e.isTrusted && e.target && IDS.includes(e.target.id) && e.inputType !== 'insertReplacementText') typed.add(e.target); }, true);
function tidy() { document.querySelectorAll('#mform input[type=password]').forEach(p => { p.value = ''; p.type = 'text'; p.autocomplete = 'off'; p.disabled = true; }); document.querySelectorAll('#mform input[type=email]').forEach(p => { p.value = ''; p.type = 'text'; p.autocomplete = 'off'; });
  IDS.forEach(id => { const i = document.getElementById(id); if (!i) return; if (!i.name) { i.name = 'stock-search'; i.setAttribute('inputmode', 'search'); i.setAttribute('data-1p-ignore', ''); i.setAttribute('data-lpignore', 'true'); i.setAttribute('data-form-type', 'other'); }
    if (!i.value) typed.delete(i); else if (!typed.has(i) && MAIL.test(i.value)) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); } }); }
tidy(); let n = 0; const t = setInterval(() => { tidy(); if (++n > 60) clearInterval(t); }, 250);
['focusin', 'input', 'change', 'pointerdown'].forEach(k => document.addEventListener(k, () => setTimeout(tidy, 0), true)); ['pageshow', 'hashchange', 'focus'].forEach(k => window.addEventListener(k, () => { tidy(); setTimeout(tidy, 400); }));
})();
