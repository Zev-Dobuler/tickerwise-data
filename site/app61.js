/* Tickerwise app61 (Dec 14, 2026, Zev approved): section tabs that mirror the header menus.
   - Every page in the Markets menu gets the Markets tabs; every page in the Research menu (Stock Lists, Find Ideas, Tools) gets the Research tabs.
   - Tabs are built from the menu itself (#tw-nav2), so a menu change updates the tabs too. Grouped like the menu, with the menu's icons;
     hovering a tab shows the menu's one-line description. The active tab uses the brand gradient.
   - Replaces the old Markets tabs and the quick-link pills under them (they are hidden, not deleted). Insider Trading, Short Interest and
     Industry Champions now sit in the Research tabs, where the menu files them. Phones: one row per bar that swipes sideways.
   Restore the old tabs: delete 61 from kit/bundle.sh. */
(function () {
  if (window.TW_APP61) return; window.TW_APP61 = 1;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const NAME = { '#/stay-invested': 'Stay Invested', '#/broken-or-on-sale': 'Stocks Down 30%', '#/markets': 'Overview', '#/markets/sentiment': 'Sentiment', '#/market-temperature': 'Market Temperature', '#/markets/breadth': 'Breadth', '#/market-worries': 'Risks & Worries', '#/markets/valuation': 'Valuation', '#/rate-sensitivity': 'Rate Sensitivity',
    '#/markets/calendar': 'Calendar', '#/investors': 'Famous Investors', '#/breakouts': 'Breakouts', '#/short-interest': 'Short Interest', '#/highs-lows': 'Highs & Lows' };
  const ALIAS = { theme: '#/themes', investor: '#/investors' };
  let CACHE = null;
  const groups = () => { if (CACHE) return CACHE; const out = {};
    ['Markets', 'Research'].forEach(mk => { const d = $(`#tw-nav2 .dd[data-mk="${mk}"]`); if (!d) return; const seen = new Set(), G = [];
      $$('.twm-mc', d).forEach(c => { if (/^Check My Stocks/.test((c.querySelector('h5') || {}).textContent || '')) return; const L = []; $$('a.twm-mi', c).forEach(a => { const h = a.getAttribute('href'), go = a.dataset.tgo || ''; if (!h || seen.has(h + '|' + go)) return; seen.add(h + '|' + go);
          L.push({ h, go, i: (a.querySelector('i') || {}).textContent || '', n: (!go && NAME[h]) || ((a.querySelector('b') || {}).textContent || '').replace(/\s*🔒\s*/g, '').replace(/\s+New$/, '').trim(), d: ((a.querySelector('small') || {}).textContent || '').trim() }); });
        if (L.length) G.push({ g: ((c.querySelector('h5') || {}).textContent || '').trim(), L }); });
      /* a tab only, not in the Research menu (Zev, December 25th, 2026): the menu link lives under Trading */
      const FI = mk === 'Research' && G.find(g => g.g === 'Find Ideas'); if (FI && !FI.L.some(x => x.h === '#/strategies')) FI.L.push({ h: '#/strategies', go: '', i: '🧪', n: 'Strategy Lab', d: '23 strategies race. See what each one is buying' });
      if (G.length) out[mk] = G; });
    if (out.Markets && out.Research) CACHE = out; return out; };
  const cur = () => { const p = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0].split('/').filter(Boolean); return { two: '#/' + p.slice(0, 2).join('/'), one: '#/' + (p[0] || ''), first: p[0] || '' }; };
  const which = () => { const G = groups(), c = cur(); if (c.two === '#/markets/geo') c.two = c.one = '#/market-worries'; /* its third tab (app124) */ for (const mk of ['Markets', 'Research']) { const all = (G[mk] || []).flatMap(g => g.L); let a = all.find(x => x.h === c.two) || all.find(x => x.h === c.one) || (ALIAS[c.first] && all.find(x => x.h === ALIAS[c.first]));
      if (a) return { mk, act: a.h }; } return null; };

  const css = document.createElement('style'); css.id = 'tw-tabs61';
  css.textContent = `.tw-tb-on .subnav,.tw-tb-on #p35-strip{display:none!important}
.tw-tb{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin:16px 0 2px}.tw-tbg{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.tw-tbl{font:700 11px Inter,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#94A3B8;margin-right:2px;white-space:nowrap}
.tw-tbt{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 11px;border-radius:999px;border:1.5px solid var(--line,#E2E8F0);background:#fff;color:#0B1B3F;font:700 14px Inter,sans-serif;text-decoration:none;white-space:nowrap;transition:border-color .15s,box-shadow .15s,transform .15s}
.tw-tbt i{font-style:normal;font-size:15px;line-height:1}.tw-tbt:hover{border-color:#B9C7FF;box-shadow:0 6px 16px -10px rgba(47,107,255,.6);transform:translateY(-1px)}
.tw-tbt.on{background:linear-gradient(90deg,#2F6BFF,#7C4DFF);border-color:transparent;color:#fff;box-shadow:0 8px 18px -10px rgba(76,77,255,.8)}
.tw-tbt:focus-visible{outline:3px solid #7C3AED;outline-offset:2px}
@media(max-width:760px){.tw-tb{flex-wrap:nowrap;overflow-x:auto;gap:10px;margin:14px -16px 0;padding:0 16px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.tw-tb::-webkit-scrollbar{display:none}.tw-tbg{flex-wrap:nowrap}.tw-tbt{height:40px}}`;
  document.head.appendChild(css);

  const paint = () => { const w = which(), ph = $('#app .page-h .wrap') || $('#app .tr-hero .wrap'); const old = $('#tw-tb');
    if (!w || !ph) { if (old && (!ph || !ph.contains(old))) old.remove(); return; }
    if (old && ph.contains(old) && old.dataset.k === location.hash) return; if (old) old.remove();
    const GA = groups()[w.mk], G = w.mk === 'Research' ? GA.filter(g => g.L.some(x => x.h === w.act && !x.go)).slice(0, 1) : GA; /* Research pages show only the row they are in (Zev, December 29th, 2026: too many tabs); the menu still has everything */ if (!G.length) return; const n = document.createElement('nav'); n.id = 'tw-tb'; n.className = 'tw-tb'; n.dataset.k = location.hash; n.setAttribute('aria-label', w.mk + ' sections');
    n.innerHTML = G.map(g => `<div class="tw-tbg" role="group" aria-label="${esc(g.g)}"><span class="tw-tbl">${esc(g.g)}</span>${g.L.map(x => { const on = x.h === w.act && !x.go; return `<a class="tw-tbt${on ? ' on' : ''}" href="${x.h}"${x.go ? ` data-tgo="${esc(x.go)}"` : ''} title="${esc(x.d)}"${on ? ' aria-current="page"' : ''}><i aria-hidden="true">${x.i}</i>${esc(x.n)}</a>`; }).join('')}</div>`).join('');
    ph.appendChild(n); ph.classList.add('tw-tb-on');
    const a = n.querySelector('.tw-tbt.on'); /* again after the fonts are in: they widen the tabs. Stops as soon as the visitor touches the row */
    let hands = 0; ['pointerdown', 'touchstart', 'wheel'].forEach(e => n.addEventListener(e, () => { hands = 1; }, { passive: true, once: true }));
    const show = () => { if (a && !hands && n.isConnected && n.scrollWidth > n.clientWidth) n.scrollLeft += a.getBoundingClientRect().left - n.getBoundingClientRect().left - 24; }; show(); [400, 1200, 2500].forEach(t => setTimeout(show, t)); spy(); };
  /* section tabs light up when their section is on screen (Zev, Dec 15, 2026: menu has Inflation Rate / Unemployment Rate / Recession Watch as separate links, so the tabs do too) */
  const secOf = go => { const lg = go.toLowerCase(); const el = [...document.querySelectorAll('#app h2, #app h3, #app h4, #app .card-h b')].find(x => x.textContent.trim().toLowerCase().startsWith(lg)); return el ? (el.closest('.card') || el) : null; };
  const spy = () => { const n = $('#tw-tb'); if (!n) return; const here = location.hash.split('?')[0]; const T = [...n.querySelectorAll('.tw-tbt')].filter(a => a.getAttribute('href') === here || (cur().two === a.getAttribute('href')));
    if (!T.length) return; let best = T.find(a => !a.dataset.tgo) || null; let bestTop = -Infinity;
    T.filter(a => a.dataset.tgo).forEach(a => { const s = secOf(a.dataset.tgo); if (!s) return; const r = s.getBoundingClientRect(); if (r.top < 200 && r.bottom > 120 && r.top > bestTop) { bestTop = r.top; best = a; } });
    T.forEach(a => { const on = a === best; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); };
  let sp = 0; window.addEventListener('scroll', () => { if (!sp) sp = requestAnimationFrame(() => { sp = 0; spy(); }); }, { passive: true });
  let t = 0; const app = document.getElementById('app');
  if (app) new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; paint(); }, 200); }).observe(app, { childList: true, subtree: true });
  window.addEventListener('hashchange', () => setTimeout(paint, 250)); setTimeout(paint, 1200);
})();
