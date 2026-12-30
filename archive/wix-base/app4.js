/* Tickerwise: Stock Screener views. "All Stocks" (the base screener) and "Earnings Setups" (same colors, filters and screens as the
   dashboard's "Find The Best Earnings Setups"). Added Nov 21, 2026. */
(function () {
'use strict';
const TW = window.TW, S = TW.stocks;
const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nz = v => v !== null && v !== undefined && v !== '' && !Number.isNaN(v);
const f1 = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '%';

/* ---------- rows ---------- */
const R = S.filter(s => s.earn && s.earn.x && nz(s.earn.x.s)).map(s => { const E = s.earn, x = E.x;
  return { ticker: s.t, name: s.n, score: x.s, label: x.l || '', revs: x.rv || 'N/A', revs_pct: x.rvp, guid: x.gd || 'Not Read', rt: E.rt || 'N/A', yoy3: E.yoy || [], et: E.et || 'N/A', elow: x.el || 0, ey: x.ey,
    comb: x.cb, l8: E.l8, l4: E.l4, rev8: x.r8, bothp: x.bp, streak: E.streak, div: E.div || 'N/A', last: E.last || 'N/A', lastprof: x.lp || 'N/A', le: x.le, prof4: E.prof4, mt: x.mt || 'N/A', m3: x.m3 || [],
    ieps: x.ie, ieps_t: x.iet, irev: x.ir, pt: x.pt || 'N/A', v200: s.tech ? s.tech.v200 : null, mv: x.mv || [] }; });

/* ---------- the dashboard's rules (m.js, "Find The Best Earnings Setups") ---------- */
const ER_T = { revs: { Rising: 2, Flat: 1, Falling: 0 }, guid: { Raised: 2, 'New: Above Consensus': 2, Maintained: 1, Mixed: 1, 'New: In Line': 1, 'New: Mixed Vs Consensus': 1, 'None Given': null, Lowered: 0, 'New: Below Consensus': 0 },
  rt: { Accelerating: 2, Steady: 1, Decelerating: 0 }, et: { Accelerating: 2, 'Turned Profitable': 2, Steady: 1, 'Loss Narrowing': 1, Decelerating: 0, 'Loss Widening': 0, 'Turned To Loss': 0 },
  div: { 'Beat Both': 2, 'Rev Beat / EPS Miss': 1, 'EPS Beat / Rev Miss': 1, 'Missed Both': 0 }, last: { Beat: 2, Miss: 0 }, lastprof: { Yes: 2, Verge: 1, No: 0 },
  mt: { Improving: 2, Stable: 1, Volatile: 1, Deteriorating: 0 }, pt: { Uptrend: 2, 'Mixed (Pullback)': 1, 'Mixed (Rebound)': 1, Downtrend: 0 } };
const erPct = v => v == null ? null : v >= 100 ? 2 : v >= 50 ? 1 : 0, erGr = v => v == null ? null : v >= 10 ? 2 : v >= 0 ? 1 : 0;
const mvS = r => { if (r.__mv) return r.__mv; const Q = r.mv.filter(q => q && nz(q[2])), av = A => A.length ? A.reduce((a, b) => a + b, 0) / A.length : null;
  return (r.__mv = { n: Q.length, up: Q.filter(q => q[2] > 0).length, m: av(Q.map(q => q[2])), a: av(Q.map(q => Math.abs(q[2]))), m7: av(Q.filter(q => nz(q[1])).map(q => q[1])), m30: av(Q.filter(q => nz(q[3])).map(q => q[3])) }); };
const mvP = v => v == null ? 'N/A' : f1(v), mvT = (v, hi, lo) => v == null ? null : v >= hi ? 2 : v >= lo ? 1 : 0;
const pctT = v => v == null ? 'N/A' : v + '%';
const ER_COLS = [ // [key, header, cell text, tier, sort value]
  ['score', 'Earnings Signal', r => r.score + ' ' + r.label, r => r.score >= 75 ? 2 : r.score >= 55 ? 1 : r.score < 40 ? 0 : null, r => r.score],
  ['best', '# Best Signals', r => String(r.__best), () => null, r => r.__best],
  ['revs', 'EPS Revisions (90D)', r => r.revs + (r.revs_pct == null ? '' : ' ' + (r.revs_pct >= 0 ? '+' : '') + r.revs_pct + '%'), r => ER_T.revs[r.revs], r => r.revs_pct],
  ['guid', 'Guidance', r => r.guid.replace('New: ', ''), r => ER_T.guid[r.guid], () => 0],
  ['rt', 'Revenue Growth Trend', r => r.rt, r => ER_T.rt[r.rt], r => r.yoy3[2]],
  ['et', 'Earnings Growth Trend', r => r.et + (r.elow ? '*' : ''), r => r.elow && ER_T.et[r.et] === 2 ? 1 : ER_T.et[r.et], r => r.ey],
  ['comb', 'Combined Beat (L8)', r => pctT(r.comb), r => erPct(r.comb), r => r.comb],
  ['l8', 'Last 8 EPS Beat', r => pctT(r.l8), r => erPct(r.l8), r => r.l8],
  ['rev8', 'Last 8 Revenue Beat', r => pctT(r.rev8), r => erPct(r.rev8), r => r.rev8],
  ['bothp', 'Beat Both (L8)', r => pctT(r.bothp), r => erPct(r.bothp), r => r.bothp],
  ['streak', 'Beat Streak', r => r.streak == null ? 'N/A' : String(r.streak), r => r.streak == null ? null : r.streak >= 4 ? 2 : r.streak >= 1 ? 1 : 0, r => r.streak],
  ['div', 'Last ER: Rev/EPS', r => r.div, r => ER_T.div[r.div], () => 0],
  ['lastprof', 'Last Profitable', r => r.lastprof, r => ER_T.lastprof[r.lastprof], r => r.le],
  ['mt', 'Margin Trajectory', r => r.mt, r => ER_T.mt[r.mt], r => r.m3[2]],
  ['ieps', 'Next Qtr Implied EPS Growth', r => r.ieps != null ? (r.ieps >= 0 ? '+' : '') + r.ieps + '%' : r.ieps_t || 'N/A', r => r.ieps != null ? erGr(r.ieps) : ({ 'Turns Profitable': 2, 'Loss Narrowing': 1, 'Loss Widening': 0, 'Turns To Loss': 0 })[r.ieps_t], r => r.ieps],
  ['irev', 'Next Qtr Implied Rev Growth', r => r.irev == null ? 'N/A' : (r.irev >= 0 ? '+' : '') + r.irev + '%', r => erGr(r.irev), r => r.irev],
  ['pt', 'Price Trend', r => r.pt, r => ER_T.pt[r.pt], r => r.v200],
  ['mv7', 'Avg 7 Days Before', r => mvP(mvS(r).m7), r => mvT(mvS(r).m7, 3, 0), r => mvS(r).m7],
  ['mvr', 'Avg Reaction-Day Move', r => mvP(mvS(r).m), r => mvT(mvS(r).m, 3, 0), r => mvS(r).m],
  ['mva', 'Avg Size Of Move', r => mvS(r).a == null ? 'N/A' : '±' + mvS(r).a.toFixed(1) + '%', () => null, r => mvS(r).a],
  ['mv30', 'Avg 30 Days Later', r => mvP(mvS(r).m30), r => mvT(mvS(r).m30, 5, 0), r => mvS(r).m30],
  ['mvup', 'Reaction Days Up', r => mvS(r).n ? mvS(r).up + ' of ' + mvS(r).n : 'N/A', r => !mvS(r).n ? null : mvS(r).up / mvS(r).n >= 0.75 ? 2 : mvS(r).up / mvS(r).n >= 0.5 ? 1 : 0, r => mvS(r).n ? mvS(r).up : null]];
const ER_BG = ['#FFC7CE', '#C6EFCE', '#FFE45C'], NA_BG = '#EEEEEE';
const ER_FB = [['score', 'Earnings Signal', 'min', [40, 55, 75]], ['best', '# Best Signals', 'min', [3, 6, 8, 10]], ['l4', 'Last 4 ER Beat', 'cat', 0, '%'], ['l8', 'Last 8 ER Beat', 'cat', 0, '%'], ['last', 'Last ER Beat', 'cat'], ['streak', 'Beat Streak', 'min', [1, 4, 8, 12]],
  ['div', 'Rev/EPS Divergence', 'cat'], ['prof4', 'Last 4 Profitable', 'cat', 0, '%'], ['lastprof', 'Last Profitable', 'cat'], ['mt', 'Margin Trajectory', 'cat'], ['guid', 'Guidance Direction', 'cat'], ['ieps', 'Next Qtr Implied EPS Growth', 'tier'], ['irev', 'Next Qtr Implied Rev Growth', 'tier'],
  ['rt', 'Revenue Growth Trend', 'cat'], ['et', 'Earnings Growth Trend', 'cat'], ['pt', 'Price Trend', 'cat'], ['revs', 'EPS Estimate Revisions (90D)', 'cat'], ['comb', 'Combined Beat (L8)', 'min', [50, 63, 75, 88, 100], '%'], ['rev8', 'Last 8 Revenue Beat', 'min', [50, 63, 75, 88, 100], '%'], ['bothp', 'Beat Both (L8)', 'min', [50, 63, 75, 88, 100], '%'],
  ['mvr', 'Avg Reaction-Day Move', 'min', [-5, 0, 2, 5], '%'], ['mvup', 'Reaction Days Up', 'min', [4, 5, 6, 7]], ['mv30', 'Avg 30 Days Later', 'min', [0, 5, 10], '%'], ['mv7', 'Avg 7 Days Before', 'min', [0, 2, 5], '%'], ['mva', 'Avg Size Of Move', 'min', [5, 8, 12], '%']];
const ER_TL = ['Negative (Pink)', 'Second Best (Green)', 'Best (Yellow)'];
const FB = {}; ER_FB.forEach(x => { FB[x[0]] = x; });
R.forEach(r => { r.__tier = {}; ER_COLS.forEach(([k, , , tf]) => { const t = tf(r); r.__tier[k] = t == null ? null : t; });
  r.__best = ER_COLS.filter(c => !['score', 'best'].includes(c[0]) && !/^mv/.test(c[0])).filter(c => r.__tier[c[0]] === 2).length; });
const PF = { 'Best Of The Best': { l8: [100, 88], last: ['Beat'], guid: ['Raised', 'New: Above Consensus'], rt: ['Accelerating', 'Steady'], revs: ['Rising'] },
  'Strong Fundamentals': { l8: [100, 88], lastprof: ['Yes'], rt: ['Accelerating'], revs: ['Rising'] },
  'Rising Revisions, Downtrend': { revs: ['Rising'], pt: ['Downtrend'] }, 'Avoid List': { revs: ['Falling'], pt: ['Downtrend'] },
  'Everything Pointing Up': { revs: ['Rising'], guid: ['Raised', 'New: Above Consensus'], rt: ['Accelerating'], pt: ['Uptrend'] },
  'Best Earnings Reaction': { mvr: 2, mvup: 5 },
  'Strong Business, Falling Stock': { comb: 75, revs: ['Rising'], rt: ['Accelerating', 'Steady'], pt: ['Mixed (Pullback)', 'Mixed (Rebound)', 'Downtrend'] } };
const ALL = () => true;
const PR = { 'Earnings Signal Score': ALL, 'Best Of The Best': ALL, 'Best Earnings Reaction': ALL, 'Strong Fundamentals': ALL, 'Rising Revisions, Downtrend': ALL, 'Avoid List': ALL, 'Everything Pointing Up': ALL, 'Strong Business, Falling Stock': ALL,
  'Warning Signs': r => r.revs === 'Falling' || ['Lowered', 'New: Below Consensus'].includes(r.guid) || r.div === 'Missed Both' || (r.lastprof === 'No' && r.mt === 'Deteriorating'),
  'Turning Profitable': r => r.lastprof === 'Verge' || r.et === 'Turned Profitable' || (r.lastprof === 'No' && (r.mt === 'Improving' || r.et === 'Loss Narrowing')) };
const PD = { 'Earnings Signal Score': 'Every stock ranked by Earnings Signal, highest first.',
  'Best Of The Best': 'Beat EPS in at least 88% of the last 8 reports, beat last quarter, guidance raised or above consensus, revenue growth steady or accelerating, and analysts raising estimates.',
  'Best Earnings Reaction': 'The stock has tended to rise after reporting: average reaction-day move +2% or better and up after at least 5 of the last 8 reports.',
  'Strong Fundamentals': 'Beat EPS in at least 88% of the last 8 reports, profitable last quarter, revenue growth accelerating and analysts raising estimates.',
  'Rising Revisions, Downtrend': 'Analysts are raising estimates but the stock is falling: the divergence group.',
  'Avoid List': 'Analysts are cutting estimates and the stock is in a downtrend.',
  'Everything Pointing Up': 'Estimates rising, guidance raised or above consensus, revenue growth accelerating and the stock in an uptrend.',
  'Strong Business, Falling Stock': 'Strong record and rising estimates, but the price is not in an uptrend. Worth a closer look.',
  'Warning Signs': 'Estimates falling, or guidance lowered/below consensus, or missed both EPS and revenue, or losses deepening (either/or screen, not shown in the filters).',
  'Turning Profitable': 'On the verge of profit, just turned profitable, or still losing money with margins improving or losses narrowing (either/or screen, not shown in the filters).' };

/* ---------- styles ---------- */
const st = document.createElement('style');
st.textContent = `
.scr-views{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px;max-width:980px}
.scr-view{--c:#2F6BFF;--c2:#5B8CFF;--bg:#EEF3FF;position:relative;display:flex;gap:16px;align-items:flex-start;border:1px solid #D8E1F0;border-left:5px solid var(--c);border-radius:16px;padding:18px 20px;background:#fff;color:var(--ink);text-decoration:none;box-shadow:0 2px 10px rgba(15,23,42,.05);transition:transform .15s,box-shadow .15s}
.scr-view.v-earn{--c:#7C3AED;--c2:#A855F7;--bg:#F4EEFF}
.scr-view:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(15,23,42,.10)}
.scr-ic{flex:none;width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:var(--bg);color:var(--c)}
.scr-ic svg{width:28px;height:28px}
.scr-tx{flex:1;min-width:0}
.scr-view b{display:block;font:700 23px/1.2 'Space Grotesk',sans-serif;color:var(--c);padding-right:78px}
.scr-view span.d{display:block;font-size:14px;color:#475569;margin-top:6px;line-height:1.5}
.scr-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.scr-tags i{font-style:normal;font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--bg);color:var(--c)}
.scr-st{position:absolute;top:14px;right:16px;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--bg);color:var(--c)}
.scr-view.on{border:none;padding:19px 21px 19px 25px;background:linear-gradient(135deg,var(--c),var(--c2));color:#fff;box-shadow:0 10px 26px rgba(47,107,255,.25)}
.scr-view.v-earn.on{box-shadow:0 10px 26px rgba(124,58,237,.28)}
.scr-view.on b,.scr-view.on span.d{color:#fff}.scr-view.on .scr-ic{background:rgba(255,255,255,.18);color:#fff}
.scr-view.on .scr-tags i,.scr-view.on .scr-st{background:rgba(255,255,255,.2);color:#fff}
.es-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}
.es-in{height:38px;font-size:13.5px;padding:0 12px;border:1px solid var(--line);border-radius:10px;min-width:180px;background:#fff;color:var(--ink)}
.es-pre{font:600 13px Inter,sans-serif;padding:8px 12px;border:1px solid transparent;border-radius:10px;background:#EEF3FF;color:#1E2B4A;cursor:pointer}.es-pre:hover{background:#E0E9FF}.es-pre.on{background:#2F6BFF;color:#fff}
.es-clr{font:600 13px Inter,sans-serif;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);cursor:pointer}
.es-lg{display:inline-flex;flex-wrap:wrap;gap:12px;font-size:12.5px;color:#64748B}.es-lg span{display:inline-flex;align-items:center;gap:5px}.es-lg i{width:12px;height:12px;border:1px solid;border-radius:3px;display:inline-block}
.es-cnt{margin-left:auto;font-size:13px;color:#64748B}
.es-desc{font-size:13.5px;color:#334155;background:#F5F8FF;border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:0 0 10px}
.es-ftg{display:none;font:600 13px Inter,sans-serif;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);cursor:pointer}
.es-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:12px}
.es-box{text-align:left;display:flex;flex-direction:column;gap:3px;padding:9px 11px;border:1px solid #DADFEA;border-radius:10px;background:#fff;color:var(--ink);cursor:pointer;font:inherit;min-height:52px}.es-box:hover{border-color:#B8C4DA}
.es-box b{font-size:12.5px;font-weight:700;line-height:1.25}.es-box span{font-size:11.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.es-box.on,.es-box.open{border:2px solid #2F6BFF;padding:8px 10px}.es-box.on span{color:#1E2B4A}
.es-pop{position:fixed;z-index:1000;background:#fff;border:1px solid #D0D7E4;border-radius:10px;box-shadow:0 8px 24px rgba(11,27,63,.16);padding:6px 4px;max-height:60vh;overflow:auto;font-size:13px}
.es-ph{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#8792A6;padding:2px 8px 6px}.es-pop label{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:6px;cursor:pointer;white-space:nowrap}
.es-pop label:hover{background:#F2F5FA}.es-pop label span{flex:1}.es-pop label i{font-style:normal;color:#94A3B8;font-size:12px}.es-pop label.off{opacity:.4}
.es-wrap{overflow:auto;max-height:75vh;border:1px solid var(--line);border-radius:12px;background:#fff}
.es-t{border-collapse:separate;border-spacing:0;font-size:12.5px;min-width:100%}
.es-t th{position:sticky;top:0;z-index:2;background:#EDF1F7;color:#1E2B4A;font-weight:700;font-size:11.5px;padding:8px 8px;border-bottom:1px solid #D0D7E4;border-right:1px solid #E1E6EF;text-align:center;cursor:pointer;min-width:84px;line-height:1.25;vertical-align:bottom;user-select:none}
.es-t th:hover{background:#E2E8F2}.es-t th .ar{color:#2F6BFF;margin-left:2px}
.es-t td{padding:6px 8px;border-bottom:1px solid #EEF1F6;border-right:1px solid #F1F3F8;text-align:center;white-space:nowrap}
.es-t th:first-child,.es-t td:first-child{position:sticky;left:0;z-index:1;background:#fff;text-align:left;border-right:1px solid #D0D7E4}
.es-t th:first-child{z-index:3;background:#EDF1F7}
.es-t td:first-child a{font-weight:700;color:var(--ink);text-decoration:underline;text-underline-offset:2px}
.es-t td:first-child small{display:block;font-size:11px;color:#64748B;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.es-t tr:hover td{filter:brightness(.97)}
.es-note{font-size:12px;color:#64748B;margin:10px 0 0}
.es-link{display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:13.5px;padding:8px 12px;border-radius:10px;background:#EEF3FF;color:#2F6BFF;text-decoration:none}
@media (max-width:700px){.scr-views{grid-template-columns:1fr}.es-ftg{display:inline-block}.es-grid{display:none}.es-grid.show{display:grid;grid-template-columns:1fr 1fr}.es-cnt{margin-left:0;width:100%}.es-in{min-width:0;flex:1}}
`;
document.head.appendChild(st);

/* ---------- view switch above both screener views ---------- */
function views(cur) {
  const ph = $('#app > section.page-h .wrap'); if (!ph || $('.scr-views', ph)) return;
  ph.insertAdjacentHTML('beforeend', `<div class="scr-views">
    <a class="scr-view v-all${cur === 'all' ? ' on' : ''}" href="#/screener"><span class="scr-st">${cur === 'all' ? 'Viewing' : 'Open →'}</span><span class="scr-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span><span class="scr-tx"><b>All Stocks</b><span class="d">The big picture: every stock's overall Tickerwise Score, plus price trend, valuation and analyst scores. Use it to find strong companies overall.</span><span class="scr-tags"><i>Tickerwise Score</i><i>Trend</i><i>Valuation</i><i>Analysts</i></span></span></a>
    <a class="scr-view v-earn${cur === 'earn' ? ' on' : ''}" href="#/screener/earnings"><span class="scr-st">${cur === 'earn' ? 'Viewing' : 'Open →'}</span><span class="scr-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M8 17l3-3 2 2 3-4"/></svg></span><span class="scr-tx"><b>Earnings Setups</b><span class="d">Earnings only: how each stock is set up going into its next report, and how it reacted to its last 8. Use it to find stocks set up to beat, or flashing warning signs.</span><span class="scr-tags"><i>Revisions</i><i>Guidance</i><i>Beat record</i><i>Reactions</i></span></span></a></div>`);
}

/* ---------- Earnings Setups page ---------- */
let pre = null, F = {}, openK = null, q = '', sortK = 'score', sortD = -1;
function earnings() {
  const ph = $('#app > section.page-h .wrap'); if (ph) { const h = $('h1', ph), p = $('p', ph); if (h) h.textContent = 'Stock Screener: Earnings Setups'; if (p) p.textContent = `Every stock's Earnings Signal, its 16 earnings measures and how it reacted to its last 8 reports, in one table (${R.length} stocks with earnings data; ETFs are left out).`; }
  views('earn');
  const sec = $('#app > section.sec'); if (!sec) return;
  sec.innerHTML = `<div class="wrap"><div class="card" style="padding:16px">
    <p class="muted" style="margin:0 0 10px;font-size:13.5px">Pick a screen or set the filters. Filters stack: a stock must pass all of them, and several values in one filter means any of them counts. Click a column header to sort. Click a ticker to open its Earnings tab.</p>
    <div class="es-bar" id="es-bar"></div><div id="es-desc"></div>
    <div class="es-bar"><button type="button" class="es-ftg" id="es-ftg">Filters</button><span class="es-lg"><span><i style="background:#FFE45C;border-color:#D4A800"></i>Best</span><span><i style="background:#C6EFCE;border-color:#1AA37A"></i>Middle</span><span><i style="background:#FFC7CE;border-color:#D93B3B"></i>Negative</span><span><i style="background:#EEEEEE;border-color:#AAAAAA"></i>N/A</span></span><span class="es-cnt" id="es-cnt"></span></div>
    <div class="es-grid" id="es-grid"></div>
    <div class="es-wrap"><table class="es-t" id="es-t"></table></div>
    <p class="es-note"># Best Signals counts the yellow cells among the 16 earnings measures (the stock-reaction columns aren't counted). An asterisk on Earnings Growth Trend means growth is measured off a very low base. Updated every night.</p>
  </div></div>`;
  const bar = $('#es-bar');
  bar.innerHTML = `<input type="search" class="es-in" id="es-q" placeholder="Filter tickers…" value="${esc(q)}">` + Object.keys(PR).map(p => `<button type="button" class="es-pre${pre === p ? ' on' : ''}" data-p="${esc(p)}">${esc(p)}</button>`).join('') + '<button type="button" class="es-clr" id="es-clr">Clear All Filters</button>';
  $('#es-q').oninput = e => { q = e.target.value.trim().toUpperCase(); draw(); };
  $$('.es-pre', bar).forEach(b => b.onclick = () => setPre(pre === b.dataset.p ? null : b.dataset.p));
  $('#es-clr').onclick = () => { q = ''; $('#es-q').value = ''; setPre(null); };
  $('#es-ftg').onclick = () => $('#es-grid').classList.toggle('show');
  draw();
}
function setPre(p) { pre = p; F = {}; Object.entries(PF[p] || {}).forEach(([k, v]) => { F[k] = Array.isArray(v) ? new Set(v) : v; }); sortK = 'score'; sortD = -1; $$('.es-pre').forEach(b => b.classList.toggle('on', b.dataset.p === p)); closePop(); draw(); }
const fv = (r, k) => { const t = FB[k][2]; if (t === 'tier') return r.__tier[k] == null ? 'N/A' : ER_TL[r.__tier[k]]; if (t === 'min') { const col = ER_COLS.find(x => x[0] === k); return col ? col[4](r) : r[k]; } return r[k] == null ? 'N/A' : r[k]; };
const fok = (r, k) => { const f = F[k]; if (f == null) return true; const v = fv(r, k); return typeof f === 'number' ? v != null && v >= f : f.has(v); };
const qok = r => !q || q.split(/[\s,]+/).filter(Boolean).some(x => r.ticker.includes(x));
const pass = (r, skip) => (!pre || PR[pre](r)) && qok(r) && Object.keys(F).every(k => k === skip || fok(r, k));
const fdisp = (k, v) => v === 'N/A' ? 'N/A' : FB[k][4] && FB[k][2] === 'cat' ? v + '%' : String(v).replace('New: ', '');
const fopts = k => { const [, , t, mins] = FB[k]; if (t === 'min') return mins; if (t === 'tier') return ER_TL.slice().reverse().concat('N/A').filter(v => R.some(r => fv(r, k) === v));
  const vs = [...new Set(R.map(r => fv(r, k)))], tm = ER_T[k] || {}; if (FB[k][4]) return vs.sort((a, b) => (a === 'N/A') - (b === 'N/A') || b - a);
  return vs.sort((a, b) => ((tm[b] == null ? -1 : tm[b]) - (tm[a] == null ? -1 : tm[a])) || (a === 'N/A') - (b === 'N/A') || String(a).localeCompare(String(b))); };
const fval = k => { const f = F[k], u = FB[k][4] || ''; return f == null ? 'Any' : typeof f === 'number' ? '≥ ' + f + u : [...f].map(v => fdisp(k, v)).join(', '); };
function gdraw() { const g = $('#es-grid'); if (!g) return; g.innerHTML = ER_FB.map(([k, lab]) => `<button type="button" class="es-box${F[k] != null ? ' on' : ''}${openK === k ? ' open' : ''}" data-k="${k}"><b>${esc(lab)}</b><span>${esc(fval(k))}</span></button>`).join('');
  $$('.es-box', g).forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.k; if (openK === k) closePop(); else openPop(k); });
  const n = Object.keys(F).length; const t = $('#es-ftg'); if (t) t.textContent = n ? `Filters (${n} on)` : 'Filters'; }
