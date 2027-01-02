/* Tickerwise app30: tool hubs (Zev, Nov 24, 2026: "I approve all these mergers").
   Twelve overlapping tools become three hubs. Each hub shows ONE tile on the Tools page, and every page in the hub
   gets the same tab bar at the top, so moving between them feels like one tool:
   - Portfolio Check: X-Ray, Risk Scan, Crash Test, Correlation
   - Contests: Challenges (Paper Trading), Pick 5, Prediction Game, Leagues
   - Community: Discussions, Activity Feed, Members, Groups
   The pages themselves are unchanged; only the Tools tiles and the tab bar are new. */
(function () {
if (window.TWHUB) return; window.TWHUB = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], app = $('#app'); if (!app) return;
const HUBS = [
  { k: 'check', i: '🩺', n: 'Portfolio Check', d: 'One check-up for your stocks: X-Ray, risk scan, crash test, how much they move together, and which big fallers look healthy.', t: [['🩻 X-Ray', '#/xray'], ['🛡️ Risk Scan', '#/risk-scan'], ['💥 Crash Test', '#/crashtest'], ['🧬 Correlation', '#/correlation'], ['🏷️ Broken Or On Sale?', '#/sale-check']] },
  { k: 'contests', i: '🏆', n: 'Contests', d: 'Paper Trading challenges, weekly Pick 5, earnings predictions and private leagues, all in one place.', t: [['🏆 Challenges', '#/paper'], ['🏅 Pick 5', '#/pick5'], ['🎯 Prediction Game', '#/predict'], ['🏟️ Leagues', '#/leagues']] },
  { k: 'community', i: '👥', n: 'Community', d: 'Discussions on every stock, the activity feed, members to follow and groups for families and clubs.', t: [['💬 Discussions', '#/community'], ['📰 Activity Feed', '#/feed'], ['👥 Members', '#/members'], ['🫂 Groups', '#/groups']] }];
const MERGED = new Set(HUBS.flatMap(h => h.t.map(x => x[1])));
/* off the Tools page only (the page itself still opens from its other links): Fund Letters (Zev, Nov 24, 2026) */
const OFF_TOOLS = new Set(['#/letters']), offT = h => OFF_TOOLS.has(h) || window.twToolOff(h); /* the full list of removed cards: TW_TOOLS_OFF in app5 */
const hubH = h => h.k === 'check' ? '#/portfolio-check' : h.t[0][1];
const base = h => '#/' + (String(h || '').replace(/^#\/?/, '').split(/[/?#]/)[0]);
const css = document.createElement('style'); css.textContent = `.hub-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0 0}.hub-bar b{font:800 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B;margin-right:4px}.hub-bar a{border:1.5px solid var(--line,#E2E8F0);background:#fff;border-radius:999px;padding:6px 13px;font:700 13px Inter,sans-serif;color:#0B1B3F;text-decoration:none;white-space:nowrap}.hub-bar a.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}.hub-bar a:hover:not(.on){border-color:#2F6BFF}@media(max-width:600px){.hub-bar{flex-wrap:nowrap;overflow-x:auto;max-width:100%;padding-bottom:4px}}`; document.head.appendChild(css);
/* Tools page: hide the 12 merged tiles, add the 3 hub tiles at the front */
function tools() { const g = $('#app .tt-g'); if (!g) return; $$('#app .tt-g a.tt-tool').forEach(a => { const h = a.getAttribute('href') || ''; if (offT(h) || (MERGED.has(h) && !a.dataset.hub)) a.remove(); });
  if (!$('#app a[data-hub]')) g.insertAdjacentHTML('afterbegin', HUBS.filter(h => !offT(hubH(h))).map(h => `<a class="tt-tool" data-hub="${h.k}" href="${hubH(h)}"><em>New</em><i>${h.i}</i><b>${h.n}</b><span>${h.d}</span></a>`).join('')); }
/* Hub pages: the shared tab bar under the page title */
function bar() { const cur = base(location.hash), h = HUBS.find(x => x.t.some(t => t[1] === cur)); const old = $('#app .hub-bar'); if (!h) { if (old) old.remove(); return; }
  if (cur === '#/paper' && location.hash.replace(/^#\/?/, '').split('/').length > 1) { if (old) old.remove(); return; } /* only on the Paper Trading home, not inside a portfolio */
  if (old && old.dataset.hub === h.k && old.dataset.cur === cur) return; if (old) old.remove();
  const ph = $('#app .page-h .wrap') || $('#app .page-h'); if (!ph) return;
  const el = document.createElement('div'); el.className = 'hub-bar'; el.dataset.hub = h.k; el.dataset.cur = cur; el.innerHTML = `<b>${h.n}</b>` + h.t.map(t => `<a href="${t[1]}" class="${t[1] === cur ? 'on' : ''}">${t[0]}</a>`).join(''); ph.appendChild(el); }
/* Next-earnings dates written by the base site ("Next report Feb 2, 2027", the Compare table's Next earnings row, demo posts) read "February 2nd" (Zev, Nov 24, 2026) */
const MS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const fx = t => t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2}), (20\d\d)\b/, (m, mo, d, y) => window.erFmt ? window.erFmt(y + '-' + String(MS[mo]).padStart(2, '0') + '-' + String(d).padStart(2, '0')) : m);
function erDates() {
  $$('#app .badge').forEach(b => { if (/^Next report \w{3} \d/.test(b.textContent)) b.textContent = fx(b.textContent); });
  $$('#app tr').forEach(tr => { const c = tr.cells; if (c && c[0] && /^Next earnings$/i.test(c[0].textContent.trim())) [...c].slice(1).forEach(td => { if (!td.children.length && /\d, 20\d\d/.test(td.textContent)) td.textContent = fx(td.textContent); }); });
  $$('#app *').forEach(l => { if (l.children.length || !/^Next earnings$/i.test(l.textContent.trim())) return; const v = l.nextElementSibling; const mm = v && !v.children.length && /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2})$/.exec(v.textContent.trim()); if (mm) v.textContent = window.erFmt('2000-' + String(MS[mm[1]]).padStart(2, '0') + '-' + mm[2].padStart(2, '0')); });
  $$('#app .cm-tx').forEach(e => { if (!e.children.length && /^Earnings \w{3} \d{1,2}, 20\d\d/.test(e.textContent)) e.textContent = fx(e.textContent); });
}
/* Stock Overview order (Zev approved, Nov 24, 2026): most important first. Done with CSS order, so no section is moved in the page
   and every section's own code keeps working; the wrappers that group several sections become display:contents. */
