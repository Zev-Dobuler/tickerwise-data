/* Tickerwise personal layer: login, Full Report (every dashboard tab), My Portfolio, scores and position on stock pages. */
(function () {
'use strict';
const TW = window.TW, S = TW.stocks, BY = {}, F = TW.F || {}, PRIV = TW.PRIV, AUTH = !!(window.TW_AUTH && PRIV);
S.forEach(s => { BY[s.t] = s; });
const D = window.__TWD || {};
const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nz = v => v !== null && v !== undefined && v !== '' && !Number.isNaN(v);
const usd = (v, d = 0) => !nz(v) ? '—' : (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = (v, d = 1) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const cls = v => !nz(v) ? '' : v > 0 ? 'up' : v < 0 ? 'dn' : '';
const dfmt = d => { if (!d || !/^\d{4}-\d\d-\d\d/.test(d)) return '—'; return new Date(d.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
const card = (title, sub, inner, x) => `<div class="card"${x || ''}><div class="card-h"><h3>${title}</h3>${sub ? `<span>${sub}</span>` : ''}</div>${inner}</div>`;
const badge = (t, k, st) => `<span class="badge ${k}"${st ? ` style="${st}"` : ''}>${t}</span>`;

/* ---------- private data ---------- */
const SCH = {}, VER = {}, DUP = {}, TRK = {};
if (AUTH) {
  (PRIV.schwab || []).forEach(r => { SCH[r.Tickers] = r; });
  (D.verdicts || []).forEach(r => { VER[r.ticker] = r; });
  (D.dailyupd || []).forEach(r => { DUP[r.ticker] = r; });
  (D.tipranks_ta || []).forEach(r => { TRK[r.ticker] = r; });
}
const HOLD = t => AUTH && !!SCH[t];
const parseJ = v => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch (e) { return v; } };

/* ---------- styles ---------- */
const st = document.createElement('style');
st.textContent = `
.tw-menu{position:relative}.tw-menu>a::after{content:' ▾';font-size:10px}
.tw-dd{display:none;position:absolute;top:100%;left:-12px;z-index:60;background:#fff;border:1px solid #E5EAF3;border-radius:16px;box-shadow:0 18px 40px rgba(11,27,63,.14);padding:14px;width:560px;max-width:92vw}
.tw-menu:hover .tw-dd,.tw-menu:focus-within .tw-dd{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px}
.tw-dd h5{grid-column:span 2;margin:6px 4px 2px;font:700 11px Inter;letter-spacing:.06em;text-transform:uppercase;color:#64748B}
.tw-dd a{display:block;padding:6px 8px;border-radius:8px;font:600 13.5px Inter;color:#0B1B3F!important;white-space:nowrap}.tw-dd a:hover{background:#F3F6FB}
.tw-rnav{display:flex;flex-wrap:wrap;gap:6px 8px;margin-top:14px}.tw-rnav b{width:100%;font:700 11px Inter;letter-spacing:.06em;text-transform:uppercase;color:#64748B;margin-top:6px}
.tw-rnav a{padding:7px 13px;border-radius:99px;background:#F3F6FB;border:1px solid #E5EAF3;color:#334155;font:600 13px Inter}
.tw-rnav a.on{background:linear-gradient(135deg,#2F6BFF,#7C4DFF);color:#fff;border-color:transparent}
#tw-rhost{display:none}#tw-rhost iframe{width:100%;border:0;display:block;background:#F7F9FC}
body.tw-report #app{display:none}body.tw-report #tw-rhost{display:block}
.tw-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.tw-tile{border:1px solid #E5EAF3;border-radius:14px;padding:10px 12px;background:#fff}.tw-tile span{display:block;font:600 11.5px Inter;color:#64748B}.tw-tile b{display:block;font:700 19px 'Space Grotesk';margin-top:3px;color:#0B1B3F}
.tw-big{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.tw-pt{width:100%;border-collapse:collapse;font-size:14px}.tw-pt th{font:700 12px Inter;color:#64748B;text-align:center;padding:10px 8px;border-bottom:1px solid #E5EAF3;cursor:pointer;white-space:nowrap;vertical-align:middle}
.tw-pt td{padding:10px 8px;border-bottom:1px solid #F1F4F9;text-align:center;vertical-align:middle;white-space:nowrap}.tw-pt td:first-child,.tw-pt th:first-child{text-align:left}
.tw-pt tbody tr:hover{background:#F7F9FC}.tw-pt tfoot td{font-weight:700;border-top:2px solid #E5EAF3}
.tw-hold{display:inline-block;font:700 10px Inter;color:#fff;background:#0B1B3F;border-radius:5px;padding:2px 6px;margin-left:6px;vertical-align:2px}
.tw-cardf{width:100%;border:0;min-height:900px;display:block;border-radius:18px;background:transparent}
.tw-acct{display:flex;gap:8px;align-items:center}
.tw-lock{padding:40px 24px;text-align:center}
.tw-tile{container-type:inline-size}.tw-tile>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(9.5px,8.4cqi,11.5px)}.tw-tile b{font-size:clamp(13px,11.5cqi,18px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tw-tile b span,.tw-tile b small{font:inherit}.tw-tile small{font-size:13px!important}
#navlinks a{white-space:nowrap}
@media(min-width:861px){#navlinks{gap:2px}#navlinks a{padding:8px 9px;font-size:14px}}
.sp-body.tw-full{grid-template-columns:1fr!important}.sp-body.tw-full .side{display:none}.tw-lock h3{margin:0 0 6px}
@media(max-width:860px){.tw-dd{position:static;width:auto;box-shadow:none;border:0;padding:0 0 0 10px}.tw-menu:hover .tw-dd{display:block}.tw-dd h5{margin-top:8px}}
`;
document.head.appendChild(st);

/* ---------- report tabs (same as the dashboard) ---------- */
const RG = [
  ['Holdings & Wish List', true, [['charts', 'Charts'], ['daily', 'Daily Updates'], ['alerts', 'Technical Signals'], ['earnings', 'Earnings'], ['analysts', 'Analyst Forecasts'], ['thesis', 'Thesis'], ['risk', 'Portfolio Risk'], ['stockrisk', 'Stock Risk'], ['rs', 'Relative Strength'], ['tax', 'Tax Planner'], ['runway', 'Cash & Dilution'], ['goodwill', 'Goodwill & Acquisitions'], ['insiders', 'Ownership'], ['calendar', 'Calendar'], ['wish', 'Wish List'], ['buy', 'Buy List']]],
  ['Market & Macro', false, [['hikes', 'Rates, Fed & Liquidity'], ['since2000', 'Since 2000'], ['bets', 'Betting Platforms'], ['breadth', 'Market Breadth'], ['sectors', 'Sector Rotation'], ['regime', 'Market Regime'], ['valuation', 'Market Valuation'], ['sentiment', 'Sentiment & Positioning'], ['geo', 'Geopolitics & Commodities'], ['global', 'Global Markets'], ['crashes', 'Market Crashes'], ['house', 'Data & Methodology']]]];
const RV = {}; RG.forEach(([g, p, vs]) => vs.forEach(([k, n]) => { RV[k] = { n, p }; }));
const allowed = k => RV[k] && AUTH;

/* ---------- header: nav + account ---------- */
const nl = $('#navlinks');
if (nl && AUTH && !$('.tw-menu', nl)) {
  const groups = RG;
  nl.insertAdjacentHTML('beforeend', `<div class="tw-menu"><a href="#/report" data-r="report">Full Report</a><div class="tw-dd">${groups.map(([g, p, vs]) => `<h5>${g}</h5>${vs.map(([k, n]) => `<a href="#/report/${k}">${n}</a>`).join('')}`).join('')}</div></div>`);
  if (AUTH) { nl.insertAdjacentHTML('afterbegin', `<a href="#/portfolio" data-r="portfolio">My Portfolio</a>`); const hw = $('a[data-r="method"]', nl); if (hw) hw.remove(); const sc = $('a[data-r="screener"]', nl); if (sc) sc.textContent = 'Screener'; }
}
const cta = $('.nav-cta');
if (cta) cta.innerHTML = AUTH ? `<div class="tw-acct"><span class="muted" style="font:600 13px Inter">Zev</span><button class="btn ghost" id="tw-out">Log Out</button></div>`
  : `<button class="btn ghost" id="tw-in">Log In</button>`;
const logout = () => { try { localStorage.removeItem('tw_key'); } catch (e) {} location.hash = '#/'; location.reload(); };
const login = () => {
  const m = $('#modal'); if (!m) return; m.hidden = false;
  $('.modal-card', m).innerHTML = `<button class="x" id="mclose2" aria-label="Close">×</button><div class="m-head"><h3>Log In</h3>
    <p class="muted">Paste your Tickerwise key, or open your personal login link once on this device.</p></div>
    <form id="tw-kf"><label class="f"><span>Your key</span><input type="password" id="tw-k" autocomplete="off" spellcheck="false" placeholder="128-character key"></label>
    <button class="btn primary wide" type="submit">Log In</button><p id="tw-kerr" style="color:#F0324F;font-size:13px;margin:10px 0 0" hidden></p></form>
    <p class="muted" style="font-size:12.5px;margin:12px 0 0">Your key never leaves this browser. It unlocks your portfolio data, which is stored encrypted.</p>`;
  $('#mclose2').onclick = () => { m.hidden = true; };
  $('#tw-kf').onsubmit = e => { e.preventDefault(); setKey($('#tw-k').value.trim()); };
  if (window.TW_KEYFAIL) { const er = $('#tw-kerr'); er.hidden = false; er.textContent = 'That key did not open your data. Check it and try again.'; }
};
function setKey(k) {
  k = (k || '').replace(/^.*#\/login\//, '');
  if (!/^[A-Za-z0-9_-]{128}$/.test(k)) { const er = $('#tw-kerr'); if (er) { er.hidden = false; er.textContent = 'A key is 128 letters, digits, dashes or underscores.'; } return; }
  try { localStorage.setItem('tw_key', k); } catch (e) {}
  location.hash = '#/portfolio'; location.reload();
}
(function () { const h = location.hash; if (/^#\/login\//.test(h)) { const k = h.slice(8); history.replaceState(null, '', location.pathname + '#/'); setKey(k); } else if (window.TW_KEYFAIL) setTimeout(login, 300); })();
document.addEventListener('click', e => {
  if (e.target.closest('#tw-out')) { e.preventDefault(); logout(); return; }
  if (e.target.closest('#tw-in') || e.target.closest('[data-login]')) { e.preventDefault(); e.stopImmediatePropagation(); login(); }
}, true);

/* ---------- Full Report host (one iframe, kept between tabs) ---------- */
const host = document.createElement('div'); host.id = 'tw-rhost';
host.innerHTML = `<section class="page-h" style="padding:26px 0 16px"><div class="wrap"><h1 id="tw-rt" style="margin:0">Full Report</h1><p id="tw-rp" class="muted" style="margin:6px 0 0"></p><nav class="tw-rnav" id="tw-rnav"></nav></div></section><div class="wrap" style="padding:0 12px 40px"><iframe id="tw-rf" title="Full report"></iframe></div>`;
$('#app').after(host);
const rf = $('#tw-rf');
let rfReady = false, rfView = null;
window.addEventListener('message', e => { if (e.data && e.data.tw === 'h' && e.source === rf.contentWindow) rf.style.height = Math.max(700, e.data.h + 20) + 'px'; });
function showReport(v) {
  document.body.classList.add('tw-report');
  const groups = RG.filter(g => !g[1] || AUTH);
  $('#tw-rnav').innerHTML = groups.map(([g, p, vs]) => `<b>${g}</b>${vs.map(([k, n]) => `<a href="#/report/${k}" class="${k === v ? 'on' : ''}">${n}</a>`).join('')}`).join('');
  $('#tw-rt').textContent = RV[v].n;
  $('#tw-rp').textContent = RV[v].p ? 'Your holdings and wish list, straight from your nightly stock report.' : 'Market-wide data from the nightly stock report.';
  document.title = RV[v].n + ' — Tickerwise';
  if (!rfReady) { rfReady = true; rfView = v; rf.dataset.q = 'view=' + v; rf.srcdoc = PRIV.page; return; }
  if (rfView !== v) { rfView = v; try { rf.contentWindow.twShow(v); } catch (e) { rf.dataset.q = 'view=' + v; rf.srcdoc = PRIV.page; } }
}
function hideReport() { document.body.classList.remove('tw-report'); }

function reportIndex() {
  const groups = RG.filter(g => !g[1] || AUTH);
  $('#app').innerHTML = `<section class="page-h"><div class="wrap"><h1>Full Report</h1><p>Every tab of the nightly stock report, inside Tickerwise.${AUTH ? '' : ' Log in to see the holdings and wish-list tabs.'}</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap">${groups.map(([g, p, vs]) => `<div class="sec-h"><div><h2>${g}</h2></div></div><div class="grid g4" style="margin-bottom:26px">${vs.map(([k, n]) => `<a class="card" href="#/report/${k}" style="display:block"><b style="font:700 16px 'Space Grotesk'">${n}</b><div class="muted" style="font-size:12.5px;margin-top:4px">Open tab →</div></a>`).join('')}</div>`).join('')}
  ${AUTH ? '' : `<div class="card tw-lock"><h3>Holdings & Wish List Tabs</h3><p class="muted">Charts, Daily Updates, Technical Signals, Earnings, Analyst Forecasts, Thesis, Portfolio Risk, Tax Planner and more need you to log in.</p><button class="btn primary" id="tw-in">Log In</button></div>`}</div></section>`;
}
function locked(what) {
  $('#app').innerHTML = `<section class="sec"><div class="wrap"><div class="card tw-lock"><h3>${what} Needs You to Log In</h3><p class="muted">This part of Tickerwise shows personal portfolio data.</p><button class="btn primary" id="tw-in">Log In</button></div></div></section>`;
}

/* ---------- My Portfolio ---------- */
function portfolio() {
  if (!AUTH) return locked('My Portfolio');
  const rows = PRIV.schwab.map(r => { const s = BY[r.Tickers] || {}, f = F[r.Tickers] || {}, v = VER[r.Tickers] || {};
    return { t: r.Tickers, n: s.n || '', val: r['Holdings Value'], w: r['% Holdings'], sh: r['Shares Owned'], cost: r['Purchase Price'], px: r.Price, g: r['Holding Gain Change $'], gp: r['Holding Gain Change %'],
      vd: v.verdict || '', act: v.action || '', zev: f['Zev Score'] ? f['Zev Score'][0] : null, zk: f['Zacks Score'] ? f['Zacks Score'][0] : null, sm: f['Smart Score'] ? f['Smart Score'][0] : null, ws: s.ws, th: s.th || '' }; });
  const tot = rows.reduce((a, r) => a + (r.val || 0), 0), gain = rows.reduce((a, r) => a + (r.g || 0), 0), cost = tot - gain;
  const best = rows.slice().sort((a, b) => b.gp - a.gp)[0], worst = rows.slice().sort((a, b) => a.gp - b.gp)[0];
  const byTh = {}; rows.forEach(r => { byTh[r.th] = (byTh[r.th] || 0) + r.val; });
  const th = Object.entries(byTh).sort((a, b) => b[1] - a[1]);
  const vc = v => v === 'Buy' ? 'b-up' : v === 'Sell' ? 'b-dn' : v === 'Hold' ? 'b-am' : 'b-gr';
  const cols = [['t', 'Stock'], ['val', 'Value'], ['w', '% of Portfolio'], ['sh', 'Shares'], ['cost', 'Avg Cost'], ['px', 'Price'], ['g', 'Gain $'], ['gp', 'Gain %'], ['vd', 'Verdict'], ['act', 'Action'], ['zev', 'Zev Score'], ['zk', 'Zacks'], ['sm', 'Smart Score'], ['ws', 'Tickerwise']];
  $('#app').innerHTML = `<section class="page-h"><div class="wrap"><h1>My Portfolio</h1><p>From your Schwab sheet, with the verdicts and scores from the nightly report. Only you can see this page.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">
  <div class="tw-big">${[['Total Value', usd(tot)], ['Total Gain', `<span class="${cls(gain)}">${usd(gain)}</span>`], ['Gain on Cost', `<span class="${cls(gain)}">${sg(cost ? gain / cost * 100 : null)}</span>`], ['Positions', rows.length],
    ['Best', best ? `${best.t} <small class="up" style="font-size:13px">${sg(best.gp, 0)}</small>` : '—'], ['Worst', worst ? `${worst.t} <small class="dn" style="font-size:13px">${sg(worst.gp, 0)}</small>` : '—']].map(([a, b]) => `<div class="tw-tile"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
  ${card('Positions', 'click a column to sort', `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw-pt" id="tw-pt"><thead><tr>${cols.map(([k, n]) => `<th data-k="${k}">${n}</th>`).join('')}</tr></thead><tbody></tbody>
    <tfoot><tr><td>Total</td><td>${usd(tot)}</td><td>100%</td><td></td><td></td><td></td><td class="${cls(gain)}">${usd(gain)}</td><td class="${cls(gain)}">${sg(cost ? gain / cost * 100 : null)}</td><td colspan="6"></td></tr></tfoot></table></div>`)}
  ${card('Allocation by Theme', '', th.map(([n, v]) => `<div class="bar2 hv" data-tip="${esc(n + '|~Share of your portfolio|!' + (v / tot * 100).toFixed(1) + '%')}" style="grid-template-columns:200px 1fr 70px"><span>${esc(n)}</span><div class="tr"><i style="left:0;width:${Math.min(100, v / tot * 100 * 2.5)}%;background:linear-gradient(90deg,#2F6BFF,#7C4DFF)"></i></div><b style="text-align:right">${(v / tot * 100).toFixed(1)}%</b></div>`).join(''))}
  <div class="grid g3">${['risk', 'tax', 'alerts'].map(k => `<a class="card" href="#/report/${k}" style="display:block"><b style="font:700 16px 'Space Grotesk'">${RV[k].n} →</b><div class="muted" style="font-size:13px;margin-top:4px">Open the full tab from your report</div></a>`).join('')}</div>
  </div></section>`;
  let sk = 'val', dir = -1;
  const draw = () => {
    const r = rows.slice().sort((a, b) => { const x = a[sk], y = b[sk]; if (typeof x === 'string' || typeof y === 'string') return dir * String(x).localeCompare(String(y)); return dir * ((nz(x) ? x : -1e15) - (nz(y) ? y : -1e15)); });
    $('#tw-pt tbody').innerHTML = r.map(o => `<tr><td><a href="#/stock/${o.t}"><b>${o.t}</b></a> <span class="muted" style="font-size:12.5px">${esc(o.n.slice(0, 26))}</span></td><td>${usd(o.val)}</td><td>${nz(o.w) ? o.w.toFixed(2) + '%' : '—'}</td><td>${nz(o.sh) ? o.sh.toLocaleString() : '—'}</td><td>${usd(o.cost, 2)}</td><td>${usd(o.px, 2)}</td>
      <td class="${cls(o.g)}">${usd(o.g)}</td><td class="${cls(o.gp)}"><b>${sg(o.gp, 1)}</b></td><td>${o.vd ? badge(o.vd, vc(o.vd)) : '—'}</td><td>${o.act ? badge(o.act, o.act === 'Add' ? 'b-up' : o.act === 'Trim' ? 'b-dn' : 'b-am') : '—'}</td>
      <td>${nz(o.zev) ? o.zev : '—'}</td><td>${o.zk || '—'}</td><td>${nz(o.sm) ? o.sm : '—'}</td><td>${o.ws}/10</td></tr>`).join('');
    $$('#tw-pt th').forEach(h => { h.textContent = h.textContent.replace(/ [↑↓]$/, '') + (h.dataset.k === sk ? (dir < 0 ? ' ↓' : ' ↑') : ''); });
  };
  $$('#tw-pt th').forEach(h => h.onclick = () => { if (sk === h.dataset.k) dir = -dir; else { sk = h.dataset.k; dir = h.dataset.k === 't' ? 1 : -1; } draw(); });
  draw(); document.title = 'My Portfolio — Tickerwise';
}

/* ---------- stock page additions ---------- */
const FILL = c => c && /^#?[0-9a-f]{6}$/i.test(String(c).replace('#', '')) && !/^#?(ffffff|000000)$/i.test(c) ? (c[0] === '#' ? c : '#' + c) : null;
function fv(f, k, kind) {
  const a = f[k]; if (!a) return ['—', null, null];
  let v = a[0];
  if (kind === 'pct' && typeof v === 'number') v = (Math.abs(v) <= 3 ? v * 100 : v).toFixed(0) + '%';
  else if (kind === 'x' && typeof v === 'number') v = v.toFixed(1) + 'x';
  else if (kind === 'n' && typeof v === 'number') v = v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  else if (kind === 'cap' && typeof v === 'number') v = v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : '$' + (v / 1e6).toFixed(0) + 'M';
  else if (kind === 'd') v = dfmt(String(v));
  return [String(v), TW.tf ? TW.tf(a[1], k) : FILL(a[1]), FILL(a[2])];
}
const tile = (lbl, a) => `<div class="tw-tile" style="${a[1] ? 'background:' + a[1] + ';border-color:' + a[1] : ''}"><span>${lbl}</span><b style="${a[2] ? 'color:' + a[2] : ''}">${esc(a[0])}</b></div>`;
function scoresCard(s) {
  const f = F[s.t] || {}, T = s.tech || {}, E = s.earn || {}, X = E.x || {}, M = s.mg || {}, nz = v => v !== null && v !== undefined && !Number.isNaN(v);
  const P = window.twPxData ? window.twPxData(s.t) : null, D = P ? P.D : [], Y = D.slice(-252), last = D[D.length - 1];
  const pc = (v, d) => nz(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d || 0) + '%' : '—', usd = v => nz(v) ? '$' + v.toFixed(2) : '—';
  const PINK = '#FBD3D9', YEL = '#FFEE99', GRN = '#E0F4E8', BLU = '#CFE0FF';
  const t2 = (lbl, val, sub, bg, fg) => `<div class="tw-tile ov-t" style="${bg ? 'background:' + bg + ';border-color:' + bg : ''}"><span>${lbl}</span><b style="${fg ? 'color:' + fg : ''}">${esc(String(val))}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  const ft = (lbl, k, kind, sub) => { if (!f[k]) return ''; const a = fv(f, k, kind); return t2(lbl, a[0], sub, a[1], a[2]); };
  const grp = (h, tiles) => { const x = tiles.filter(Boolean).join(''); return x ? `<div class="ov-h">${h}</div><div class="tw-tiles ov-g">${x}</div>` : ''; };
  let range = '';
  if (Y.length > 20 && last) { const lo = Math.min(...Y.map(x => x.c)), hi = Math.max(...Y.map(x => x.c)), px = last.c, X0 = v => ((v - lo) / ((hi - lo) || 1) * 100).toFixed(1) + '%';
    range = `<div class="ov-r"><div class="ov-rl">Where today's price sits in its 52-week range</div><div class="ov-rb"><i class="ov-fill" style="width:${X0(px)}"></i><b class="ov-px ${parseFloat(X0(px)) < 25 ? 'ov-al' : parseFloat(X0(px)) > 75 ? 'ov-ar' : ''}" style="left:${X0(px)}"><em>${usd(px)} · ${Math.round((px - lo) / ((hi - lo) || 1) * 100)}% of range</em></b>${nz(last.m200) ? `<span class="ov-m m200" style="left:${X0(Math.min(hi, Math.max(lo, last.m200)))}"><em>200-day avg ${usd(last.m200)}</em></span>` : ''}${nz(last.m50) ? `<span class="ov-m m50" style="left:${X0(Math.min(hi, Math.max(lo, last.m50)))}"><em>50-day avg ${usd(last.m50)}</em></span>` : ''}</div><div class="ov-re"><span>52w low ${usd(lo)}</span><span>52w high ${usd(hi)}</span></div></div>`; }
  const hi52 = Y.length ? Math.max(...Y.map(x => x.c)) : null, rsi = T.rsi;
  const tr = [
    t2('Vs 50-Day Average', pc(T.v50), nz(T.v50) ? (T.v50 >= 0 ? 'Above short-term trend' : 'Below short-term trend') : '', nz(T.v50) ? (T.v50 >= 0 ? YEL : PINK) : '', nz(T.v50) && T.v50 < 0 ? '#D72B45' : ''),
    t2('Vs 200-Day Average', pc(T.v200), nz(T.v200) ? (T.v200 >= 0 ? 'Above long-term trend' : 'Below long-term trend') : '', nz(T.v200) ? (T.v200 >= 0 ? YEL : PINK) : '', nz(T.v200) && T.v200 < 0 ? '#D72B45' : ''),
    nz(last && last.m50) && nz(last && last.m200) ? (() => { const g = (last.m50 / last.m200 - 1) * 100; return t2('50-Day Vs 200-Day', pc(g), g >= 0 ? 'Golden-cross regime' : 'Death-cross regime', g >= 0 ? YEL : PINK, g < 0 ? '#D72B45' : ''); })() : '',
    t2('RSI (14)', nz(rsi) ? Math.round(rsi) : '—', nz(rsi) ? (rsi >= 70 ? 'Overbought (70+)' : rsi <= 30 ? 'Oversold (30 or less)' : 'Neutral (30–70)') : '', nz(rsi) ? (rsi >= 70 ? PINK : rsi <= 30 ? BLU : GRN) : '')];
  const psc = nz(f['P/S'] && f['P/S'][0]) && nz(f['Forward P/S'] && f['Forward P/S'][0]) && f['P/S'][0] > 0 ? (f['Forward P/S'][0] / f['P/S'][0] - 1) * 100 : null;
  const sc = [ft('Zev Score', 'Zev Score', 'n'), ft('Smart Score', 'Smart Score', 'n'), ft('Zacks Score', 'Zacks Score', ''), ft('Analyst Consensus', 'Analyst Consensus', '')];
  const peG = f['P/E Growth'] && nz(f['P/E Growth'][0]) && +f['P/E Growth'][0] > -100 ? +f['P/E Growth'][0] : null, pec = nz(peG) ? (100 / (100 + peG) - 1) * 100 : null;
  const SP = '<div class="ov-sp"></div>', or = x => x || SP;
  const vg = [ft('EPS Growth', 'EPS Growth', 'pct'), ft('P/E', 'P/E', 'x'), ft('Forward P/E', 'Forward P/E', 'x'), nz(pec) ? t2('P/E Compression', pc(pec), 'forward vs trailing · EPS ' + pc(peG) + ' next 12M', '', pec < 0 ? '#D72B45' : '#00995A') : ''].map(or)
    .concat([ft('PEG Ratio', 'PEG Ratio', 'n'), ft('P/S', 'P/S', 'x'), ft('Forward P/S', 'Forward P/S', 'x'), nz(psc) ? t2('P/S Compression', pc(psc), 'forward vs trailing · sales ' + pc((100 / (100 + psc) - 1) * 100) + ' next 12M', '', psc < 0 ? '#D72B45' : '#00995A') : ''].map(or));
  const rg = [ft('Rev 1Y Growth', 'Revenue 1Y Growth', 'pct'), ft('Rev Forward 1Y CAGR', 'Revenue Forward 1Y CAGR', 'pct'), ft('Y/Y Rev Growth', 'Y/Y Revenue Growth', 'pct'), ft('Accelerating Growth', 'Accelerating Growth', '')];
  const pf = [nz(M.gross) ? t2('Gross Margin', pc(M.gross), '', '', M.gross < 0 ? '#D72B45' : '') : '', ft('Operating Margin', 'Operating Margin', 'pct'), ft('Net Profit Margin', 'Net Profit Margin', 'pct'), ft('Net Income 1Y Growth', 'Net Income 1Y Growth', 'pct'), ft('Free Cash Flow Margin', 'Free Cash Flow Margin', 'pct'), ft('Total Employees', 'Total Employees', 'n')];
  const er = [nz(X.s) ? t2('Earnings Signal', X.s, X.l || '', X.s >= 60 ? YEL : X.s <= 40 ? PINK : '') : '',
    X.rv ? t2('EPS Revisions (90 Days)', X.rv, nz(X.rvp) ? pc(X.rvp, 1) + ' vs 90 days ago' : '', /Rising/.test(X.rv) ? YEL : /Falling/.test(X.rv) ? PINK : '') : '',
    X.gd ? t2('Guidance', X.gd, '', /Raised/i.test(X.gd) ? YEL : /Lowered|Cut/i.test(X.gd) ? PINK : '') : '',
    nz(X.cb) ? t2('Beat Record', X.cb + '%', 'Last 8 EPS + revenue' + (nz(E.streak) ? ' · streak ' + E.streak : ''), X.cb >= 75 ? YEL : X.cb <= 40 ? PINK : '') : '',
    nz(E.l8) ? t2('Last 8 EPS Beat', E.l8 + '%', Math.round(E.l8 * 8 / 100) + ' of 8 reports beat', E.l8 >= 75 ? YEL : E.l8 <= 40 ? PINK : '') : '',
    nz(E.rl8) ? t2('Last 8 Revenue Beat', E.rl8 + '%', Math.round(E.rl8 * 8 / 100) + ' of 8 reports beat', E.rl8 >= 75 ? YEL : E.rl8 <= 40 ? PINK : '') : ''];
  const body = range + `<div class="tw-tiles ov-g ov-g4">${tr.filter(Boolean).join('')}</div>` + grp('Scores &amp; Analysts', sc) + grp('Valuation &amp; Growth', vg).replace('tw-tiles ov-g', 'tw-tiles ov-g ov-g5') + grp('Revenue Growth', rg) + grp('Profitability &amp; Scale', pf) + grp('Earnings', er);
  return card('Scores & Fundamentals', 'color shows how strong each value is', body + (TW.tfLegend || '') + `<p class="muted" style="font-size:12.5px;margin:8px 0 0">Prices as of ${dfmt(TW.asof)} close.</p>`);
}
function positionCard(s) {
  const r = SCH[s.t]; if (!r) return '';
  return card('Your Position', 'from your Schwab sheet', `<div class="tw-tiles">${[['Holding Value', usd(r['Holdings Value'])], ['% of Portfolio', nz(r['% Holdings']) ? r['% Holdings'].toFixed(2) + '%' : '—'], ['Shares', nz(r['Shares Owned']) ? r['Shares Owned'].toLocaleString() : '—'], ['Avg Cost', usd(r['Purchase Price'], 2)], ['Price', usd(r.Price, 2)],
    ['Gain $', `<span class="${cls(r['Holding Gain Change $'])}">${usd(r['Holding Gain Change $'])}</span>`], ['Gain %', `<span class="${cls(r['Holding Gain Change %'])}">${sg(r['Holding Gain Change %'])}</span>`]].map(([a, b]) => `<div class="tw-tile"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`,
    ' style="border:2px solid #0B1B3F"');
}
function verdictCard(s) {
  const v = VER[s.t]; if (!v) return '';
  const vc = v.verdict === 'Buy' ? '#00B86B' : v.verdict === 'Sell' ? '#F0324F' : '#E6A100';
  const ac = v.action ? `<span class="badge" style="border:2px solid ${v.action === 'Add' ? '#00B050' : v.action === 'Trim' ? '#C00000' : '#E6A100'};color:${v.action === 'Add' ? '#00B050' : v.action === 'Trim' ? '#C00000' : '#B07A00'};background:#fff;font-size:14px">${esc(v.action)}</span>` : '';
  const src = parseJ(v.news_sources) || [];
  const d = DUP[s.t], dsrc = d ? parseJ(d.sources) || [] : [];
  return card('Verdict', 'from the nightly report, ' + dfmt(v.as_of), `<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><span class="badge" style="background:${vc};color:#fff;font-size:15px;padding:6px 14px">${esc(v.verdict || '—')}</span>${ac}</div>
      <p style="margin:0;color:#334155;font-size:15px">${esc(v.summary || '')}</p><p class="muted" style="font-size:12px;margin:8px 0 0">Claude's view based on the report data. Not financial advice.</p>`)
    + (v.news ? card('Latest News', '', `<p style="margin:0;color:#334155;font-size:15px">${esc(v.news)}</p>${Array.isArray(src) && src.length ? `<div class="src" style="margin-top:10px">${src.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || x.url)} ↗</a>`).join('')}</div>` : ''}`) : '')
    + (d && d.text ? card('Daily Update', dfmt(d.as_of), `<p style="margin:0;color:#334155;font-size:15px;white-space:pre-line">${esc(d.text)}</p>${Array.isArray(dsrc) && dsrc.length ? `<div class="src" style="margin-top:10px">${dsrc.map(x => `<a href="${esc(x.url || x)}" target="_blank" rel="noopener">${esc(x.title || x.url || x)} ↗</a>`).join('')}</div>` : ''}`) : '');
}
function patchStock(t, tab) {
  const s = BY[t], nav = $('nav.tabs'); if (!s || !nav) return;
  if (AUTH && !$('a[data-k="card"]', nav)) { nav.insertAdjacentHTML('beforeend', `<a href="#/stock/${s.t}/card" data-k="card" class="x-tab">Dashboard Card</a>`); nav.classList.add('tabs-7'); }
  const h1 = $('.sp-id h1');
  if (h1 && HOLD(t) && !$('.tw-hold', h1)) h1.insertAdjacentHTML('beforeend', '<span class="tw-hold">MY HOLDING</span>');
  const main = $('.main'); if (!main) return;
  if (tab === 'card') {
    if (!AUTH) { main.innerHTML = '<div class="card tw-lock"><h3>Log In to See the Dashboard Card</h3><button class="btn primary" id="tw-in">Log In</button></div>'; return; }
    $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.k === 'card'));
    const sb = $('.sp-body'); if (sb) sb.classList.add('tw-full');
    main.innerHTML = `<iframe class="tw-cardf" id="tw-cf" title="Dashboard card"></iframe>`;
    const cf = $('#tw-cf'); cf.dataset.q = 'card=' + s.t; cf.srcdoc = PRIV.page; window.addEventListener('message', function h(e) { if (!document.body.contains(cf)) return window.removeEventListener('message', h); if (e.source === cf.contentWindow && e.data && e.data.tw === 'h') cf.style.height = Math.max(600, e.data.h + 10) + 'px'; });
    return;
  }
  if ((tab || 'overview') === 'overview' && !$('#tw-sc', main)) {
    main.insertAdjacentHTML('afterbegin', `<div id="tw-sc" style="display:flex;flex-direction:column;gap:18px">${AUTH ? positionCard(s) + verdictCard(s) : ''}${scoresCard(s)}</div>`);
  }
}

/* ---------- screener / lists: holding badge for you only ---------- */
function markHoldings() {
  if (!AUTH) return;
  $$('#app a[href^="#/stock/"]').forEach(a => { const t = decodeURIComponent(a.getAttribute('href').split('/')[2] || ''); if (SCH[t] && !a.querySelector('.tw-hold') && a.querySelector('b')) a.querySelector('b').insertAdjacentHTML('beforeend', '<span class="tw-hold">H</span>'); });
}

/* ---------- router hook (after app.js and app2.js) ---------- */
function post() {
  const h = location.hash.replace(/^#\/?/, '').split('#')[0], p = h.split('/'), r = p[0] || 'home';
  $$('#navlinks a').forEach(a => { if (a.dataset.r === 'report' || a.dataset.r === 'portfolio') a.classList.toggle('on', a.dataset.r === r); });
  if (r === 'login' && p[1]) { history.replaceState(null, '', location.pathname + '#/'); return setKey(p[1]); }
  try {
    if (r === 'report') {
      if (p[1] && allowed(p[1])) return showReport(p[1]);
      hideReport(); if (!AUTH) return locked('The Full Report'); return reportIndex();
    }
    hideReport();
    if (r === 'portfolio') return portfolio();
    if (r === 'stock') patchStock(decodeURIComponent(p[1] || '').toUpperCase(), p[2]);
    setTimeout(markHoldings, 0);
  } catch (e) { if (window.console) console.error(e); }
}
window.addEventListener('hashchange', post);
post();
})();