function closePop() { const o = $('#es-pop'); if (o) o.remove(); openK = null; $$('.es-box.open').forEach(x => x.classList.remove('open')); }
function openPop(k) { closePop(); openK = k; const anchor = $(`.es-box[data-k="${k}"]`); if (anchor) anchor.classList.add('open');
  const [, lab, t, , u = ''] = FB[k], f = F[k], base = R.filter(r => pass(r, k));
  const pn = document.createElement('div'); pn.id = 'es-pop'; pn.className = 'es-pop'; pn.onclick = e => e.stopPropagation();
  let h = `<div class="es-ph">${esc(lab)}</div>`; const items = [];
  if (t === 'min') { items.push(['Any', base.length, f == null, 'radio', null]); fopts(k).forEach(m => items.push(['≥ ' + m + u, base.filter(r => { const v = fv(r, k); return v != null && v >= m; }).length, f === m, 'radio', m])); }
  else fopts(k).forEach(v => items.push([fdisp(k, v), base.filter(r => fv(r, k) === v).length, !!(f && f.has && f.has(v)), 'checkbox', v]));
  h += items.map(([lb, n, ch, ty], i) => `<label class="${n === 0 && !ch ? 'off' : ''}"><input type="${ty}" name="es-${k}" data-i="${i}"${ch ? ' checked' : ''}><span>${esc(lb)}</span><i>${n}</i></label>`).join('');
  pn.innerHTML = h; document.body.appendChild(pn);
  $$('input', pn).forEach(inp => inp.onchange = () => { const it = items[+inp.dataset.i];
    if (t === 'min') { if (it[4] == null) delete F[k]; else F[k] = it[4]; }
    else { const s2 = F[k] instanceof Set ? F[k] : new Set(); if (inp.checked) s2.add(it[4]); else s2.delete(it[4]); if (s2.size) F[k] = s2; else delete F[k]; }
    draw(true); });
  const rc = anchor.getBoundingClientRect(), w = Math.max(pn.offsetWidth, rc.width); pn.style.minWidth = rc.width + 'px'; pn.style.left = Math.max(8, Math.min(rc.left, innerWidth - w - 8)) + 'px';
  const top = rc.bottom + 4; pn.style.top = (top + pn.offsetHeight > innerHeight - 8 ? Math.max(8, rc.top - pn.offsetHeight - 4) : top) + 'px'; }