const ORD = [[/^(r2-wch)$/, 1], [/^(ai-box)$/, 2], [/^Price Chart \+ Timeline/, 10], [/^Price Chart/, 10], [/^Report Card/, 20], [/^Tickerwise Take/, 30], [/^What's Happening/, 40], [/^Why Is It Moving/, 50],
  [/^Scores & Fundamentals/, 60], [/^Quarterly Results/, 70], [/^(ecall-)/, 71], [/^Earnings Preview/, 72], [/^Valuation & Cash Flow/, 80], [/^Fair Value/, 90], [/^Bull vs Bear/, 100],
  [/^Returns vs the S&P/, 120], [/^Performance/, 130], [/^(Post-)?Earnings Reactions/, 140], [/^Timeline/, 150], [/^The Big Picture/, 160], [/^Compare With Similar/, 170], [/^(r3-peer)$/, 175],
  [/^Stocks Like This/, 190], [/^ETFs That Own/, 200], [/In The News$/, 210], [/^Tickerwise Research/, 220], [/^Prediction Markets/, 230], [/^My Thesis/, 240], [/^Live Community/, 250],
  [/^Community$/, 260], [/^Get Alerts/, 270], [/^(r3-ad)$/, 280], [/^(r3-noprint)$/, 290]];
const OVM = [
  ['moves', "What's Happening", 40, [["What's Happening", /^What's Happening/], ['Why Is It Moving?', /^Why Is It Moving/]]],
  ['returns', 'Returns', 120, [['Vs the S&P 500', /^Returns vs the S&P/], ['Performance', /^Performance/]]]], OVS = {};
const ovcss = document.createElement('style'); ovcss.textContent = `.ovm{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:-8px}.ovm b{font:800 18px Inter,sans-serif;color:#0B1B3F;margin-right:6px}.ovm button{border:1.5px solid var(--line,#E2E8F0);background:#fff;border-radius:999px;padding:6px 13px;font:700 13px Inter,sans-serif;color:#0B1B3F;cursor:pointer;white-space:nowrap}.ovm button.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}.ovm button:hover:not(.on){border-color:#2F6BFF}@media(max-width:600px){.ovm b{width:100%}}`; document.head.appendChild(ovcss);
/* Community on the Overview (Zev, Nov 24, 2026): one Community section. Live Community is switched off; its "This week: up or down?" poll
   moves to the top of Community, with a "Your view" Bullish / Bearish / Neutral pick. Posting happens in the discussion itself. */
function comMerge() {
  const c = $('#cm-teaser'), h = c && $('.card-h', c); if (!c || !h) return; const t = (location.hash.split('/')[2] || '').toUpperCase().split(/[?#]/)[0];
  const poll = $('#tz-poll'); if (poll && poll.parentElement !== c) h.after(poll);
  if (!$('.cm-view', c)) { const k = 'tw-view-' + t; let v = ''; try { v = localStorage.getItem(k) || ''; } catch (e) {}
    const el = document.createElement('div'); el.className = 'cm-view'; el.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 4px;font:600 13.5px Inter,sans-serif;color:#0B1B3F';
    const draw = () => { el.innerHTML = `<b style="margin-right:4px">Your view</b>` + [['bull', '🐂 Bullish'], ['bear', '🐻 Bearish'], ['neu', 'Neutral']].map(([k2, n]) => `<button type="button" data-v="${k2}" style="border:1.5px solid ${v === k2 ? '#0B1B3F' : 'var(--line,#E2E8F0)'};background:${v === k2 ? '#0B1B3F' : '#fff'};color:${v === k2 ? '#fff' : '#0B1B3F'};border-radius:999px;padding:5px 12px;font:700 13px Inter,sans-serif;cursor:pointer">${n}</button>`).join('') + (v ? `<a href="#/stock/${t}/community" style="font-weight:700;color:#2F6BFF;margin-left:4px">Saved. Tell everyone why in the discussion →</a>` : '');
      $$('button', el).forEach(b => b.onclick = () => { v = v === b.dataset.v ? '' : b.dataset.v; try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} draw(); }); };
    draw(); ($('#tz-poll', c) || h).after(el); }
}
function ovOrder() {
  const m = $('#app .sp-body > .main'); if (!m) return; const parts = location.hash.replace(/^#\/?/, '').split(/[/?]/), ov = parts[0] === 'stock' && (!parts[2] || parts[2] === 'overview');
  if (!ov) { $$('.ovm', m).forEach(e => e.remove()); $$('[data-ovo]', m).forEach(e => { e.style.order = ''; if (e.dataset.ovo === 'w' || e.dataset.ovh) e.style.display = ''; delete e.dataset.ovo; delete e.dataset.ovh; }); return; }
  const W = [$('#r2-why'), $('#r5-tl')].filter(Boolean).map(e => e.parentElement); const t = $('#r5-tl'); if (t && t.parentElement.parentElement !== m) W.push(t.parentElement.parentElement);
  [...W, $('#tw-sc'), $('#r3-st')].forEach(w => { if (w && w !== m && w.parentElement && (w.parentElement === m || w.parentElement.dataset.ovo === 'w')) { w.style.display = 'contents'; w.dataset.ovo = 'w'; } });
  const flat = []; const walk = el => [...el.children].forEach(k => k.dataset.ovo === 'w' ? walk(k) : k.classList.contains('ovm') ? 0 : flat.push(k)); walk(m);
  let prev = 0; flat.forEach(k => { const h = (k.querySelector('.card-h h3') || k.querySelector('h3') || k.querySelector('.card-h') || k).textContent || '', ht = h.replace(/\s+/g, ' ').trim(); const key = (k.id || String(k.className || '').split(' ')[0]), r = ORD.find(([rx]) => rx.test(key) && /\(/.test(rx.source) || rx.test(ht)); const o = r ? r[1] : prev + 1; prev = o; if (k.style.order !== String(o)) k.style.order = o; k.dataset.ovo = 'c'; k.dataset.ovl = key + '|' + ht; });
  /* removed from the Overview (Zev, Nov 24, 2026), switched off not deleted: watchers line while it reads 0, the rotating Pro teaser,
     Prediction Markets, The Big Picture, the promoted Pick 5 ad. ETFs That Own It was kept. */
  flat.forEach(k => { const [key, ht] = (k.dataset.ovl || '|').split('|'); if (key === 'r2-wch') { const w = [...k.children].find(c => /members? watching/.test(c.textContent) && !/Share/.test(c.textContent)); if (w) w.style.display = /\b0 members watching/.test(w.textContent) ? 'none' : ''; } const off = (k.classList.contains('pro-t') && k.id !== 'ai-box') || key === 'r2-pm' || /^The Big Picture/.test(ht) || key === 'r3-ad' || key === 'tz-com' || key === 'r2-sim' || (!!$('#ptl', m) && (key === 'r5-tl' || /^Price Chart$/.test(ht)));
    if (off) { if (k.style.display !== 'none') { k.style.display = 'none'; k.dataset.ovh = 'x'; } } else if (k.dataset.ovh === 'x') { k.style.display = ''; delete k.dataset.ovh; } });
  /* merged sections (Zev, Nov 24, 2026): one title with tabs, one section showing at a time */
  OVM.forEach(([gk, title, o, tabs]) => {
    const mem = tabs.map(([n, rx]) => flat.find(k => { const [key, ht] = (k.dataset.ovl || '|').split('|'); return /\(/.test(rx.source) ? rx.test(key) : rx.test(ht); }));
    const have = tabs.map((x, i) => [x[0], mem[i]]).filter(x => x[1]); let b = $('#ovm-' + gk, m);
    if (have.length < 2) { if (b) b.remove(); return; }
    let cur = OVS[gk]; if (!have.some(x => x[0] === cur)) cur = have[0][0];
    if (!b) { b = document.createElement('div'); b.className = 'ovm'; b.id = 'ovm-' + gk; m.prepend(b); }
    const html = `<b>${title}</b>` + have.map(x => `<button type="button" data-t="${x[0]}" class="${x[0] === cur ? 'on' : ''}">${x[0]}</button>`).join('');
    if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html; $$('button', b).forEach(x => x.onclick = () => { OVS[gk] = x.dataset.t; ovOrder(); }); }
    b.style.order = o; have.forEach(([n, k]) => { k.style.order = o; const h3 = k.querySelector('.card-h h3'); if (h3 && !h3.dataset.ovt) { h3.dataset.ovt = '1'; h3.style.display = 'none'; } const show = n === cur; if (show) { if (k.dataset.ovh) { k.style.display = ''; delete k.dataset.ovh; } } else if (!k.dataset.ovh) { k.style.display = 'none'; k.dataset.ovh = '1'; } });
  });
}
/* bigger hover pop-ups (+2px) on Quarterly Results and Valuation & Cash Flow by Quarter (Forward P/E, Forward P/S, FCF Margin) and the Price Chart, then made one size for all pop-ups (Zev, Nov 24, 2026) */
const tbcss = document.createElement('style'); tbcss.textContent = `.tw-tip,.r5-tip,.ptl-tip,.tm-tip,.th-tip,.bx-tip{font-size:16px!important;line-height:1.45!important}
.tw-tip *,.r5-tip *,.ptl-tip *,.tm-tip *,.th-tip *,.bx-tip *{font-size:16px!important}
.tw-tip>b:first-child,.r5-tip>b:first-child,.ptl-tip>b:first-child,.tm-tip>b:first-child,.th-tip>b:first-child,.bx-tip>b:first-child{font-size:17px!important}
.tw-tip .tw-tip-s{font-size:14.5px!important}body:has(#app.r5-z1)>.tw-tip{zoom:1.1}body:has(#app.r5-z2)>.tw-tip{zoom:1.22}`; /* the A+ / A++ text size zooms #app; this pop-up lives outside #app, so it gets the same zoom */ document.head.appendChild(tbcss); /* every hover pop-up on the site uses one size: 16px text, 17px title (Zev, Nov 24, 2026: "be consistent with the pop-ups") */
/* TEST (Zev, Nov 24, 2026), MU only: a copy of the Price Chart with the Timeline's events laid on it, right under the normal Price Chart.
   Zev approved it the same night: it now shows on every stock and replaces the Price Chart and Timeline cards on the Overview (both still render hidden, because this card mirrors them). To go back: make PTL_TEST.has return false. */
const PTL_TEST = { has: () => true }, PTL = { sel: new Set(['e', 'a', 'i', 'c', 'n']) };
const pcss = document.createElement('style'); pcss.textContent = `#ptl .ptl-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}#ptl .ptl-bar button{border:1.5px solid var(--line,#E2E8F0);background:#fff;border-radius:999px;padding:5px 11px;font:700 12.5px Inter,sans-serif;color:#0B1B3F;cursor:pointer}#ptl .ptl-bar button.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}#ptl .ptl-bar .sp{flex:1}#ptl .ptl-mas{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}#ptl .ptl-ma{background:var(--b);color:var(--c);border-radius:999px;padding:4px 10px;font:700 12.5px Inter,sans-serif;white-space:nowrap}#ptl .ptl-cb{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line,#E2E8F0);background:#fff;border-radius:999px;padding:4px 11px;font:700 12.5px Inter,sans-serif;color:#0B1B3F;cursor:pointer;user-select:none}#ptl .ptl-cb.on{border-color:#0B1B3F;background:#F1F5F9}#ptl .ptl-cb input{accent-color:#0B1B3F;margin:0;width:15px;height:15px}#ptl .ptl-body{position:relative}#ptl .ptl-tip{position:absolute;pointer-events:none;background:#0B1B3F;color:#fff;border-radius:10px;padding:8px 11px;font:500 15px/1.45 Inter,sans-serif;width:max-content;max-width:min(460px,92vw);z-index:5;display:none;box-shadow:0 8px 24px rgba(11,27,63,.25)}#ptl .ptl-tip b{font-weight:800}#ptl .ptl-tip .ev{display:block;margin-top:4px;padding-left:9px;border-left:3px solid var(--c)}#ptl .tbadge{font:800 10.5px Inter,sans-serif;background:#FEF3C7;color:#92400E;border-radius:999px;padding:2px 8px;margin-left:8px;vertical-align:middle;letter-spacing:.03em}`; document.head.appendChild(pcss);
function ptlDraw(box, t, force) {
  /* mirrors the real Price Chart (same ranges, change line, mountain, 50/200-day, volume and RSI, same hover) and lays the Timeline's events on it */
  if (window.TWCH && window.TWCH.mount(box, t)) return; const orig = document.getElementById('px-' + t), E = window.__r5tl || []; if (!orig) return; const osvg = orig.querySelector('svg'), poly = osvg && osvg.querySelector('polygon');
  const sig = (orig.querySelector('.px-chg') || {}).textContent + '|' + (poly ? poly.getAttribute('points').length : 0) + '|' + [...PTL.sel].join('') + '|' + E.length;
  if (!force && box.dataset.sig === sig) return; box.dataset.sig = sig;
  const rng = ((orig.querySelector('.px-seg button.on') || {}).textContent || '1Y').trim();
  const K = [['all', 'All'], ['e', '📊 Earnings'], ['a', '🏦 Analysts'], ['i', '👔 Insiders'], ['c', '🏛️ Congress'], ['n', '📰 News']];
  box.querySelector('.ptl-body').innerHTML = `<div class="ptl-copy">${orig.outerHTML.replace('id="px-' + t + '"', 'id="px-' + t + '-ptl"')}</div><div class="ptl-tip"></div>
    <p class="muted" style="margin:6px 0 0;font-size:12.5px">Hover a marker for the event; click a news marker (N) to read the article in a new tab. <b style="color:#059669">Green = good for the stock</b>, <b style="color:#DC2626">red = bad</b>, grey = neutral. E earnings · A analyst · I insider · C Congress · N news. The range buttons move the main Price Chart too.</p>`;
  const top0 = box.querySelector('.ptl-copy .px-top'); if (top0) top0.insertAdjacentHTML('afterend', '<div class="ptl-bar ptl-k" style="margin:16px 0 6px"></div>'); /* event filters right under the range buttons (Zev, Nov 24, 2026) */
  const svg = box.querySelector('.ptl-copy svg'), pg = svg && svg.querySelector('polygon'); if (!pg) return;
  /* price vs the 50- and 200-day averages, today (Zev, Nov 24, 2026) */
  { const Sx = ((window.TWX || {}).pxSeries ? window.TWX.pxSeries(t) || [] : []).filter(p => p && p.c > 0), L = Sx[Sx.length - 1], chg = box.querySelector('.ptl-copy .px-chg');
    const pill = (v, n) => v == null ? '' : `<span class="ptl-ma" style="--c:${v >= 0 ? '#047857' : '#B91C1C'};--b:${v >= 0 ? '#ECFDF5' : '#FEF2F2'}">${v >= 0 ? '▲' : '▼'} ${Math.abs(v).toFixed(1)}% ${v >= 0 ? 'above' : 'below'} ${n}</span>`;
    if (L && chg) chg.insertAdjacentHTML('afterend', `<div class="ptl-mas">${pill(L.m50 ? (L.c / L.m50 - 1) * 100 : null, '50-day')}${pill(L.m200 ? (L.c / L.m200 - 1) * 100 : null, '200-day')}</div>`); }
  { const cb = box.querySelector('.ptl-copy .px-chg b'); if (cb) cb.textContent = cb.textContent.replace(/(\.\d\d)00(?= )/, '$1'); }
  const pts = pg.getAttribute('points').trim().split(/\s+/).map(q => q.split(',').map(Number)).slice(1, -1), N = pts.length; let D = [];
  /* red and green around the break-even line, on every stock (Zev, December 29th, 2026) */
  { const cl = [...svg.querySelectorAll('polyline')].find(l => l.getAttribute('stroke') === '#2F6BFF'), pv = rng === '1D' && [...svg.querySelectorAll('line')].find(l => l.getAttribute('stroke') === '#94A3B8' && l.getAttribute('stroke-dasharray') === '4 4'), yb = pv ? +pv.getAttribute('y1') : pts[0][1], x0 = pts[0][0], x1 = pts[N - 1][0], P = pts.map(q => q.join(',')).join(' '), id = 'pbe' + t.replace(/\W/g, ''), Sb = (window.TWX && window.TWX.pxSeries ? window.TWX.pxSeries(t) || [] : []);
    if (cl && isFinite(yb)) { const part = (k, c, o) => `<g clip-path="url(#${id}${k})"><polygon points="${x0},${yb} ${P} ${x1},${yb}" fill="${c}" opacity="${o}"/></g>`, ln = (k, c) => `<g clip-path="url(#${id}${k})"><polyline points="${P}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/></g>`, mk = h => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = h; return g; }, up = pts[N - 1][1] <= yb;
      const bv = (/^\D*([\d,.]+)/.exec((orig.querySelector('.px-chg b') || {}).textContent || '') || [])[1], lastC = (Sb[Sb.length - 1] || {}).c, sgn = /^\s*[−-]/.test((orig.querySelector('.px-chg b') || {}).textContent || '') ? -1 : 1, bp = lastC && bv ? lastC - sgn * +bv.replace(/,/g, '') : null, tx = bp > 0 && !pv ? 'Start $' + bp.toLocaleString('en-US', { minimumFractionDigits: bp >= 1000 ? 0 : 2, maximumFractionDigits: bp >= 1000 ? 0 : 2 }) : '';
      pg.replaceWith(mk(`<defs><clipPath id="${id}u"><rect x="0" y="0" width="900" height="${yb}"/></clipPath><clipPath id="${id}d"><rect x="0" y="${yb}" width="900" height="600"/></clipPath></defs>${part('u', '#059669', .15)}${part('d', '#DC2626', .13)}<line x1="${x0}" x2="${pv ? 836 : x1}" y1="${yb}" y2="${yb}" stroke="#64748B" stroke-dasharray="4 4"/>`));
      cl.replaceWith(mk(ln('u', '#059669') + ln('d', '#DC2626') + (tx ? `<text x="${x0 + 4}" y="${yb > 262 ? yb - 7 : yb + 15}" font-size="11" font-weight="700" fill="#334155" style="paint-order:stroke;stroke:#fff;stroke-width:3px">${tx}</text>` : ''))); if (pv) { const lb = [...svg.querySelectorAll('text')].find(x => /^Previous close/.test(x.textContent)); if (lb) { lb.textContent = lb.textContent.replace('Previous close', 'Break-Even'); lb.setAttribute('font-weight', '700'); lb.setAttribute('fill', '#334155'); } }
      const tg = [...svg.querySelectorAll('rect')].find(q => q.getAttribute('fill') === '#2F6BFF'); if (tg) tg.setAttribute('fill', up ? '#059669' : '#DC2626'); const lg = [...box.querySelectorAll('.ptl-copy .legend span')].find(q => /^Close/.test(q.textContent.trim())); if (lg) lg.innerHTML = '<i style="background:#059669"></i>Above Break-Even</span> <i style="background:#DC2626;margin-left:10px"></i>Below'; } }
  const S = ((window.TWX || {}).pxSeries ? window.TWX.pxSeries(t) || [] : []).filter(p => p && p.c > 0);
  if (rng === '1D') D = []; else if (rng !== '5Y' && S.length >= N) D = S.slice(-N).map(p => p.d);
  else { const m = /(\w{3} \d{1,2}, \d{4}) – (\w{3} \d{1,2}, \d{4})/.exec((orig.querySelector('.px-chg') || {}).textContent || ''); if (m) { const a = Date.parse(m[1] + ' UTC') / 864e5, b = Date.parse(m[2] + ' UTC') / 864e5; D = pts.map((p, i) => a + (b - a) * i / Math.max(1, N - 1)); } }
  const inR = E.map((e, i) => Object.assign({ i }, e)).filter(e => D.length && e.d >= D[0] - 1 && e.d <= D[D.length - 1] + 1), EV = inR.filter(e => PTL.sel.has(e.k));
  box.querySelector('.ptl-k').innerHTML = `<b style="font:800 12px Inter,sans-serif;color:#64748B;text-transform:uppercase;letter-spacing:.05em;margin-right:4px">Events</b>` + (rng === '1D' ? '<span class="muted" style="font-size:13px">Events show on the daily ranges (1M, 1Y, 5Y, YTD).</span>' : `<button type="button" data-all="1" class="${PTL.sel.size === 5 ? 'on' : ''}">All</button><button type="button" data-none="1" class="${PTL.sel.size ? '' : 'on'}">None</button>` + K.slice(1).map(k => [k[0], k[1], inR.filter(e => e.k === k[0]).length]).filter(k => k[2]).map(k => `<label class="ptl-cb${PTL.sel.has(k[0]) ? ' on' : ''}"><input type="checkbox" data-k="${k[0]}" ${PTL.sel.has(k[0]) ? 'checked' : ''}> ${k[1]} ${k[2]}</label>`).join(''));
  const idx = d => { let lo = 0, hi = N - 1, v = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (D[m] <= d + 0.5) { v = m; lo = m + 1; } else hi = m - 1; } return v; };
  const lanes = {}, top = 6, g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.innerHTML = EV.map(e => { const [x, yb] = pts[idx(e.d)], b = Math.round(x / 13), n = lanes[b] = (lanes[b] || 0) + 1, y = Math.max(top + 7, yb - 20 - (n - 1) * 16);
    return `<g class="ptl-ev" data-i="${e.i}" style="cursor:pointer"><line x1="${x}" x2="${x}" y1="${y + 7}" y2="${yb}" stroke="${e.c}" stroke-width="1.2" opacity=".6"/><circle cx="${x}" cy="${yb}" r="2.6" fill="${e.c}"/><circle cx="${x}" cy="${y}" r="7.5" fill="${e.c}" stroke="#fff" stroke-width="1.8"/><text x="${x}" y="${y + 3.4}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" pointer-events="none">${e.l}</text></g>`; }).join('');
  svg.appendChild(g);
  const tip = box.querySelector('.ptl-tip'), bx = box.querySelector('.ptl-body');
  box.querySelectorAll('.ptl-ev').forEach(el => { const show = ev => { ev.stopPropagation(); const e = E[+el.dataset.i], br = bx.getBoundingClientRect(); tip.innerHTML = `<b>${new Date(e.d * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</b><span class="ev" style="--c:${e.c}">${e.txt.replace(/</g, '&lt;').replace(/\n/g, '<br>')}</span>${e.u ? `<span style="display:block;margin-top:4px;color:#7FE3FF;font-weight:700">${(e.src || 'News').replace(/</g, '&lt;')} · click to read the full article ↗</span>` : ''}`; tip.style.display = 'block'; tip.style.left = Math.max(0, Math.min(br.width - tip.offsetWidth - 4, ev.clientX - br.left + 14)) + 'px'; tip.style.top = Math.max(0, ev.clientY - br.top - 10) + 'px'; };
    el.addEventListener('pointerenter', show); el.addEventListener('pointermove', show); el.addEventListener('click', ev => { const e = E[+el.dataset.i]; if (e && e.u) window.open(e.u, '_blank', 'noopener'); else show(ev); }); el.addEventListener('pointerleave', () => tip.style.display = 'none'); });
  box.querySelectorAll('.ptl-k [data-all]').forEach(b => b.onclick = () => { PTL.sel = new Set(['e', 'a', 'i', 'c', 'n']); ptlDraw(box, t, 1); }); box.querySelectorAll('.ptl-k [data-none]').forEach(b => b.onclick = () => { PTL.sel = new Set(); ptlDraw(box, t, 1); }); box.querySelectorAll('.ptl-k input[data-k]').forEach(c => c.onchange = () => { c.checked ? PTL.sel.add(c.dataset.k) : PTL.sel.delete(c.dataset.k); ptlDraw(box, t, 1); });
  /* the same hover pop-up as the Price Chart (date, close and day change, 50-day, 200-day, volume, RSI), at the bigger 15px size */
  if (D.length) { const byD = {}; S.forEach((p, i) => { byD[Math.round(p.d)] = [p, S[i - 1]]; }); const NS = 'http://www.w3.org/2000/svg', vb = svg.viewBox.baseVal, hl = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle');
    hl.setAttribute('stroke', '#0B1B3F'); hl.setAttribute('stroke-dasharray', '3 3'); hl.setAttribute('opacity', '0'); hl.setAttribute('y1', 0); hl.setAttribute('y2', vb.height - 20); dot.setAttribute('r', 4.5); dot.setAttribute('fill', '#2F6BFF'); dot.setAttribute('stroke', '#fff'); dot.setAttribute('stroke-width', 2); dot.setAttribute('opacity', '0'); svg.insertBefore(hl, g); svg.insertBefore(dot, g);
    const f = (v, d = 2) => v == null ? '—' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: v >= 1000 ? 0 : d, maximumFractionDigits: v >= 1000 ? 0 : d }), vol = v => v == null ? '—' : v >= 1e9 ? (v / 1e9).toFixed(1) + 'B' : v >= 1e6 ? Math.round(v / 1e6) + 'M' : Math.round(v / 1e3) + 'K';
    svg.addEventListener('pointermove', ev => { if (ev.target.closest('.ptl-ev')) return; const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * vb.width; let i = 0; pts.forEach((q, k) => { if (Math.abs(q[0] - x) < Math.abs(pts[i][0] - x)) i = k; }); const [px, py] = pts[i], hit = byD[Math.round(D[i])] || [], p = hit[0], pv = hit[1];
      hl.setAttribute('x1', px); hl.setAttribute('x2', px); hl.setAttribute('opacity', '.35'); dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.setAttribute('opacity', '1');
      const dd = p && pv ? (p.c / pv.c - 1) * 100 : null, day = new Date(Math.round(D[i]) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
      tip.innerHTML = `<b style="font-size:16px">${day}</b><div>Close: <b>${f(p ? p.c : null)}</b>${dd != null ? ` <span style="color:${dd >= 0 ? '#6EE7B7' : '#FCA5A5'}">${dd >= 0 ? '+' : '−'}${Math.abs(dd).toFixed(2)}%</span>` : ''}</div><div>50-day avg: ${f(p && p.m50)}${p && p.m50 ? ` (${p.c >= p.m50 ? '+' : '−'}${Math.abs((p.c / p.m50 - 1) * 100).toFixed(1)}%)` : ''}</div><div>200-day avg: ${f(p && p.m200)}${p && p.m200 ? ` (${p.c >= p.m200 ? '+' : '−'}${Math.abs((p.c / p.m200 - 1) * 100).toFixed(1)}%)` : ''}</div><div>Volume: ${vol(p && p.v)}</div><div>RSI (14): ${p && p.rsi != null ? Math.round(p.rsi) : '—'}</div>`;
      const br = bx.getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = Math.min(br.width - 240, Math.max(0, ev.clientX - br.left + 16)) + 'px'; tip.style.top = Math.max(0, ev.clientY - br.top - 20) + 'px'; });
    svg.addEventListener('pointerleave', () => { tip.style.display = 'none'; hl.setAttribute('opacity', '0'); dot.setAttribute('opacity', '0'); }); }
}
function ptlMount() {
  const parts = location.hash.replace(/^#\/?/, '').split(/[/?]/), t = (parts[1] || '').toUpperCase(), ov = parts[0] === 'stock' && (!parts[2] || parts[2] === 'overview'), m = $('#app .sp-body > .main');
  if (!m || !ov || !PTL_TEST.has(t)) return; const ex = $('#ptl', m); if (ex) { ptlDraw(ex, t); return; } if (!$('#r5-tl')) return;
  const el = document.createElement('div'); el.className = 'card'; el.id = 'ptl'; el.innerHTML = `<div class="card-h"><h3>Price Chart + Timeline</h3><span class="muted">daily closes, 50- and 200-day averages, with every event pinned to the price</span></div><div class="ptl-body"></div>`;
  m.appendChild(el); ptlDraw(el, t);
}
/* Premium locks (Zev, Nov 24, 2026): saving/updating a thesis and the One-Page Report (PDF) are in the paid plan */
const LOCKS = [['#r5-ths', 'My Thesis', 'Write and update your thesis on every stock you own, with health checks that flag when the facts change.'],
  ['a[href^="#/report/"]', 'One-Page Report (PDF)', 'A printable one-page report on any stock: scores, valuation, earnings, analysts and the bull and bear case.']];
document.addEventListener('click', e => { const L = LOCKS.find(l => e.target.closest && e.target.closest(l[0])); if (!L || !window.twPaid) return; e.preventDefault(); e.stopImmediatePropagation(); window.twPaid(L[1], L[2]); }, true);
function lockMarks() { $$('#r5-ths, a[href^="#/report/"]').forEach(b => { if (!b.dataset.lk && !/🔒/.test(b.textContent)) { b.dataset.lk = 1; b.insertAdjacentText('afterbegin', '🔒 '); } }); }
const tick = () => { if (base(location.hash) === '#/tools') tools(); bar(); erDates(); ptlMount(); comMerge(); lockMarks(); ovOrder(); };
let pend = 0; new MutationObserver(() => { if (pend) return; pend = 1; setTimeout(() => { pend = 0; tick(); }, 80); }).observe(app, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { setTimeout(tick, 60); setTimeout(tick, 600); }); setTimeout(tick, 300);
})();

/* Desktop header (Zev, Dec 1, 2026: "the header has become so stuffed with links that the search bar is so small that it's unusable").
   Above 980px: logo | search | Markets ▾  Screener  Paper Trading  Compare  Research ▾  Trading ▾ (6 items, Dec 1) | ⭐ watchlist  🔔  account | Upgrade.
   Click (not hover) dropdowns. The phone menu (burger, 980px and below) uses #navlinks, reordered by phone() to match this header. */
(function () {
  if (window.TWNAV2) return; window.TWNAV2 = 1;
  /* Wide dropdowns (Zev approved Dec 13, 2026): Markets = the market as a whole, Research = individual stocks, both 3 columns with an icon and a one-line description per link;
     Screener and Trading are richer showcase panels with live previews. Item = [href, icon, title, description, {go: heading to scroll to, pre: screener preset, b: badge}] */
  const L = (h, i, n, d, o) => [h, i, n, d, o || {}];
  const M = [
    ['Markets', { w: 900, cols: [
      ['Market Today', [L('#/markets', '📊', 'Market Overview', 'Indexes, sectors and movers'), L('#/markets/heatmap', '🟩', 'Heatmap', 'Every stock, green or red'), L('#/market-temperature', '🌡️', 'Market Temperature', 'Investor mood, 0° to 100°'), L('#/markets/breadth', '📶', 'Market Breadth', 'How many stocks are rising'), L('#/off-the-high', '🏔️', 'Market Off The High', 'Distance from record highs'), L('#/market-worries', '⚠️', 'Market Risks & Worries', 'What could go wrong, and who wins', { b: 'New' })]],
      ['Economy & Fed', [L('#/fed-watch', '🏛️', 'Fed Watch', 'Odds for every Fed meeting'), L('#/fed-watch', '🎈', 'Inflation Rate', 'CPI vs the Fed’s 2% target', { go: 'Inflation Vs The Fed' }), L('#/markets/regime', '👷', 'Unemployment Rate', 'Monthly since 1948', { go: 'Unemployment Rate' }), L('#/markets/regime', '🚨', 'Recession Watch', 'The warning lights, in one place'), L('#/markets/valuation', '⚖️', 'Market Valuation', 'P/E, CAPE and risk premium'), L('#/rate-sensitivity', '📉', 'Interest Rate Sensitivity', 'How rates change what stocks are worth'), L('#/markets/calendar', '📅', 'Earnings & Economic Calendar', 'Earnings, Fed meetings, CPI, jobs')]],
      ['History & World', [L('#/stay-invested', '🧘', 'Stay Invested', 'What missing the best days costs', { b: 'New' }), L('#/crashes', '💥', 'Market Crashes', 'Every drop since 1950'), L('#/best-days', '📆', 'Best Days & Months', 'Which weekdays and months win'), L('#/markets/since2000', '📈', 'Since 2000', 'Every index, year by year'), L('#/markets/global', '🌍', 'Global Markets', 'Europe, Asia and world indexes')]]] /* Geopolitics & Commodities is a tab of Market Risks & Worries since January 2nd, 2027 (app124) */ }],
    ['Screener', { w: 900, rich: 'scr', links: [L('#/screener', '🔎', 'All Stocks', ''), L('#/screener/earnings', '📣', 'Earnings Setups', '')] }],
    ['#/paper', 'Paper Trading'],
    ['#/compare', 'Compare'],
    ['My Agents', { w: 900, cols: [ /* Zev, Dec 24, 2026: one link per tab, same order as TWMA.T (app64). A new tab needs a line here too */
      ['Every Day', [L('#/my-agents', '🤖', 'Overview', 'Your whole team on one page'), L('#/my-agents/morning', '☕', 'Morning Report', 'What needs you today, if anything'), L('#/my-agents/bodyguard', '🛡️', 'Bodyguard', 'Warns you when a reason breaks')]],
      ['Before You Act', [L('#/my-agents/hunt', '🕵️', 'Agent Hunt', 'Finds stocks that fit your rules'), L('#/my-agents/earnings', '🌙', 'Earnings Crew', 'Briefs you before and after reports'), L('#/my-agents/second-opinion', '✋', 'Second Opinion', 'Tries to talk you out of a trade'), L('#/my-agents/fine-print', '📜', 'Fine Print', 'What companies changed in their warnings')]],
      ['Watch Them Compete', [L('#/my-agents/team-debate', '👥', 'Team Debate', 'Investor agents argue over a stock'), L('#/my-agents/bull-vs-bear', '⚔️', 'Bull Vs Bear', 'One for the stock, one against')]]] }],
    ['#/insights', 'News'], /* renamed from Insights (Zev, Dec 7, 2026) */
    ['Research', { w: 1180, cols: [
      ['Stock Lists', [L('#/trending', '🔥', 'Trending Stocks', 'What’s getting unusual attention'), L('#/short-interest', '🩳', 'Most Shorted', 'Biggest bets against a stock'), L('#/insider-trading', '👔', 'Insider Trading', 'Executives buying and selling'), L('#/share-sales', '🧾', 'Company Share Sales', 'New stock or debt the company is selling'), L('#/highs-lows', '🆕', 'New Highs & Lows', 'New 52-week highs and lows'), L('#/markets/calendar', '🔔', 'New IPOs', 'Who is going public', { go: 'New IPOs', b: 'New' }), L('#/changes', '🔁', 'Daily Changes', 'Upgrades, insider trades, new signals')]],
      ['Find Ideas', [L('#/themes', '🧭', 'Themes', 'AI, defense, space, quantum'), L('#/champions', '🏆', 'Industry Champions', 'Leaders and laggards by industry'), L('#/investors', '🎩', 'Famous Investors & Congress', 'What they’re buying and selling'), L('#/broken-or-on-sale', '🏷️', 'Stocks Down 30%', 'Big falls: bargain or warning?', { b: 'New' }), L('#/breakouts', '🚀', 'Technical Breakouts', 'Breakouts and golden crosses'), L('#/strategies', '🧪', 'Strategy Lab', '23 strategies race each other')]],
      ['Check My Stocks', [L('#/xray', '🩻', 'X-Ray', 'What you own and what stands out'), L('#/risk-scan', '🛡️', 'Risk Scan', 'Every kind of risk you carry'), L('#/crashtest', '💥', 'Crash Test', 'Test it, practice it, write a plan'), L('#/correlation', '🧬', 'Correlation', 'Do your stocks move together?'), L('#/sale-check', '🏷️', 'Broken Or On Sale?', 'Your stocks that fell 30% or more', { b: 'New' })]], /* Research menu balanced by Zev, January 1st, 2027: Company Share Sales under Insider Trading; How We Score, Score Record and Glossary in Tools & Guides. open already filled in with the visitor's own stocks (app108). Their own section in the phone menu. app61 skips this column: those pages have the Portfolio Check row */
      ['Tools & Guides', [L('#/build-my-portfolio', '🏗️', 'Build My Portfolio', 'Answer, slide, see your mix', { b: 'New' }), L('#/trading-patterns', '📐', 'Trading Patterns', 'Learn the shapes on a chart', { b: 'New' }), L('#/ai-prompts', '✨', 'AI Prompts', 'Ready-made AI questions', { b: '🔒' }), L('#/how-we-score', '🏅', 'How We Score', 'Our own scores and grades, explained', { b: 'New' }), L('#/score-record', '🎯', 'Tickerwise Score Record', 'Does a high score pay off?'), L('#/glossary', '📖', 'Glossary', 'Market words in plain English'), L('#/tools', '🧰', 'All Tools', 'Every Tickerwise tool')]]] }],
    ['Trading', { w: 1300, rich: 'trd', links: [L('#/paper', '🎮', 'Paper Trading', ''), L('#/strategies', '🧪', 'Strategy Lab', ''), L('#/social', '👥', 'Social Trading', ''), L('#/pick5', '🏅', 'Contests', ''), L('#/community', '💬', 'Community', '')] }]];
  const ATTR = x => ` href="${x[0]}" data-h="${x[0]}"${x[4].go ? ` data-tgo="${x[4].go}"` : ''}${x[4].pre ? ` data-tpre="${x[4].pre}"` : ''}`;
  const ITEM = x => `<a class="twm-mi"${ATTR(x)}><i>${x[1]}</i><div><b>${x[2]}${x[4].b ? ` <em class="twm-mb">${x[4].b}</em>` : ''}</b><small>${x[3]}</small></div></a>`;
  const PANEL = m => { const o = m[1]; if (o.rich) return `<div class="mn twm-mg twm-mr" data-rich="${o.rich}" style="width:${o.w}px"></div>`;
    return `<div class="mn twm-mg" style="width:${o.w}px;grid-template-columns:repeat(${o.cols.length},minmax(0,1fr))">${o.cols.map(c => `<div class="twm-mc"><h5>${c[0]}</h5>${c[1].map(ITEM).join('')}</div>`).join('')}</div>`; };
  /* rich panels are filled on first open, from live data */
  const spark = (t, col) => { const P = (window.TWX && TWX.pxSeries ? TWX.pxSeries(t) || [] : []).filter(p => p.c > 0).slice(-60); if (P.length < 5) return ''; const lo = Math.min(...P.map(p => p.c)), hi = Math.max(...P.map(p => p.c)) || 1;
    return `<svg viewBox="0 0 64 20" width="64" height="20"><polyline fill="none" stroke="${col}" stroke-width="1.8" points="${P.map((p, i) => (i * 64 / (P.length - 1)).toFixed(1) + ',' + (19 - (p.c - lo) / ((hi - lo) || 1) * 18).toFixed(1)).join(' ')}"/></svg>`; };
  const RICH = {
    scr: () => { const X = window.TWX || {}, S = Object.values(X.BY || {}), today = (window.TW && TW.asof) || new Date().toISOString().slice(0, 10);
      const top = S.filter(s => typeof s.ws === 'number').sort((a, b) => b.ws - a.ws || ((b.ret || {}).r1m || 0) - ((a.ret || {}).r1m || 0)).slice(0, 4);
      const nx = S.filter(s => s.earn && s.earn.next && String(s.earn.next).slice(0, 10) >= today).sort((a, b) => String(a.earn.next).localeCompare(String(b.earn.next))).slice(0, 4);
      const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], esc = X.esc || (s => s);
      const nm = n => esc(String(n || '').replace(/,? (Inc\.?|Corporation|Corp\.?|Holdings?|Technologies Inc\.?|Ltd\.?|plc|N\.V\.|Company)$/i, ''));
      const rows = top.map((s, i) => { const r = (s.ret || {}).r1m; return `<div class="twm-rk"><em>${i + 1}</em><b>${esc(s.t)}</b><small>${nm(s.n)}</small>${spark(s.t, r < 0 ? '#F0324F' : '#00B86B')}<span class="twm-sch${s.ws >= 8 ? '' : ' twm-y'}">${s.ws}</span></div>`; }).join('');
      const cal = nx.map(s => { const d = new Date(String(s.earn.next).slice(0, 10) + 'T00:00:00Z'); return `<div><b>${MO[d.getUTCMonth()]}</b><strong>${d.getUTCDate()}</strong><span>${esc(s.t)}</span></div>`; }).join('');
      const bars = nx.map(s => { const v = +s.earn.l8; return isFinite(v) && v > 0 ? `<div><i style="height:${Math.max(6, v * .42)}px;background:${v >= 75 ? '#00B86B' : v >= 50 ? '#F5A524' : '#F0324F'}"></i><span>${esc(s.t)} ${Math.round(v)}%</span></div>` : ''; }).join('');
      const PRE = [['🏆', 'Top Scores'], ['💸', 'Cheap Growth'], ['📅', 'Earnings Soon'], ['🎯', 'Analyst Upside'], ['📉', 'Beaten-Down Quality']];
      return `<div class="twm-hc"><a class="twm-hh"${ATTR(L('#/screener', '', '', ''))}><i>🔎</i><div><b>All Stocks</b><small>Every stock we cover, ranked by our Tickerwise Score</small></div></a>
        <a class="twm-vis"${ATTR(L('#/screener', '', '', ''))}><div class="twm-ex">Top scores right now</div>${rows}</a><div class="twm-ln">${S.length.toLocaleString('en-US')} stocks · filter by score, trend, valuation and analysts</div><a class="twm-go"${ATTR(L('#/screener', '', '', ''))}>Open The Screener →</a></div>
        <div class="twm-hc"><a class="twm-hh"${ATTR(L('#/screener/earnings', '', '', ''))}><i>📣</i><div><b>Earnings Setups</b><small>See how each stock is set up before it reports</small></div></a>
        <a class="twm-vis"${ATTR(L('#/screener/earnings', '', '', ''))}><div class="twm-ex">Next to report</div><div class="twm-cal">${cal || '<p>No dates yet</p>'}</div>${bars ? `<div class="twm-ex" style="margin-top:10px">Beat rate, last 8 reports</div><div class="twm-bb">${bars}</div>` : ''}</a><div class="twm-ln">Beat history, estimate trends and price moves after past reports</div><a class="twm-go"${ATTR(L('#/screener/earnings', '', '', ''))}>See Earnings Setups →</a></div>
        <div class="twm-qs"><b>Quick start</b>${PRE.map(p => `<a${ATTR(L('#/screener', '', '', '', { pre: p[1] }))}>${p[0]} ${p[1]}</a>`).join('')}</div>`; },
    trd: () => { const PEO = [['patriciaquant', 'Patricia Dunmore', 'Quant momentum', 8932, [2, 0, 2, '#7C3AED', 'g']], ['michaeltech', 'Michael Reynolds', 'Big tech core', 7356, [1, 1, 4, '#2F6BFF', 'bg']], ['veronicagrowth', 'Veronica Hale', 'AI & chips growth', 6184, [1, 0, 2, '#2F6BFF', '']], ['kevinswing', 'Kevin Brandt', 'Swing trading', 4720, [0, 1, 0, '#F28C28', '']], ['jessicapower', 'Jessica Thornton', 'Power & nuclear', 3978, [0, 3, 6, '#00B86B', '']], ['lindadividends', 'Linda Prescott', 'Dividends', 3541, [2, 1, 6, '#E04B4B', '']]];
      const AV = (p, s) => { try { if (window.TWPP && TWPP.avatar) return TWPP.avatar('lt:' + p[0], p[4], s); } catch (e) {} return `<span class="twm-ini" style="width:${s}px;height:${s}px;background:${p[4][3]}">${p[1].split(' ').map(w => w[0]).join('')}</span>`; };
      const socVis = () => `<div class="twm-fc">${PEO.slice(0, 5).map(p => AV(p, 36)).join('')}<span class="twm-more">+5</span></div>${PEO.slice(0, 2).map(p => `<div class="twm-pr">${AV(p, 24)}<div><b>${p[1]}</b><small>${p[2]} · ${p[3].toLocaleString('en-US')} followers</small></div></div>`).join('')}`;
      const curve = '<svg viewBox="0 0 220 64" width="100%" height="64"><defs><linearGradient id="twg1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#00B86B" stop-opacity=".32"/><stop offset="1" stop-color="#00B86B" stop-opacity="0"/></linearGradient></defs><path d="M0 56 L20 51 L40 54 L60 42 L80 45 L100 34 L120 37 L140 27 L160 30 L180 18 L200 22 L220 10 L220 64 L0 64Z" fill="url(#twg1)"/><line x1="0" x2="220" y1="56" y2="56" stroke="#94A3B8" stroke-dasharray="3 3" stroke-width="1"/><text x="2" y="63.5" font-size="9" font-weight="700" fill="#94A3B8" font-family="Inter,sans-serif">Start $100K</text><circle cx="216" cy="11" r="3.5" fill="#00B86B"/><polyline points="0,56 20,51 40,54 60,42 80,45 100,34 120,37 140,27 160,30 180,18 200,22 220,10" fill="none" stroke="#00B86B" stroke-width="2.2"/></svg>';
      const C = (h, i, n, b, d, vis, line, go) => `<div class="twm-hc"><a class="twm-hh"${ATTR(L(h, '', '', ''))}><i>${i}</i><div><b>${n}${b}</b><small>${d}</small></div></a><a class="twm-vis"${ATTR(L(h, '', '', ''))}>${vis}</a><div class="twm-ln">${line}</div><a class="twm-go"${ATTR(L(h, '', '', ''))}>${go} →</a></div>`;
      return C('#/paper', '🎮', 'Paper Trading', ' <em class="twm-mb twm-fr">Free</em>', 'Practice with fake money, real prices', `<div class="twm-ex">Example practice portfolio</div><div class="twm-pm"><div class="twm-bill"><i>$</i><div><b>$100,000</b><small>Play Money</small></div></div><div class="twm-pv"><b>$112,480</b><small>+$12,480</small></div></div>${curve}`, 'Buy, sell and track, no risk', 'Start Practicing')
        + C('#/strategies', '🧪', 'Strategy Lab', ' <em class="twm-mb twm-fr">Free</em>', '23 ways to invest, one starting line', `<div class="twm-ex">Example race</div><svg viewBox="0 0 220 104" width="100%" height="104" font-family="Inter,sans-serif" font-size="11" font-weight="700"><path d="M2 70 L22 74 L42 66 L62 72 L82 78 L102 74 L122 82 L142 80" fill="none" stroke="#D3DBE8" stroke-width="1.6"/><path d="M2 70 L22 66 L42 70 L62 62 L82 66 L102 60 L122 64 L142 58" fill="none" stroke="#0B1B3F" stroke-width="2" stroke-dasharray="5 4"/><path d="M2 70 L22 62 L42 64 L62 50 L82 52 L102 38 L122 36 L142 20" fill="none" stroke="#00A565" stroke-width="2.6"/><path d="M2 70 L22 72 L42 60 L62 58 L82 46 L102 50 L122 42 L142 39" fill="none" stroke="#2F6BFF" stroke-width="2.6"/><path d="M2 70 L22 76 L42 78 L62 86 L82 82 L102 92 L122 90 L142 96" fill="none" stroke="#E5484D" stroke-width="2.6"/><g fill="#0B1B3F"><text x="148" y="23">Quality</text><text x="148" y="42">Momentum</text><text x="148" y="61">S&amp;P 500</text><text x="148" y="100">Weekly Dip</text></g></svg>`, 'Each follows its rule by itself', 'See The Race')
        + C('#/social', '👥', 'Social Trading', ' <em class="twm-mb">Pro</em>', 'Follow real investors and their moves', `<div class="twm-ex">Investors to follow (example)</div>${socVis()}`, 'Copy ideas, compare returns', 'Explore Social Trading')
        + C('#/pick5', '🏅', 'Contests', '', 'Pick 5 stocks, try to beat the S&P 500', `<div class="twm-ex">Example round</div><div class="twm-p5">${['NVDA', 'PLTR', 'MU', 'ANET', 'RKLB'].map(x => `<span>${x}</span>`).join('')}</div><div class="twm-vs"><div>Your Pick 5<i style="background:#00B86B;width:86%"></i>+4.2%</div><div>S&amp;P 500<i style="background:#CBD5E1;width:44%"></i>+1.9%</div></div>`, 'Weekly rounds, predictions, leagues', 'Join A Contest')
        + C('#/community', '💬', 'Community', '', 'Talk stocks with other investors', `<div class="twm-ex">Example discussion</div><div class="twm-bub"><small>Anyone holding MU into earnings?</small><small class="twm-me">Yes, the setup looks strong to me</small><small>Watching the guidance</small></div>`, 'Discussions, members and groups', 'Join The Conversation'); } };
  /* open: place the wide panel under the bar, kept inside the screen; fill rich panels */
  const pos = d => { const p = d.querySelector('.mn.twm-mg'); if (!p) return; if (p.dataset.rich && !p.dataset.twf) { try { p.innerHTML = RICH[p.dataset.rich](); p.dataset.twf = 1; } catch (e) { if (window.console) console.error(e); } }
    const hb = (document.querySelector('header.nav') || d).getBoundingClientRect(), r = d.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = Math.min(p.offsetWidth || parseInt(p.style.width) || 900, vw - 24);
    p.style.top = Math.round(hb.bottom - 2) + 'px'; p.style.left = Math.round(Math.max(12, Math.min(r.left - 24, vw - w - 12))) + 'px'; };
  const st = document.createElement('style'); st.textContent = `#tw-nav2,#tw-wl,#tw-pf,#tw-up{display:none}
@media(min-width:981px){header.nav #navlinks{display:none!important}
header.nav .nav-search{order:2;flex:1 1 auto;max-width:300px;min-width:170px;margin-left:8px}
header.nav #tw-nav2{order:3;display:flex;align-items:center;gap:2px;margin-left:auto}
header.nav .nav-cta{order:4;align-items:center}header.nav .brand{order:1}header.nav .wrap.nav-in{max-width:1380px}}
@media(min-width:1311px) and (max-width:1499px){header.nav .brand>span:last-child{display:none}}@media(min-width:1500px){header.nav .wrap.nav-in{max-width:1480px}}
@media(min-width:981px){
#tw-nav2>a,#tw-nav2 .dd>button{color:var(--ink2,#334155);font:600 14px Inter,sans-serif;padding:8px 9px;border-radius:10px;border:0;background:none;cursor:pointer;white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;gap:4px}
#tw-nav2>a:hover,#tw-nav2 .dd>button:hover,#tw-nav2 .dd.open>button{background:#F1F5FB}
#tw-nav2 .on,#tw-nav2 .dd.on>button{color:var(--ink,#0B1B3F);background:#EEF3FB}
#tw-nav2 .dd{position:relative}#tw-nav2 .dd>button i{font-style:normal;font-size:10px;opacity:.6;transition:transform .15s}#tw-nav2 .dd.open>button i{transform:rotate(180deg)}
#tw-nav2 .mn{display:none;position:absolute;top:calc(100% + 6px);left:0;min-width:270px;background:#fff;border:1px solid var(--line,#E2E8F0);border-radius:14px;box-shadow:0 18px 40px -12px rgba(11,27,63,.25);padding:6px;z-index:1000}
#tw-nav2 .dd.open .mn{display:block}#tw-nav2 .mn .sep{display:block;height:1px;background:#E2E8F0;margin:5px 10px}#tw-nav2 .mn a{display:block;padding:9px 12px;border-radius:10px;text-decoration:none}#tw-nav2 .mn a:hover,#tw-nav2 .mn a.on{background:#F1F5FB}
#tw-nav2 .mn b{display:block;font:700 14px Inter,sans-serif;color:#0B1B3F}#tw-nav2 .mn span{display:block;font:500 12.5px Inter,sans-serif;color:#64748B;margin-top:1px}
#tw-pf{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid var(--line,#E2E8F0);background:#fff;font-size:17px;text-decoration:none}#tw-pf:hover,#tw-pf.on{background:#EEF6FF;border-color:#93C5FD}
#tw-wl{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid var(--line,#E2E8F0);background:#fff;font-size:17px;text-decoration:none}#tw-wl:hover,#tw-wl.on{background:#FFF7E0;border-color:#F5C451}
#tw-up{display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:10px;background:linear-gradient(120deg,#4C1D95,#7C3AED);color:#fff!important;font:700 13.5px Inter,sans-serif;text-decoration:none;white-space:nowrap}}
@media(min-width:981px) and (max-width:1310px){header.nav .brand>span:last-child{display:none}header.nav .nav-in{gap:8px!important}}
@media(min-width:981px) and (max-width:1190px){#tw-wl,#tw-pf,#r3-bell{width:34px!important;height:34px!important;font-size:15px!important}header.nav .nav-search{min-width:92px!important}header.nav .nav-cta{gap:6px!important}#tw-nav2>a,#tw-nav2 .dd>button{padding:7px 5px!important;font-size:12.5px!important}#tw-up{padding:0 8px!important}}
@media(min-width:981px) and (max-width:1320px){#tw-nav2>a,#tw-nav2 .dd>button{padding:7px 6px;font-size:13px}header.nav .nav-search{min-width:120px}#tw-up{padding:0 10px}header.nav .nav-in{gap:10px}}`; document.head.appendChild(st);
  const mg = document.createElement('style'); mg.textContent = `@media(min-width:981px){#tw-nav2 .mn.twm-mg{position:fixed;left:12px;top:64px;min-width:0;max-width:calc(100vw - 24px);padding:0;border-radius:16px;box-shadow:0 24px 60px -18px rgba(11,27,63,.38);overflow:hidden}
#tw-nav2 .dd.open .mn.twm-mg{display:grid}#tw-nav2 .mn.twm-mg .twm-mc{padding:18px 14px 14px 16px;border-right:1px solid #F1F5F9;min-width:0}#tw-nav2 .mn.twm-mg .twm-mc:last-child{border-right:0}
#tw-nav2 .mn.twm-mg h5{margin:0 0 8px;font:700 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748B}
#tw-nav2 .mn.twm-mg a.twm-mi{display:flex;gap:10px;align-items:flex-start;padding:7px 8px;margin:0 -6px;border-radius:10px;text-decoration:none}#tw-nav2 .mn.twm-mg a.twm-mi:hover,#tw-nav2 .mn.twm-mg a.twm-mi.on{background:#F1F5FB}
#tw-nav2 .mn.twm-mg a.twm-mi>i{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-size:15px;background:#EEF3FB}
#tw-nav2 .mn.twm-mg a.twm-mi>div{flex:1;min-width:0}#tw-nav2 .mn.twm-mg a.twm-mi b{display:block;overflow:hidden;text-overflow:ellipsis;font:700 13.5px Inter,sans-serif;color:#0B1B3F;white-space:nowrap}#tw-nav2 .mn.twm-mg a.twm-mi small{display:block;font:500 12px Inter,sans-serif;color:#64748B;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tw-nav2 .mn em.twm-mb{display:inline-block;margin-left:5px;font:700 10px Inter,sans-serif;font-style:normal;padding:2px 7px;border-radius:999px;background:#EDE9FE;color:#6D28D9;vertical-align:1px}#tw-nav2 .mn em.twm-mb.twm-fr{background:#D1FAE5;color:#065F46}
#tw-nav2 .mn.twm-mr{grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:14px;padding:16px}#tw-nav2 .mn.twm-mr[data-rich=scr]{grid-template-columns:1fr 1fr}#tw-nav2 .mn#tw-nav2 .twm-mr[data-rich=trd]{grid-template-columns:repeat(5,minmax(0,1fr));max-width:calc(100vw - 24px);box-sizing:border-box;max-height:calc(100vh - 90px);overflow-y:auto}@media(max-width:1239px){#tw-nav2 .twm-mr[data-rich=trd]{grid-template-columns:repeat(3,minmax(0,1fr))}}
#tw-nav2 .mn.twm-mr a{display:block;padding:0;border-radius:0;text-decoration:none;color:inherit}#tw-nav2 .mn.twm-mr a:hover{background:none}
#tw-nav2 .twm-mr .twm-hc{border:1px solid #E6EBF3;border-radius:16px;padding:14px;background:linear-gradient(180deg,#fff,#F8FAFF);display:flex;flex-direction:column;gap:9px;min-width:0;transition:border-color .15s,box-shadow .15s}#tw-nav2 .twm-mr .twm-hc:hover{border-color:#BFD3FF;box-shadow:0 8px 20px -12px rgba(47,107,255,.45)}
#tw-nav2 .twm-mr .twm-hh{display:flex!important;gap:10px;align-items:center}#tw-nav2 .twm-mr .twm-hh>i{font-style:normal;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;font-size:18px;background:#EEF3FB;flex:none}
#tw-nav2 .twm-mr .twm-hh b{display:block;font:800 15px Inter,sans-serif;color:#0B1B3F}#tw-nav2 .twm-mr .twm-hh small{display:block;font:500 12.5px Inter,sans-serif;color:#64748B;margin-top:1px}
#tw-nav2 .twm-mr .twm-vis{border-radius:12px;background:#fff;border:1px solid #EEF2F7;padding:10px}#tw-nav2 .twm-mr .twm-vis p{margin:8px 0 0;font:600 11.5px Inter,sans-serif;color:#475569}
#tw-nav2 .twm-mr .twm-ex{font:700 10px Inter,sans-serif;color:#94A3B8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}#tw-nav2 .twm-mr .twm-ln{font:600 12px Inter,sans-serif;color:#475569}#tw-nav2 .twm-mr a.twm-go{margin-top:auto;font:800 13px Inter,sans-serif;color:#2F6BFF}
#tw-nav2 .twm-mr .twm-rk{display:grid;grid-template-columns:16px 50px minmax(0,1fr) 64px 30px;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #F1F5F9;font:600 12.5px Inter,sans-serif;color:#0B1B3F}#tw-nav2 .twm-mr .twm-rk:last-child{border:0}#tw-nav2 .twm-mr .twm-rk em{font-style:normal;color:#94A3B8;font-weight:700}#tw-nav2 .twm-mr .twm-rk small{color:#64748B;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tw-nav2 .twm-mr .twm-sch{display:inline-grid;place-items:center;min-width:28px;padding:3px 0;border-radius:8px;font:800 12px Inter,sans-serif;color:#065F46;background:#D1FAE5}#tw-nav2 .twm-mr .twm-sch.twm-y{color:#92400E;background:#FEF3C7}
#tw-nav2 .twm-mr .twm-cal{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#tw-nav2 .twm-mr .twm-cal div{border-radius:10px;border:1px solid #E6EBF3;padding:7px 4px;text-align:center;background:#FBFCFE}#tw-nav2 .twm-mr .twm-cal b{display:block;font:800 10.5px Inter,sans-serif;color:#2F6BFF;text-transform:uppercase}#tw-nav2 .twm-mr .twm-cal strong{display:block;font:800 19px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F;margin:1px 0 3px}#tw-nav2 .twm-mr .twm-cal span{display:inline-block;font:800 11px Inter,sans-serif;background:#0B1B3F;color:#fff;border-radius:6px;padding:2px 6px}
#tw-nav2 .twm-mr .twm-bb{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;align-items:end;height:62px}#tw-nav2 .twm-mr .twm-bb div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}#tw-nav2 .twm-mr .twm-bb i{display:block;width:60%;border-radius:5px 5px 2px 2px}#tw-nav2 .twm-mr .twm-bb span{font:700 10px Inter,sans-serif;color:#475569;margin-top:3px;white-space:nowrap}
#tw-nav2 .twm-mr .twm-qs{grid-column:1/-1;border-top:1px solid #EEF2F7;padding-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}#tw-nav2 .twm-mr .twm-qs b{font:800 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748B;margin-right:4px}#tw-nav2 .twm-mr .twm-qs a{padding:7px 12px;border-radius:999px;background:#F1F5F9;border:1px solid #E2E8F0;font:700 12.5px Inter,sans-serif;color:#0B1B3F}#tw-nav2 .twm-mr .twm-qs a:hover{background:#FFF6DD;border-color:#F3D88B}
#tw-nav2 .twm-mr .twm-av{display:flex}#tw-nav2 .twm-mr .twm-av span{width:32px;height:32px;border-radius:50%;border:2px solid #fff;margin-left:-8px;display:grid;place-items:center;font:800 11.5px Inter,sans-serif;color:#fff}#tw-nav2 .twm-mr .twm-av span:first-child{margin-left:0}
#tw-nav2 .twm-mr .twm-bub{display:flex;flex-direction:column;gap:5px}#tw-nav2 .twm-mr .twm-bub small{max-width:90%;padding:6px 9px;border-radius:11px;font:500 11.5px/1.35 Inter,sans-serif;background:#F1F5F9;color:#0B1B3F}#tw-nav2 .twm-mr .twm-bub small.twm-me{align-self:flex-end;background:#2F6BFF;color:#fff}
#tw-nav2 .twm-mr .twm-p5{display:flex;gap:4px;flex-wrap:wrap}#tw-nav2 .twm-mr .twm-p5 span{padding:3px 7px;border-radius:7px;background:#EEF3FB;font:800 11px Inter,sans-serif;color:#0B1B3F}#tw-nav2 .twm-mr .twm-vs{margin-top:8px;display:grid;gap:5px}#tw-nav2 .twm-mr .twm-vs div{display:grid;grid-template-columns:60px 1fr 38px;align-items:center;gap:6px;font:700 10.5px Inter,sans-serif;color:#0B1B3F}#tw-nav2 .twm-mr .twm-vs i{display:block;height:7px;border-radius:5px}#tw-nav2 .twm-mr .twm-pm{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px}#tw-nav2 .twm-mr .twm-bill{display:flex;align-items:center;gap:6px;padding:4px 8px 4px 5px;border-radius:7px;background:repeating-linear-gradient(45deg,#E7F8EE 0 6px,#DDF4E6 6px 12px);border:1.5px dashed #34A56F;min-width:0}#tw-nav2 .twm-mr .twm-bill>i{font:800 12px Inter,sans-serif;font-style:normal;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#1E8A57;color:#fff;flex:none}#tw-nav2 .twm-mr .twm-bill b{display:block;font:800 12px/1.1 Inter,sans-serif;color:#14532D}#tw-nav2 .twm-mr .twm-bill small{display:block;font:800 8.5px/1.2 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#1E8A57}#tw-nav2 .twm-mr .twm-pv{text-align:right;white-space:nowrap}#tw-nav2 .twm-mr .twm-pv b{display:block;font:800 13px/1.1 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}#tw-nav2 .twm-mr .twm-pv small{font:800 10.5px Inter,sans-serif;color:#00A35C}#tw-nav2 .twm-mr .twm-fc{display:flex;align-items:center;margin-bottom:8px}#tw-nav2 .twm-mr .twm-fc>svg,#tw-nav2 .twm-mr .twm-fc>.twm-ini{margin-left:-9px;border:2px solid #fff;border-radius:50%;flex:none;box-shadow:0 2px 5px rgba(11,27,63,.15)}#tw-nav2 .twm-mr .twm-fc>:first-child{margin-left:0}#tw-nav2 .twm-mr .twm-more{margin-left:-9px;width:36px;height:36px;border-radius:50%;border:2px solid #fff;background:#0B1B3F;color:#fff;display:grid;place-items:center;font:800 11.5px Inter,sans-serif;flex:none}#tw-nav2 .twm-mr .twm-ini{display:inline-grid;place-items:center;border-radius:50%;color:#fff;font:800 10px Inter,sans-serif}#tw-nav2 .twm-mr .twm-pr{display:flex;align-items:center;gap:7px;padding:4px 0;border-top:1px solid #F1F5F9;min-width:0}#tw-nav2 .twm-mr .twm-pr>svg,#tw-nav2 .twm-mr .twm-pr>.twm-ini{flex:none;border-radius:50%}#tw-nav2 .twm-mr .twm-pr div{min-width:0}#tw-nav2 .twm-mr .twm-pr b{display:block;font:800 11.5px/1.2 Inter,sans-serif;color:#0B1B3F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tw-nav2 .twm-mr .twm-pr small{display:block;font:500 10.5px/1.2 Inter,sans-serif;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}`; document.head.appendChild(mg);
  const $ = (s, r) => (r || document).querySelector(s);
  const base = () => '#/' + location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0];
  function build() {
    const h = $('header.nav .nav-in'); if (!h) return;
    let n = $('#tw-nav2', h);
    if (!n) { n = document.createElement('nav'); n.id = 'tw-nav2'; n.setAttribute('aria-label', 'Main'); const s = $('.nav-search', h); (s || h.lastChild).after(n); }
    if (!n.dataset.twb) { /* index.html ships this same markup so the header never flashes the old links; here it is (re)built from M and wired */
      n.dataset.twb = 1; delete n.dataset.b; n.innerHTML = M.map(m => typeof m[1] === 'string' ? `<a href="${m[0]}" data-h="${m[0]}">${m[1]}</a>` : `<div class="dd" data-mk="${m[0]}"><button type="button" aria-expanded="false">${m[0]} <i>▾</i></button>${PANEL(m)}</div>`).join('');
      const hov = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches; n.querySelectorAll('.dd>button').forEach(b => b.onclick = e => { e.stopPropagation(); const d = b.parentNode, o = hov || !d.classList.contains('open'); n.querySelectorAll('.dd').forEach(x => { x.classList.remove('open'); x.firstChild.setAttribute('aria-expanded', 'false'); }); if (o) { d.classList.add('open'); pos(d); b.setAttribute('aria-expanded', 'true'); } });
      n.addEventListener('click', e => { if (e.target.closest('.mn a')) n.querySelectorAll('.dd').forEach(x => x.classList.remove('open')); });
      /* hover opens the menu too (Zev, Dec 1, 2026), on mouse/trackpad screens; click still works, and touch uses click */
      if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) n.querySelectorAll('.dd').forEach(d => { let t;
        d.addEventListener('mouseenter', () => { clearTimeout(t); clearTimeout(window.__twHT); const busy = [...n.querySelectorAll('.dd.open')].some(x => x !== d); window.__twHT = t = setTimeout(() => { n.querySelectorAll('.dd').forEach(x => { if (x !== d) x.classList.remove('open'); }); d.classList.add('open'); pos(d); d.firstChild.setAttribute('aria-expanded', 'true'); }, busy ? 320 : 80); });
        d.addEventListener('mouseleave', () => { clearTimeout(t); t = setTimeout(() => { d.classList.remove('open'); d.firstChild.setAttribute('aria-expanded', 'false'); }, 250); }); });
    }
    const c = $('.nav-cta', h);
    if (c && !$('#tw-wl', c)) c.insertAdjacentHTML('afterbegin', '<a id="tw-wl" href="#/watchlist" title="My Watchlist" aria-label="My Watchlist">⭐</a>');
    const bl = c && $('#r3-bell', c), wl = c && $('#tw-wl', c); if (bl && wl && bl.compareDocumentPosition(wl) & 4) bl.before(wl); /* star before the bell */
    if (c && !$('#tw-pf', c)) { const w0 = $('#tw-wl', c); if (w0) w0.insertAdjacentHTML('afterend', '<a id="tw-pf" href="#/myportfolio" title="My Portfolio" aria-label="My Portfolio">💼</a>'); } /* My Portfolio next to the watchlist star (Dec 3, 2026) */
    { const pf = c && $('#tw-pf', c), w1 = c && $('#tw-wl', c); if (pf && w1 && w1.nextElementSibling !== pf) w1.after(pf); }
    if (c && !$('#tw-up', c)) c.insertAdjacentHTML('beforeend', '<a id="tw-up" href="#/plans">Upgrade</a>');
    mark();
  }
  /* Phone menu (980px and below) mirrors the desktop header (Zev, Dec 1, 2026): same links, same order, grouped under the same headings, plus Home, Watchlist and Plans.
     Other modules add their own #navlinks links by data-r; this adds the missing ones and reorders, only when the order is off (no observer loop). */
  /* Phone menu (980px and below), Dec 13, 2026: the same sections as the desktop dropdowns, each a tap-to-open section (one open at a time), links with icon and one-line description.
     Keys (data-r) keep the old names where the page is the same, so other modules' links are reused, not duplicated. */
  const OLDK = {'#/myportfolio':'myportfolio','#/watchlist':'watchlist','#/account':'acct','#/':'home','#/screener':'screener','#/screener/earnings':'screener-earn','#/paper':'paper','#/compare':'compare','#/insights':'insights','#/markets':'markets','#/off-the-high':'off-the-high','#/market-worries':'market-worries','#/ai-prompts':'ai-prompts','#/my-agents':'my-agents','#/markets/calendar':'calendar','#/fed-watch':'fed-watch','#/themes':'themes','#/champions':'champions','#/crashes':'crashes','#/best-days':'best-days','#/stay-invested':'stay-invested','#/broken-or-on-sale':'broken-or-on-sale','#/investors':'investors','#/breakouts':'breakouts','#/changes':'changes','#/highs-lows':'highslows','#/share-sales':'sharesales','#/xray':'xray','#/tools':'tools','#/social':'social','#/pick5':'pick5','#/community':'community','#/plans':'plans'};
  const PH = (() => { const used = {}, key = (h, n) => { let k = OLDK[h] && !used[OLDK[h]] ? OLDK[h] : 'm-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); used[k] = 1; return k; };
    const top = [['#/myportfolio', 'My Portfolio'], ['#/watchlist', 'My Watchlist'], ['#/build-my-portfolio/saved', 'My Built Portfolios'], ['#/account', 'Log In / Sign Up'], ['#/', 'Home'], ['#/paper', 'Paper Trading'], ['#/build-my-portfolio', 'Build My Portfolio'], ['#/compare', 'Compare'], ['#/insights', 'News']].map(x => [x[0], key(x[0], x[1]), x[1]]);
    const G = [['', top]]; M.forEach(m => { if (typeof m[1] === 'string') return; const o = m[1], mine = o.cols && o.cols.find(c => c[0] === 'Check My Stocks'), SUB = (h, L2) => L2.map(x => (x.col = h, x)), items = o.cols ? o.cols.filter(c => c !== mine).flatMap(c => SUB(c[0], c[1])) : o.rich === 'scr' ? [...SUB('Screener', [L('#/screener', '🔎', 'All Stocks', 'Every stock, ranked nightly'), L('#/screener/earnings', '📣', 'Earnings Setups', 'How each stock is set up to report')]), ...SUB('Ready-Made Screens', [['🏆', 'Top Scores'], ['💸', 'Cheap Growth'], ['📅', 'Earnings Soon'], ['🎯', 'Analyst Upside'], ['📉', 'Beaten-Down Quality']].map(p => L('#/screener', p[0], p[1], 'Ready-made screen', { pre: p[1] })))]
        : [...SUB('Practice', [L('#/paper', '🎮', 'Paper Trading', 'Practice with fake money, real prices', { b: 'Free' }), L('#/strategies', '🧪', 'Strategy Lab', '23 strategies race. Follow one', { b: 'Free' })]), ...SUB('Follow & Compete', [L('#/social', '👥', 'Social Trading', 'Follow real investors', { b: 'Pro' }), L('#/pick5', '🏅', 'Contests', 'Pick 5, predictions and leagues'), L('#/community', '💬', 'Community', 'Discussions, members and groups')])];
      G.push([m[0], items.map(x => [x[0], key(x[0], m[0] + '-' + x[2]), x[2], x])]); if (mine) G.push([mine[0], mine[1].map(x => [x[0], key(x[0], 'check-' + x[2]), x[2], x])]); });
    G.push(['Account', [['#/plans', key('#/plans', 'Plans'), 'Plans']]]); return G; })();
  const phs = document.createElement('style'); phs.textContent = '#navlinks .nl-h,#navlinks .nl-sh{display:none}@media(max-width:980px){#navlinks .nl-sh.sh{display:block;font:800 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6D28D9;padding:12px 14px 4px;margin:0}#navlinks .nl-h+.nl-sh.sh{padding-top:4px}}@media(max-width:980px){header.nav #navlinks.open{max-height:calc(100vh - 66px);max-height:calc(100dvh - 66px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:96px;box-sizing:border-box}#navlinks a[data-r=acct]{display:block;margin:6px 0 4px;text-align:center;background:linear-gradient(90deg,#00C176,#0EA5E9);color:#fff!important;font-weight:800;border-radius:12px;padding:12px}#navlinks a[data-r=acct].in{background:#EEF3FB;color:#0B1B3F!important}'
    + '#navlinks .nl-h{display:flex;justify-content:space-between;align-items:center;cursor:pointer;font:800 16px Inter,sans-serif;color:#0B1B3F;padding:14px;border-top:1px solid #EEF2F7;margin-top:4px;user-select:none}#navlinks .nl-h::after{content:"▾";font-size:13px;color:#64748B;transition:transform .2s}#navlinks .nl-h.op{color:#2F6BFF}#navlinks .nl-h.op::after{transform:rotate(180deg)}'
    + '#navlinks a[data-g]{display:none!important;align-items:center;gap:10px;padding:7px 14px!important}#navlinks a[data-g].sh{display:flex!important}#navlinks a[data-g] .pi{flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:#EEF3FB;font-size:14px;font-style:normal}#navlinks a[data-g] .pt{display:block;font:700 14px Inter,sans-serif;color:#0B1B3F}#navlinks a[data-g] .pd{display:block;font:500 12px Inter,sans-serif;color:#64748B;margin-top:1px}#navlinks a[data-g] .pb{display:inline-block;margin-left:6px;font:700 10px Inter,sans-serif;padding:1px 6px;border-radius:999px;background:#EDE9FE;color:#6D28D9;vertical-align:1px}}';
  document.head.appendChild(phs);
  let PHOPEN = '';
  const phPaint = n => { n.querySelectorAll('.nl-h').forEach(h => h.classList.toggle('op', h.dataset.g === PHOPEN)); n.querySelectorAll('a[data-g], .nl-sh').forEach(a => a.classList.toggle('sh', a.dataset.g === PHOPEN)); };
  function phone() { const n = $('#navlinks'); if (!n) return; const want = [];
    const SH = g => { let c = ''; return g[1].map(x => { const h = x[3] && x[3].col && x[3].col !== c ? (c = x[3].col) : ''; return h; }); }; /* column headings inside an open section, like the desktop dropdown columns (Zev, December 30th, 2026) */
    PH.forEach(g => { if (g[0]) want.push('h:' + g[0]); const sh = SH(g); g[1].forEach((x, i) => { if (sh[i]) want.push('s:' + g[0] + ':' + sh[i]); want.push(x[1]); }); });
    const now = [...n.children].map(e => e.classList.contains('nl-h') ? 'h:' + e.dataset.g : e.classList.contains('nl-sh') ? 's:' + e.dataset.g + ':' + e.textContent : (e.dataset.r || '?'));
    if (now.join() === want.join()) { phPaint(n); return; }
    const by = {}; n.querySelectorAll('a[data-r]').forEach(a => { if (!by[a.dataset.r]) by[a.dataset.r] = a; });
    const fr = document.createDocumentFragment();
    PH.forEach(g => { if (g[0]) { const h = document.createElement('div'); h.className = 'nl-h'; h.dataset.g = g[0]; h.textContent = g[0]; h.onclick = e => { e.stopPropagation(); PHOPEN = PHOPEN === g[0] ? '' : g[0]; phPaint(n); }; fr.appendChild(h); }
      const sh = SH(g); g[1].forEach((x, i) => { if (sh[i]) { const d = document.createElement('div'); d.className = 'nl-sh'; d.dataset.g = g[0]; d.textContent = sh[i]; fr.appendChild(d); } let a = by[x[1]]; if (!a) { a = document.createElement('a'); a.dataset.r = x[1]; }
        a.href = x[0]; const sp = x[3];
        if (sp && g[0] && g[0] !== 'Account') { a.dataset.g = g[0]; if (sp[4].go) a.dataset.tgo = sp[4].go; else delete a.dataset.tgo; if (sp[4].pre) a.dataset.tpre = sp[4].pre; else delete a.dataset.tpre;
          const html = `<i class="pi">${sp[1]}</i><span><span class="pt">${sp[2]}${sp[4].b ? `<em class="pb">${sp[4].b}</em>` : ''}</span><span class="pd">${sp[3]}</span></span>`; if (a.innerHTML !== html) a.innerHTML = html; }
        else { delete a.dataset.g; if (g[0] === 'Account') a.dataset.g = 'Account'; if (x[1] !== 'tools' && x[1] !== 'acct' && a.textContent.trim() !== x[2]) a.textContent = x[2]; }
        fr.appendChild(a); }); });
    [...n.children].forEach(e => { if (e.classList.contains('nl-h') || e.classList.contains('nl-sh') || !PH.some(g => g[1].some(x => x[1] === e.dataset.r))) e.remove(); });
    n.appendChild(fr); phPaint(n); }
  function acct() { const a = document.querySelector('#navlinks a[data-r="acct"]'); if (!a) return; const m = window.TWA && TWA.member && TWA.member(); a.setAttribute('data-login', 'in'); const t = m ? 'My Account' + (m.nick ? ' · ' + m.nick.split(' ')[0] : '') : 'Log In / Sign Up'; if (a.textContent !== t) a.textContent = t; a.classList.toggle('in', !!m); } /* phone menu login (Dec 3, 2026): the header Log In button is hidden on phones */
  function mark() { phone(); acct(); const b = base(), nl = $('#navlinks'); if (nl) ['calendar', 'xray', 'pick5', 'community', 'watchlist', 'myportfolio', 'tools', 'fed-watch', 'crashes', 'off-the-high', 'best-days', 'stay-invested', 'broken-or-on-sale', 'fire-drill', 'insights', 'champions', 'market-worries', 'ai-prompts', 'my-agents'].forEach(r => { const a = nl.querySelector(`a[data-r="${r}"]`); if (a) a.classList.toggle('on', b === '#/' + r); });
    if (nl) { const f = location.hash.split(/[?]/)[0]; nl.querySelectorAll('a[data-g="My Agents"]').forEach(a => a.classList.toggle('on', a.getAttribute('href') === f)); }
    const n = $('#tw-nav2'); if (!n) return;
    const full = '#/' + location.hash.replace(/^#\/?/, '').split(/[?#]/)[0].split('/').slice(0, 2).join('/'), exact = n.querySelector(`[data-h="${full}"]`); /* #/screener/earnings lights Earnings Setups, not All Stocks */
    n.querySelectorAll('[data-h]').forEach(a => a.classList.toggle('on', exact ? a.dataset.h === full : a.dataset.h === b));
    n.querySelectorAll('.dd').forEach(d => d.classList.toggle('on', !!d.querySelector('a.on')));
    const w = $('#tw-wl'); if (w) w.classList.toggle('on', b === '#/watchlist'); const pf = $('#tw-pf'); if (pf) pf.classList.toggle('on', b === '#/myportfolio'); }
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('#tw-nav2 .dd')) document.querySelectorAll('#tw-nav2 .dd.open').forEach(x => x.classList.remove('open')); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('#tw-nav2 .dd.open').forEach(x => x.classList.remove('open')); });
  window.addEventListener('hashchange', () => { document.querySelectorAll('#tw-nav2 .dd.open').forEach(x => x.classList.remove('open')); mark(); setTimeout(mark, 300); });
  const hd = document.querySelector('header.nav'); if (hd) new MutationObserver(() => { { const b = document.getElementById('r3-bell'), w = document.getElementById('tw-wl'); phone(); acct(); if (!document.getElementById('tw-pf') || !document.getElementById('tw-nav2') || !w || !document.getElementById('tw-up') || (b && (b.compareDocumentPosition(w) & 4))) build(); } }).observe(hd, { childList: true, subtree: true });
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#navlinks a'); if (a) setTimeout(() => { const n = document.getElementById('navlinks'); if (n) n.classList.remove('open'); }, 50); });
  /* menu links that land on a section (data-go = heading text) or load a ready-made screen (data-pre), Dec 13, 2026 */
  const doGo = () => { let g = '', p = ''; try { g = sessionStorage.getItem('tw-go') || ''; p = sessionStorage.getItem('tw-pre') || ''; } catch (e) {} if (!g && !p) return; let k = 0;
    const iv = setInterval(() => { k++;
      if (g) { const lg = g.toLowerCase(), el = [...document.querySelectorAll('#app h2, #app h3, #app h4, #app .card-h b')].find(h => h.textContent.trim().toLowerCase().startsWith(lg));
        if (el) { const c = el.closest('.card') || el, jump = () => window.scrollTo(0, Math.max(0, c.getBoundingClientRect().top + window.scrollY - 90)); jump(); [400, 1000, 2000].forEach(ms => setTimeout(() => { const y = c.getBoundingClientRect().top; if (document.body.contains(c) && (y < 40 || y > 160)) jump(); }, ms)); g = ''; try { sessionStorage.removeItem('tw-go'); } catch (e) {} } }
      if (p) { const q = p.replace(/"/g, ''), b = document.querySelector(`#s2 button[data-pre="${q}"], #s2 button[data-tpre="${q}"]`); if (b) { window.TW_PREFIRST = q; /* phones: the screen picked in the menu moves to the front of the row so it's seen pressed (Zev, December 30th, 2026; the order goes back when another screen is tapped) */ if (!b.classList.contains('on')) b.click(); else if (innerWidth <= 760) { const r = b.parentElement; if (r && r.firstElementChild !== b) r.prepend(b); } p = ''; try { sessionStorage.removeItem('tw-pre'); } catch (e) {}
          /* December 30th, 2026: the screen is pressed and the results are shown right away */ setTimeout(() => { const on = document.querySelector('#s2 button[data-pre].on'), t = document.querySelector('#s2 table'); const el = on || t; if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 110)); }, 350); } }
      if ((!g && !p) || k > 50) { clearInterval(iv); try { sessionStorage.removeItem('tw-go'); sessionStorage.removeItem('tw-pre'); } catch (e) {} } }, 200); };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-tgo], a[data-tpre]'); if (!a) return;
    try { if (a.dataset.tgo) sessionStorage.setItem('tw-go', a.dataset.tgo); if (a.dataset.tpre) sessionStorage.setItem('tw-pre', a.dataset.tpre); } catch (x) {}
    if (location.hash === a.getAttribute('href') || (a.getAttribute('href') === '#/' && !location.hash)) setTimeout(doGo, 60); }, true);
  window.addEventListener('hashchange', () => setTimeout(doGo, 120));
  build(); setTimeout(build, 800); setTimeout(mark, 1500);
  const q = document.getElementById('navq'); if (q) q.placeholder = 'Search any stock or theme…';
})();
;
/* Thousands separators everywhere (Zev, Dec 4, 2026: "I would like to see commas in numbers, whether regular numbers or percentages").
   One site-wide pass over text (HTML and SVG) and tooltips, so every formatter is covered: 238960.2% → 238,960.2%, $1234.56 → $1,234.56, 12345678 → 12,345,678.
   Plain 4-digit numbers with no decimals, %, $ or x (years like 1948) and anything inside dates, times, links, inputs or code are left alone. */
