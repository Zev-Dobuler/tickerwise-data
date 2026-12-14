/* Tickerwise app59 (December 14th, 2026, Zev):
   1. Ownership Signals (#/markets/ownership): Market Cap and Tickerwise Score drop-downs (tick any mix, default all), like Trending Stocks.
      Every list is re-ranked among the stocks that match, using the same rules as the base page (app2), so numbers stay identical when both are set to All.
   2. Since 2000 › Calendar-Year Returns: an Average row at the bottom of each index column (full calendar years only; the current YTD year is left out). */
(function () {
if (window.TWP59) return; window.TWP59 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const nz = v => v != null && isFinite(v);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/* same formatters as the base page */
const money = m => { if (!nz(m)) return '—'; const a = Math.abs(m), s = m < 0 ? '−$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(a >= 10000 ? 0 : 1) + 'B' : a >= 1 ? s + (a >= 10 ? a.toFixed(0) : a.toFixed(1)) + 'M' : s + Math.round(a * 1000) + 'K'; };
const pc = (v, d = 0) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const num = (v, d = 1) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
const sg = (v, d = 1) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const logo = s => { const t = s.t.replace('-', '.'); return `<div class="logo" style="background:linear-gradient(135deg,#2F6BFF,#00B3C7)">${esc(t.length > 4 ? t.slice(0, 4) : t)}</div>`; };

/* ---------- 1. Ownership Signals filters ---------- */
const CAPB = [['mega', 'Mega Cap', '$200B+', 2e11, Infinity], ['large', 'Large Cap', '$10B–$200B', 1e10, 2e11], ['mid', 'Mid Cap', '$2B–$10B', 2e9, 1e10], ['small', 'Small Cap', '$300M–$2B', 3e8, 2e9], ['micro', 'Micro Cap', 'under $300M', 0, 3e8]];
const WSB = [['s9', '9–10', 'top rated', 9, 10], ['s7', '7–8', 'strong', 7, 8], ['s5', '5–6', 'middle', 5, 6], ['s3', '3–4', 'weak', 3, 4], ['s1', '1–2', 'lowest rated', 1, 2]];
const FL = { cap: CAPB.map(x => x[0]), ws: WSB.map(x => x[0]) }; let OPEN = '';
const capOf = t => { const c = window.TWX && TWX.cap ? TWX.cap(t) : null; return c && c > 0 ? c : null; };
const capK = s => { const c = capOf(s.t); if (!c) return null; const b = CAPB.find(x => c >= x[3] && c < x[4]); return b ? b[0] : null; };
const wsK = s => { const w = s.ws; if (w == null || !isFinite(w)) return null; const r = Math.round(w), b = WSB.find(x => r >= x[3] && r <= x[4]); return b ? b[0] : null; };
const isAll = () => FL.cap.length === CAPB.length && FL.ws.length === WSB.length;
const pass = s => (FL.cap.length === CAPB.length || FL.cap.includes(capK(s))) && (FL.ws.length === WSB.length || FL.ws.includes(wsK(s)));
const dd = (id, lab, B, cnt) => { const sel = FL[id], all = sel.length === B.length, txt = all ? 'All' : !sel.length ? 'None' : sel.length <= 2 ? sel.map(k => B.find(x => x[0] === k)[1].replace(' Cap', '')).join(' + ') : sel.length + ' Picked';
  return `<div class="ow-dd${OPEN === id ? ' open' : ''}" data-owdd="${id}"><button type="button" class="ow-ddb${all ? '' : ' on'}">${lab}: <b>${txt}</b> <span>▾</span></button>${OPEN === id ? `<div class="ow-ddp"><label class="ow-ddr ow-dda"><input type="checkbox" data-owall="${id}" ${all ? 'checked' : ''}><span>All</span></label>${B.map(x => `<label class="ow-ddr"><input type="checkbox" data-owck="${id}:${x[0]}" ${sel.includes(x[0]) ? 'checked' : ''}><span>${x[1]} <small>${x[2]}</small></span><em>${cnt[x[0]] || 0}</em></label>`).join('')}</div>` : ''}</div>`; };
const CSS = `.ow-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.ow-bar .ow-n{font-size:13px;color:#64748B;margin-left:auto}.ow-bar .ow-n b{color:#0B1B3F}
.ow-dd{position:relative;display:inline-block}.ow-ddb{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 13px;border:1.5px solid #E2E8F0;border-radius:12px;background:#fff;font:600 13.5px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.ow-ddb b{font-weight:800}.ow-ddb span{font-size:11px;color:#64748B}.ow-ddb:hover{border-color:#94A3B8}.ow-ddb.on{border-color:#6D4AFF;background:#F5F3FF;color:#4C1D95}
.ow-ddp{position:absolute;z-index:60;top:calc(100% + 6px);left:0;min-width:240px;background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;box-shadow:0 12px 30px rgba(15,23,42,.14);padding:6px}.ow-ddr{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;cursor:pointer;font:600 14px Inter,sans-serif;color:#0F172A}.ow-ddr:hover{background:#F1F5F9}.ow-ddr input{width:17px;height:17px;accent-color:#6D4AFF;margin:0;cursor:pointer}.ow-ddr small{display:block;font-weight:500;font-size:12px;color:#64748B}.ow-ddr em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;border-radius:999px;padding:2px 8px}.ow-dda{border-bottom:1px solid #EEF2F7;border-radius:9px 9px 0 0;margin-bottom:2px}
table tfoot tr.cy-avg td{padding-top:6.5px!important;padding-bottom:6.5px!important;position:sticky;bottom:0;background:#0B1B3F!important;color:#fff;font-weight:800;border-top:2px solid #0B1B3F}table tfoot tr.cy-avg td b{color:#fff}table tfoot tr.cy-avg td .cy-up{color:#4ADE80}table tfoot tr.cy-avg td .cy-dn{color:#FCA5A5}table tfoot tr.cy-avg td small{display:block;font-weight:600;font-size:11px;color:#CBD5E1}`;
const css = () => { if (!$('#ow-css')) { const s = document.createElement('style'); s.id = 'ow-css'; s.textContent = CSS; document.head.appendChild(s); } };

function lists() {
  const TW = window.TW || {}, X = TW.X || {}, S0 = TW.stocks || [], S = S0.filter(pass);
  const ALL = S.map(s => { const x = X[s.t] || {}; return [s, { i: x.i ? { s: x.i[2], sv: x.i[4] } : null, h: x.h ? { p: x.h[0] } : null, sh: x.sh ? { p: x.sh[0], d: x.sh[1] } : null, rw: x.rw ? { p: x.rw[0], m: x.rw[1], burn: x.rw[3] } : null, rs: x.rs ? { q: x.rs[1] } : null }]; });
  const tbl = (rows, tab) => rows.map(([s, val, subt]) => `<a href="#/stock/${s.t}${tab ? '/' + tab : ''}">${logo(s)}<div class="nm"><b>${esc(s.t)}</b><span>${esc(subt || s.n)}</span></div><span class="val">${val}</span></a>`).join('') || '<p class="muted">No stocks match these filters.</p>';
  const sh = ALL.filter(a => a[1].sh).sort((a, b) => b[1].sh.p - a[1].sh.p).slice(0, 12).map(a => [a[0], `<b class="dn">${pc(a[1].sh.p, 1)}</b>`, `${num(a[1].sh.d)} days to cover`]);
  const run = ALL.filter(a => a[1].rw && a[1].rw.p !== 1 && nz(a[1].rw.m) && a[1].rw.m < 120).sort((a, b) => a[1].rw.m - b[1].rw.m).slice(0, 12).map(a => [a[0], `<b class="${a[1].rw.m < 12 ? 'dn' : ''}">${Math.round(a[1].rw.m)} mo</b>`, `burns ${money(a[1].rw.burn)} a quarter`]);
  const inst = ALL.filter(a => a[1].h).sort((a, b) => b[1].h.p - a[1].h.p).slice(0, 12).map(a => [a[0], `<b>${a[1].h.p > 100 ? '100%+' : pc(a[1].h.p, 0)}</b>`, a[1].h.p > 100 ? 'reported ' + pc(a[1].h.p, 0) + ' (see stock page)' : 'held by institutions']);
  const rs = ALL.filter(a => a[1].rs && nz(a[1].rs.q[1])).sort((a, b) => b[1].rs.q[1] - a[1].rs.q[1]).slice(0, 12).map(a => [a[0], `<b class="up">${sg(a[1].rs.q[1], 0)}</b>`, 'vs Nasdaq, 3 months']);
  const cut = new Date(Date.parse((TW.asof || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z') - 365 * 864e5).toISOString().slice(0, 10);
  const IN = S.map(s => { const I = (X[s.t] || {}).i; if (!I) return null; const b = (I[7] || []).filter(r => (r[4] || '') >= cut), sl = I[8] ? I[8].filter(r => (r[4] || '') >= cut) : null;
    const agg = R => R ? { usd: R.reduce((x, r) => x + (+r[3] || 0), 0), n: R.length, ppl: new Set(R.map(r => String(r[0] || '').toLowerCase())).size } : null; return { s, b: agg(b), sl: agg(sl) }; }).filter(Boolean);
  const lbl = (o, w) => `${money(o.usd)} · ${o.ppl} insider${o.ppl === 1 ? '' : 's'} · ${o.n} ${w}${o.n === 1 ? '' : 's'}`;
  const top = (side, key, cl, w) => IN.filter(x => x[side] && x[side].n > 0).sort((a, b) => b[side][key] - a[side][key] || b[side].usd - a[side].usd).slice(0, 12)
    .map(x => [x.s, `<b class="${cl}">${key === 'usd' ? money(x[side].usd) : key === 'ppl' ? x[side].ppl + ' insider' + (x[side].ppl === 1 ? '' : 's') : x[side].n + ' ' + w + (x[side].n === 1 ? '' : 's')}</b>`, lbl(x[side], w)]);
  const sellReady = IN.some(x => x.sl);
  const sellUsd = sellReady ? top('sl', 'usd', 'dn', 'sale') : ALL.filter(a => a[1].i && a[1].i.sv > 0).sort((a, b) => (b[1].i.sv || 0) - (a[1].i.sv || 0)).slice(0, 12).map(a => [a[0], `<b class="dn">${money(a[1].i.sv)}</b>`, `${a[1].i.s} sale${a[1].i.s > 1 ? 's' : ''}`]);
  return { n: S.length, total: S0.length, M: {
    'Insider Buying: Most Dollars': tbl(top('b', 'usd', 'up', 'buy'), 'insiders'), 'Insider Buying: Most Insiders': tbl(top('b', 'ppl', 'up', 'buy'), 'insiders'), 'Insider Buying: Most Purchases': tbl(top('b', 'n', 'up', 'buy'), 'insiders'),
    'Insider Selling: Most Dollars': tbl(sellUsd, 'insiders'), 'Insider Selling: Most Insiders': sellReady ? tbl(top('sl', 'ppl', 'dn', 'sale'), 'insiders') : null, 'Insider Selling: Most Sales': sellReady ? tbl(top('sl', 'n', 'dn', 'sale'), 'insiders') : null,
    'Most Shorted': tbl(sh), 'Strongest vs Nasdaq': tbl(rs), 'Shortest Cash Runway': tbl(run), 'Most Institutional': tbl(inst) } };
}
const cardTitle = c => ((c.querySelector('.card-h h3') || {}).textContent || '').replace(/\s+/g, ' ').replace(/:\s*/, ': ').trim();
function counts() { const cc = {}, wc = {}; (window.TW && TW.stocks || []).forEach(s => { const a = capK(s), b = wsK(s); if (a) cc[a] = (cc[a] || 0) + 1; if (b) wc[b] = (wc[b] || 0) + 1; }); return [cc, wc]; }
function apply() {
  const bar = $('#ow-bar'); if (!bar) return; const [cc, wc] = counts(); const L = lists();
  bar.innerHTML = dd('cap', 'Market Cap', CAPB, cc) + dd('ws', 'Tickerwise Score', WSB, wc) + `<span class="ow-n">${isAll() ? `All <b>${L.total.toLocaleString('en-US')}</b> stocks` : `<b>${L.n.toLocaleString('en-US')}</b> of ${L.total.toLocaleString('en-US')} stocks match`}</span>`;
  { const p = $('.ow-ddp', bar); if (p) { const r = p.getBoundingClientRect(), W = document.documentElement.clientWidth; const dx = r.left < 8 ? 8 - r.left : r.right > W - 8 ? W - 8 - r.right : 0; if (dx) p.style.transform = `translateX(${dx}px)`; } }
  $$('#app .card').forEach(c => { const h = cardTitle(c), html = L.M[h]; if (html == null) return; let ml = $('.mlist', c); if (!ml) { ml = document.createElement('div'); ml.className = 'mlist'; const w = c.querySelector('.card-h'); (w ? w.nextSibling : null) ? c.insertBefore(ml, w.nextSibling) : c.appendChild(ml); } if (ml.dataset.ow !== html.length + '|' + h) { ml.innerHTML = html; ml.dataset.ow = html.length + '|' + h; } });
}
function mount() {
  if (!/^#\/markets\/ownership/.test(location.hash)) return; const first = $$('#app .card').find(c => /^Insider Buying/.test(cardTitle(c))); if (!first) return;
  css(); if ($('#ow-bar')) return; const grid = first.closest('.grid'); if (!grid) return;
  const anchor = grid.previousElementSibling && grid.previousElementSibling.tagName === 'P' ? grid.previousElementSibling : grid;
  const bar = document.createElement('div'); bar.id = 'ow-bar'; bar.className = 'ow-bar'; anchor.parentElement.insertBefore(bar, anchor); apply();
}
document.addEventListener('click', e => { const d = e.target.closest && e.target.closest('.ow-dd'); if (!d) { if (OPEN) { OPEN = ''; apply(); } return; } if (e.target.closest('.ow-ddb')) { OPEN = OPEN === d.dataset.owdd ? '' : d.dataset.owdd; apply(); } });
document.addEventListener('change', e => { const x = e.target; if (!x.closest || !x.closest('.ow-dd')) return; const id = x.dataset.owall || (x.dataset.owck || '').split(':')[0], B = id === 'cap' ? CAPB : WSB;
  if (x.dataset.owall) FL[id] = FL[id].length === B.length ? [] : B.map(b => b[0]); else { const k = x.dataset.owck.split(':')[1]; FL[id] = FL[id].includes(k) ? FL[id].filter(v => v !== k) : B.map(b => b[0]).filter(v => v === k || FL[id].includes(v)); } apply(); });

/* Search box: no purple focus outline (Zev, December 14th, 2026); the box keeps its own blue focus border. */
(() => { const s = document.createElement('style'); s.textContent = '#navq:focus,#navq:focus-visible{outline:none!important;box-shadow:none!important}'; document.head.appendChild(s); })();
/* Since 2000 › Scoreboard and Calendar-Year Returns (Zev, December 14th, 2026): equal-width columns; first column left-aligned (its header centred); every other column centred, all cells vertically centred. */
function eqCols() {
  if (!/^#\/markets\/since2000/.test(location.hash)) return;
  $$('#app .card').filter(c => /^(Scoreboard|Calendar-Year Returns)/.test(cardTitle(c))).forEach(c => { const tb = $('table', c); if (!tb || tb.dataset.eq) return; tb.dataset.eq = 1; tb.classList.add('s2k-eq'); if (/^Calendar-Year Returns/.test(cardTitle(c))) tb.classList.add('cy-tight');
    const n = (tb.querySelector('tr') || { children: [] }).children.length; if (!n) return; const cg = document.createElement('colgroup'); cg.innerHTML = Array.from({ length: n }, () => `<col style="width:${(100 / n).toFixed(3)}%">`).join(''); tb.insertBefore(cg, tb.firstChild); });
}
(() => { const s = document.createElement('style'); s.textContent = 'table.s2k-eq{table-layout:fixed;width:100%}table.cy-tight tbody td{padding-top:6.25px!important;padding-bottom:6.25px!important;line-height:18px!important}table.cy-tight tbody td:not(:first-child),table.cy-tight tbody td:not(:first-child) b{font-size:12px!important}table.s2k-eq th,table.s2k-eq td{text-align:center!important;vertical-align:middle!important}table.s2k-eq tr>td:first-child{text-align:left!important}table.s2k-eq tr>th:first-child{text-align:left!important;vertical-align:middle!important}@media(max-width:600px){table.s2k-eq th,table.s2k-eq td{white-space:normal!important;overflow-wrap:break-word;font-size:12px!important;padding:8px 3px!important}table.s2k-eq th{font-size:10.5px!important;letter-spacing:.02em}table.s2k-eq td small,table.s2k-eq td .muted{display:block;font-size:10.5px}}'; document.head.appendChild(s); })();
/* Stock page section tabs 20% shorter (Zev, December 14th, 2026): 44px → 35px. */
(() => { const s = document.createElement('style'); s.textContent = '.tabs-box .tabs a{min-height:42.35px!important;padding-top:8.5px!important;padding-bottom:8.5px!important}'; document.head.appendChild(s); })();
/* Stock page Valuation Multiples (Zev, December 14th, 2026): the 4 boxes in one row on desktop, 2 by 2 on tablet and phone; shorter 2-year label. */
(() => { const s = document.createElement('style'); s.textContent = '.stat-grid.vm4{grid-template-columns:repeat(4,minmax(0,1fr))!important}.stat-grid.vm4 .stat{min-width:0}@media(max-width:900px){.stat-grid.vm4{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:520px){.stat-grid.vm4 .stat b{font-size:20px}.stat-grid.vm4 .stat small{font-size:12px}}'; document.head.appendChild(s); })();
function vm4() { $$('#app .card').forEach(c => { if (cardTitle(c) !== 'Valuation Multiples') return; const g = $('.stat-grid', c); if (!g || g.classList.contains('vm4')) return; g.classList.add('vm4'); $$('small', g).forEach(x => { if (/13 to 24 months out/.test(x.textContent)) x.textContent = x.textContent.replace('13 to 24 months out', '2 years out'); }); }); }
/* Stock pages (Zev, December 14th, 2026): "Get Alerts" moves from a full-width banner in the tab body into the empty space in the header, under Watchlist / Compare. Saves a row on every tab. */
(() => { const s = document.createElement('style'); s.textContent = '#app .sp-body .card.sp-alert{display:none!important}.tw-halert{display:flex;width:fit-content;align-items:center;gap:14px;margin-top:16px;max-width:100%;padding:12px 14px 12px 16px;border-radius:14px;background:linear-gradient(120deg,#0B1B3F,#1E3A8A);color:#fff;box-shadow:0 8px 20px -14px rgba(11,27,63,.7)}.tw-halert i{font-style:normal;font-size:20px;flex:none}.tw-halert div{min-width:0;flex:1}.tw-halert b{display:block;font:700 15px \'Space Grotesk\',Inter,sans-serif}.tw-halert small{display:block;color:#C7D2FE;font-size:12.5px;line-height:1.35;margin-top:3px;white-space:nowrap}.tw-halert button{flex:none;border:0;border-radius:10px;padding:9px 14px;font:700 13.5px Inter,sans-serif;color:#fff;background:linear-gradient(90deg,#00B86B,#0EA5E9);cursor:pointer;white-space:nowrap}.tw-halert button:hover{filter:brightness(1.08)}@media(max-width:520px){.tw-halert{gap:10px;padding:10px 12px}.tw-halert i{display:none}.tw-halert b{font-size:14px}.tw-halert small{font-size:12px}.tw-halert button{padding:8px 11px;font-size:12.5px}}'; document.head.appendChild(s); })();
function hAlert() {
  const m = location.hash.match(/^#\/stock\/([^/?#]+)/); if (!m) return; const hd = $('#app .sp-head-in'); if (!hd || $('.tw-halert', hd)) return; const left = hd.children[0]; if (!left) return;
  const t = decodeURIComponent(m[1]).toUpperCase(), acts = [...left.children].find(c => c.querySelector && /Watchlist|Compare/.test(c.textContent) && !c.classList.contains('sp-id')); const box = document.createElement('div'); box.className = 'tw-halert';
  box.innerHTML = `<i>🔔</i><div><b>Get Alerts For ${esc(t)}</b><small>Score changes, earnings dates<br>and trend breaks, to your inbox.</small></div><button type="button" data-login="up">Sign Up Free</button>`;
  if (acts) acts.after(box); else left.appendChild(box);
}
/* ---------- 2. Calendar-Year Returns: Average row ---------- */
function cyAvg() {
  if (!/^#\/markets\/since2000/.test(location.hash)) return; const card = $$('#app .card').find(c => /^Calendar-Year Returns/.test(cardTitle(c))); if (!card) return;
  const tb = $('table', card); if (!tb || $('tfoot .cy-avg', tb)) return; css();
  const Y = ((window.TW || {}).MK || {}).yr || {}, NM = ['^GSPC', '^IXIC', '^DJI', 'IWM'], cur = String((window.TW || {}).asof || '').slice(0, 4);
  const years = Object.keys(Y['^GSPC'] || {}).filter(y => y !== cur).sort(); if (!years.length) return;
  const cells = NM.map(k => { const v = years.map(y => (Y[k] || {})[y]).filter(nz); if (!v.length) return '<td class="num">—</td>'; const a = v.reduce((x, y) => x + y, 0) / v.length; return `<td class="num"><b class="${a > 0 ? 'cy-up' : a < 0 ? 'cy-dn' : ''}">${sg(a)}</b><small>${v.length} years</small></td>`; });
  const tf = document.createElement('tfoot'); tf.innerHTML = `<tr class="cy-avg"><td><b>Average</b><small>${years[0]}–${years[years.length - 1]}, full years</small></td>${cells.join('')}</tr>`; tb.appendChild(tf);
}
let t = null; const go = () => { if (!t) t = setTimeout(() => { t = null; mount(); cyAvg(); eqCols(); vm4(); hAlert(); }, 120); };
const ap = document.getElementById('app'); if (ap) new MutationObserver(go).observe(ap, { childList: true, subtree: true });
addEventListener('hashchange', go); go();
})();
