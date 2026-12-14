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
  const row = (t, cls) => { const s = BY()[t] || {}, w = s.ws; return `<a href="#/stock/${esc(t)}" class="${cls || ''}" role="option"><div class="logo tw-lg" style="background:linear-gradient(135deg,#2F6BFF,#00B3C7)" data-lg="${esc(t)}" title="${esc(t)}"><img alt="" crossorigin="anonymous" src="https://financialmodelingprep.com/image-stock/${esc(t)}.png" onerror="this.remove()"></div><span class="tk">${esc(t)}</span><span class="nm">${esc(s.n || '')}</span><span class="tw-sx"><b>${fmtP(price(t))}</b>${fmtD(day(t))}</span>${w != null ? `<span class="badge" style="background:${scol(w)}1A;color:${scol(w)}">${w}/10</span>` : ''}</a>`; };

  const css = document.createElement('style'); css.id = 'tw-app58';
  css.textContent = `#navac .tw-sx{margin-left:auto;display:inline-flex;align-items:baseline;gap:6px;white-space:nowrap;font:600 12.5px Inter,sans-serif;color:#0B1B3F}#navac .tw-sx i{font-style:normal;font-weight:800;font-size:12px;color:#64748B}#navac .tw-sx i.up{color:#00A35C}#navac .tw-sx i.dn{color:#E11D48}
#navac{min-width:400px;max-width:calc(100vw - 24px)}#navac a{display:flex;align-items:center;gap:8px}#navac a .nm{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#navac a .tw-sx+.badge{margin-left:0}
#navac .tw-ach{display:flex;justify-content:space-between;align-items:center;padding:8px 12px 4px;font:700 11px Inter,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#64748B}#navac .tw-ach button{all:unset;cursor:pointer;font:600 12px Inter,sans-serif;letter-spacing:0;text-transform:none;color:#2F6BFF}
@media(max-width:700px){#navac{min-width:0!important;max-width:calc(100vw - 24px)}#navac .tw-sx b{display:none}#navac a .nm{display:none}}
.tw-wlp{position:fixed;z-index:1001;width:340px;background:#fff;border:1px solid var(--line,#E2E8F0);border-radius:16px;box-shadow:0 22px 50px -16px rgba(11,27,63,.35);padding:8px;display:none}.tw-wlp.open{display:block}
.tw-wlp h6{margin:6px 8px 4px;font:700 11px Inter,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#64748B;display:flex;justify-content:space-between}.tw-wlp h6 a{font:600 12px Inter,sans-serif;letter-spacing:0;text-transform:none;color:#2F6BFF;text-decoration:none}
.tw-wlp a.r{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:10px;text-decoration:none;color:#0B1B3F}.tw-wlp a.r:hover,.tw-wlp a.r:focus-visible{background:#F1F5FB}.tw-wlp .tk{font:800 13.5px Inter,sans-serif;min-width:50px}.tw-wlp .nm{flex:1;min-width:0;font:500 12.5px Inter,sans-serif;color:#64748B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tw-wlp .tw-sx{display:inline-flex;gap:6px;font:600 12.5px Inter,sans-serif;white-space:nowrap}.tw-wlp .tw-sx i{font-style:normal;font-weight:800;font-size:12px;color:#64748B}.tw-wlp .tw-sx i.up{color:#00A35C}.tw-wlp .tw-sx i.dn{color:#E11D48}
.tw-wlp .badge{font:800 11.5px Inter,sans-serif;padding:2px 7px;border-radius:7px}.tw-wlp .logo{display:none}.tw-wlp p{margin:6px 8px 8px;font:500 12.5px Inter,sans-serif;color:#64748B}
.tw-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px;font:600 12.5px Inter,sans-serif;color:#64748B}.tw-crumb a{color:#475569;text-decoration:none}.tw-crumb a:hover{color:#2F6BFF;text-decoration:underline}.tw-crumb span[aria-current]{color:#0B1B3F}.tw-crumb i{font-style:normal;color:#CBD5E1}
.sp-head .tw-crumb{margin:0 0 10px}
.tw-skip{position:absolute;left:-9999px;top:8px;z-index:3000;background:#0B1B3F;color:#fff;padding:10px 14px;border-radius:10px;font:700 14px Inter,sans-serif;text-decoration:none}.tw-skip:focus{left:12px}
#tw-nav2 a:focus-visible,#tw-nav2 button:focus-visible,#tw-wl:focus-visible,#tw-pf:focus-visible,#navq:focus-visible,#navlinks a:focus-visible,#navlinks .nl-h:focus-visible,.tw-crumb a:focus-visible{outline:3px solid #7C3AED;outline-offset:2px;border-radius:10px}
@media(max-width:980px){#navlinks a[data-g].sh{min-height:52px;padding:10px 16px!important}#navlinks a[data-g] .pi{width:34px!important;height:34px!important;font-size:16px!important}#navlinks .nl-h{min-height:50px;padding:14px 16px!important}#navlinks>a:not([data-g]){min-height:48px;display:flex!important;align-items:center}}`;
  document.head.appendChild(css);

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
    new MutationObserver(() => { if (!ob) ob = setTimeout(() => { ob = 0; enrich(); }, 30); }).observe(ac, { childList: true }); return true; };
  if (!hook()) { const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 20000); }

  /* 2. ⭐ drop-down: top watchlist names + Recently Viewed (desktop hover / keyboard focus) */
  const fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  let pop = null, pt = 0;
  const paint = () => { const W = watch(), R = recent().filter(t => !W.slice(0, 5).includes(t));
    const r2 = t => { const s = BY()[t] || {}, w = s.ws; return `<a class="r" href="#/stock/${esc(t)}"><span class="tk">${esc(t)}</span><span class="nm">${esc(s.n || '')}</span><span class="tw-sx"><b>${fmtP(price(t))}</b>${fmtD(day(t))}</span>${w != null ? `<span class="badge" style="background:${scol(w)}1A;color:${scol(w)}">${w}/10</span>` : ''}</a>`; };
    pop.innerHTML = `<h6>My Watchlist <a href="#/watchlist">See all${W.length > 5 ? ' ' + W.length : ''} →</a></h6>${W.length ? W.slice(0, 5).map(r2).join('') : '<p>Tap the ☆ on any stock page to add it here.</p>'}`
      + (R.length ? `<h6 style="margin-top:10px">Recently Viewed</h6>${R.slice(0, 5).map(r2).join('')}` : ''); };
  const place = b => { const r = b.getBoundingClientRect(), vw = document.documentElement.clientWidth; pop.style.top = Math.round(r.bottom + 8) + 'px'; pop.style.left = Math.round(Math.max(12, Math.min(r.right - 340, vw - 352))) + 'px'; };
  const openP = b => { clearTimeout(pt); if (!pop) { pop = document.createElement('div'); pop.className = 'tw-wlp'; pop.id = 'tw-wlp'; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', 'My stocks'); document.body.appendChild(pop);
      pop.addEventListener('mouseenter', () => clearTimeout(pt)); pop.addEventListener('mouseleave', () => closeP(250)); pop.addEventListener('click', e => { if (e.target.closest('a')) closeP(0); });
      pop.addEventListener('keydown', e => { const L = $$('a', pop), i = L.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[0]).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (L[i - 1] || L[L.length - 1]).focus(); } else if (e.key === 'Escape') { closeP(0); const w = $('#tw-wl'); if (w) w.focus(); } });
      pop.addEventListener('focusout', e => { if (!pop.contains(e.relatedTarget) && e.relatedTarget !== $('#tw-wl')) closeP(0); }); }
    paint(); place(b); pop.classList.add('open'); b.setAttribute('aria-expanded', 'true'); };
  const closeP = ms => { clearTimeout(pt); pt = setTimeout(() => { if (pop) pop.classList.remove('open'); const w = $('#tw-wl'); if (w) w.setAttribute('aria-expanded', 'false'); }, ms); };
  const wire = () => { const w = $('#tw-wl'); if (!w || w.dataset.tw58) return; w.dataset.tw58 = 1; w.setAttribute('aria-haspopup', 'true'); w.setAttribute('aria-expanded', 'false'); w.setAttribute('aria-controls', 'tw-wlp');
    if (fine) { w.addEventListener('mouseenter', () => { if (innerWidth > 980) openP(w); }); w.addEventListener('mouseleave', () => closeP(250)); }
    w.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === ' ') && innerWidth > 980) { e.preventDefault(); openP(w); const a = pop && pop.querySelector('a'); if (a) a.focus(); } else if (e.key === 'Escape') closeP(0); }); };
  window.addEventListener('hashchange', () => closeP(0)); window.addEventListener('scroll', () => { if (pop && pop.classList.contains('open')) closeP(0); }, { passive: true });

  /* 3. Breadcrumb on deep pages, using the menus to name the section */
  const NAMES = { stock: 'Stocks', markets: 'Markets', screener: 'Screener', insights: 'News', paper: 'Paper Trading', social: 'Social Trading', theme: 'Themes', investors: 'Famous Investors', community: 'Community' };
  const LAND = { stock: '#/screener', theme: '#/themes', social: '#/social', paper: '#/paper', insights: '#/insights', markets: '#/markets', screener: '#/screener', investors: '#/investors', community: '#/community' };
  const group = h => { const a = $$('#tw-nav2 .dd[data-mk] a[href]').find(x => x.getAttribute('href') === h); return a ? a.closest('.dd').dataset.mk : ''; };
  const crumbs = () => { const raw = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0], p = raw.split('/').filter(Boolean), k = p[0] || ''; if (!k) return null;
    const h = '#/' + p.slice(0, 2).join('/'), g = group(h) || group('#/' + k);
    if (k === 'stock') return null; /* stock pages already have their own breadcrumb (Home / sector / ticker) */
    if (p.length < 2 && !g) return null;
    const h1 = $('#app .page-h h1'), title = h1 ? h1.childNodes[0] && h1.childNodes[0].textContent.trim() || h1.textContent.trim() : '';
    const C = [['#/', 'Home']]; if (g) C.push(['', g]);
    if (p.length >= 2 && NAMES[k] && !(g && g === NAMES[k])) C.push([LAND[k] || '#/' + k, NAMES[k]]);
    if (title && (!C.length || C[C.length - 1][1] !== title)) C.push(['', title]); return C.length > 2 ? C : null; };
  const crumb = () => { const C = crumbs(); $$('.tw-crumb').forEach(e => { if (!C || e.dataset.k !== location.hash) e.remove(); }); if (!C) return;
    const tgt = $('#app .page-h .wrap'); if (!tgt || $('.tw-crumb', tgt)) return;
    const n = document.createElement('nav'); n.className = 'tw-crumb'; n.setAttribute('aria-label', 'Breadcrumb'); n.dataset.k = location.hash;
    n.innerHTML = C.map((c, i) => i === C.length - 1 ? `<span aria-current="page">${esc(c[1])}</span>` : c[0] ? `<a href="${c[0]}">${esc(c[1])}</a>` : `<span>${esc(c[1])}</span>`).join('<i aria-hidden="true">›</i>');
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