(function () {
  if (window.TWCOMMA) return; window.TWCOMMA = 1;
  const RE = /(^|[^\w.,\-\/:#])([$€£]?)([+\-−]?)(\d{4,})(\.\d+)?(?=[^\w\-\/:]|$)/g;
  const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fix = s => { if (!s || !/\d{4}/.test(s)) return s; return s.replace(RE, (m, pre, cur, sg, int, dec, i, str) => {
      if (int.length > 4 && int[0] === '0') return m;
      const after = str.slice(i + m.length, i + m.length + 2);
      const ok = dec || cur || /^\s?[%xX×]/.test(after) || (int.length >= 5 && !/^\s?(?:BC|AD)/.test(after));
      return ok ? pre + cur + sg + grp(int) + (dec || '') : m; }); };
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };
  /* Date rule (Zev, Dec 12, 2026): every date reads "July 5th, 2026" (written text keeps its year; live dates may drop it in the current year);
     months alone read "February 2026". Turns "Jul 5, 2026" / "Jul 5" / "Jul 2026" in any text into that style. Not inside charts (svg). */
  const MN = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Sept: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
  const MF = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
  const DRE = new RegExp('\\b(' + MF + ')\\.? (\\d{1,2})(?:st|nd|rd|th)?(?:, (\\d{4}))?(?=$|[\\s,;:)\\]–—\\-.!?·|/])', 'g'), MRE = new RegExp('\\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\\.? (\\d{4})\\b', 'g'), HASM = new RegExp('\\b(' + MF + ')\\b');
  const full = m => MN[m.slice(0, 3) === 'Sep' ? 'Sep' : m.slice(0, 3)] || m;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const dfix = t => { if (!HASM.test(t)) return t; return t.replace(DRE, (x, m, d, y) => { const n = +d; if (n < 1 || n > 31) return x; return full(m) + ' ' + ord(n) + (y ? ', ' + y : ''); }).replace(MRE, (x, m, y) => full(m) + ' ' + y); };
  function walk(root) {
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => { for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) { if (SKIP[p.nodeName] || (p.isContentEditable) || (p.dataset && p.dataset.nodate)) return NodeFilter.FILTER_REJECT; if (p === root) break; } return /\d{4}/.test(n.nodeValue) || HASM.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    const L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(n => { let v = fix(n.nodeValue); if (!(n.parentNode && n.parentNode.closest && n.parentNode.closest('svg'))) v = dfix(v); if (v !== n.nodeValue) n.nodeValue = v; });
    if (root.querySelectorAll) root.querySelectorAll('[data-tip],[title]').forEach(e => { ['data-tip', 'title'].forEach(a => { const v = e.getAttribute(a); if (v && /\d{4}/.test(v)) { const f = fix(v); if (f !== v) e.setAttribute(a, f); } }); });
  }
  let pend = null; const Q = new Set();
  const run = () => { pend = null; const R = [...Q]; Q.clear(); R.forEach(walk); };
  const mo = new MutationObserver(ms => { ms.forEach(m => { if (m.type === 'childList') m.addedNodes.forEach(n => { if (n.nodeType === 1) Q.add(n); else if (n.nodeType === 3 && n.parentNode) Q.add(n.parentNode); }); else if (m.target && m.target.parentNode) Q.add(m.target.parentNode); }); if (!pend) pend = setTimeout(run, 30); });
  const start = () => { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.TWX = window.TWX || {}; window.TWX.commas = fix; window.TWX.dates = dfix;
  /* Expiry rule (Zev, Dec 12, 2026): anything forward-looking comes off the site once its date has passed.
     passed(text, settle) is true when the settle date (YYYY-MM-DD) is today or earlier, or when the latest date the
     text names has ended: a full date ("Dec 31, 2026", "January 27th, 2027", "2026-12-11"), a month ("late February 2027"
     ends with that month), a quarter ("Q1 2027"), or a bare year ("in 2026" ends December 31st). Text with no date
     relies on the settle date alone. */
  const MO = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function lastDate(t) { t = String(t || ''); let best = null; const put = d => { if (best == null || d > best) best = d; return ' '; }, mo = x => MO[x.slice(0, 3).toLowerCase()];
    t = t.replace(/\b(20\d\d)-(\d\d)-(\d\d)\b/g, (x, y, m, d) => put(Date.UTC(+y, +m - 1, +d)));
    t = t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?,? (20\d\d)\b/gi, (x, m, d, y) => put(Date.UTC(+y, mo(m), +d)));
    t = t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (20\d\d)\b/gi, (x, m, y) => put(Date.UTC(+y, mo(m) + 1, 0)));
    t = t.replace(/\bQ([1-4]) (20\d\d)\b/g, (x, q, y) => put(Date.UTC(+y, +q * 3, 0)));
    t.replace(/\b(20\d\d)\b/g, (x, y) => put(Date.UTC(+y, 11, 31)));
    return best; }
  function today() { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
  window.TWX.lastDate = lastDate;
  window.TWX.passed = (text, settle) => { const T = today(); if (settle && /^\d{4}-\d\d-\d\d/.test(settle) && Date.parse(String(settle).slice(0, 10) + 'T00:00:00Z') <= T) return true; const L = lastDate(text); return L != null && L < T; };
})();
;
/* Indexes & Sectors (Markets › Overview), Zev, Dec 4, 2026: the best cell in each column gets an outline and ▲, the worst ▼;
   tap a column heading to rank the rows by that period (tap again to flip; the Index / Sector heading restores the original order). */
(function () {
  if (window.TWIXS) return; window.TWIXS = 1;
  const css = document.createElement('style'); css.textContent = '.ixs-w td .ixs-t{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:linear-gradient(135deg,#F5D061,#D4A017);color:#fff;font-size:10px;margin-right:6px;vertical-align:1px;box-shadow:0 1px 3px rgba(180,130,0,.35)}.ixs-w td .ixs-t.lo{background:linear-gradient(135deg,#F87171,#B91C1C);box-shadow:0 1px 3px rgba(185,28,28,.35);font-size:9px}.ixs-w thead th{cursor:pointer;user-select:none;white-space:nowrap}.ixs-w thead th:hover{color:#2F6BFF}.ixs-w thead th .ixs-a{margin-left:4px;font-size:10px;color:#2F6BFF}.ixs-n{font-size:12px;color:#64748B;margin:8px 2px 0}'; document.head.appendChild(css);
  const val = td => { const t = (td.textContent || '').replace(/[★▲▼,%+\s]/g, '').replace('−', '-'); const v = parseFloat(t); return isFinite(v) ? v : null; };
  function enhance() {
    [...document.querySelectorAll('#app .card')].filter(c => { const h = c.querySelector('.card-h h3'); return h && /^(Indexes & Sectors|Sector & Style Returns)$/.test(h.textContent.trim()); }).forEach(one); }
  function one(card) {
    const tb = card.querySelector('table'); if (!tb || tb.dataset.ixs) return; tb.dataset.ixs = '1'; tb.classList.add('ixs-w');
    const body = tb.tBodies[0], rows = [...body.rows]; rows.forEach((r, i) => r.dataset.o = i);
    const ths = [...tb.tHead.rows[0].cells], nc = ths.length;
    for (let c = 1; c < nc; c++) { const cells = rows.map(r => r.cells[c]).filter(Boolean), vs = cells.map(val), ok = vs.filter(v => v != null); if (ok.length < 2) continue;
      const mx = Math.max(...ok), mn = Math.min(...ok);
      cells.forEach((td, i) => { if (vs[i] === mx) { td.classList.add('ixs-b'); td.title = 'Best ' + ths[c].textContent.trim(); td.querySelector('b')?.insertAdjacentHTML('afterbegin', '<span class="ixs-t">★</span>'); } else if (vs[i] === mn) { td.classList.add('ixs-l'); td.title = 'Worst ' + ths[c].textContent.trim(); td.querySelector('b')?.insertAdjacentHTML('afterbegin', '<span class="ixs-t lo">▼</span>'); } }); }
    let cur = -1, dir = -1;
    ths.forEach((th, c) => { th.title = c ? 'Rank by ' + th.textContent.trim() : 'Original order'; th.onclick = () => {
      if (c === 0) { cur = -1; rows.slice().sort((a, b) => a.dataset.o - b.dataset.o).forEach(r => body.appendChild(r)); }
      else { dir = cur === c ? -dir : -1; cur = c; rows.slice().sort((a, b) => { const x = val(a.cells[c]), y = val(b.cells[c]); if (x == null && y == null) return a.dataset.o - b.dataset.o; if (x == null) return 1; if (y == null) return -1; return dir < 0 ? y - x : x - y; }).forEach(r => body.appendChild(r)); }
      ths.forEach((h, k) => { const a = h.querySelector('.ixs-a'); if (a) a.remove(); if (k === cur && k) h.insertAdjacentHTML('beforeend', `<span class="ixs-a">${dir < 0 ? '▼' : '▲'}</span>`); }); }; });
    if (!card.querySelector('.ixs-n')) card.insertAdjacentHTML('beforeend', '<p class="ixs-n"><span style="color:#D4A017">★</span> best and <span style="color:#B91C1C">▼</span> worst in each period · tap a column heading to rank by it</p>');
  }
  let t = null; const ap = document.getElementById('app'); if (ap) new MutationObserver(() => { clearTimeout(t); t = setTimeout(enhance, 120); }).observe(ap, { childList: true, subtree: true });
  setTimeout(enhance, 800);
})();
;
/* Bar lists (Sector Participation, Market Temperature readings): every label on one line, equal row heights, ~15% more space between rows (Zev, Dec 4, 2026). */
(function () { if (document.getElementById('tw-bar2-css')) return; const c = document.createElement('style'); c.id = 'tw-bar2-css';
  c.textContent = '.bar2{grid-template-columns:max-content minmax(0,1fr) 64px!important;column-gap:18px;margin-bottom:11px!important;min-height:22px;align-items:center}.bar2>span{white-space:nowrap;min-width:170px}@media(max-width:560px){.bar2{grid-template-columns:120px minmax(0,1fr) 56px!important;column-gap:10px}.bar2>span{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:13px}}';
  document.head.appendChild(c); })();

/* Ownership Signals insider cards (Zev, Dec 4, 2026): title on two lines ("Insider Buying:" / "Most Insiders") and every card header in a row the same height, so the first stock in each column lines up. */
(() => {
  if (!document.getElementById('ins-h-css')) { const st = document.createElement('style'); st.id = 'ins-h-css'; st.textContent = '.card-h.ins-h{align-items:flex-start}/*ert*/table.ert th:not(:first-child){white-space:normal!important;text-align:center!important;vertical-align:middle!important;width:92px;line-height:1.3}table.ert td:not(:first-child){text-align:center!important;vertical-align:middle!important}table.ert th:first-child{vertical-align:middle}/*g4o*/.grid.g4o{grid-template-columns:repeat(4,minmax(0,1fr))}.grid.g4o .card{min-width:0}@media(max-width:1100px){.grid.g4o{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){.grid.g4o{grid-template-columns:1fr}}.card-h.ins-h h3{flex:0 0 auto;white-space:nowrap;line-height:1.35}.card-h.ins-h>span{flex:1 1 auto;min-width:0}@media(max-width:900px){.card-h.ins-h,.g4o .card-h{min-height:0!important}}.g4o .card-h{align-items:flex-start}'; document.head.appendChild(st); }
  const fix = () => {
    const hs = [...document.querySelectorAll('.card-h > h3')].filter(h => /^Insider (Buying|Selling):/.test(h.textContent));
    hs.forEach(h => { if (!h.dataset.ins) { h.dataset.ins = 1; h.innerHTML = h.textContent.replace(/^(Insider (?:Buying|Selling):)\s*/, '$1<br>'); h.parentElement.classList.add('ins-h'); } });
    const grids = new Set(hs.map(h => h.closest('.grid')).filter(Boolean));
    /* Most Shorted / Strongest vs Nasdaq / Shortest Cash Runway / Most Institutional: one row of 4 (Zev, Dec 4, 2026) */
    const g2 = [...document.querySelectorAll('.grid.g2')].filter(g => /^(Most Shorted|Shortest Cash Runway)/.test((g.querySelector('.card-h h3') || {}).textContent || ''));
    if (g2.length === 2 && g2[0].nextElementSibling === g2[1]) { [...g2[1].children].forEach(c => g2[0].appendChild(c)); g2[1].remove(); g2[0].classList.remove('g2'); g2[0].classList.add('g4o'); }
    document.querySelectorAll('.grid.g4o').forEach(g => grids.add(g));
    grids.forEach(g => { const H = [...g.querySelectorAll(':scope>.card>.card-h')]; H.forEach(x => x.style.minHeight = ''); if (innerWidth <= 900) return; const m = Math.max(...H.map(x => x.offsetHeight)); H.forEach(x => x.style.minHeight = m + 'px'); });
  };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; fix(); }, 150); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true });
  addEventListener('resize', go); go();
})();

