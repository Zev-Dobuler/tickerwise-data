/* Tickerwise app63 (December 15th, 2026, Zev): Interest Rate Sensitivity (#/rate-sensitivity).
   1. Today: 10-year Treasury, S&P 500 forward P/E, earnings yield, the gap between them, Shiller CAPE, real 10-year.
   2. The Rate Slider: a dollar of earnings for 30 years, its value today as bars that shrink as the rate rises; the P/E it justifies.
   3. Why growth stocks feel rates more: justified P/E vs the 10-year for steady, average and fast growers.
   4. History since 1962: S&P 500 P/E and CAPE vs the 10-year (Shiller + FRED), a scatter, and a table by yield range with the next 10 years' real return.
   5. Small to mega caps: why size changes rate risk, with our own stocks' numbers by size.
   6. Test your stocks: any stocks or groups, fair value at any rate, change if rates move 1 point, the rate each price implies, and a chart.
   Data: irs.json (Shiller monthly S&P 500 P/E and CAPE), eps_fy.json (consensus EPS), TW.MK (FRED rates), TW.NX.SPE (FactSet forward P/E). */
(function () {
if (window.TW_APP63) return; window.TW_APP63 = 1;
const ROUTE = 'rate-sensitivity';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const app = document.getElementById('app'); if (!app) return;
const nz = v => v != null && isFinite(v);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cm = (v, d = 0) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const pc = (v, d = 1) => !nz(v) ? '—' : cm(v, d) + '%';
const sg = (v, d = 1) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
const usd = v => !nz(v) ? '—' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const x1 = v => !nz(v) ? '—' : cm(v, 1) + '×';
const RAW = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/';
const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const fdate = s => { const p = String(s || '').split('-'); if (p.length !== 3) return s || ''; const y = +p[0], cur = new Date().getFullYear(); return MO[+p[1] - 1] + ' ' + ord(+p[2]) + (y === cur ? '' : ', ' + y); };
const ym = n => MO[(n % 100) - 1] + ' ' + Math.floor(n / 100);

/* ---------- data ---------- */
let H = null, EPS = null;
const hour = Math.floor(Date.now() / 36e5);
fetch(RAW + 'irs.json?h=' + hour).then(r => r.json()).then(j => { H = j; if (onPage()) { const t = $('#ir-today'); if (t) t.outerHTML = todayCard(); histCard(); capCard(); } }).catch(() => {});
fetch(RAW + 'eps_fy.json?h=' + hour).then(r => r.json()).then(j => { EPS = j; if (onPage()) { capCard(); testCard(); } }).catch(() => {});
const TW = () => window.TW || {};
const MK = () => TW().MK || {};
const latest = k => { const f = (MK().fl || {})[k]; return f && nz(f[1]) ? { v: +f[1], d: f[0] } : null; };
const y10Now = () => { const l = latest('DGS10'); return l ? l.v : 4.5; };
const fmSeries = k => { const D = (MK().fm || {})[k]; if (!D) return []; const st = +D[0], y0 = Math.floor(st / 100), m0 = st % 100 - 1; return D[1].map((v, i) => [(y0 + Math.floor((m0 + i) / 12)) * 100 + ((m0 + i) % 12) + 1, v]).filter(p => nz(p[1])); };
const spe = () => { const s = (TW().NX || {}).SPE; return s && nz(+s.v) ? { v: +s.v, d: s.d } : null; };
const stocks = () => TW().stocks || [];
const BY = () => { const o = {}; stocks().forEach(s => o[s.t] = s); return o; };
const price = t => { try { const s = window.TWX && TWX.pxSeries ? TWX.pxSeries(t) : null; const l = s && s.length ? s[s.length - 1] : null; return l && nz(l.c) ? l.c : null; } catch (e) { return null; } };
const cap = t => { try { const c = window.TWX && TWX.cap ? TWX.cap(t) : null; return c > 0 ? c : null; } catch (e) { return null; } };
const CAPB = [['mega', 'Mega Cap', '$200B+', 2e11, Infinity], ['large', 'Large Cap', '$10B–$200B', 1e10, 2e11], ['mid', 'Mid Cap', '$2B–$10B', 2e9, 1e10], ['small', 'Small Cap', '$300M–$2B', 3e8, 2e9], ['micro', 'Micro Cap', 'Under $300M', 0, 3e8]];
const capK = t => { const c = cap(t); if (!c) return null; const b = CAPB.find(x => c >= x[3] && c < x[4]); return b ? b[0] : null; };

/* ---------- the model ----------
   Required return = 10-year yield + risk premium × adjusted beta (Blume: 0.67β + 0.33).
   Earnings grow at g in year 1, fading in a straight line to the long-run rate gT by year 11, then grow at gT forever.
   Growing companies reinvest part of their earnings: cash to owners = earnings × (1 − growth ÷ 20%), never below 10%. */
const ROE = 0.20, FADE = 10;
const bAdj = b => clamp(0.67 * (nz(b) ? b : 1) + 0.33, 0.6, 2.2);
const payout = g => g <= 0 ? 1 : Math.max(0.1, 1 - g / ROE);
function val(e1, gPct, rPct, gTPct) { const g = gPct / 100, gT = gTPct / 100; let R = rPct / 100; const capped = R < gT + 0.02; if (capped) R = gT + 0.02;
  let e = e1, pv = 0; const yrs = [];
  for (let t = 1; t <= FADE + 1; t++) { const gt = t === 1 ? g : g + (gT - g) * (t - 1) / FADE; if (t > 1) e *= 1 + gt; const c = e * payout(gt), d = c / Math.pow(1 + R, t); pv += d; yrs.push([e, c, d]); }
  const eN = e * (1 + gT), tv = eN * payout(gT) / (R - gT) / Math.pow(1 + R, FADE + 1);
  return { pv, tv, v: pv + tv, yrs, capped, R: R * 100 }; }
/* bar view for the slider: earnings for 30 years, with what each year is worth today */
function bars(gPct, rPct, gTPct) { const g = gPct / 100, gT = gTPct / 100, R = Math.max(rPct / 100, gT + 0.02); let e = 1; const out = [];
  for (let t = 1; t <= 30; t++) { const gt = t === 1 ? g : t <= FADE + 1 ? g + (gT - g) * (t - 1) / FADE : gT; if (t > 1) e *= 1 + gt; out.push({ t, e, c: e * payout(gt), d: e * payout(gt) / Math.pow(1 + R, t) }); }
  return out; }

/* page state */
const S = { y: null, g: 8, erp: 4, gT: 3, hp: 'All', set: 'mega', add: [], sort: { k: 'sens', dir: 'asc' } };
const yNow = () => S.y == null ? Math.round(y10Now() * 100) / 100 : S.y;

/* stock inputs: forward EPS = price ÷ forward P/E; growth = consensus EPS growth per year across the fiscal years analysts cover (capped −5% to 35%), else revenue growth */
function inputs(s) { const p = price(s.t), fpe = s.val && nz(s.val.fpe) && s.val.fpe > 0 ? s.val.fpe : null;
  const rows = EPS && EPS.d && EPS.d[s.t] ? EPS.d[s.t].filter(r => nz(r[1])) : [];
  let g = null, gs = '';
  if (rows.length >= 2 && rows[0][1] > 0 && rows[rows.length - 1][1] > 0) { g = (Math.pow(rows[rows.length - 1][1] / rows[0][1], 1 / (rows.length - 1)) - 1) * 100; gs = 'EPS ' + rows[0][0].replace(/^\w+ /, '') + '–' + rows[rows.length - 1][0].replace(/^\w+ /, ''); }
  else if (nz(s.rg)) { g = s.rg; gs = 'revenue growth'; }
  if (!nz(g)) { g = 5; gs = 'default'; }
  g = clamp(g, -5, 35);
  const loss = !fpe || (rows.length && rows[0][1] <= 0);
  return { p, fpe, e1: p && fpe ? p / fpe : null, g, gs, b: s.beta, ba: bAdj(s.beta), loss, rows }; }
function fair(I, y) { if (!I.e1) return null; return val(I.e1, I.g, y + S.erp * I.ba, S.gT); }
function implied(I) { if (!I.e1 || !I.p) return null; const f = y => fair(I, y).v - I.p; if (f(-1) < 0) return -Infinity; if (f(15) > 0) return Infinity;
  let a = -1, b = 15; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; }
function rowFor(s, y) { const I = inputs(s); if (I.loss || !I.e1) return { s, I, loss: true };
  const F = fair(I, y), up = fair(I, y + 1), dn = fair(I, Math.max(0, y - 1)), iy = implied(I);
  return { s, I, F, fv: F.v, vs: (F.v / I.p - 1) * 100, sens: (up.v / F.v - 1) * 100, sensDn: (dn.v / F.v - 1) * 100, iy, cush: nz(iy) ? iy - y10Now() : iy, r: y + S.erp * I.ba }; }

/* ---------- CSS ---------- */
const CSS = `.ir .card{overflow:hidden}.ir p.ir-note{color:#64748B;font-size:13px;line-height:1.55;margin:10px 0 0}.ir p.ir-lead{color:#334155;font-size:15px;line-height:1.6;margin:0 0 14px;max-width:880px}
.ir-k{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.ir-kb{border:1.5px solid #E2E8F0;border-radius:14px;padding:12px 14px;min-width:0;background:#fff}.ir-kb span{display:block;font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B}.ir-kb b{display:block;font:800 24px Inter,sans-serif;color:#0B1B3F;margin:4px 0 2px;white-space:nowrap}.ir-kb small{display:block;color:#64748B;font-size:12px;line-height:1.35;overflow-wrap:break-word}
.ir-kb.hl{background:linear-gradient(135deg,#EEF2FF,#F5F3FF);border-color:#C7D2FE}
.ir-read{margin:14px 0 0;padding:12px 14px;border-radius:12px;background:#F8FAFC;border:1.5px solid #E2E8F0;color:#334155;font-size:14px;line-height:1.55}.ir-read b{color:#0B1B3F}
.ir-ctl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 22px;margin:0 0 16px}.ir-sl{min-width:0}.ir-sl label{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font:700 13px Inter,sans-serif;color:#334155;margin:0 0 6px}.ir-sl label b{font:800 18px Inter,sans-serif;color:#2F6BFF;white-space:nowrap}.ir-sl small{display:block;color:#94A3B8;font-size:12px;margin-top:3px}
.ir input[type=range]{width:100%;accent-color:#2F6BFF;cursor:pointer;height:28px}
.ir-big.ir-rate label b{color:#7C3AED}.ir-big input[type=range]{accent-color:#7C3AED}
.ir-out{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 14px}.ir-ob{border-radius:14px;padding:12px 14px;background:#0B1B3F;color:#fff;min-width:0}.ir-ob span{display:block;font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#A5B4FC}.ir-ob b{display:block;font:800 26px Inter,sans-serif;margin:4px 0 0;white-space:nowrap}.ir-ob small{display:block;color:#CBD5E1;font-size:12px;margin-top:2px;overflow-wrap:break-word}
.ir-ob .up{color:#4ADE80}.ir-ob .dn{color:#FCA5A5}
.ir-bars{position:relative;height:230px;display:flex;align-items:flex-end;gap:3px;padding:10px 0 0;border-bottom:1.5px solid #CBD5E1}.ir-bar{flex:1 1 0;position:relative;height:100%;display:flex;align-items:flex-end;min-width:0;cursor:pointer}
.ir-bar i{position:absolute;left:0;right:0;bottom:0;border-radius:4px 4px 0 0;background:#E2E8F0;transition:height .35s ease}.ir-bar em{position:absolute;left:0;right:0;bottom:0;border-radius:4px 4px 0 0;background:linear-gradient(180deg,#7C4DFF,#2F6BFF);transition:height .35s ease}
.ir-bar:hover em{background:linear-gradient(180deg,#F59E0B,#EA580C)}
.ir-bx{display:flex;justify-content:space-between;color:#94A3B8;font:600 11px Inter,sans-serif;margin-top:4px}
.ir-lg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 0;font-size:12.5px;color:#475569}.ir-lg i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px}
.ir-seg{display:inline-flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.ir-seg button,.ir-chip{height:34px;padding:0 13px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;font:700 13px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.ir-seg button.on,.ir-chip.on{background:linear-gradient(90deg,#2F6BFF,#7C4DFF);border-color:transparent;color:#fff}
.ir-chart{position:relative;width:100%;min-width:0}.ir-chart svg{display:block;width:100%;overflow:visible}.ir-chart text{font-family:Inter,sans-serif}
#ir-tip{position:fixed;z-index:9999;pointer-events:none;background:#0B1B3F;color:#fff;border-radius:10px;padding:8px 11px;font:500 12.5px/1.5 Inter,sans-serif;box-shadow:0 10px 26px rgba(15,23,42,.3);display:none;max-width:260px}#ir-tip b{font-weight:800}#ir-tip i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}
.ir-2{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px;align-items:start}
.ir-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}table.ir-t{width:100%;border-collapse:collapse;font-size:13.5px}table.ir-t th{font:700 12px Inter,sans-serif;color:#475569;text-align:center;vertical-align:middle;padding:9px 8px;border-bottom:1.5px solid #E2E8F0;background:#F8FAFC;line-height:1.25}table.ir-t td{text-align:center;vertical-align:middle;padding:9px 8px;border-bottom:1px solid #EEF2F7;white-space:nowrap}table.ir-t td.l,table.ir-t th.l{text-align:left}table.ir-t.wr td{white-space:normal}
table.ir-t th[data-irs]{cursor:pointer;user-select:none}table.ir-t th[data-irs]:hover{color:#2F6BFF}table.ir-t th .ar{color:#2F6BFF;margin-left:3px}
table.ir-t tr.now td{background:#FEF9C3;font-weight:800}table.ir-t tr:hover td{background:#F8FAFC}table.ir-t tr.now:hover td{background:#FEF08A}
.ir-up{color:#16A34A;font-weight:700}.ir-dn{color:#DC2626;font-weight:700}.ir-mu{color:#94A3B8}
.ir-st{display:flex;align-items:center;gap:9px;min-width:0;text-decoration:none;color:inherit}.ir-st b{color:#0B1B3F;font-weight:800}.ir-st span.nm{color:#64748B;font-size:12.5px;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ir-lgo{flex:none;width:30px;height:30px;border-radius:9px;overflow:hidden;display:grid;place-items:center;color:#fff;font:800 10px Inter,sans-serif;background:linear-gradient(135deg,#2F6BFF,#00B3C7)}.ir-lgo img{width:100%;height:100%;object-fit:contain;background:#fff}
.ir-caps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:0 0 16px}.ir-cap{border:1.5px solid #E2E8F0;border-radius:14px;padding:12px 13px;min-width:0}.ir-cap h4{margin:0;font:800 15px Inter,sans-serif;color:#0B1B3F}.ir-cap .sz{font:700 12px Inter,sans-serif;color:#64748B;margin:2px 0 8px}.ir-cap .mt{height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden;margin:0 0 8px}.ir-cap .mt i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#22C55E,#F59E0B,#EF4444)}.ir-cap p{margin:0;color:#475569;font-size:13px;line-height:1.5}.ir-cap .lv{font:800 12px Inter,sans-serif;margin:0 0 6px}
.ir-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 0}.ir-fact{border-radius:14px;padding:12px 14px;background:#FFF7ED;border:1.5px solid #FED7AA;min-width:0}.ir-fact b{display:block;font:800 22px Inter,sans-serif;color:#C2410C}.ir-fact span{display:block;color:#7C2D12;font-size:13px;line-height:1.45}.ir-fact a{color:#9A3412;font-size:11.5px}
.ir-pick{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.ir-add{position:relative}.ir-add input{height:36px;width:220px;max-width:100%;border:1.5px solid #E2E8F0;border-radius:999px;padding:0 14px;font:600 13.5px Inter,sans-serif;box-sizing:border-box}.ir-add input:focus{outline:none;border-color:#2F6BFF}
.ir-sug{position:absolute;z-index:70;top:calc(100% + 4px);left:0;min-width:240px;background:#fff;border:1.5px solid #E2E8F0;border-radius:12px;box-shadow:0 12px 30px rgba(15,23,42,.14);padding:4px;max-height:280px;overflow:auto}.ir-sug button{display:flex;gap:8px;width:100%;text-align:left;border:0;background:none;padding:8px 10px;border-radius:8px;cursor:pointer;font:600 13px Inter,sans-serif;color:#334155}.ir-sug button:hover,.ir-sug button.on{background:#EEF2FF}.ir-sug button b{color:#0B1B3F;min-width:52px}
.ir-tag{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 6px 0 11px;border-radius:999px;background:#EEF2FF;color:#3730A3;font:700 12.5px Inter,sans-serif}.ir-tag button{border:0;background:#C7D2FE;color:#3730A3;width:20px;height:20px;border-radius:50%;cursor:pointer;font:800 12px Inter,sans-serif;line-height:1}
.ir-badge{display:inline-block;padding:2px 8px;border-radius:999px;font:700 11.5px Inter,sans-serif}.ir-badge.lo{background:#DCFCE7;color:#166534}.ir-badge.md{background:#FEF3C7;color:#92400E}.ir-badge.hi{background:#FEE2E2;color:#991B1B}
.ir-how{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 22px}.ir-how h4{margin:0 0 4px;font:800 14px Inter,sans-serif;color:#0B1B3F}.ir-how p{margin:0;color:#475569;font-size:13.5px;line-height:1.55}
.ir-warn{margin:8px 0 0;color:#B45309;font:600 12.5px Inter,sans-serif}
@media(max-width:1100px){.ir-k{grid-template-columns:repeat(3,minmax(0,1fr))}.ir-caps{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:860px){.ir-2{grid-template-columns:minmax(0,1fr)}.ir-out{grid-template-columns:repeat(2,minmax(0,1fr))}.ir-ctl{grid-template-columns:minmax(0,1fr)}.ir-facts{grid-template-columns:minmax(0,1fr)}.ir-how{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.ir-k{grid-template-columns:repeat(2,minmax(0,1fr))}.ir-kb b{font-size:20px}.ir-ob b{font-size:21px}.ir-caps{grid-template-columns:repeat(2,minmax(0,1fr))}.ir-bars{height:180px;gap:2px}.ir-bx span:nth-child(even){display:none}
.ir-seg{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ir-seg::-webkit-scrollbar{display:none}.ir-seg button{flex:none}.ir-st span.nm{display:none}.ir-add input{width:100%}.ir-add{flex:1 1 100%}table.ir-t{font-size:12.5px}table.ir-t th,table.ir-t td{padding:8px 6px}}`;
const css = () => { if (!$('#ir-css')) { const s = document.createElement('style'); s.id = 'ir-css'; s.textContent = CSS; document.head.appendChild(s); } };
const card = (id, title, sub, body) => `<div class="card" id="${id}"><div class="card-h"><h3>${title}</h3><span>${sub}</span></div>${body}</div>`;
const logo = s => `<span class="ir-lgo"><img alt="" src="https://financialmodelingprep.com/image-stock/${esc(s.t)}.png" onerror="this.remove()">${esc(s.t.slice(0, 4))}</span>`;
const stk = s => `<a class="ir-st" href="#/stock/${esc(s.t)}">${logo(s)}<b>${esc(s.t)}</b><span class="nm">${esc(s.n || '')}</span></a>`;

/* ---------- SVG charts (hover tip sits left of the mouse on the right half; Zev, Dec 12, 2026) ---------- */
const tip = () => { let t = $('#ir-tip'); if (!t) { t = document.createElement('div'); t.id = 'ir-tip'; document.body.appendChild(t); } return t; };
const showTip = (e, html) => { const t = tip(); t.innerHTML = html; t.style.display = 'block'; const w = t.offsetWidth, h = t.offsetHeight, X = e.clientX, Y = e.clientY;
  let L = X > innerWidth / 2 ? X - w - 14 : X + 14; L = clamp(L, 6, innerWidth - w - 6); t.style.left = L + 'px'; t.style.top = clamp(Y - h - 12, 6, innerHeight - h - 6) + 'px'; };
const hideTip = () => { const t = $('#ir-tip'); if (t) t.style.display = 'none'; };
const ticks = (a, b, n) => { const span = b - a || 1, step0 = span / n, p = Math.pow(10, Math.floor(Math.log10(step0))), m = step0 / p, step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; const out = []; for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(6)); return out; };
/* line chart: S = [{n, c, pts:[[x, y]], ax:'l'|'r', dash}], o = {xl: x→label, yl, yr, h, xs: x→tip label, mark:{x, label}, refs:[{v, c, l}]} */
function lineChart(el, S, o) { if (!el) return; const W = Math.max(280, el.clientWidth || 700), Hh = o.h || 300, sm = W < 520, P = { l: sm ? 36 : 46, r: S.some(s => s.ax === 'r') ? (sm ? 36 : 46) : 14, t: 12, b: 28 };
  const xs = S.flatMap(s => s.pts.map(p => p[0])), x0 = Math.min(...xs), x1v = Math.max(...xs);
  const rng = ax => { const v = S.filter(s => (s.ax || 'l') === ax).flatMap(s => s.pts.map(p => p[1])).concat(ax === 'l' ? (o.refs || []).map(r => r.v) : []); if (!v.length) return null; let a = Math.min(...v), b = Math.max(...v); if (o.zero && ax === 'l') a = Math.min(0, a); const pad = (b - a) * 0.08 || 1; return [o.zero ? a : a - pad, b + pad]; };
  const RL = rng('l'), RR = rng('r');
  const X = x => P.l + (x - x0) / (x1v - x0 || 1) * (W - P.l - P.r), Y = (v, ax) => { const R = ax === 'r' ? RR : RL; return P.t + (1 - (v - R[0]) / (R[1] - R[0] || 1)) * (Hh - P.t - P.b); };
  let g = '';
  ticks(RL[0], RL[1], 5).forEach(v => { const y = Y(v, 'l'); g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}" stroke="#EEF2F7"/><text x="${P.l - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${o.yl ? o.yl(v) : v}</text>`; });
  if (RR) ticks(RR[0], RR[1], 5).forEach(v => { const y = Y(v, 'r'); g += `<text x="${W - P.r + 6}" y="${y + 4}" font-size="11" fill="#94A3B8">${o.yr ? o.yr(v) : v}</text>`; });
  const xt = o.xticks || ticks(x0, x1v, sm ? 4 : 7); xt.forEach(v => { const x = X(v); if (x < P.l - 1 || x > W - P.r + 1) return; g += `<text x="${x}" y="${Hh - 8}" text-anchor="middle" font-size="11" fill="#94A3B8">${o.xl ? o.xl(v) : v}</text>`; });
  (o.refs || []).forEach(r => { const y = Y(r.v, 'l'); g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}" stroke="${r.c}" stroke-dasharray="5 4" stroke-width="1.5"/>${r.l ? `<text x="${W - P.r - 4}" y="${y - 5}" text-anchor="end" font-size="11" font-weight="700" fill="${r.c}">${esc(r.l)}</text>` : ''}`; });
  S.forEach(s => { const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1], s.ax).toFixed(1)).join(''); g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.2}" ${s.dash ? 'stroke-dasharray="6 4"' : ''} stroke-linejoin="round"/>`; });
  if (o.mark) { const x = X(o.mark.x); g += `<line x1="${x}" x2="${x}" y1="${P.t}" y2="${Hh - P.b}" stroke="#7C3AED" stroke-width="1.5" stroke-dasharray="3 3"/>`; S.forEach(s => { const p = near(s.pts, o.mark.x); if (p) g += `<circle cx="${X(p[0])}" cy="${Y(p[1], s.ax)}" r="5" fill="${s.c}" stroke="#fff" stroke-width="2"/>`; }); if (o.mark.label) g += `<text x="${Math.min(x + 6, W - P.r - 60)}" y="${P.t + 12}" font-size="11" font-weight="800" fill="#7C3AED">${esc(o.mark.label)}</text>`; }
  g += `<line class="ir-hl" x1="0" x2="0" y1="${P.t}" y2="${Hh - P.b}" stroke="#94A3B8" stroke-width="1" style="display:none"/><rect class="ir-hit" x="${P.l}" y="${P.t}" width="${W - P.l - P.r}" height="${Hh - P.t - P.b}" fill="transparent" style="cursor:crosshair"/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" height="${Hh}">${g}</svg>`;
  const svg = el.firstChild, hl = $('.ir-hl', svg), hit = $('.ir-hit', svg);
  const mv = e => { const pt = e.touches ? e.touches[0] : e, r = svg.getBoundingClientRect(), xv = x0 + (pt.clientX - r.left - P.l) / (W - P.l - P.r) * (x1v - x0); const lines = S.map(s => { const p = near(s.pts, xv); return p ? { s, p } : null; }).filter(Boolean); if (!lines.length) return;
    const xx = X(lines[0].p[0]); hl.setAttribute('x1', xx); hl.setAttribute('x2', xx); hl.style.display = '';
    showTip(pt, `<b>${o.xs ? o.xs(lines[0].p[0]) : lines[0].p[0]}</b><br>` + lines.map(l => `<i style="background:${l.s.c}"></i>${esc(l.s.n)}: <b>${l.s.f ? l.s.f(l.p[1]) : cm(l.p[1], 1)}</b>`).join('<br>')); };
  hit.addEventListener('mousemove', mv); hit.addEventListener('touchmove', mv, { passive: true }); hit.addEventListener('touchstart', mv, { passive: true });
  const out = () => { hl.style.display = 'none'; hideTip(); }; hit.addEventListener('mouseleave', out); hit.addEventListener('touchend', () => setTimeout(out, 1500)); }
const near = (pts, x) => { if (!pts.length) return null; let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m][0] < x) lo = m; else hi = m; } return Math.abs(pts[lo][0] - x) <= Math.abs(pts[hi][0] - x) ? pts[lo] : pts[hi]; };
/* scatter: pts [{x, y, c, n}] */
function scatter(el, pts, o) { if (!el) return; const W = Math.max(280, el.clientWidth || 600), Hh = o.h || 300, sm = W < 520, P = { l: sm ? 34 : 44, r: 12, t: 12, b: 32 };
  const xa = [0, Math.ceil(Math.max(...pts.map(p => p.x)))], yv = pts.map(p => p.y), ya = [0, Math.ceil(Math.max(...yv) / 5) * 5];
  const X = x => P.l + (x - xa[0]) / (xa[1] - xa[0]) * (W - P.l - P.r), Y = y => P.t + (1 - (y - ya[0]) / (ya[1] - ya[0])) * (Hh - P.t - P.b);
  let g = ''; ticks(ya[0], ya[1], 5).forEach(v => { g += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#EEF2F7"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${v}</text>`; });
  ticks(xa[0], xa[1], sm ? 4 : 8).forEach(v => { g += `<text x="${X(v)}" y="${Hh - 12}" text-anchor="middle" font-size="11" fill="#94A3B8">${v}%</text>`; });
  g += `<text x="${(W + P.l) / 2}" y="${Hh}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748B">10-Year Treasury Yield</text>`;
  pts.forEach((p, i) => { g += `<circle data-i="${i}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.big ? 8 : 3.2}" fill="${p.c}" fill-opacity="${p.big ? 1 : .55}" ${p.big ? 'stroke="#0B1B3F" stroke-width="2.5"' : ''} style="cursor:pointer"/>`; });
  el.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" height="${Hh}">${g}</svg>`;
  const svg = el.firstChild; const mv = e => { const c = e.target.closest && e.target.closest('circle'); if (!c) { hideTip(); return; } const p = pts[+c.dataset.i]; showTip(e.touches ? e.touches[0] : e, p.tip); };
  svg.addEventListener('mousemove', mv); svg.addEventListener('mouseleave', hideTip); svg.addEventListener('touchstart', mv, { passive: true }); }

/* ---------- 1. Today ---------- */
function todayCard() { const y = latest('DGS10'), r = latest('DFII10'), p = spe(), ey = p ? 100 / p.v : null, gap = nz(ey) && y ? ey - y.v : null;
  const capeL = H ? H.d.filter(d => nz(d[2])).slice(-1)[0] : null;
  const k = (l, v, s, hl) => `<div class="ir-kb${hl ? ' hl' : ''}"><span>${l}</span><b>${v}</b><small>${s}</small></div>`;
  const read = !nz(gap) ? '' : gap < 0 ? `Stocks earn <b>${pc(ey)}</b> on their price (1 ÷ forward P/E) while a 10-year Treasury pays <b>${pc(y.v, 2)}</b>, with no risk. The gap is <b class="ir-dn">${sg(gap, 1)}</b>: investors are accepting less than a bond pays today because they expect earnings to grow. From 1980 to 2002 the gap was negative almost every month; from 2002 to 2022 it was positive about 85% of the time (Shiller data, trailing earnings).`
    : `Stocks earn <b>${pc(ey)}</b> on their price (1 ÷ forward P/E) while a 10-year Treasury pays <b>${pc(y.v, 2)}</b>. The gap is <b class="ir-up">${sg(gap, 1)}</b>: the extra yield investors get for owning stocks instead of bonds.`;
  return card('ir-today', 'Rates And Valuations Today', y ? 'as of ' + fdate(y.d) : '', `<div class="ir-k">${k('10-Year Treasury', y ? pc(y.v, 2) : '—', 'the rate every stock is measured against', true)}${k('S&P 500 Forward P/E', p ? x1(p.v) : '—', p ? 'Analyst estimates, ' + fdate(p.d) : 'Analyst estimates')}${k('Earnings Yield', pc(ey), '1 ÷ forward P/E')}${k('Stocks Minus Bonds', nz(gap) ? sg(gap, 1) : '—', 'earnings yield minus the 10-year', true)}${k('Shiller CAPE', capeL ? x1(capeL[2]) : '…', capeL ? 'price ÷ 10-year average earnings, ' + ym(capeL[0]) : 'loading')}${k('Real 10-Year Yield', r ? pc(r.v, 2) : '—', 'after inflation (TIPS)')}</div>${read ? `<div class="ir-read">${read}</div>` : ''}`); }

/* ---------- 2. The Rate Slider ---------- */
const slider = (id, lab, v, min, max, step, fmt, note, cls) => `<div class="ir-sl ${cls || ''}"><label for="${id}">${lab} <b id="${id}-v">${fmt(v)}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><small>${note}</small></div>`;
function calcCard() { const y = yNow();
  return card('ir-calc', 'The Rate Slider: What Future Earnings Are Worth Today', 'drag the 10-year yield and watch every year of earnings shrink or grow',
    `<p class="ir-lead">A stock is a claim on every dollar a company will earn, for decades. A dollar earned 20 years from now is worth less than a dollar today, and <b>the higher interest rates are, the less it is worth</b>, because you could put today's money in a Treasury and let it compound instead. Each bar below is one year of the cash a company pays its owners; the colored part is what that year is worth to you today.</p>
    <div class="ir-ctl">${slider('ir-y', '10-Year Treasury Yield', y, 0, 10, 0.01, v => pc(+v, 2), 'today: ' + pc(y10Now(), 2), 'ir-big ir-rate')}${slider('ir-g', 'Earnings Growth Next Year', S.g, 0, 30, 1, v => pc(+v, 0), 'fades to the long-run rate over 10 years')}${slider('ir-erp', 'Extra Return For Stock Risk', S.erp, 2, 7, 0.25, v => pc(+v, 2), 'the risk premium; history: about 3% to 6%')}</div>
    <div class="ir-out" id="ir-cout"></div><div class="ir-bars" id="ir-bars"></div><div class="ir-bx" id="ir-bx"></div>
    <div class="ir-lg"><span><i style="background:#E2E8F0"></i>Cash paid to owners that year (from $100 of earnings in Year 1)</span><span><i style="background:linear-gradient(180deg,#7C4DFF,#2F6BFF)"></i>What it is worth today</span><span>Hover or tap a bar for the numbers</span></div><div id="ir-cwarn"></div>`); }
function calcPaint() { const box = $('#ir-cout'); if (!box) return; const y = yNow(), r = y + S.erp, base = val(1, S.g, y10Now() + S.erp, S.gT), V = val(1, S.g, r, S.gT), up = val(1, S.g, r + 1, S.gT);
  const B = bars(S.g, r, S.gT), mx = Math.max(...B.map(b => b.c)), d20 = B[19].d / B[19].c * 100, chg = (V.v / base.v - 1) * 100;
  box.innerHTML = `<div class="ir-ob"><span>Fair P/E At This Rate</span><b>${x1(V.v)}</b><small>required return ${pc(V.R, 2)}</small></div><div class="ir-ob"><span>Vs Today's Rate</span><b class="${chg > 0.05 ? 'up' : chg < -0.05 ? 'dn' : ''}">${Math.abs(chg) < 0.05 ? '0.0%' : sg(chg)}</b><small>same company, same profits</small></div><div class="ir-ob"><span>If Rates Rise 1 Point</span><b class="dn">${sg((up.v / V.v - 1) * 100)}</b><small>from ${pc(y, 2)} to ${pc(y + 1, 2)}</small></div><div class="ir-ob"><span>$100 Earned In Year 20</span><b>${usd(d20)}</b><small>is worth this today</small></div>`;
  $('#ir-bars').innerHTML = B.map(b => `<div class="ir-bar" data-t="${b.t}"><i style="height:${(b.c / mx * 100).toFixed(1)}%"></i><em style="height:${(b.d / mx * 100).toFixed(1)}%"></em></div>`).join('');
  $('#ir-bx').innerHTML = [1, 5, 10, 15, 20, 25, 30].map(t => `<span>Year ${t}</span>`).join('');
  const share = V.tv / V.v * 100; $('#ir-cwarn').innerHTML = `<p class="ir-note">At this rate, <b>${pc(share, 0)}</b> of the company's value comes from earnings after year 11. That far-off slice is the part that swings most when rates move, which is why companies whose profits are mostly in the future get hit hardest when rates rise.${V.capped ? ' <span class="ir-warn">At very low rates the model keeps the required return at least 2 points above long-run growth, or the math breaks.</span>' : ''}</p>`;
  const bb = $('#ir-bars'); bb.onmousemove = bb.ontouchstart = e => { const pt = e.touches ? e.touches[0] : e, el = (document.elementFromPoint(pt.clientX, pt.clientY) || {}).closest ? document.elementFromPoint(pt.clientX, pt.clientY).closest('.ir-bar') : null; if (!el) return; const b = B[+el.dataset.t - 1];
    showTip(pt, `<b>Year ${b.t}</b><br>Earnings: <b>${usd(b.e * 100)}</b><br>Paid to owners: <b>${usd(b.c * 100)}</b><br>Worth today: <b>${usd(b.d * 100)}</b>`); };
  bb.onmouseleave = hideTip; }

/* ---------- 3. Why growth stocks feel rates more ---------- */
const PROF = [['Steady Grower', 3, '#16A34A', 'e.g. a utility or consumer staple'], ['Average Company', 8, '#2F6BFF', 'about the S&P 500'], ['Fast Grower', 20, '#7C3AED', 'e.g. a young tech leader'], ['Hyper Grower', 30, '#DB2777', 'priced on profits years away']];
function growCard() { return card('ir-grow', 'Why Growth Stocks Feel Rates More', 'the P/E each kind of company deserves at every 10-year yield',
  `<div class="ir-2"><div><div class="ir-chart" id="ir-gc"></div><div class="ir-lg">${PROF.map(p => `<span><i style="background:${p[2]}"></i>${p[0]} (${p[1]}% growth)</span>`).join('')}</div></div><div><div class="ir-tw" id="ir-gt"></div>
  <p class="ir-note">Like a 30-year bond against a 2-year note, a company whose profits arrive later has a longer <b>duration</b>: more of its value sits in distant years, so each move in rates changes its value more. Fast growers deserve higher P/Es at any rate, but they also lose the most when rates climb and gain the most when they fall. This is why the Nasdaq usually moves more than the Dow on Fed days.</p></div></div>`); }
function growPaint() { const el = $('#ir-gc'); if (!el) return; const y = yNow(), xs = []; for (let v = 1; v <= 10.001; v += 0.25) xs.push(+v.toFixed(2));
  lineChart(el, PROF.map(p => ({ n: p[0], c: p[2], pts: xs.map(x => [x, val(1, p[1], x + S.erp, S.gT).v]), f: v => x1(v) })), { h: 300, yl: v => v + '×', xl: v => v + '%', xs: v => '10-year at ' + pc(v, 2), mark: { x: y, label: 'You: ' + pc(y, 2) } });
  $('#ir-gt').innerHTML = `<table class="ir-t"><thead><tr><th class="l">Company</th><th>Fair P/E At ${pc(y, 2)}</th><th>If Rates +1 Point</th><th>If Rates −1 Point</th></tr></thead><tbody>${PROF.map(p => { const v = val(1, p[1], y + S.erp, S.gT).v, u = val(1, p[1], y + 1 + S.erp, S.gT).v, d = val(1, p[1], Math.max(0, y - 1) + S.erp, S.gT).v;
    return `<tr><td class="l"><b style="color:${p[2]}">${p[0]}</b><br><span class="ir-mu" style="font-size:12px">${p[1]}% growth, ${p[3]}</span></td><td><b>${x1(v)}</b></td><td class="ir-dn">${sg((u / v - 1) * 100)}</td><td class="ir-up">${sg((d / v - 1) * 100)}</td></tr>`; }).join('')}</tbody></table>`; }

/* ---------- 4. History ---------- */
const HP = [['All', 1962], ['Since 1980', 1980], ['Since 2000', 2000], ['Since 2010', 2010]];
const BK = [[0, 2, 'Under 2%'], [2, 3, '2% to 3%'], [3, 4, '3% to 4%'], [4, 5, '4% to 5%'], [5, 6, '5% to 6%'], [6, 8, '6% to 8%'], [8, 99, '8% and up']];
const DEC = { 1960: '#94A3B8', 1970: '#F59E0B', 1980: '#EF4444', 1990: '#8B5CF6', 2000: '#06B6D4', 2010: '#22C55E', 2020: '#2F6BFF' };
function histCard() { const box = $('#ir-hist'); if (!box) return; if (!H) { box.innerHTML = '<p class="ir-note">Loading history…</p>'; return; }
  const yld = {}; fmSeries('DGS10').forEach(p => yld[p[0]] = p[1]);
  const D = H.d.map(d => ({ m: d[0], pe: d[1], cape: d[2], y: nz(yld[d[0]]) ? yld[d[0]] : d[3], f: d[4] }));
  const from = (HP.find(h => h[0] === S.hp) || HP[0])[1] * 100, V = D.filter(d => d.m >= from), xv = d => Math.floor(d.m / 100) + ((d.m % 100) - 1) / 12;
  const yNowV = y10Now(), bn = BK.find(b => yNowV >= b[0] && yNowV < b[1]);
  const med = L => { const s = L.filter(nz).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; }, avg = L => { const s = L.filter(nz); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : null; };
  const rows = BK.map(b => { const s = D.filter(d => nz(d.y) && d.y >= b[0] && d.y < b[1]); return { b, n: s.length, pe: med(s.map(d => d.pe != null && d.pe < 60 ? d.pe : null)), cape: med(s.map(d => d.cape)), f: avg(s.map(d => d.f)), fn: s.filter(d => nz(d.f)).length }; });
  const lastPE = D.filter(d => nz(d.pe)).slice(-1)[0], lastC = D.filter(d => nz(d.cape)).slice(-1)[0];
  box.innerHTML = `<div class="card-h"><h3>Stock Valuations Vs Interest Rates Since 1962</h3><span>S&amp;P 500 P/E and Shiller CAPE against the 10-year Treasury, monthly</span></div>
    <p class="ir-lead">Rates are the gravity of valuations, and the pull is strongest at the extremes. Whenever the 10-year was above 6% (the inflation years of the 1970s and early 1980s), P/Es were crushed toward single digits. Below about 6%, P/Es ranged widely, from the cheap years after 2008 to the late-1990s and 2020s peaks: there, profit growth and investor mood mattered more than the exact rate. And the best 10 years to own stocks started when yields were highest and P/Es lowest.</p>
    <div class="ir-seg" role="group" aria-label="Period">${HP.map(h => `<button type="button" data-irhp="${h[0]}" class="${S.hp === h[0] ? 'on' : ''}">${h[0]}</button>`).join('')}</div>
    <div class="ir-chart" id="ir-hc"></div><div class="ir-lg"><span><i style="background:#2F6BFF"></i>S&amp;P 500 P/E (trailing 12 months, left)</span><span><i style="background:#94A3B8"></i>Shiller CAPE (left)</span><span><i style="background:#EA580C"></i>10-Year Treasury yield (right)</span></div>
    <div class="ir-2" style="margin-top:18px"><div><h4 style="margin:0 0 8px;font:800 15px Inter,sans-serif;color:#0B1B3F">Every Month Since 1962: P/E Vs The 10-Year</h4><div class="ir-chart" id="ir-sc"></div><div class="ir-lg">${Object.entries(DEC).map(([d, c]) => `<span><i style="background:${c}"></i>${d}s</span>`).join('')}<span><i style="background:#0B1B3F;border-radius:50%"></i>Latest</span></div></div>
    <div><h4 style="margin:0 0 8px;font:800 15px Inter,sans-serif;color:#0B1B3F">What Valuations Looked Like At Each Rate, And What Came Next</h4><div class="ir-tw"><table class="ir-t wr"><thead><tr><th class="l">10-Year Yield</th><th>Months</th><th>Typical P/E</th><th>Typical CAPE</th><th>Next 10 Years, Real Return Per Year</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.b === bn ? 'now' : ''}"><td class="l">${r.b[2]}${r.b === bn ? ' ← today' : ''}</td><td>${cm(r.n)}</td><td>${x1(r.pe)}</td><td>${x1(r.cape)}</td><td class="${nz(r.f) ? r.f >= 6 ? 'ir-up' : r.f < 3 ? 'ir-dn' : '' : ''}">${nz(r.f) ? sg(r.f) : '—'}${r.fn && r.fn < r.n ? `<br><span class="ir-mu" style="font-size:11px">${cm(r.fn)} months with 10 years of data</span>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="ir-note">Typical = the median month. Real return = S&amp;P 500 with dividends reinvested, after inflation, for the 10 years after each month. Today's yield range is highlighted. Latest P/E: ${lastPE ? x1(lastPE.pe) + ' (' + ym(lastPE.m) + ')' : '—'}; latest CAPE: ${lastC ? x1(lastC.cape) + ' (' + ym(lastC.m) + ')' : '—'}.</p></div></div>
    <p class="ir-note">Sources: S&amp;P 500 P/E, CAPE and real returns from long-run monthly market data; 10-year Treasury yields from the Federal Reserve. P/Es above 60 (early 2009, when earnings collapsed) are left out of the medians.</p>`;
  lineChart($('#ir-hc'), [{ n: 'S&P 500 P/E', c: '#2F6BFF', pts: V.filter(d => nz(d.pe) && d.pe < 60).map(d => [xv(d), d.pe]), f: v => x1(v) }, { n: 'Shiller CAPE', c: '#94A3B8', pts: V.filter(d => nz(d.cape)).map(d => [xv(d), d.cape]), f: v => x1(v) }, { n: '10-Year Treasury', c: '#EA580C', ax: 'r', pts: V.filter(d => nz(d.y)).map(d => [xv(d), d.y]), f: v => pc(v, 2) }],
    { h: 320, yl: v => v + '×', yr: v => v + '%', xl: v => Math.round(v), xs: v => MO[Math.round((v % 1) * 12) % 12] + ' ' + Math.floor(v + 1e-6) });
  const P = D.filter(d => nz(d.pe) && d.pe < 60 && nz(d.y)).map(d => { const dec = Math.floor(Math.floor(d.m / 100) / 10) * 10; return { x: d.y, y: d.pe, c: DEC[dec] || '#94A3B8', tip: `<b>${ym(d.m)}</b><br>10-year: <b>${pc(d.y, 2)}</b><br>P/E: <b>${x1(d.pe)}</b>${nz(d.f) ? '<br>Next 10 years: <b>' + sg(d.f) + '</b> a year after inflation' : ''}` }; });
  if (P.length) { const L = P[P.length - 1]; L.big = true; L.c = '#0B1B3F'; P.push(P.splice(P.length - 1, 1)[0]); }
  scatter($('#ir-sc'), P, { h: 300 }); }

/* ---------- 5. Small to mega caps ---------- */
const CAPTXT = [['mega', 18, 'Lowest', 'Piles of cash and fixed-rate bonds locked in years ago; many earn more interest on their cash than they pay on debt. The risk is valuation: the biggest growth names trade on profits far in the future, so their P/Es still shrink when rates climb.'],
  ['large', 38, 'Low To Medium', 'Mostly fixed-rate bonds and steady profits. Rate moves hit through valuation more than through interest costs. Banks and insurers can even benefit from higher rates.'],
  ['mid', 58, 'Medium', 'More bank loans and shorter-term debt than the giants, and more need to borrow to grow. Rate cuts help them faster; hikes reach their interest bills sooner.'],
  ['small', 78, 'High', 'About a third of small-cap debt floats with short-term rates, and around 40% of Russell 2000 companies lose money, so many must borrow or sell shares to keep going. Rate hikes raise their costs within months.'],
  ['micro', 94, 'Highest', 'Often unprofitable and living on new money from investors. When rates rise, money for speculative companies dries up first, and dilution (new shares) is common.']];
function capCard() { const box = $('#ir-cap'); if (!box) return; const y = yNow();
  const by = {}; CAPB.forEach(b => by[b[0]] = []); stocks().forEach(s => { const k = capK(s.t); if (k) by[k].push(s); });
  const med = L => { const s = L.filter(nz).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
  const stat = CAPB.map(b => { const L = by[b[0]], R = L.map(s => rowFor(s, y)); const ok = R.filter(r => !r.loss); return { b, n: L.length, pe: med(L.map(s => (s.val || {}).pe)), fpe: med(L.map(s => s.val && s.val.fpe > 0 ? s.val.fpe : null)), loss: L.length ? R.filter(r => r.loss).length / L.length * 100 : null, beta: med(L.map(s => s.beta)), sens: med(ok.map(r => r.sens)), cush: med(ok.map(r => nz(r.cush) ? r.cush : null)) }; });
  box.innerHTML = `<div class="card-h"><h3>Small To Mega Caps: Who Feels Rates Most</h3><span>why company size changes interest rate risk</span></div>
    <p class="ir-lead">Rates reach a company two ways. First through <b>valuation</b>: future profits are worth less (the slider above). Second through the <b>interest bill</b>: what the company pays on its debt. The giants mostly feel the first. Small companies feel both, because they borrow more with loans whose rates reset as the Fed moves.</p>
    <div class="ir-caps">${CAPTXT.map(c => { const b = CAPB.find(x => x[0] === c[0]); return `<div class="ir-cap"><h4>${b[1]}</h4><div class="sz">${b[2]}</div><div class="mt"><i style="width:${c[1]}%"></i></div><div class="lv">Debt-cost risk: ${c[2]}</div><p>${c[3]}</p></div>`; }).join('')}</div>
    <h4 style="margin:4px 0 8px;font:800 15px Inter,sans-serif;color:#0B1B3F">Our ${cm(stocks().length)} Stocks By Size, At A ${pc(y, 2)} 10-Year</h4>
    <div class="ir-tw"><table class="ir-t"><thead><tr><th class="l">Size</th><th>Stocks</th><th>Typical P/E</th><th>Typical Forward P/E</th><th>Losing Money</th><th>Typical Beta</th><th>Typical Value Change If Rates +1 Point</th><th>Typical Rate Cushion</th></tr></thead><tbody>${stat.map(s => `<tr><td class="l"><b>${s.b[1]}</b> <span class="ir-mu">${s.b[2]}</span></td><td>${cm(s.n)}</td><td>${x1(s.pe)}</td><td>${x1(s.fpe)}</td><td class="${s.loss > 30 ? 'ir-dn' : ''}">${s.n ? pc(s.loss, 0) : '—'}</td><td>${nz(s.beta) ? cm(s.beta, 2) : '—'}</td><td class="ir-dn">${s.n && nz(s.sens) ? sg(s.sens) : '—'}</td><td class="${nz(s.cush) ? s.cush < 0 ? 'ir-dn' : 'ir-up' : ''}">${nz(s.cush) ? (s.cush > 0 ? '+' : '') + cm(s.cush, 1) + ' pts' : '—'}</td></tr>`).join('')}</tbody></table></div>
    ${(() => { const w = stat.filter(s => s.n && nz(s.sens)).sort((a, b) => a.sens - b.sens)[0]; return w ? `<div class="ir-read">In our list, <b>${w.b[1]}s</b> show the biggest valuation swing when rates move (${sg(w.sens)} for a 1-point rise). ${w.b[0] === 'mega' || w.b[0] === 'large' ? 'That is because many of them are fast-growing tech leaders priced on profits far ahead: their rate risk is valuation, not debt. Smaller companies carry the interest-bill risk on top, and most of ours lose money, which this model cannot value.' : 'Smaller companies carry both risks: valuation and the interest bill.'}</div>` : ''; })()}<p class="ir-note">Losing money = no positive forward P/E or a loss expected for the current fiscal year; those stocks can't be valued on earnings, and they tend to be the most rate-sensitive of all. Value change and rate cushion come from the model in Test Your Stocks below; typical = the median stock. ${EPS ? '' : 'Loading earnings estimates…'}</p>
    <div class="ir-facts"><div class="ir-fact"><b>~30% vs ~7%</b><span>Share of debt on floating rates: Russell 2000 vs S&amp;P 500 companies.</span><a href="https://247wallst.com/investing/2026/07/07/will-the-federal-reserve-crush-the-small-cap-stock-revival/" target="_blank" rel="noopener">24/7 Wall St, July 2026</a></div><div class="ir-fact"><b>31% vs 6.7%</b><span>Interest expense as a share of EBITDA (operating profit before depreciation): Russell 2000 vs S&amp;P 500.</span><a href="https://247wallst.com/investing/2026/07/07/will-the-federal-reserve-crush-the-small-cap-stock-revival/" target="_blank" rel="noopener">24/7 Wall St, July 2026</a></div><div class="ir-fact"><b>~40%</b><span>Share of Russell 2000 companies with no profits, against about 6% in the S&amp;P 500.</span><a href="https://www.ibtimes.co.uk/russell-2000-small-cap-earnings-challenges-1800815" target="_blank" rel="noopener">IBTimes, May 2026</a></div></div>`; }

/* ---------- 6. Test your stocks ---------- */
const MAG7 = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA', 'TSLA'];
const SETS = [['mega', 'Mega Caps'], ['mag7', 'Magnificent 7'], ['wl', 'My Watchlist'], ['most', 'Most Rate-Sensitive'], ['least', 'Least Rate-Sensitive'], ['cush', 'Least Rate Cushion'], ['all', 'All Stocks'], ['mine', 'Only My Picks']];
const watch = () => { try { return (JSON.parse(localStorage.getItem('tw-watchlist') || '[]') || []).map(t => String(t).toUpperCase()); } catch (e) { return []; } };
function pickRows(y) { const B = BY(), all = stocks().map(s => rowFor(s, y)), ok = all.filter(r => !r.loss);
  let L; const k = S.set;
  if (k === 'mega') L = all.filter(r => capK(r.s.t) === 'mega'); else if (k === 'mag7') L = all.filter(r => MAG7.includes(r.s.t)); else if (k === 'wl') { const w = watch(); L = all.filter(r => w.includes(r.s.t)); }
  else if (k === 'most') L = ok.slice().sort((a, b) => a.sens - b.sens).slice(0, 20); else if (k === 'least') L = ok.slice().sort((a, b) => b.sens - a.sens).slice(0, 20); else if (k === 'cush') L = ok.filter(r => nz(r.cush) || r.cush === -Infinity).sort((a, b) => (a.cush === -Infinity ? -99 : a.cush) - (b.cush === -Infinity ? -99 : b.cush)).slice(0, 20);
  else if (k === 'all') L = all; else L = [];
  const seen = new Set(L.map(r => r.s.t)); S.add.forEach(t => { if (!seen.has(t) && B[t]) { L.push(all.find(r => r.s.t === t)); seen.add(t); } });
  return L.filter(Boolean); }
const COLS = [['stk', 'Stock', r => r.s.t], ['px', 'Price', r => r.I.p], ['pe', 'P/E', r => (r.s.val || {}).pe], ['fpe', 'Forward P/E', r => r.I.fpe], ['g', 'Growth Used', r => r.loss ? null : r.I.g], ['r', 'Required Return', r => r.r], ['fv', 'Fair Value At This Rate', r => r.fv], ['vs', 'Vs Price', r => r.vs], ['sens', 'If Rates +1 Point', r => r.sens], ['dn', 'If Rates −1 Point', r => r.sensDn], ['iy', 'Rate The Price Implies', r => nz(r.iy) ? r.iy : r.iy === Infinity ? 99 : r.iy === -Infinity ? -99 : null], ['cush', 'Rate Cushion', r => nz(r.cush) ? r.cush : r.cush === Infinity ? 99 : r.cush === -Infinity ? -99 : null]];
const LCOL = ['#2F6BFF', '#7C3AED', '#16A34A', '#EA580C', '#DB2777', '#0891B2', '#CA8A04', '#475569'];
function testCard() { const box = $('#ir-test'); if (!box) return; const y = yNow(), live = $('#ir-ty');
  if (!live) box.innerHTML = `<div class="card-h"><h3>Test Your Stocks</h3><span>how each stock's fair value moves with the 10-year yield</span></div>
    <p class="ir-lead">Pick a group or add any stocks we cover. For each one we value its future earnings (Wall Street's estimates, then fading to normal growth) at the rate you choose, and show how much that value changes if rates move one point. <b>Rate The Price Implies</b> is the 10-year yield at which today's price would be fair under these assumptions; the <b>Rate Cushion</b> is how far rates could rise from today before the price looks expensive (negative: the price already needs lower rates).</p>
    <div class="ir-ctl" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr)">${slider('ir-ty', '10-Year Treasury Yield', y, 0, 10, 0.01, v => pc(+v, 2), 'moves with the slider above; today: ' + pc(y10Now(), 2), 'ir-big ir-rate')}${slider('ir-terp', 'Extra Return For Stock Risk', S.erp, 2, 7, 0.25, v => pc(+v, 2), 'scaled by each stock\'s beta')}${slider('ir-tgt', 'Long-Run Growth', S.gT, 1, 5, 0.5, v => pc(+v, 1), 'after year 11, forever')}</div>
    <div class="ir-seg" role="group" aria-label="Stock groups" id="ir-sets"></div><div class="ir-pick" id="ir-pick"></div>
    <div class="ir-tw" id="ir-tt"></div><h4 style="margin:18px 0 6px;font:800 15px Inter,sans-serif;color:#0B1B3F">Fair Value At Every Rate, As A % Of Today's Price</h4><div class="ir-chart" id="ir-tc"></div><div class="ir-lg" id="ir-tl"></div>
    <p class="ir-note">Where a line crosses 100%, that is the rate today's price implies. Steeper lines = more rate-sensitive. Chart shows up to 8 stocks: the first 8 rows of the table as sorted.</p>`;
  if (!EPS) { $('#ir-tt').innerHTML = '<p class="ir-note">Loading earnings estimates…</p>'; }
  $('#ir-sets').innerHTML = SETS.map(s => `<button type="button" data-irset="${s[0]}" class="${S.set === s[0] ? 'on' : ''}">${s[1]}</button>`).join('');
  $('#ir-pick').innerHTML = `<div class="ir-add"><input id="ir-q" type="text" placeholder="Add a stock: ticker or name" autocomplete="off" aria-label="Add a stock"><div id="ir-sug"></div></div>${S.add.map(t => `<span class="ir-tag">${esc(t)}<button type="button" data-irrm="${esc(t)}" aria-label="Remove ${esc(t)}">×</button></span>`).join('')}`;
  testPaint(); }
function testPaint() { const tt = $('#ir-tt'); if (!tt || !EPS) return; const y = yNow(); let R = pickRows(y); const so = S.sort, col = COLS.find(c => c[0] === so.k) || COLS.find(c => c[0] === 'sens');
  R.sort((a, b) => { const va = col[2](a), vb = col[2](b); if (!nz(va) && !nz(vb)) return 0; if (!nz(va)) return 1; if (!nz(vb)) return -1; return (so.k === 'stk' ? String(va).localeCompare(String(vb)) : va - vb) * (so.dir === 'asc' ? 1 : -1); });
  const lvl = v => v <= -12 ? ['hi', 'High'] : v <= -8 ? ['md', 'Medium'] : ['lo', 'Low'];
  const impl = r => r.iy === Infinity ? 'above 15%' : r.iy === -Infinity ? 'below −1%' : pc(r.iy, 2), cush = r => r.cush === Infinity ? '+10 pts or more' : r.cush === -Infinity ? 'needs rates below zero' : (r.cush > 0 ? '+' : '') + cm(r.cush, 2) + ' pts';
  const th = c => `<th${c[0] === 'stk' ? ' class="l"' : ''} data-irs="${c[0]}" tabindex="0" role="button" aria-sort="${so.k === c[0] ? (so.dir === 'asc' ? 'ascending' : 'descending') : 'none'}">${c[1]}${so.k === c[0] ? `<span class="ar">${so.dir === 'asc' ? '▲' : '▼'}</span>` : ''}</th>`;
  tt.innerHTML = !R.length ? `<p class="ir-note">${S.set === 'wl' ? 'Your watchlist is empty. Add stocks with the ⭐ on any stock page, or type one above.' : 'No stocks yet: type a ticker or name above, or pick a group.'}</p>`
    : `<table class="ir-t"><thead><tr>${COLS.map(th).join('')}</tr></thead><tbody>${R.map(r => r.loss ? `<tr><td class="l">${stk(r.s)}</td><td>${usd(r.I.p)}</td><td class="ir-mu">${twPE.txt(r.s, 1, '×')}</td><td class="ir-mu">${r.I.fpe ? x1(r.I.fpe) : 'n/a'}</td><td colspan="8" class="ir-mu" style="white-space:normal;text-align:left">Losing money: can't be valued on earnings. Companies like this are usually the <b>most</b> rate-sensitive, since their profits (and often their next funding) lie further ahead.</td></tr>`
      : `<tr><td class="l">${stk(r.s)}</td><td>${usd(r.I.p)}</td><td>${twPE.txt(r.s, 1, '×')}</td><td>${x1(r.I.fpe)}</td><td title="${esc(r.I.gs)}">${pc(r.I.g, 1)}</td><td title="beta ${nz(r.I.b) ? r.I.b.toFixed(2) : 'n/a'}">${pc(r.r, 2)}</td><td><b>${usd(r.fv)}</b></td><td class="${r.vs >= 0 ? 'ir-up' : 'ir-dn'}">${sg(r.vs)}</td><td><span class="ir-dn">${sg(r.sens)}</span> <span class="ir-badge ${lvl(r.sens)[0]}">${lvl(r.sens)[1]}</span></td><td class="ir-up">${sg(r.sensDn)}</td><td>${impl(r)}</td><td class="${(nz(r.cush) ? r.cush : r.cush === Infinity ? 1 : -1) >= 0 ? 'ir-up' : 'ir-dn'}">${cush(r)}</td></tr>`).join('')}</tbody></table>`;
  const C = R.filter(r => !r.loss).slice(0, 8), xs = []; for (let v = Math.max(0.5, Math.floor(y) - 3); v <= Math.min(12, Math.floor(y) + 4) + 0.001; v += 0.25) xs.push(+v.toFixed(2));
  const tc = $('#ir-tc'); if (!C.length) { tc.innerHTML = ''; $('#ir-tl').innerHTML = ''; return; }
  const SER = C.map((r, i) => ({ n: r.s.t, c: LCOL[i], pts: xs.map(x => [x, fair(r.I, x).v / r.I.p * 100]).map(p => [p[0], Math.min(p[1], 400)]), f: v => pc(v, 0) + (v >= 400 ? '+' : '') }));
  lineChart(tc, SER, { h: 320, yl: v => v + '%', xl: v => v + '%', xs: v => '10-year at ' + pc(v, 2), refs: [{ v: 100, c: '#0B1B3F', l: "Today's price" }], mark: { x: y, label: pc(y, 2) } });
  $('#ir-tl').innerHTML = C.map((r, i) => `<span><i style="background:${LCOL[i]}"></i>${esc(r.s.t)}</span>`).join(''); }
function sug(q) { const box = $('#ir-sug'); if (!box) return; q = q.trim().toUpperCase(); if (!q) { box.innerHTML = ''; return; }
  const L = stocks().filter(s => s.t.startsWith(q) || (s.n || '').toUpperCase().includes(q)).sort((a, b) => (b.t === q) - (a.t === q) || (b.t.startsWith(q)) - (a.t.startsWith(q))).slice(0, 8);
  box.innerHTML = L.length ? `<div class="ir-sug">${L.map((s, i) => `<button type="button" data-iradd="${esc(s.t)}" class="${i ? '' : 'on'}"><b>${esc(s.t)}</b>${esc(s.n || '')}</button>`).join('')}</div>` : `<div class="ir-sug"><button type="button" disabled>We don't cover that stock yet</button></div>`; }
function addT(t) { t = String(t || '').toUpperCase(); if (!BY()[t]) return; if (!S.add.includes(t)) S.add.push(t); if (S.set !== 'mine' && pickRows(yNow()).length > 40) S.set = 'mine'; testCard(); setTimeout(() => { const q = $('#ir-q'); if (q) q.focus(); }, 0); }

/* ---------- 7. How it works ---------- */
const howCard = () => card('ir-how', 'How This Page Works', 'plain-English method, and its limits', `<div class="ir-how">
  <div><h4>Required return</h4><p>What investors demand from a stock = the 10-year Treasury yield + a risk premium. For single stocks the premium is scaled by beta (how much the stock swings with the market), using the common adjustment 0.67 × beta + 0.33, so a beta of 1.5 needs about 1.3× the premium.</p></div>
  <div><h4>Earnings path</h4><p>Year 1 = the stock's forward earnings per share (price ÷ forward P/E). Growth starts at Wall Street's yearly EPS growth across the years analysts cover (Wall Street consensus), capped at −5% to 35%, and fades in a straight line to the long-run rate by year 11, then grows at that rate forever.</p></div>
  <div><h4>Cash to owners</h4><p>A growing company has to reinvest some profit to grow. We assume each reinvested dollar earns 20% a year, so the share paid to owners is 1 − growth ÷ 20% (at least 10%). At 3% long-run growth, 85% of earnings reach owners.</p></div>
  <div><h4>What to trust, and what not to</h4><p>Absolute fair values depend heavily on the assumptions, so treat them as a sketch. The useful parts are the <b>comparisons</b>: which stocks move most when rates move, and what rate each price is betting on. Real life is messier: rates often rise because the economy is strong, which can lift profits too. Not investment advice.</p></div></div>`);

/* ---------- page ---------- */
const onPage = () => location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0] === ROUTE;
function paint() { css(); document.title = 'Interest Rate Sensitivity — Tickerwise';
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Interest Rate Sensitivity</h1><p>How interest rates set what stocks are worth. Slide the 10-year Treasury yield and watch future earnings shrink, see 60 years of P/Es against rates, learn why small companies and fast growers feel rates most, and test how any stock's value moves when rates do.</p></div></section>
    <section class="sec ir" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${todayCard()}${calcCard()}${growCard()}<div class="card" id="ir-hist"></div><div class="card" id="ir-cap"></div><div class="card" id="ir-test"></div>${howCard()}</div></section>`;
  if (window.TW35nav) try { window.TW35nav(ROUTE); } catch (e) {}
  calcPaint(); growPaint(); histCard(); capCard(); testCard(); }
const ready = () => (window.TW || {}).stocks && (window.TW || {}).MK;
function route() { if (!onPage()) { hideTip(); return; } let n = 0; const go = () => { if (!onPage()) return; if (ready() || n++ > 60) { paint(); scrollTo(0, 0); } else setTimeout(go, 200); }; go(); }
/* live updates without repainting the page (keeps the slider under your finger) */
let raf = 0; const soon = f => { cancelAnimationFrame(raf); raf = requestAnimationFrame(f); };
const syncY = v => { S.y = +v; ['ir-y', 'ir-ty'].forEach(id => { const e = document.getElementById(id); if (e && +e.value !== S.y) e.value = S.y; const o = document.getElementById(id + '-v'); if (o) o.textContent = pc(S.y, 2); }); };
app.addEventListener('input', e => { const t = e.target; if (!onPage() || !t.id || !/^ir-/.test(t.id)) return;
  if (t.id === 'ir-y' || t.id === 'ir-ty') { syncY(t.value); soon(() => { calcPaint(); growPaint(); testPaint(); capCard(); }); return; }
  if (t.id === 'ir-g') { S.g = +t.value; $('#ir-g-v').textContent = pc(S.g, 0); soon(calcPaint); return; }
  if (t.id === 'ir-erp' || t.id === 'ir-terp') { S.erp = +t.value; ['ir-erp', 'ir-terp'].forEach(id => { const el = document.getElementById(id); if (el && +el.value !== S.erp) el.value = S.erp; const o = document.getElementById(id + '-v'); if (o) o.textContent = pc(S.erp, 2); }); soon(() => { calcPaint(); growPaint(); testPaint(); capCard(); }); return; }
  if (t.id === 'ir-tgt') { S.gT = +t.value; $('#ir-tgt-v').textContent = pc(S.gT, 1); soon(() => { calcPaint(); growPaint(); testPaint(); capCard(); }); return; }
  if (t.id === 'ir-q') sug(t.value); });
app.addEventListener('keydown', e => { if (!onPage()) return; const t = e.target;
  if (t.id === 'ir-q') { const B = $$('#ir-sug button[data-iradd]'); if (!B.length) return; let i = B.findIndex(b => b.classList.contains('on'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); B.forEach(b => b.classList.remove('on')); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + B.length) % B.length; B[i].classList.add('on'); }
    else if (e.key === 'Enter') { e.preventDefault(); addT((B[i] || B[0]).dataset.iradd); } else if (e.key === 'Escape') $('#ir-sug').innerHTML = ''; return; }
  const th = t.closest && t.closest('th[data-irs]'); if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); th.click(); } });
app.addEventListener('click', e => { if (!onPage()) return;
  const hp = e.target.closest('[data-irhp]'); if (hp) { S.hp = hp.dataset.irhp; histCard(); return; }
  const st = e.target.closest('[data-irset]'); if (st) { S.set = st.dataset.irset; if (S.set === 'most' || S.set === 'cush') S.sort = { k: S.set === 'cush' ? 'cush' : 'sens', dir: 'asc' }; else if (S.set === 'least') S.sort = { k: 'sens', dir: 'desc' }; testCard(); return; }
  const ad = e.target.closest('[data-iradd]'); if (ad) { addT(ad.dataset.iradd); return; }
  const rm = e.target.closest('[data-irrm]'); if (rm) { S.add = S.add.filter(t => t !== rm.dataset.irrm); testCard(); return; }
  const th = e.target.closest('th[data-irs]'); if (th) { const k = th.dataset.irs; if (S.sort.k === k) S.sort.dir = S.sort.dir === 'asc' ? 'desc' : 'asc'; else S.sort = { k, dir: k === 'stk' ? 'asc' : 'desc' }; testPaint(); return; }
  if (!e.target.closest('.ir-add')) { const sb = $('#ir-sug'); if (sb) sb.innerHTML = ''; } });
let rz = 0; addEventListener('resize', () => { if (!onPage()) return; clearTimeout(rz); rz = setTimeout(() => { growPaint(); histCard(); testPaint(); }, 250); });
window.addEventListener('hashchange', route); route();
})();