document.addEventListener('click', () => { if ($('#es-pop')) closePop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
document.addEventListener('scroll', e => { if ($('#es-pop') && !(e.target.closest && e.target.closest('#es-pop'))) closePop(); }, true);
function draw(keepPop) {
  const t = $('#es-t'); if (!t) return;
  const col = ER_COLS.find(c => c[0] === sortK) || ER_COLS[0];
  const L = R.filter(r => pass(r)).sort((a, b) => { const x = col[4](a), y = col[4](b); if (!nz(x) && !nz(y)) return b.score - a.score; if (!nz(x)) return 1; if (!nz(y)) return -1; return (x - y) * sortD || b.score - a.score || a.ticker.localeCompare(b.ticker); });
  t.innerHTML = `<thead><tr><th data-k="ticker">Ticker</th>${ER_COLS.map(c => `<th data-k="${c[0]}">${esc(c[1])}${c[0] === sortK ? `<span class="ar">${sortD < 0 ? '▼' : '▲'}</span>` : ''}</th>`).join('')}</tr></thead><tbody>${L.map(r => `<tr><td><a href="#/stock/${r.ticker}/earnings">${esc(r.ticker)}</a><small>${esc(r.name)}</small></td>${ER_COLS.map(c => { const tr = r.__tier[c[0]]; return `<td style="background:${tr == null ? (c[0] === 'best' || c[0] === 'mva' ? '#fff' : NA_BG) : ER_BG[tr]}">${esc(c[2](r))}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="${ER_COLS.length + 1}" style="text-align:center;padding:28px;color:#64748B">No stocks pass these filters.</td></tr>`}</tbody>`;
  $$('th', t).forEach(th => th.onclick = () => { const k = th.dataset.k; if (k === 'ticker') return; if (sortK === k) sortD = -sortD; else { sortK = k; sortD = -1; } draw(); });
  $('#es-cnt').textContent = `${L.length} of ${R.length} stocks`;
  const d = $('#es-desc'); if (d) d.innerHTML = pre && PD[pre] ? `<p class="es-desc"><b>${esc(pre)}:</b> ${esc(PD[pre])}</p>` : '';
  if (!keepPop) closePop(); const o = openK; gdraw(); if (keepPop && o) { openK = null; openPop(o); }
}

/* ---------- link from each stock's Earnings tab ---------- */
function stockLink(t) {
  const main = $('.main'); if (!main || $('#es-from', main) || !R.some(r => r.ticker === t)) return;
  const first = $('.card', main); if (!first) return;
  first.insertAdjacentHTML('afterend', `<div id="es-from"><a class="es-link" href="#/screener/earnings">See how ${esc(t.replace('-', '.'))} compares with every stock in Earnings Setups →</a></div>`);
}

/* ---------- router hook (after app.js, app2.js and app3.js) ---------- */
function post() {
  const h = location.hash.replace(/^#\/?/, '').split('#')[0], p = h.split('/'), r = p[0] || 'home';
  try {
    if (r === 'screener') { if (p[1] === 'earnings') earnings(); else views('all'); }
    else if (r === 'stock' && p[2] === 'earnings') stockLink(decodeURIComponent(p[1] || '').toUpperCase());
  } catch (e) { if (window.console) console.error(e); }
}
window.addEventListener('hashchange', post);
post();
})();

/* ---------- Tickerwise Pro teasers (Nov 21, 2026). No paid plan exists yet: buttons open a "coming soon" panel only. ---------- */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const LOCK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const SPARK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2l1.8 5.6L19.5 9l-5.7 1.5L12 16l-1.8-5.5L4.5 9l5.7-1.4z"/><path d="M19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z" opacity=".7"/></svg>';
  const st = document.createElement('style');
  st.textContent = `
.pro-t{position:relative;display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin:18px 0;padding:18px 20px;border-radius:16px;color:#fff;background:linear-gradient(120deg,#1E1B4B 0%,#4C1D95 55%,#7C3AED 100%);box-shadow:0 10px 28px rgba(76,29,149,.25);overflow:hidden}
.pro-t::after{content:'';position:absolute;right:-40px;top:-40px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.16),transparent 70%)}
.pro-ic{flex:none;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.14);color:#FDE68A}
.pro-tx{flex:1;min-width:220px}.pro-tx b{display:block;font:700 19px/1.25 'Space Grotesk',sans-serif}.pro-tx span{display:block;font-size:13.5px;color:#DDD6FE;margin-top:4px;line-height:1.45}
.pro-badge{display:inline-flex;align-items:center;gap:4px;font:800 11px Inter,sans-serif;letter-spacing:.06em;padding:3px 8px;border-radius:999px;background:#FDE68A;color:#4C1D95;vertical-align:middle;margin-left:8px}
.pro-btn{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;font:700 14px Inter,sans-serif;padding:11px 18px;border-radius:12px;background:#fff;color:#4C1D95;box-shadow:0 4px 12px rgba(0,0,0,.18)}
.pro-btn:hover{background:#FDE68A}
.pro-t.sm{flex-direction:column;align-items:flex-start;gap:12px;margin:0 0 18px}.pro-t.sm .pro-tx{min-width:0}.pro-t.sm .pro-btn{width:100%;justify-content:center}
.pro-m{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(15,23,42,.55)}
.pro-mb{max-width:460px;width:100%;background:#fff;border-radius:18px;padding:26px 24px;box-shadow:0 20px 60px rgba(0,0,0,.3);color:#0F172A}
.pro-mb h3{margin:10px 0 6px;font:700 22px 'Space Grotesk',sans-serif}.pro-mb p{margin:0 0 10px;font-size:14.5px;line-height:1.55;color:#334155}
.pro-mb ul{margin:0 0 14px;padding-left:18px;font-size:14px;line-height:1.6;color:#334155}.pro-mb small{display:block;color:#64748B;font-size:12px;margin-bottom:16px}
.pro-tx b .pro-badge{display:inline-flex;color:#4C1D95;font-size:11px;margin-top:0;line-height:1.4}
.pro-mb button{width:100%;border:0;cursor:pointer;font:700 15px Inter,sans-serif;padding:12px;border-radius:12px;background:linear-gradient(120deg,#4C1D95,#7C3AED);color:#fff}`;
  document.head.appendChild(st);
  const box = (title, sub, btn, cls) => `<div class="pro-t ${cls || ''}" data-pro><div class="pro-ic">${SPARK}</div><div class="pro-tx"><b>${title}<span class="pro-badge" style="display:inline-flex;margin-top:0">${LOCK} PRO</span></b><span>${sub}</span></div><button class="pro-btn" type="button">${LOCK} ${btn}</button></div>`;
  function modal(what) {
    const m = document.createElement('div'); m.className = 'pro-m';
    m.innerHTML = `<div class="pro-mb" role="dialog" aria-modal="true"><span class="pro-badge" style="margin:0">${LOCK} PRO</span><h3>${what} is a Tickerwise Pro feature</h3>
      <p><b>Tickerwise Pro isn't available yet.</b> When it launches, Pro members will get AI-written analysis on top of everything that's free today:</p>
      <ul><li><b>AI chat:</b> ask why one stock over another, or have every risk explained</li><li><b>Research reports:</b> a 5-page report on any stock (20 pages on Premium)</li><li><b>Earnings Call Summaries</b> and <b>Earnings Previews</b></li><li><b>Bull vs Bear</b> and <b>Make the Case</b> matchups</li><li><b>Email alerts</b> for ratings, scores and your watchlist</li></ul><p style="margin:0 0 14px"><a href="#/plans" onclick="this.closest('.pro-m').remove()" style="font-weight:700;color:#7C3AED">See all plans and prices →</a></p>
      <small>AI analysis lays out both sides from the data on Tickerwise. It is not financial advice or a recommendation to buy or sell.</small><button type="button">Got it</button></div>`;
    const close = () => m.remove(); m.onclick = e => { if (e.target === m || e.target.tagName === 'BUTTON') close(); };
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    document.body.appendChild(m);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pro] .pro-btn'); if (b) modal(b.closest('[data-pro]').dataset.what || 'This'); });
  function put(where, html, what, pos) { if (!where || $('[data-pro]', where.parentNode)) return; where.insertAdjacentHTML(pos || 'afterend', html); const el = pos === 'beforebegin' ? where.previousElementSibling : where.nextElementSibling; if (el) el.dataset.what = what; }
  function run() {
    try {
      const h = location.hash || '';
      if (/^#\/compare/.test(h)) {
        const T = [...document.querySelectorAll('.cmp-pick [data-rm]')].map(x => x.dataset.rm);
        const nm = T.length > 1 ? T.join(' vs ') : 'these stocks';
        put($('.cmp-pick'), box('Make the Case: ' + nm, 'Get an AI-written matchup of the stocks you picked: where each one is stronger, the biggest risk for each, and what would change the picture.', 'Make the Case'), 'Make the Case');
      } else if (/^#\/stock\//.test(h)) {
        const t = (h.split('/')[2] || '').toUpperCase(), al = [...document.querySelectorAll('.sp-body .card')].find(c => { const h = c.querySelector('h3'); return h && /^Quarterly Results/.test(h.textContent); });
        if (al) put(al, box('Earnings Preview: ' + t, `Before ${t} reports: an AI-written preview of what to watch, what the setup says and where the surprise risk is.`, 'Get the Preview'), 'Earnings Preview', 'beforebegin');
      } else if (/^#\/theme\//.test(h)) {
        const nm = ($('#app h1') || {}).textContent || 'this theme';
        put($('.th-stats'), box('Theme Breakdown: ' + nm, 'An AI-written read on which stocks lead and lag this theme, and why.', 'Break It Down'), 'Theme Breakdown');
      } else if (/^#\/screener/.test(h)) {
        put($('.scr-views'), box('Earnings Preview', 'Before each report: an AI-written preview of what to watch, what the setup says and where the surprise risk is.', 'Get the Preview'), 'Earnings Preview');
      }
    } catch (e) {}
  }
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => { clearTimeout(run.t); run.t = setTimeout(run, 60); }).observe(app, { childList: true, subtree: true });
  window.addEventListener('hashchange', () => setTimeout(run, 120)); run();
})();