/* Site-wide pop-up guard (Zev, Dec 4, 2026): after any chart's own hover code runs, a visible pop-up is kept inside the chart's card (and the screen).
   Near the right edge it flips to the left of the mouse; it never leaves the card. Works for every tooltip style on the site, old or new. */
(() => {
  const SEL = '.tip, .tt-pop, [class*="tooltip"], [class$="-tip"], [class*="-tip "], [id$="-tip"], [id*="tooltip"]';
  let ev = null, raf = 0;
  const fix = () => { raf = 0; const e = ev; if (!e || !e.target || !e.target.closest) return; const host = e.target.closest('.card, .bx, [data-bx], .lc-box, .chart'); if (!host) return; const hr = host.getBoundingClientRect(), L = Math.max(hr.left, 0) + 4, R = Math.min(hr.right, innerWidth) - 4;
    document.querySelectorAll(SEL).forEach(t => { if (t.closest('header, nav, .ch-tip, .tw-htip') || t.classList.contains('tw-tip')) return; const cs = getComputedStyle(t); if (!/fixed|absolute/.test(cs.position) || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return; const b = t.getBoundingClientRect(); if (!b.width || b.bottom < hr.top - 40 || b.top > hr.bottom + 40) return;
      let want = b.left; if (b.right > R) want = e.clientX - b.width - 14; if (want + b.width > R) want = R - b.width; if (want < L) want = L; const dx = want - b.left; if (Math.abs(dx) < .5) return; const cur = parseFloat(cs.left); if (isNaN(cur)) return; t.style.left = (cur + dx) + 'px'; }); };
  /* runs in the same event, after every chart's own handler (window, bubbling), so nothing is painted in between: no flicker. The shared pop-up (.tw-tip) clamps itself in app.js and is left alone. */
  window.addEventListener('mousemove', e => { ev = e; fix(); }, { passive: true });
})();

/* Screener table (Zev, Dec 4, 2026): exactly 10 stocks visible before the table's own scroller. */
(() => {
  const fit = () => { document.querySelectorAll('.s2-wrap').forEach(w => { const t = w.querySelector('table'); if (!t) return; const th = t.tHead ? t.tHead.getBoundingClientRect().height : 0, rows = [...(t.tBodies[0] || t).rows].filter(r => r.offsetParent && !(t.tHead && t.tHead.contains(r))).slice(0, 8); /* 8 rows: 20% shorter than 10 (Zev, Dec 4, 2026) */ if (!rows.length) return; const h = Math.ceil(th + rows.reduce((a, r) => a + r.getBoundingClientRect().height, 0) + (w.offsetHeight - w.clientHeight) + 2); if (w.style.maxHeight !== h + 'px') w.style.maxHeight = h + 'px'; try { localStorage.setItem('t30-s2h', h); } catch (e) {} });
    /* Earnings Setups table: same height as the All Stocks table (Zev, Dec 5, 2026); measured there, or 8 of its own rows if All Stocks wasn't opened yet */
    document.querySelectorAll('.es-wrap').forEach(w => { let h = 0; try { h = +localStorage.getItem('t30-s2h') || 0; } catch (e) {}
      if (!h) { const t = w.querySelector('table'); if (!t) return; const th = t.tHead ? t.tHead.getBoundingClientRect().height : 0, rows = [...(t.tBodies[0] || t).rows].filter(r => r.offsetParent && !(t.tHead && t.tHead.contains(r))).slice(0, 8); if (!rows.length) return; h = Math.ceil(th + rows.reduce((a, r) => a + r.getBoundingClientRect().height, 0) + (w.offsetHeight - w.clientHeight) + 2); }
      if (w.style.maxHeight !== h + 'px') w.style.maxHeight = h + 'px'; }); };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; fit(); }, 120); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true }); addEventListener('resize', go); go();
})();

/* Compare page main table (Zev, Dec 4, 2026): fits the screen with no sideways scroll; long cells (Theme, Zacks Industry Rank…) wrap and grow taller;
   every column after the first is centered both ways; no inner scroll box. */
(() => {
  if (!document.getElementById('cmpx-css')) { const st = document.createElement('style'); st.id = 'cmpx-css'; st.textContent = '.tbl-wrap.cmpx{max-height:none!important;overflow:visible!important}.tbl-wrap.cmpx>table{table-layout:fixed;width:100%!important;min-width:0!important}.tbl-wrap.cmpx th,.tbl-wrap.cmpx td{white-space:normal!important;overflow-wrap:anywhere;word-break:normal}.tbl-wrap.cmpx th:not(:first-child),.tbl-wrap.cmpx td:not(:first-child){text-align:center!important;vertical-align:middle!important}.tbl-wrap.cmpx th:not(:first-child) *,.tbl-wrap.cmpx td:not(:first-child) *{margin-left:auto;margin-right:auto;justify-content:center}.tbl-wrap.cmpx th:first-child,.tbl-wrap.cmpx td:first-child{width:200px;vertical-align:middle}@media(max-width:700px){.tbl-wrap.cmpx th:first-child,.tbl-wrap.cmpx td:first-child{width:110px}.tbl-wrap.cmpx th,.tbl-wrap.cmpx td{font-size:12.5px;padding-left:6px!important;padding-right:6px!important}}'; document.head.appendChild(st); }
  const fix = () => { if (!/^#\/compare/.test(location.hash)) return; document.querySelectorAll('#app .tbl-wrap > table.tw').forEach(t => { const w = t.parentElement; if (!w.classList.contains('cmpx') && t.rows.length > 20) w.classList.add('cmpx'); }); };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; fix(); }, 120); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true }); addEventListener('hashchange', go); go();
})();

/* Title Case on every tab and button site-wide (Zev, Dec 4, 2026): the first letter of every word is capitalized ("Largest Portfolio", "Next 2 Weeks",
   "Add To Watchlist"). Only all-lowercase words change, so tickers, eVTOL, iPhone and numbers are left alone. */
(() => {
  const SEL = 'button, [role=tab], .seg > *, .fi-seg > *, .tt-seg > *, .tz-ch > *, .s2-pre > *, .lc-seg > *, .tw-cv > *, .btn, a.btn, .tabs > *, .pill-tabs > *, nav a, label, option, optgroup, legend, .page-h h1, h2, h3, h4, .so-steps b, .card-h h3, th, .kpi > span';
  const tc = s => s.replace(/(^|[\s(\-\/·])([a-z])([a-z']*)(?=$|[\s),.:;!?\-\/·])/g, (m, p, a, b) => p + a.toUpperCase() + b);
  const run = root => { (root.matches && root.matches(SEL) ? [root] : []).concat([...(root.querySelectorAll ? root.querySelectorAll(SEL) : [])]).forEach(el => { if (el.tagName !== 'OPTION' && el.tagName !== 'OPTGROUP' && el.closest('.mlist, td, textarea, [contenteditable], .hero, footer p')) return;
    if (el.tagName === 'OPTION' || el.tagName === 'OPTGROUP') { if (el.label && el.label.length <= 50) { const u = tc(el.textContent); if (u !== el.textContent) el.textContent = u; if (el.tagName === 'OPTGROUP') el.label = tc(el.label); } return; }
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const v = n.nodeValue; if (v.trim().length > 50 || (n.parentElement && n.parentElement.closest('small, .muted, p, .tw-tip'))) continue; const u = tc(v); if (u !== v) n.nodeValue = u; } }); };
  let q = new Set(), t = null; const flush = () => { t = null; const L = [...q]; q = new Set(); L.forEach(x => { if (x.isConnected) run(x); }); };
  new MutationObserver(ms => { ms.forEach(m => { const x = m.type === 'characterData' ? m.target.parentElement : m.target; if (x && x.nodeType === 1) q.add(x); }); if (!t) t = setTimeout(flush, 60); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  run(document.body);
})();

/* Compare: the stock picker sits right under the Head to Head banner (Zev, Dec 4, 2026) */
(() => {
  const mv = () => { if (!/^#\/compare/.test(location.hash)) return; const p = document.querySelector('#app .cmp-pick'), a = document.querySelector('#app [data-bx=arena]'); if (!p || !a) return; const set = a.closest('.bx-set') || a; let after = set; const nx = set.nextElementSibling; if (nx && nx.classList.contains('bx-note')) after = nx; if (after.nextElementSibling !== p) { after.after(p); p.style.margin = '18px 0'; } };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; mv(); }, 150); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true }); go();
})();

/* No Home flash, site-wide (Zev, Dec 4, 2026): pages drawn by the add-on modules arrive a few milliseconds after the base router, which first paints Home
   for routes it doesn't know (e.g. My Portfolio ⇄ My Watchlist). This runs in the same hashchange event, right after the base router: if it just drew Home
   for a page that isn't Home, the page area stays hidden until the real page replaces it (at most 2.5 s). */
(() => {
  const ap = document.getElementById('app'); if (!ap) return; let tm = null, mo = null;
  const show = () => { ap.style.visibility = ''; clearTimeout(tm); if (mo) { mo.disconnect(); mo = null; } };
  window.addEventListener('hashchange', () => { const h = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0]; if (!h || h === 'home') { show(); return; }
    if (!ap.querySelector('section.hero')) return; ap.style.visibility = 'hidden'; clearTimeout(tm); tm = setTimeout(show, 2500);
    if (mo) mo.disconnect(); mo = new MutationObserver(() => { if (!ap.querySelector('section.hero')) show(); }); mo.observe(ap, { childList: true, subtree: true }); });
})();

/* My Portfolio / My Watchlist tables (Zev, Dec 4, 2026): headers from the second column wrap onto more lines so the columns are narrower and more fit in view. */
(() => {
  if (!document.getElementById('pwt-css')) { const st = document.createElement('style'); st.id = 'pwt-css'; st.textContent = 'table.pwt th:not(:first-child){white-space:normal!important;width:78px;min-width:58px;max-width:96px;line-height:1.25;vertical-align:middle;text-align:center}table.pwt td:not(:first-child){text-align:center}table.pwt td.pwt-wrap{white-space:normal!important;min-width:110px;max-width:150px}'; document.head.appendChild(st); }
  const fix = () => { if (!/^#\/(watchlist|myportfolio|build-my-portfolio\/saved)/.test(location.hash)) return; document.querySelectorAll('#app table.tw').forEach(t => { if (!t.classList.contains('pwt')) t.classList.add('pwt'); const hr = t.tHead && t.tHead.rows[t.tHead.rows.length - 1]; if (!hr) return; [...hr.cells].forEach((c, i) => { if (/^(Theme|Industry|Sector)\b/i.test(c.textContent.trim())) [...t.tBodies[0].rows].forEach(r => { const d = r.cells[i]; if (d && !d.classList.contains('pwt-wrap')) d.classList.add('pwt-wrap'); }); }); }); };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; fix(); }, 150); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true }); addEventListener('hashchange', go); go();
})();


/* Stock header KPI row (Zev, Dec 4, 2026): big-fund moves last quarter (13F), replacing the Fund Flows banner on the Institutions tab. */
(() => {
  const rsiK = (k, t) => { if (k.querySelector('.kpi-rsi')) return; const s = (window.TWX && TWX.BY || {})[t], r = s && s.tech ? s.tech.rsi : null; if (r == null) return; const el = document.createElement('div'); el.className = 'kpi kpi-rsi';
    el.innerHTML = `<span>RSI (14)</span><b style="color:${r >= 70 ? '#B91C1C' : r <= 30 ? '#047857' : 'inherit'}">${Math.round(r)}</b><small style="color:#64748B">${r >= 70 ? 'overbought' : r <= 30 ? 'oversold' : 'neutral (30–70)'}</small>`;
    const off = [...k.children].find(c => /off 52-week high/i.test(c.textContent)); if (off) off.after(el); else k.appendChild(el); };
  /* one row on desktop (Zev, Dec 4, 2026): as many equal columns as there are boxes; labels and notes wrap, numbers stay on their own line */
  if (!document.getElementById('kpi1-css')) { const st = document.createElement('style'); st.id = 'kpi1-css'; st.textContent = '@media(min-width:1000px){#app .kpis.k1{grid-template-columns:repeat(var(--kn,8),minmax(0,1fr))!important}#app .kpis.k1 .kpi{padding:12px 9px 14px;min-width:0}}#app .kpis .kpi>span{white-space:normal;line-height:1.25}#app .kpis .kpi>b{display:block;white-space:nowrap}#app .kpis .kpi>small{display:block;white-space:normal;line-height:1.35;margin-top:2px}'; document.head.appendChild(st); }
  /* order (Zev, Dec 4, 2026): RSI right after Analyst Upside, Next Earnings always last */
  const ord = k => { const C = [...k.children], au = C.find(c => /analyst upside/i.test(c.textContent)), rs = k.querySelector('.kpi-rsi'), ne = C.find(c => /next earnings/i.test(c.textContent));
    if (au && rs && au.nextElementSibling !== rs) au.after(rs); if (ne && k.lastElementChild !== ne) k.appendChild(ne); };
  const one = k => { ord(k); const n = [...k.children].filter(c => c.classList.contains('kpi')).length; k.classList.add('k1'); if (k.style.getPropertyValue('--kn') !== String(n)) k.style.setProperty('--kn', n); };
  const fix = () => { const m = location.hash.match(/^#\/stock\/([^/?#]+)/); if (!m) return; const k = document.querySelector('#app .kpis'); if (k) { rsiK(k, decodeURIComponent(m[1]).toUpperCase()); one(k); } if (!k || k.querySelector('.kpi-funds')) return; const t = decodeURIComponent(m[1]).toUpperCase(), v = (((window.TW || {}).NX || {}).SI || {})[t]; if (!v || !v[3] || !v[3].length) return;
    const A = v[3].map(r => String(r[2] || '')), add = A.filter(a => /^(Buy|Add)/i.test(a)).length, out = A.filter(a => /^Sell/i.test(a)).length, trim = A.filter(a => /^Reduce/i.test(a)).length;
    const el = document.createElement('a'); el.className = 'kpi kpi-funds'; el.href = '#/stock/' + encodeURIComponent(t) + '/institutions'; el.title = 'Big funds that own ' + t + ', from last quarter\'s 13F filings';
    el.innerHTML = `<span>Funds Added / Trimmed</span><b><i class="up" style="font-style:normal">+${add}</i> / <i class="dn" style="font-style:normal">−${trim + out}</i></b><small style="color:#64748B">of ${v[0]} big fund${v[0] === 1 ? '' : 's'} · last quarter${out ? ` · ${out} sold out` : ''}</small>`; one(k); el.style.textDecoration = 'none'; el.style.color = 'inherit'; k.appendChild(el); };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; fix(); }, 150); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true }); addEventListener('hashchange', go); go();
})();

/* Column help, site-wide (Zev, Dec 4, 2026): hovering a non-standard column header shows what it means (dotted underline + "?" cursor), and every page that
   uses one gets a "How These Columns Work" card at the bottom with the same explanations, for phones where hover doesn't exist. */
(() => {
  const H = {
    'Tickerwise Score': 'Our 1–10 rating for every stock. It combines five pillars, each scored 0–100: Momentum (price trend vs the market), Earnings (beat record and estimate changes), Growth (revenue and earnings growth), Profitability (margins and cash flow) and Financial Health (how long its cash lasts, how easily it can pay its debts, and how much of it is goodwill). Higher is better.',
    'Technical Score': 'From the price chart alone, −100 to +100. Every active signal (support or resistance near or broken, 50/200-day averages, golden or death crosses, 52-week highs or lows, RSI divergence) adds or subtracts points: a triggered signal counts double, signals with the main trend count more, against it less, and signals that worked well on this stock before count more. Above +15 = Bullish, +50 = Strongly bullish; below −15 = Bearish.',
    'Asymmetric Bet': 'How much upside there is for each 1% of downside. Upside = the average analyst target, discounted for company size (big companies move less), capped at +150%. Downside = the drop to Fortress support (for $50B+ companies, the average of Strong and Fortress). 3× or more = strong, under 1× = more room down than up.',
    'Buy-Zone Score': 'One point each for: 30%+ below the 52-week high, below the 200-day average, RSI 30 or lower, analyst upside of 30%+, and a PEG ratio of 1 or less. 3+ = in a buy zone on these measures.',
    'Nearest Support': 'The closest price below today where the stock turned up at least twice in the last 2 years.',
    'Strong Support': 'The closest support tested enough times to have strength 6+ (within 50% of the price); ≈ marks a best guess when none qualifies.',
    'Fortress Support': 'The backup floor under Strong support: the strongest level further down.',
    'Nearest Resistance': 'The closest price above today where the stock turned down before. A close above it is a breakout.',
    'RSI (14)': 'Relative Strength Index over 14 days, 0–100. 70+ = overbought (pullbacks more common), 30 or lower = oversold (bounces more common).',
    'RSI': 'Relative Strength Index over 14 days, 0–100. 70+ = overbought, 30 or lower = oversold.',
    'Trend': 'Up = above a rising 200-day average. Down = below a falling one. Side = the price and the 200-day disagree.',
    'Analyst Upside': 'How far the average analyst price target is above today\'s price.',
    'Analyst Target': 'How far the average analyst price target is above (or below) today\'s price.',
    'EPS Beats (Last 8)': 'In how many of the last 8 quarterly reports earnings per share beat the analysts\' estimate.',
    'Revenue Beats (Last 8)': 'In how many of the last 8 quarterly reports revenue beat the analysts\' estimate.',
    'EPS Estimate, 90-Day Change': 'How much analysts have raised (or cut) their earnings estimate for the coming year over the last 90 days. Rising estimates tend to lift stocks.',
    'Guidance': 'What the company said about its own outlook at its last report: Raised, Maintained, Lowered or Mixed.',
    'Off 52-Week High': 'How far the price is below its highest close of the last 52 weeks.',
    'Vs 200-Day Average': 'How far the price is above or below its 200-day average, the long-term trend line.',
    'Vs 50-Day Average': 'How far the price is above or below its 50-day average, the medium-term trend line.',
    'P/E': 'Price divided by earnings per share over the last 4 quarters. Lower = cheaper; compare within the same industry. n/m = the company lost money over that time.',
    'Forward P/E': 'Price divided by the next 12 months of expected earnings per share. Lower = cheaper; compare within the same industry.',
    'Forward P/E 2Y': 'Price divided by expected earnings per share 13 to 24 months out (one year after Forward P/E). Shows whether the stock gets cheaper if growth holds. Blank when fewer than 3 analysts estimate that far.',
    'P/E Growth': 'PEG ratio: forward P/E divided by expected earnings growth. Around 1 or lower is often seen as reasonable value for the growth.',
    'Beta': 'How much the stock tends to move with the market: 1 = like the market, 2 = twice as much, under 1 = calmer.',
    'Risk': 'Our 1–10 risk level across 12 risks (dilution, debt, valuation, concentration, volatility and more). 1 = low, 10 = high.'
  };
  const norm = s => s.replace(/[▲▼↑↓⬍]/g, '').replace(/\s+/g, ' ').trim();
  const key = s => { const n = norm(s); if (H[n]) return n; const k = Object.keys(H).find(x => x.toLowerCase() === n.toLowerCase()); return k || null; };
  if (!document.getElementById('colhelp-css')) { const st = document.createElement('style'); st.id = 'colhelp-css'; st.textContent = 'th.ch-has{text-decoration:underline dotted #94A3B8;text-underline-offset:3px}th[data-k],th[data-k] *,th[aria-sort],th[aria-sort] *,th.tw-clk,th.tw-clk *{cursor:pointer!important}.ch-tip{position:fixed;z-index:9999;width:max-content;max-width:min(340px,calc(100vw - 16px));background:#0B1B3F;color:#E2EAFB;border-radius:10px;padding:10px 12px;font:400 14px/1.5 Inter,sans-serif;box-shadow:0 8px 24px rgba(11,27,63,.25);pointer-events:none;display:none;text-align:left;text-transform:none;letter-spacing:0}.ch-tip b:not(.twpc){display:block;color:#fff;font-size:15px;margin-bottom:3px}#ch-gl dl{margin:0;display:grid;gap:10px}#ch-gl dt{font:700 14px Inter,sans-serif;color:#0F172A}#ch-gl dd{margin:2px 0 0;font-size:13.5px;line-height:1.6;color:#475569}'; document.head.appendChild(st); }
  const tip = document.createElement('div'); tip.className = 'ch-tip'; document.body.appendChild(tip);
  /* Every table on the site: the box is always above the column header and above the table, right over its column, never on the numbers (Zev, December 27th, 2026).
     With little room above, the box gets wider and flatter; it may then cover the site's top bar, not the rows. Headers that had the browser's own title label (it opens below) use this box too. */
  document.addEventListener('mouseover', e => { const th = e.target.closest && e.target.closest('th'); if (!th) return; const o = e.target.closest('[title]'); if (o && th.contains(o) && o.getAttribute('title')) { th.dataset.cht = o.getAttribute('title'); th.setAttribute('aria-description', th.dataset.cht); o.removeAttribute('title'); }
    if (window.twHtip && window.twHtip(th)) { tip.style.display = 'none'; return; } const k = th.dataset.ch, own = th.dataset.cht; if (!k && !own) return; if (k) tip.innerHTML = `<b>${k}</b>${H[k]}`; else tip.textContent = own; tip.style.left = '0px'; /* measured from the left edge, or its old place would squeeze it */ tip.style.display = 'block'; tip.style.maxWidth = '';
    const r = th.getBoundingClientRect(), hd = th.closest('thead') || th.parentElement, top = Math.min(r.top, hd.getBoundingClientRect().top); if (top - tip.offsetHeight - 8 < 4) tip.style.maxWidth = 'min(1100px,calc(100vw - 16px))';
    const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(4, Math.min(top - h - 8, r.bottom - h)) + 'px'; });
  document.addEventListener('mouseover', e => { const th = e.target.closest && e.target.closest('th'); if (!th || th.classList.contains('tw-clk')) return; if (th.onclick || th.dataset.k || th.dataset.s || th.dataset.sort || th.dataset.col || th.hasAttribute('aria-sort') || th.querySelector('a,button') || getComputedStyle(th).cursor === 'pointer') th.classList.add('tw-clk'); }, true);
  document.addEventListener('mouseout', e => { const th = e.target.closest && e.target.closest('th'); if (th && !th.contains(e.relatedTarget)) tip.style.display = 'none'; });
  addEventListener('scroll', () => { tip.style.display = 'none'; }, { passive: true, capture: true }); addEventListener('hashchange', () => { tip.style.display = 'none'; });
  const fix = () => { const ap = document.getElementById('app'); if (!ap) return; const used = new Set();
    ap.querySelectorAll('th').forEach(th => { const k = key(th.textContent); if (!k) return; used.add(k); if (!th.classList.contains('ch-has')) { th.classList.add('ch-has'); th.dataset.ch = k; } });
    let gl = document.getElementById('ch-gl'); const want = [...used].sort().join('|');
    if (!used.size) { if (gl) gl.remove(); return; } if (gl && gl.dataset.k === want && ap.contains(gl)) return; if (gl) gl.remove();
    const host = [...ap.querySelectorAll('.sec .wrap')].pop(); if (!host) return;
    gl = document.createElement('div'); gl.className = 'card'; gl.id = 'ch-gl'; gl.dataset.k = want; gl.style.marginTop = '18px';
    gl.innerHTML = `<div class="card-h"><h3>How These Columns Work</h3><span>hover any underlined column header for the same note</span></div><dl>${[...used].map(k => `<div><dt>${k}</dt><dd>${H[k]}</dd></div>`).join('')}</dl>`; host.appendChild(gl); };
  let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; fix(); }, 300); };
  const ap = document.getElementById('app'); if (ap) new MutationObserver(ms => { if (ms.every(m => m.target.id === 'ch-gl' || (m.target.closest && m.target.closest('#ch-gl')))) return; go(); }).observe(ap, { childList: true, subtree: true }); go();
})();
;/* Stock page tabs keep your place (Zev, Dec 8, 2026): tapping another section tab of the same stock no longer jumps to the top of the page;
   the tab grid stays exactly where it was on screen, so the new section starts right below it. */
(function () { let keep = null;
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.tabs-box a[href^="#/stock/"]'); if (!a) return; const box = a.closest('.tabs-box'), cur = (location.hash.match(/^#\/stock\/([^/?#]+)/) || [])[1], nxt = (a.getAttribute('href').match(/^#\/stock\/([^/?#]+)/) || [])[1];
    if (!cur || cur !== nxt) return; keep = { off: box.getBoundingClientRect().top, until: Date.now() + 2500 }; }, true);
  const stop = () => { if (keep) keep.until = 0; }; ['touchstart', 'wheel', 'keydown'].forEach(ev => addEventListener(ev, stop, { passive: true }));
  addEventListener('hashchange', () => { if (!keep || Date.now() > keep.until) return; const k = keep, t0 = Date.now(); let n = 0;
    const go = () => { if (k.until === 0 || Date.now() - t0 > 1500) { keep = null; return; } const box = document.querySelector('.tabs-box'); if (box) { const y = box.getBoundingClientRect().top + scrollY - k.off; if (Math.abs(scrollY - y) > 2) scrollTo(0, Math.max(0, y)); n++; } requestAnimationFrame(go); };
    requestAnimationFrame(go); }); })();

/* Company logos in the ticker squares (Zev, Dec 12, 2026; trial on A–C, then approved for every stock the same night).
   Every stock we cover (TWX.BY) gets its logo automatically, so new stocks added to the site or the wish list get one with no extra step.
   Source: FMP's company-image endpoint (unlicensed until we pay FMP; on the pre-launch list: no going live without it).
   White or very light logos on a transparent background are detected from their pixels and get a navy square.
   If an image fails (FMP has none, e.g. EUV, HBMX), the letters and the colored square stay. */
(() => {
  const SRC = t => 'https://financialmodelingprep.com/image-stock/' + encodeURIComponent(t) + '.png';
  const known = t => { const B = (window.TWX || {}).BY || {}; return !!B[t] || /^[A-Z]{1,5}(-[A-Z])?$/.test(t) && Object.keys(B).length === 0; };
  const st = document.createElement('style'); st.textContent = '.logo.tw-lg{background:#fff!important;border:1.5px solid var(--line,#E5EAF3);overflow:hidden;display:flex;align-items:center;justify-content:center}.logo.tw-lg.tw-lgd{background:#0B1B3F!important;border-color:#0B1B3F}.logo.tw-lg img{width:78%;height:78%;object-fit:contain;display:block}';
  document.head.appendChild(st);
  const light = img => { try { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data; let n = 0, w = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 40) { n++; if (d[k] * .299 + d[k + 1] * .587 + d[k + 2] * .114 > 235) w++; } return n > 0 && n < 1560 && w / n >= 0.6; } catch (e) { return false; } };
  const up = el => { if (el.dataset.lg) return; const t = (el.textContent || '').trim().toUpperCase(); if (!t || !known(t)) return; el.dataset.lg = t;
    const img = new Image(); img.crossOrigin = 'anonymous'; img.alt = t + ' logo'; img.onload = () => { const dk = light(img); el.textContent = ''; el.appendChild(img); el.classList.add('tw-lg'); if (dk) el.classList.add('tw-lgd'); el.title = t; }; img.src = SRC(t); };
  const run = r => (r.querySelectorAll ? r.querySelectorAll('.logo:not([data-lg])') : []).forEach(up);
  let tm = null; new MutationObserver(() => { if (!tm) tm = setTimeout(() => { tm = null; run(document); }, 80); }).observe(document.body, { childList: true, subtree: true });
  run(document);
})();

/* Chart pop-ups (Zev, Dec 12, 2026): on EVERY chart and graph on the site, when the mouse is on the right half of the chart the pop-up sits LEFT of the mouse
   (right half → left of cursor, left half → right of cursor), always fully on screen. Works with the larger text sizes (the #app zoom that pushed pop-ups off to the bottom right).
   Runs after each chart's own code has placed its pop-up, so it covers every pop-up type at once. Unemployment pop-up shows one decimal. */
(function () {
  const unFix = h => { try { const m = h.match(/<b>([^<]+)<\/b>/), U = (((window.TW || {}).MK || {}).fm || {}).UNRATE; if (!m || !U) return h;
      const d = new Date(Date.parse(m[1].replace(/(\d+)(st|nd|rd|th)/, '$1') + ' UTC')); if (isNaN(d)) return h;
      const i = (d.getUTCFullYear() - +U[0].slice(0, 4)) * 12 + d.getUTCMonth() + 1 - +U[0].slice(4), v = Array.isArray(U[1]) ? U[1][i] : U[i + 1];
      return v == null ? h : h.replace(/(Unemployment<\/span><b>)[^<]*(<\/b>)/, '$1' + (+v).toFixed(1) + '%$2'); } catch (e) { return h; } };
  /* Market Valuation charts (Zev, Dec 13, 2026): pop-up values with one decimal, read from the data for the month shown */
  const VMAP = [[/Shiller CAPE/, { 'CAPE': 'cape' }], [/Forward P\/E/, { 'S&amp;P 500': 'fpe', 'Nasdaq 100': 'fpen' }], [/Household Stock Allocation/, { 'Equity allocation': 'hea' }]];
  const valFix = (h, ev) => { try { const c = ev && ev.target && ev.target.closest ? ev.target.closest('.card') : null, hd = c && c.querySelector('h3'), V = ((window.TW || {}).MK || {}).val; if (!hd || !V) return h;
      const m = VMAP.find(x => x[0].test(hd.textContent)), dm = h.match(/<b>([^<]+)<\/b>/); if (!m || !dm) return h;
      const d = new Date(Date.parse(dm[1].replace(/(\d+)(st|nd|rd|th)/, '$1') + ' UTC')); if (isNaN(d)) return h; const ym = '' + d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0');
      Object.entries(m[1]).forEach(([lab, k]) => { const mi = s => +s.slice(0, 4) * 12 + +s.slice(4, 6), me = mi(ym); let row = null, bd = 1e9; (V[k] || []).forEach(r => { const dd = Math.abs(mi(r[0]) - me); if (dd < bd) { bd = dd; row = r; } }); if (bd > 3) row = null; if (!row || row[1] == null) return; const esc = lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        h = h.replace(new RegExp('(<span>' + esc + '</span><b>)([^<]*?)(x|%)?(</b>)'), (s, a, v, u, z) => a + (+row[1]).toFixed(1) + (u || '') + z); });
      return h; } catch (e) { return h; } };
  const hook = () => { const T = window.twTip; if (!T || T._lr) return !!T; const o = T.show; T.show = (h, ev) => { if (typeof h === 'string' && h.includes('Unemployment</span>')) h = unFix(h); if (typeof h === 'string') h = valFix(h, ev); o(h, ev); }; T._lr = 1; return true; };
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
  /* pop-up types found by behavior: CSS rules that are hidden until hover, ignore the mouse and float (tw-tip, p5-tt, t36-tip, bx-tip …) */
  let SEL = '', nSh = -1, tS = 0;
  const sel = () => { const n = document.styleSheets.length; if (n === nSh && Date.now() - tS < 4000) return SEL; nSh = n; tS = Date.now(); const S = new Set(['[class*="tip"]']);
    for (const s of document.styleSheets) { let rs; try { rs = s.cssRules; } catch (e) { continue; } for (const r of rs) { const st = r.style; if (!st || !r.selectorText) continue;
      if (st.pointerEvents === 'none' && /absolute|fixed/.test(st.position) && (st.display === 'none' || st.opacity === '0' || st.visibility === 'hidden')) S.add(r.selectorText); } }
    return SEL = [...S].join(','); };
  /* column-header explanations (.ch-tip, .tw-htip) keep their own place above the table; this used to drag them down to the mouse (Zev, December 27th, 2026) */
  const isTip = el => !el.closest('.mx,.ch-tip,.tw-htip') && (el.textContent || '').trim().length > 0;
  let ev0 = null, q = 0;
  /* Above the chart, never on its lines or bars (Zev, December 27th, 2026: "it would be helpful if the pop-up was higher up on top and not blocking the actual lines or bars"). Room above: above; else below; else the top corner away from the mouse.
     rootOf() = what must stay uncovered: the whole drawing, or a group of bars made of HTML. Very tall pictures (heat maps) keep the pop-up by the mouse. Back to the old way: UP = false. */
  const UP = true, box = e => e.getBoundingClientRect();
  const rootOf = tg => { if (!UP || !tg || innerWidth <= 760 || tg.closest('header,nav,.mx,.ph-ch')) return null; let s = tg.closest('svg,canvas'); while (s && s.ownerSVGElement) s = s.ownerSVGElement; if (s) { const b = box(s); if (b.height > 560) return null; if (b.width > 40 && b.height > 14) return s; }
    const d = tg.closest('[data-tip]'); if (!d) return null; let p = d.parentElement; for (let i = 0; p && i < 4 && !p.matches('#app,.card,section,tbody,table'); i++, p = p.parentElement) if (p.querySelectorAll('[data-tip]').length > 2) return box(p).height <= 340 ? p : d; return d; };
  const lift = (el, cs, root, cx, sx, sy) => { const r = box(el), R = box(root), hd = document.querySelector('header'), hb = hd && getComputedStyle(hd).position !== 'static' ? box(hd).bottom : 0, vw = document.documentElement.clientWidth, vh = innerHeight; let lo = Math.max(4, hb + 4); const card = root.closest('.card'), C = card ? box(card) : null;
    if (cs.position === 'absolute') for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).overflowY !== 'visible') lo = Math.max(lo, box(p).top + 2); if (p === el.offsetParent && getComputedStyle(p).position === 'fixed') break; }
    let T = R.top - r.height - 10, L = cx - r.width / 2; if (T < lo) { if (R.bottom + 10 + r.height < vh - 6 && cs.position === 'fixed') T = R.bottom + 10; else { T = lo; L = cx > (R.left + R.right) / 2 ? Math.min(cx - r.width - 24, R.left + R.width * .5 - r.width) : Math.max(cx + 24, R.left + R.width * .5); } }
    const a = C && C.width > r.width + 16 ? Math.max(8, C.left + 6) : 8, b = C && C.width > r.width + 16 ? Math.min(vw - 8, C.right - 6) : vw - 8; L = Math.max(a, Math.min(L, b - r.width));
    const nl = parseFloat(cs.left) + (L - r.left) / sx, nt = parseFloat(cs.top) + (T - r.top) / sy; if (isFinite(nl)) { el.style.right = 'auto'; el.style.left = nl + 'px'; } if (isFinite(nt)) { el.style.bottom = 'auto'; el.style.top = nt + 'px'; } if (cs.position === 'absolute' && !(+cs.zIndex >= 40)) el.style.zIndex = 40; };
  const place = () => { q = 0; const ev = ev0; if (!ev) return; const vw = document.documentElement.clientWidth, vh = innerHeight, cx = ev.clientX, cy = ev.clientY;
    const tg = ev.target && ev.target.closest ? ev.target : null, chart = tg ? tg.closest('svg, canvas, [data-lc], .card, .bx, .hm') : null, B = chart ? chart.getBoundingClientRect() : { left: 0, right: vw };
    const right = cx > (B.left + B.right) / 2; const root = rootOf(tg);
    let L0; try { L0 = document.querySelectorAll(sel()); } catch (e) { L0 = document.querySelectorAll('[class*="tip"]'); }
    L0.forEach(el => { if (!isTip(el)) return; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      if ((cs.position !== 'fixed' && cs.position !== 'absolute') || cs.pointerEvents !== 'none') return; const r = el.getBoundingClientRect(); if (!r.width) return;
      const sx = r.width / (el.offsetWidth || r.width) || 1, sy = r.height / (el.offsetHeight || r.height) || 1;
      if (root) { lift(el, cs, root, cx, sx, sy); return; }
      let L = right ? cx - r.width - 14 : cx + 14; L = Math.max(8, Math.min(L, vw - r.width - 8));
      const nl = parseFloat(cs.left) + (L - r.left) / sx; if (isFinite(nl)) { el.style.right = 'auto'; el.style.left = nl + 'px'; }
      if (cs.position === 'fixed') { let T = cy + 16; if (T + r.height > vh - 8) T = cy - r.height - 16; T = Math.max(8, Math.min(T, vh - r.height - 8)); const nt = parseFloat(cs.top) + (T - r.top) / sy; if (isFinite(nt)) { el.style.bottom = 'auto'; el.style.top = nt + 'px'; } }
      else { const r2 = el.getBoundingClientRect(); if (r2.bottom > vh - 8) { const nt = parseFloat(cs.top) - (r2.bottom - vh + 8) / sy; if (isFinite(nt)) el.style.top = nt + 'px'; } } }); };
  const on = ev => { if (ev.tc || Date.now() - (window.__tcT || 0) < 1500) return; /* a finger on a chart: app77 places the pop-up */ ev0 = ev; { const k = q; place(); q = k; } /* at once, so it is never painted at the mouse first */ if (!q) { q = 1; setTimeout(() => { place(); requestAnimationFrame(() => { const k = q; place(); q = k; }); }, 0); } };
  window.addEventListener('pointermove', on); window.addEventListener('mousemove', on); window.addEventListener('click', on);
})();

/* Screener: hide the Earnings Preview PRO banner (added by the Wix base app4.js before .scr-views). Zev, Dec 14, 2026.
   It stays on stock Earnings tabs. Restore: delete this block. */
(function () { if (document.getElementById('tw-scr-off')) return; const s = document.createElement('style'); s.id = 'tw-scr-off';
  s.textContent = '.scr-views ~ .pro-t[data-what="Earnings Preview"],.pro-t[data-what="Earnings Preview"]:has(~ .scr-views){display:none!important}'; document.head.appendChild(s); })();
/* Market Regime & Recession Watch (Zev, Dec 14, 2026): the Unemployment Rate chart (with the Sahm Rule beside it) is the first thing on the page. Restore: delete this block. */
(function () { const go = () => { if (!/^#\/markets\/regime/.test(location.hash)) return; const w = [...document.querySelectorAll('#app .sec .wrap')].find(e => e.offsetParent !== null); if (!w) return;
  const row = [...w.children].find(c => [...c.querySelectorAll('h3,h4')].some(x => /^Unemployment Rate/.test(x.textContent.trim()))); if (row && w.firstElementChild !== row) w.prepend(row); };
  let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; go(); }, 250); }).observe(document.getElementById('app'), { childList: true, subtree: true });
  window.addEventListener('hashchange', () => setTimeout(go, 400)); })();
/* Insiders tab, "Latest Informative Transactions" (Zev, Dec 14, 2026): a Price column = price per share paid or received, from the Form 4
   (value ÷ shares, row field [5] written by kit/bx.py every night). The column only appears once the data has prices. Restore: delete this block. */
(function () { const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const go = () => { const m = location.hash.match(/^#\/stock\/([^/?#]+)\/insiders/); if (!m) return; const t = decodeURIComponent(m[1]).toUpperCase();
    const I = (((window.TW || {}).X || {})[t] || {}).i; if (!I || !I[5]) return; const rows = I[5].filter(r => r[5] != null); if (!rows.length) return;
    const card = [...document.querySelectorAll('#app .card')].find(c => /Latest Informative Transactions/.test(c.textContent)); const tb = card && card.querySelector('table'); if (!tb || tb.dataset.twpx) return;
    const hr = tb.querySelector('thead tr') || tb.querySelector('tr'); const ths = [...hr.children]; const vi = ths.findIndex(x => /^Value$/i.test(x.textContent.trim())); if (vi < 0) return; tb.dataset.twpx = 1;
    const th = document.createElement('th'); th.className = 'num'; th.textContent = 'Price'; th.title = 'Price per share, from the Form 4 filing'; ths[vi].before(th);
    [...tb.querySelectorAll('tbody tr')].forEach(tr => { const td = [...tr.children], nm = (tr.querySelector('b') || {}).textContent || '', dt = (td[0] || {}).textContent || '';
      const r = I[5].find(x => x[0].toLowerCase() === nm.trim().toLowerCase().slice(0, 26) && x[4] && (() => { const d = new Date(x[4] + 'T00:00:00Z'); return dt.startsWith(MO[d.getUTCMonth()]) && new RegExp('\\b' + d.getUTCDate() + '(st|nd|rd|th)?\\b').test(dt) && dt.includes(String(d.getUTCFullYear())); })());
      const c = document.createElement('td'); c.className = 'num'; c.textContent = r && r[5] != null ? '$' + (+r[5]).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'; if (td[vi]) td[vi].before(c); }); };
  let k = 0; new MutationObserver(() => { if (!k) k = setTimeout(() => { k = 0; go(); }, 300); }).observe(document.getElementById('app'), { childList: true, subtree: true });
  window.addEventListener('hashchange', () => setTimeout(go, 500)); })();
/* Compare: the winner's cell keeps its green highlight, without the green bar on its left edge (Zev, Dec 14, 2026). Restore: delete this block. */
(function () { const s = document.createElement('style'); s.id = 'tw-cmp-nobar'; s.textContent = '#app .cmp-best{box-shadow:none!important;border-left:0!important}'; document.head.appendChild(s); })();
