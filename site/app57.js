/* Tickerwise app57 (December 14th, 2026): Full Financial Statements at the top of the stock page's Financials tab. Every stock since December 28th, 2026.
   Data: fin/<TICKER>.json in the repo, built from SEC EDGAR company facts (10-K and 10-Q XBRL; public domain, legal to show). Later the source can switch to FMP; the page stays the same.
   Views: Income Statement / Balance Sheet / Cash Flow · Annual / Quarterly · $ / % (of revenue, or of total assets on the balance sheet) / Growth (vs the year before, or the same quarter a year before). */
(function () {
if (window.TWP57) return; window.TWP57 = 1;
/* every company that files 10-K/10-Q has a statements file since December 28th, 2026 (kit/fin2.js, kit/fin2.py); foreign companies and funds have none and keep the old page */
const BASE = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/fin/';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const DATA = {}, ST = { s: 'is', p: 'A', v: '$' };
const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nz = v => v != null && isFinite(v);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ord = d => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
const dlong = s => { if (s.startsWith('TTM')) s = s.slice(4); const [y, m, d] = s.split('-').map(Number); return `${MON[m - 1]} ${ord(d)}, ${y}`; };
const plab = (s, P) => { if (s.startsWith('TTM')) return 'Last 12 Mo.'; const [y, m] = s.split('-').map(Number); return P === 'A' ? 'FY ' + y : (() => { const x = new Date(Date.UTC(y, m - 1, +s.split('-')[2]) - 45 * 864e5); return `Q${Math.ceil((x.getUTCMonth() + 1) / 3)} ${x.getUTCFullYear()}`; })(); }; /* calendar quarter that holds most of the period: Nvidia's quarter to October 25th is Q3, like the rest of the page */
const fyM = () => DATA.cur.A.end.length ? MON[+DATA.cur.A.end[DATA.cur.A.end.length - 1].split('-')[1] - 1] : 'December', odd = () => fyM() !== 'December';
const money = (v, dp) => { if (!nz(v)) return '—'; const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e9) return s + '$' + (a / 1e9).toLocaleString('en-US', { minimumFractionDigits: dp == null ? 2 : dp, maximumFractionDigits: dp == null ? 2 : dp }) + 'B'; if (a >= 1e6) return s + '$' + Math.round(a / 1e6).toLocaleString('en-US') + 'M'; return s + '$' + Math.round(a).toLocaleString('en-US'); };
const cnt = v => !nz(v) ? '—' : v < 1e9 ? (v / 1e6).toLocaleString('en-US', { maximumFractionDigits: v < 1e8 ? 1 : 0 }) + 'M' : (v / 1e9).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'B';
const pct = (v, dp = 1) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + '%';
const sgp = (v, dp = 1) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + '%';
const gro = (a, b) => nz(a) && nz(b) && b !== 0 ? (a - b) / Math.abs(b) * 100 : null;

/* rows: [key, label, kind] kind: k = key total, s = sub line; fmt: m money, e eps, n shares */
const ROWS = {
  is: [['rev', 'Revenue', 'k'], ['cogs', 'Cost Of Revenue', 's'], ['gp', 'Gross Profit', 'k'], ['rd', 'Research & Development', 's'], ['sga', 'Selling, General & Admin', 's'], ['amort', 'Amortization Of Acquired Intangibles', 's'], ['op', 'Operating Income', 'k'], ['pre', 'Income Before Taxes', 's'], ['tax', 'Income Tax', 's'], ['ni', 'Net Income', 'k'], ['eps', 'Diluted EPS', 's', 'e'], ['sh', 'Diluted Shares', 's', 'n']],
  bs: [['cash', 'Cash & Equivalents', 's'], ['sti', 'Short-Term Investments', 's'], ['ar', 'Accounts Receivable', 's'], ['inv', 'Inventory', 's'], ['ca', 'Total Current Assets', 'k'], ['ppe', 'Property & Equipment', 's'], ['gw', 'Goodwill', 's'], ['ia', 'Intangible Assets', 's'], ['ta', 'Total Assets', 'k'], ['ap', 'Accounts Payable', 's'], ['cl', 'Total Current Liabilities', 'k'], ['std', 'Short-Term Debt', 's'], ['ltd', 'Long-Term Debt', 's'], ['tl', 'Total Liabilities', 'k'], ['eq', "Shareholders' Equity", 'k']],
  cf: [['ocf', 'Cash From Operations', 'k'], ['sbc', 'Stock-Based Pay (Added Back)', 's'], ['capex', 'Capital Spending', 's'], ['fcf', 'Free Cash Flow', 'k'], ['icf', 'Cash From Investing', 's'], ['fin', 'Cash From Financing', 's'], ['buy', 'Share Buybacks', 's'], ['div', 'Dividends Paid', 's']]
};
const SNAME = { is: 'Income Statement', bs: 'Balance Sheet', cf: 'Cash Flow' };

const INST = ['cash', 'sti', 'ar', 'inv', 'ca', 'ppe', 'gw', 'ia', 'ta', 'ap', 'cl', 'ltd', 'std', 'tl', 'eq', 'sh'];
function derive(r) {
  r.fcf = r.ocf.map((v, i) => nz(v) && nz(r.capex[i]) ? v - r.capex[i] : null);
  r.capexN = r.capex.map(v => nz(v) ? -v : null); r.buyN = (r.buy || []).map(v => nz(v) ? -v : null); if (r.div) r.divN = r.div.map(v => nz(v) ? -v : null);
  r.cashinv = r.cash.map((v, i) => nz(v) ? v + (r.sti[i] || 0) : null);
  r.debt = r.ltd.map((v, i) => nz(v) || nz(r.std[i]) ? (v || 0) + (r.std[i] || 0) : null);
  r.gm = r.gp.map((v, i) => nz(v) && r.rev[i] ? v / r.rev[i] * 100 : null);
  r.om = r.op.map((v, i) => nz(v) && r.rev[i] ? v / r.rev[i] * 100 : null);
  r.nm = r.ni.map((v, i) => nz(v) && r.rev[i] ? v / r.rev[i] * 100 : null); return r;
}
/* Annual view gets a "Last 12 Months" column (the latest four quarters) when there are quarters after the last fiscal year (Zev, December 14th, 2026). */
function series(d, P) {
  const r = {}, E = d[P].end.slice(); Object.keys(d[P].r).forEach(k => { if (Array.isArray(d[P].r[k]) && k !== 'e4') r[k] = d[P].r[k].slice(); });
  const Q = d.Q, qn = Q.end.length, tp = {};
  if (P === 'A' && E.length && Q.end[qn - 1] > E[E.length - 1] && !(d.half && ST.s !== 'bs')) {
    Object.keys(r).forEach(k => { const q = Q.r[k] || []; const sum = (a, b) => { const s = q.slice(a, b); return s.length === 4 && s.every(nz) ? s.reduce((x, y) => x + y, 0) : null; };
      if (INST.includes(k)) { r[k].push(nz(q[qn - 1]) ? q[qn - 1] : null); tp[k] = [nz(q[qn - 5]) ? q[qn - 5] : null]; }
      else { let v = sum(qn - 4, qn), p = sum(qn - 8, qn - 4); if (k === 'eps') { v = nz(v) ? Math.round(v * 100) / 100 : v; p = nz(p) ? Math.round(p * 100) / 100 : p; } r[k].push(v); tp[k] = [p]; } });
    E.push('TTM|' + Q.end[qn - 1]); r.hasT = 1; derive(tp);
  }
  derive(r); if (nz(d.debt) && (P === 'Q' || r.hasT || E[E.length - 1] === Q.end[qn - 1])) r.debt[r.debt.length - 1] = d.debt; /* the balance sheet lines don't show all of it (Ford) */ r.E = E; r.n = E.length; r.tp = tp; return r;
}
const pvk = (r, k, i) => k === 'rev' && i < lag(ST.p) && (DATA.cur[ST.p].pr || []).length === lag(ST.p) ? DATA.cur[ST.p].pr[i] : r.hasT && i === r.n - 1 ? ((r.tp[k] || [])[0] ?? null) : ((r[k] || [])[i - lag(ST.p)] ?? null);
const lag = P => P === 'A' ? 1 : 4;
const disp = (k, f, i, r) => { /* displayed value for row k at period i under the current view */
  const raw = k === 'capex' ? r.capexN : k === 'buy' ? r.buyN : k === 'div' ? r.divN : r[k]; const v = raw ? raw[i] : null;
  if (ST.v === 'g') { const pos = r[k] || raw, g = pos ? gro(pos[i], pvk(r, k, i)) : null; return { t: sgp(g), c: cl(['capex', 'cogs', 'rd', 'sga', 'amort', 'tax', 'sh', 'ap', 'cl', 'std', 'ltd', 'tl'].includes(k) ? -g : g) }; }
  if (ST.v === '%' && f !== 'e' && f !== 'n') { const base = ST.s === 'bs' ? r.ta[i] : r.rev[i]; return { t: nz(v) && base ? pct(v / base * 100) : '—', c: '' }; }
  return { t: f === 'e' ? (nz(v) ? (v < 0 ? '−$' : '$') + Math.abs(v).toFixed(2) : '—') : f === 'n' ? cnt(v) : money(v), c: nz(v) && v < 0 ? 'fs-neg' : '' };
};
const cl = g => !nz(g) ? '' : g > 0 ? 'fs-up' : g < 0 ? 'fs-dn' : '';
const spark = (arr, col) => { const v = arr.map((x, i) => [i, x]).filter(p => nz(p[1])); if (v.length < 2) return ''; const mn = Math.min(...v.map(p => p[1])), mx = Math.max(...v.map(p => p[1])), n = arr.length - 1 || 1; return `<svg viewBox="0 0 80 22" class="fs-sp"><polyline points="${v.map(p => `${(2 + p[0] / n * 76).toFixed(1)},${(19 - (mx === mn ? 8 : (p[1] - mn) / (mx - mn) * 16)).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/></svg>`; };

function chips(r, P) {
  const i = r.n - 1, per = plab(r.E[i], P), pv = k => pvk(r, k, i), J = new Proxy({}, { get: (_, k) => pv(k) });
  const C = (lab, val, sub, c) => `<div class="fs-chip"><small>${lab}</small><b>${val}</b>${sub ? `<i class="${c || ''}">${sub}</i>` : ''}</div>`;
  const vs = r.hasT ? 'vs 12 months before' : P === 'A' ? 'vs year before' : 'vs a year before';
  if (ST.s === 'is') return C('Revenue · ' + per, money(r.rev[i], 1), sgp(gro(r.rev[i], J.rev)) + ' ' + vs, cl(gro(r.rev[i], J.rev))) + C('Gross Margin', pct(r.gm[i]), nz(J.gm) ? (r.gm[i] - J.gm >= 0 ? '+' : '−') + Math.abs(r.gm[i] - J.gm).toFixed(1) + ' pts' : '', cl(r.gm[i] - J.gm)) + C('Net Income', money(r.ni[i], 2), sgp(gro(r.ni[i], J.ni)), cl(gro(r.ni[i], J.ni))) + C('Diluted EPS', nz(r.eps[i]) ? (r.eps[i] < 0 ? '−$' : '$') + Math.abs(r.eps[i]).toFixed(2) : '—', sgp(gro(r.eps[i], J.eps)), cl(gro(r.eps[i], J.eps)));
  if (ST.s === 'bs') { const net = nz(r.cashinv[i]) && nz(r.debt[i]) ? r.cashinv[i] - r.debt[i] : null, cr = r.ca[i] && r.cl[i] ? r.ca[i] / r.cl[i] : null; return C('Cash & Investments', money(r.cashinv[i], 1), r.E[i].startsWith('TTM') ? 'as of ' + dlong(r.E[i]) : per) + C('Total Debt', money(r.debt[i], 1)) + (net == null ? C('Net Cash', '—', 'no debt number in the filing data') : C(net >= 0 ? 'Net Cash' : 'Net Debt', money(Math.abs(net), 1), net >= 0 ? 'more cash than debt' : 'more debt than cash', net >= 0 ? 'fs-up' : 'fs-dn')) + C('Current Ratio', nz(cr) ? cr.toFixed(1) + 'x' : '—', 'current assets ÷ current liabilities'); }
  return C('Cash From Operations · ' + per, money(r.ocf[i], 1), sgp(gro(r.ocf[i], J.ocf)), cl(gro(r.ocf[i], J.ocf))) + C('Capital Spending', money(r.capex[i], 2)) + C('Free Cash Flow', money(r.fcf[i], 1), nz(r.rev[i]) && nz(r.fcf[i]) ? pct(r.fcf[i] / r.rev[i] * 100) + ' of revenue' : '', '') + C('Share Buybacks', money(r.buy[i], 2));
}

function chartIS(r, P) {
  const N3 = window.TWNV && window.TWNV(DATA.cur.t); /* Nvidia first (Zev, December 26th, 2026): revenue growth and net profit margin lines. The lines get their own space above the bars, so no number sits on another */
  const fm = r.E.map((e, i) => nz(r.fcf[i]) && r.rev[i] > 0 ? r.fcf[i] / r.rev[i] * 100 : null), FB = N3 && fm.filter(nz).length > 1 ? 88 : 0; /* Free Cash Flow Margin in its own band under Margins: on Nvidia it would run on top of net profit margin (Zev, December 27th, 2026) */
  const E = r.E, n = r.n, W = 900, H = N3 ? 400 + FB : 250, L = window.innerWidth < 761 ? 68 : 52, R = N3 ? 14 : 48, T = N3 ? 216 + FB : 18, B = 34, cw = (W - L - R) / n, bw = Math.min(30, cw / 3.6);
  const mnv = Math.min(0, ...r.op.filter(nz), ...r.ni.filter(nz)), mx = Math.max(1, -mnv * .25, ...r.rev.concat(r.op, r.ni).filter(nz)) * 1.12, noOp = !r.op.some(nz), noRev = !r.rev.some(nz), noG = !r.gm.some(nz), y = v => T + (mx - v) / (mx - mnv) * (H - T - B), y0 = y(0);
  const gmMax = 100, yg = v => T + (gmMax - v) / gmMax * (H - T - B);
  let g = '', hits = ''; const step = mx / 4; const ex = Math.pow(10, Math.floor(Math.log10(step))), st = Math.ceil(step / ex) * ex;
  for (let v = 0; v <= mx; v += st) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#EEF2F7"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${money(v, v >= 1e10 || v === 0 ? 0 : 1)}</text>`;
  if (!N3) [0, 25, 50, 75, 100].forEach(v => g += `<text x="${W - R + 6}" y="${yg(v) + 4}" font-size="11" fill="#C2410C" opacity=".75">${v}%</text>`);
  const bars = [['rev', '#2F6BFF'], ['op', '#0E7490'], ['ni', '#059669']];
  E.forEach((e, i) => { const cx = L + cw * i + cw / 2; bars.forEach(([k, c], b) => { const v = r[k][i]; if (!nz(v)) return; const x = cx + (b - 1) * (bw + 2) - bw / 2, yy = Math.min(y(v), y0), h = Math.max(1, Math.abs(y(v) - y0)); g += `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${v < 0 ? '#DC2626' : c}"${e.startsWith('TTM') ? ' opacity=".55"' : ''}/>`; });
    g += `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="${n > 10 ? 10.5 : 11.5}" font-weight="700" fill="#334155">${window.innerWidth < 761 && e.startsWith('TTM') ? 'Last 12M' : plab(e, P)}</text>`;
    hits += `<rect class="hv" x="${L + cw * i}" y="${N3 ? 4 : T}" width="${cw}" height="${H - (N3 ? 4 : T) - B}" fill="transparent" data-c="${cl(gro(r.rev[i], pvk(r, 'rev', i))).replace('fs-up', 'up').replace('fs-dn', 'dn')}" data-tip="${esc([plab(e, P), '~' + (e.startsWith('TTM') ? '12 months to ' + dlong(e) : (P === 'A' ? 'Fiscal year' : 'Quarter') + ' ended ' + dlong(e)), 'Revenue: ' + money(r.rev[i]), 'Gross margin: ' + pct(r.gm[i]), 'Operating income: ' + money(r.op[i]) + ' (' + pct(r.om[i]) + ')', 'Net income: ' + money(r.ni[i]), 'Net profit margin: ' + pct(r.nm[i]), nz(fm[i]) ? 'Free cash flow margin: ' + pct(fm[i]) + ' (' + money(r.fcf[i]) + ')' : '', 'Diluted EPS: ' + (nz(r.eps[i]) ? (r.eps[i] < 0 ? '−$' : '$') + Math.abs(r.eps[i]).toFixed(2) : '—'), nz(gro(r.rev[i], pvk(r, 'rev', i))) ? '!Revenue growth: ' + sgp(gro(r.rev[i], pvk(r, 'rev', i))) : ''].filter(Boolean).join('|'))}"/>`; });
  g += `<line x1="${L}" x2="${W - R}" y1="${y0}" y2="${y0}" stroke="#94A3B8"/>`;
  if (!N3) {
  const pts = E.map((e, i) => nz(r.gm[i]) ? [L + cw * i + cw / 2, yg(r.gm[i])] : null).filter(Boolean);
  g += `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#F28C28" stroke-width="2.5"/>` + pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#fff" stroke="#F28C28" stroke-width="2"/>`).join('');
  }
  /* Numbers on the chart (Zev, Dec 14, 2026): revenue above each revenue bar; operating and net income above theirs in smaller, thinner type;
     gross margin % by each line point, moved below the point when it would hit a bar label */
  const fsz = n > 10 ? 10 : 11, ssz = n > 10 ? 8 : 9; let lab = '';
  const T2 = (x, yv, sz, w, c, s) => `<text x="${x.toFixed(1)}" y="${yv.toFixed(1)}" text-anchor="middle" font-size="${sz}" font-weight="${w}" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="3">${s}</text>`;
  const ty = v => v < 0 ? y(v) + ssz + 3 : y(v) - 4;
  E.forEach((e, i) => { const cx = L + cw * i + cw / 2, v = r.rev[i], o = r.op[i], ni = r.ni[i]; const used = [];
    const ry0 = nz(v) ? Math.min(y(v), y0) - 5 : null;
    const revLab = (o1, n1) => { if (!nz(v)) return; let ry = ry0; [o1, n1].filter(q => q != null).sort((a, b) => b - a).forEach(q => { if (Math.abs(ry - q) < fsz + 1) ry = q - fsz - 1; }); /* small bars: revenue goes above the other two labels */ used.push(ry); lab += T2(cx - bw - 2, ry, fsz, 800, '#1E4FD8', money(v, Math.abs(v) >= 1e11 ? 0 : 1)); };
    let oy = nz(o) ? ty(o) : null, ny = nz(ni) ? ty(ni) : null;
    if (oy != null && ny != null && bw < 34 && Math.abs(oy - ny) < ssz + 2) { if (oy <= ny) oy = ny - ssz - 2; else ny = oy - ssz - 2; }
    revLab(oy, null);
    if (oy != null) { used.push(oy); lab += T2(cx, oy, ssz, 600, o < 0 ? '#B91C1C' : '#0E7490', money(o, Math.abs(o) >= 1e10 ? 0 : 1)); }
    if (ny != null) { used.push(ny); lab += T2(cx + bw + 2, ny, ssz, 600, ni < 0 ? '#B91C1C' : '#047857', money(ni, Math.abs(ni) >= 1e10 ? 0 : 1)); }
    if (!N3 && nz(r.gm[i])) { const py = yg(r.gm[i]), hit = yy => used.some(u => Math.abs(u - yy) < 12); let gy = py - 9; if (hit(gy)) gy = py + 17; if (hit(gy)) gy = py - 21;
      lab += T2(cx, gy, fsz, 800, '#C2410C', Math.round(r.gm[i]) + '%'); } });
  if (N3) {
    const gr = E.map((e, i) => gro(r.rev[i], pvk(r, 'rev', i))), cap = (v, a, b) => Math.max(a, Math.min(b, v)), CX = i => L + cw * i + cw / 2;
    /* one line in its own band: values beyond the limits are drawn at the edge, the number stays real */
    const line = (arr, a, b, y1, y2, c, up, f) => { const Y = v => y2 - (cap(v, a, b) - a) / ((b - a) || 1) * (y2 - y1), p = arr.map((v, i) => nz(v) ? [CX(i), Y(v), v] : null).filter(Boolean); if (!p.length) return;
      g += `<polyline points="${p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>` + p.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.5" fill="#fff" stroke="${c}" stroke-width="2"/>`).join('');
      p.forEach(q => { lab += T2(q[0], q[1] + (up ? -9 : 17), fsz, 800, q[2] < 0 ? '#B91C1C' : c, f(q[2])); }); };
    const lim = (A, lo, hi) => { const v = A.filter(nz).map(x => cap(x, lo, hi)); return v.length ? [Math.min(...v), Math.max(...v)] : [0, 1]; };
    const [ga, gb] = lim(gr, -100, 300), [ma, mb] = lim(r.gm.concat(r.nm), -100, 100), ttl = (t, y, c) => `<text x="4" y="${y}" font-size="11.5" font-weight="800" fill="${c}">${t}</text>`;
    g += `<line x1="0" x2="${W}" y1="90" y2="90" stroke="#E2E8F0"/><line x1="0" x2="${W}" y1="${T - 18}" y2="${T - 18}" stroke="#E2E8F0"/>` + ttl('Revenue Growth', 12, '#7C3AED') + ttl('Margins', 106, '#334155') + (FB ? `<line x1="0" x2="${W}" y1="198" y2="198" stroke="#E2E8F0"/>` + ttl('Free Cash Flow Margin', 214, '#0369A1') : '');
    line(gr, ga, gb, 34, 78, '#7C3AED', 1, v => sgp(v, 0)); line(r.gm, ma, mb, 122, 172, '#C2410C', 1, v => pct(v, 0)); line(r.nm, ma, mb, 122, 172, '#DB2777', 0, v => pct(v, 0)); if (FB) { const [fa, fb] = lim(fm, -100, 100); line(fm, fa, fb, 238, 276, '#0369A1', 1, v => pct(v, 0)); }
  }
  g += lab + hits;
  return `<div class="fs-leg">${noRev ? '' : '<span><i style="background:#2F6BFF"></i>Revenue</span>'}${noOp ? '' : '<span><i style="background:#0E7490"></i>Operating Income</span>'}<span><i style="background:#059669"></i>Net Income</span>${N3 ? `<span><i class="ln" style="background:#7C3AED"></i>Revenue Growth %</span>${noG ? '' : '<span><i class="ln" style="background:#C2410C"></i>Gross Margin %</span>'}<span><i class="ln" style="background:#DB2777"></i>Net Profit Margin %</span>${FB ? '<span><i class="ln" style="background:#0369A1"></i>Free Cash Flow Margin %</span>' : ''}` : '<span><i class="ln" style="background:#F28C28"></i>Gross Margin % (right axis)</span>'}</div><div class="fs-sc"><svg viewBox="0 0 ${W} ${H}" class="fs-svg" font-family="Inter,sans-serif">${g}</svg></div>`;
}
function chartBS(r, P) {
  const i = r.n - 1, ta = r.ta[i]; if (!ta) return '';
  const A = [['Cash & short-term investments', r.cashinv[i], '#2F6BFF'], ['Receivables & inventory', (r.ar[i] || 0) + (r.inv[i] || 0), '#60A5FA'], ['Goodwill & intangibles (from acquisitions)', (r.gw[i] || 0) + (r.ia[i] || 0), '#CBD5E1'], ['Property, equipment & other', ta - (r.cashinv[i] || 0) - (r.ar[i] || 0) - (r.inv[i] || 0) - (r.gw[i] || 0) - (r.ia[i] || 0), '#94A3B8']];
  const Lb = [['Debt', r.debt[i] || 0, '#DC2626'], ['Other liabilities', (r.tl[i] || 0) - (r.debt[i] || 0), '#FCA5A5'], ["Shareholders' equity", r.eq[i], '#059669']];
  const box = (t, sub, arr) => `<div class="fs-card"><h4>${t}</h4><div class="fs-sub">${sub}</div><div class="fs-gauge">${arr.map(a => `<i style="width:${Math.max(0, a[1] / ta * 100).toFixed(1)}%;background:${a[2]}" title="${esc(a[0])}"></i>`).join('')}</div>${arr.map(a => `<div class="fs-mrow"><span><em style="background:${a[2]}"></em>${a[0]}</span><b>${money(a[1], 1)} <small>${pct(a[1] / ta * 100, 0)}</small></b></div>`).join('')}</div>`;
  const per = r.E[i].startsWith('TTM') ? 'As of ' + dlong(r.E[i]) : plab(r.E[i], P);
  return `<div class="fs-two">${box('What It Owns', `${per} · total assets ${money(ta, 1)}`, A)}${box('What It Owes, And What Belongs To Shareholders', per, Lb)}</div>`;
}
function chartCF(r, P) {
  const i = r.n - 1, ocf = r.ocf[i], cx = r.capex[i] || 0, fcf = r.fcf[i], buy = r.buy[i] || 0, div = r.div ? r.div[i] || 0 : 0, kept = nz(fcf) ? fcf - buy - div : null; if (!nz(ocf) || !nz(fcf)) return '';
  const step = [['Cash From Operations', 0, ocf, '#2F6BFF'], ['Capital Spending', fcf, ocf, '#DC2626', -cx], ['Free Cash Flow', 0, fcf, '#059669'], ['Share Buybacks', kept + div, fcf, '#F28C28', -buy], ...(r.div ? [['Dividends', kept, kept + div, '#A855F7', -div]] : []), ['Left Over', Math.min(0, kept), Math.max(0, kept), '#94A3B8', kept]];
  const W = 900, H = 220, T = 26, B = 36, all = step.flatMap(z => [z[1], z[2]]), mx = Math.max(1, ...all), mn = Math.min(0, ...all), y = v => T + (mx - v) / (mx - mn) * (H - T - B);
  const cw = W / step.length; let g = '';
  step.forEach((s, k) => { const x = cw * k + cw * 0.18, w = cw * 0.64, y1 = y(Math.max(s[1], s[2])), y2 = y(Math.min(s[1], s[2])); const val = s[4] != null ? s[4] : s[2] - s[1];
    g += `<rect x="${x}" y="${y1.toFixed(1)}" width="${w}" height="${Math.max(2, y2 - y1).toFixed(1)}" rx="4" fill="${s[3]}"/><text x="${x + w / 2}" y="${(y1 - 7).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${s[3] === '#94A3B8' ? '#475569' : s[3]}">${val < 0 ? '−' : ''}${money(Math.abs(val), 2)}</text><text x="${x + w / 2}" y="${H - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">${s[0]}</text>`; });
  return `<div class="fs-sc"><svg viewBox="0 0 ${W} ${H}" class="fs-svg" font-family="Inter,sans-serif">${g}</svg></div>`;
}
/* Year by year for the Balance Sheet and Cash Flow tabs (Zev, December 28th, 2026: "is there anything that you want to take from this and do slightly different"). NVIDIA ONLY until he approves: HIST is its own switch.
   Owns/owes = one column split in two, instead of two bars and a line. Cash = what came in above the line, what it was spent on below it, instead of three lines. */
const HIST = t => !!(window.TWNV && window.TWNV(t));
function hist(r, P, k) { if (!HIST(DATA.cur.t)) return ''; const n = r.n, W = 900, H = 300, L = 60, T = 30, B = 50, cw = (W - L - 8) / n, bw = Math.min(46, cw * .56), S = k === 'bs' ? r.E.map((e, i) => r.ta[i] > 0 && nz(r.tl[i]) ? { up: [['Belongs to shareholders', r.ta[i] - r.tl[i], '#34C08B'], ['Owes', r.tl[i], '#F28B82']], dn: [] } : null) : r.E.map((e, i) => nz(r.ocf[i]) ? { up: [['Made by the business', Math.max(0, r.ocf[i]), '#2F6BFF']], dn: [['Lost by the business', Math.max(0, -r.ocf[i]), '#DC2626'], ['Equipment and buildings', r.capex[i] || 0, '#F2A65A'], ['Given to shareholders', ((r.buy || [])[i] || 0) + ((r.div || [])[i] || 0), '#A855F7']] } : null);
  const ok = S.map((x, i) => x ? i : -1).filter(i => i >= 0); if (ok.length < 3) return ''; const sum = a => a.reduce((x, y) => x + y[1], 0), mx = Math.max(...ok.map(i => sum(S[i].up)), 1) * 1.08, mn = Math.max(...ok.map(i => sum(S[i].dn)), 0) * 1.1, y = v => T + (mx - v) / (mx + mn) * (H - T - B), sm = v => money(v, v >= 1e10 ? 0 : 1); let g = '', hits = '';
  S.forEach((x, i) => { const cx = L + cw * i + cw / 2, X = cx - bw / 2; if (x) { let a = 0; x.up.slice().reverse().forEach(z => { if (z[1] > 0) g += `<rect x="${X}" y="${y(a + z[1])}" width="${bw}" height="${Math.max(1, y(a) - y(a + z[1]))}" fill="${z[2]}"/>`; a += z[1]; }); g += `<text x="${cx}" y="${y(a) - 7}" text-anchor="middle" font-size="12" font-weight="700" fill="#0B1B3F">${sm(a)}</text>`; let b = 0; x.dn.forEach(z => { if (z[1] > 0) g += `<rect x="${X}" y="${y(-b)}" width="${bw}" height="${Math.max(1, y(-b - z[1]) - y(-b))}" fill="${z[2]}"/>`; b += z[1]; }); if (b > mn * .02) g += `<text x="${cx}" y="${y(-b) + 15}" text-anchor="middle" font-size="12" font-weight="700" fill="#B45309">−${sm(b)}</text>`; const all = x.up.concat(x.dn).filter(z => z[1] > 0); hits += `<rect class="hv" x="${L + cw * i}" y="4" width="${cw}" height="${H - 8}" fill="transparent" data-tip="${esc([plab(r.E[i], P), ...all.map(z => z[0] + ': ' + money(z[1])), k === 'bs' ? 'Owes ' + Math.round(r.tl[i] / r.ta[i] * 100) + '¢ of every $1 it owns' : 'Left after both: ' + money(sum(x.up) - sum(x.dn))].join('|'))}"/>`; }
    g += `<text x="${cx}" y="${H - (k === 'bs' ? 26 : 10)}" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">${plab(r.E[i], P).replace('Last 12 Mo.', 'Last 12M').replace(/^FY /, '').replace(/^(Q\d) 20/, '$1 ')}</text>`; if (k === 'bs' && x) g += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#C2410C">${Math.round(r.tl[i] / r.ta[i] * 100)}¢</text>`; });
  g = `<line x1="${L}" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="#94A3B8"/>` + (k === 'bs' ? `<text x="0" y="${H - 8}" font-size="12" font-weight="700" fill="#C2410C">Owes</text>` : '') + g + hits; const a = ok[0], z = ok[ok.length - 1], per = i => plab(r.E[i], P).replace(/^FY /, 'fiscal ').replace('Last 12 Mo.', 'the last 12 months');
  let h, d; if (k === 'bs') { const c = i => Math.round(r.tl[i] / r.ta[i] * 100); h = c(z) < c(a) - 2 ? 'It Owes Less Of What It Owns Than Before' : c(z) > c(a) + 2 ? 'It Owes More Of What It Owns Than Before' : 'What It Owes Has Kept Pace With What It Owns'; d = `Today it owes <b>${c(z)}¢</b> of every $1 it owns. In ${per(a)} it was <b>${c(a)}¢</b>. Lower is safer.`; }
  else { const I = r.ocf[z], G = sum(S[z].dn.slice(2)), Q = sum(S[z].dn.slice(1, 2)); h = I <= 0 ? 'More Cash Went Out Than Came In' : G + Q > I ? 'It Spent More Than It Brought In' : 'It Brings In More Than It Spends'; d = I > 0 ? `In ${per(z)} the business made <b>${money(I, 1)}</b>. It spent <b>${money(Q, 1)}</b> on equipment and gave <b>${money(G, 1)}</b> back to shareholders. The rest went into savings, investments and buying other companies.` : `In ${per(z)} running the business used up <b>${money(-I, 1)}</b>.`; }
  const lg = (k === 'bs' ? [['Belongs To Shareholders', '#34C08B'], ['Owes', '#F28B82']] : [['Made By The Business', '#2F6BFF'], ['Equipment And Buildings', '#F2A65A'], ['Buybacks And Dividends', '#A855F7']]).map(x => `<span><i style="background:${x[1]}"></i>${x[0]}</span>`).join('');
  return `<div class="fs-card"><h4>${k === 'bs' ? 'What It Owns And What It Owes' : 'Cash In, Cash Out'}, ${P === 'A' ? 'Year By Year' : 'Quarter By Quarter'}</h4><p style="margin:2px 0 8px;font:400 15px/1.5 Inter,sans-serif;color:#0B1B3F"><b style="color:#1E4FD8">${h}.</b> ${d}</p><div class="fs-leg">${lg}</div><div class="fs-sc"><svg viewBox="0 0 ${W} ${H}" class="fs-svg" font-family="Inter,sans-serif">${g}</svg></div></div>`; }
const CIKN = c => String(+c);
const seg = (k, opts) => `<div class="fs-seg">${opts.map(o => `<button type="button" data-fs="${k}:${o[0]}" class="${ST[k] === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
const furl = (d, acc) => `https://www.sec.gov/Archives/edgar/data/${CIKN(d.cik)}/${acc.replace(/-/g, '')}/${acc}-index.htm`;
function table(r, P) {
  const fl = ci => { const d = DATA.cur, acc = (d[P].acc || [])[ci]; if (!acc || ST.v !== '$') return ''; const form = P === 'A' ? '10-K' : ((d.Q.form || [])[ci] || '10-Q'); return `<a class="fs-fl" href="${furl(d, acc)}" target="_blank" rel="noopener" title="Open the ${form} on sec.gov">${form} ↗</a>`; };
  const E = r.E, d = DATA.cur, e4 = (d[P].r.e4 || []);
  const rows = ROWS[ST.s].filter(([k]) => { const a = k === 'fcf' ? r.fcf : r[k]; return a && a.some(nz); });
  const head = `<tr><th>${SNAME[ST.s]} · ${ST.v === '%' ? (ST.s === 'bs' ? '% Of Total Assets' : '% Of Revenue') : ST.v === 'g' ? (P === 'A' ? 'Growth Vs Year Before' : 'Growth Vs Same Quarter A Year Before') : 'USD'}</th><th class="fs-tr">Trend</th>${E.map((e, ci) => `<th title="${ST.s === 'bs' && e.startsWith('TTM') ? 'As of ' + dlong(e) : e.startsWith('TTM') ? '12 months to ' + dlong(e) + ' (latest four quarters)' : (P === 'A' ? 'Fiscal year' : 'Quarter') + ' ended ' + dlong(e)}">${ST.s === 'bs' && e.startsWith('TTM') ? MON[+e.split('-')[1] - 1].slice(0, 3) + ' ' + e.slice(4, 8) : plab(e, P)}${fl(ci)}</th>`).join('')}</tr>`;
  const body = rows.map(([k, lab, kind, f]) => { const arr = k === 'capex' ? r.capexN : k === 'buy' ? r.buyN : k === 'div' ? r.divN : r[k]; const col = kind === 'k' ? '#0B1B3F' : '#94A3B8';
    return `<tr class="fs-${kind}"><td>${esc(lab)}</td><td class="fs-tr">${kind === 'k' || k === 'eps' ? spark(arr, k === 'ni' ? '#059669' : k === 'op' ? '#0E7490' : k === 'rev' ? '#2F6BFF' : col) : ''}</td>${E.map((e, i) => { const x = disp(k, f, i, r); const yy = ST.v === '$' && kind === 'k' && k !== 'eq' && ST.s !== 'bs' ? gro(r[k] ? r[k][i] : arr[i], pvk(r, k, i)) : null; return `<td class="${x.c}">${x.t}${k === 'eps' && P === 'Q' && e4.includes(i) && ST.v === '$' ? '<sup>*</sup>' : ''}${nz(yy) ? `<span class="fs-yy ${cl(yy)}">${sgp(yy, 0)}</span>` : ''}</td>`; }).join('')}</tr>`; }).join('');
  const d0 = DATA.cur, P0 = P, li = (d0[P0].acc || []).length - 1, lacc = li >= 0 ? d0[P0].acc[li] : null, lform = P0 === 'A' ? '10-K' : ((d0.Q.form || [])[li] || '10-Q');
  const tools = `<div class="fs-tools"><span class="fs-tl">${lacc ? `<a href="${furl(d0, lacc)}" target="_blank" rel="noopener">📄 View Latest Filing (${lform}, ${plab(d0[P0].end[li], P0)}) ↗</a><small>Every column links to its own filing on sec.gov, free.</small>` : ''}</span><span class="fs-vw">${seg('v', [['$', '$'], ['%', ST.s === 'bs' ? '% Of Assets' : '% Of Revenue'], ['g', 'Growth']])}</span><button type="button" class="fs-dl" data-paid="Download financial statements" data-paid-sub="Download the full income statement, balance sheet and cash flow as Excel or a Tickerwise PDF, with every year and quarter.">⬇ Download Excel / PDF <span>🔒 Pro</span></button></div>`;
  return tools + `<div class="fs-tw"><table class="fs-t"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}
function render(box) {
  const d = DATA.cur; if (!d.A.end.length) ST.p = 'Q'; else if (d.half && ST.s !== 'bs') ST.p = 'A'; /* full results only twice a year */ const P = ST.p, r = series(d, P), last = r.E[r.n - 1];
  const cfC = ST.s === 'cf' ? chartCF(r, P) : ''; const vis = ST.s === 'is' ? `<div class="fs-card"><h4>Revenue, Profit And Margins</h4><div class="fs-sub">${P === 'A' ? 'Fiscal years' + (odd() ? ' ending in ' + fyM() : '') : 'Calendar quarters'} · bars in dollars, ${window.TWNV && window.TWNV(d.t) ? 'lines in percent' : 'line is gross margin'}</div>${chartIS(r, P)}</div>` : ST.s === 'bs' ? chartBS(r, P) : !cfC ? '' : `<div class="fs-card"><h4>Where The Cash Went · ${plab(last, P)}</h4><div class="fs-sub">From the cash the business made to what was left after investment${r.div ? ', buybacks and dividends' : ' and buybacks'}</div>${cfC}</div>`;
  box.innerHTML = `<div class="card-h"><h3>Full Financial Statements</h3><span>${d.name} · from SEC filings</span></div>
    <div class="fs-bar">${seg('s', [['is', '<span class="fs-lg">Income Statement</span><span class="fs-sm">Income</span>'], ['bs', '<span class="fs-lg">Balance Sheet</span><span class="fs-sm">Balance</span>'], ['cf', 'Cash Flow']])}<div class="fs-bar2">${seg('p', d.half && ST.s !== 'bs' ? [['A', 'Annual']] : d.A.end.length ? [['A', 'Annual'], ['Q', d.half ? 'Half-Year' : 'Quarterly']] : [['Q', 'Quarterly']])}</div></div>
    ${(Date.now() - Date.parse(d.Q.end[d.Q.end.length - 1])) / 864e5 > 150 ? `<p style="margin:0 0 12px;padding:10px 14px;border-radius:10px;background:#FFF7E8;border-left:5px solid #D97706;font:500 14px/1.5 Inter,sans-serif;color:#0B1B3F"><b>Good to know:</b> the newest complete numbers in the SEC's data are from ${dlong(d.Q.end[d.Q.end.length - 1])}. We add newer ones as soon as they are there.</p>` : ''}<div class="fs-chips">${chips(r, P)}</div>${vis}${ST.s === 'is' ? '' : hist(r, P, ST.s)}${table(r, P)}
    <p class="fs-src">Source: SEC EDGAR, ${d.name}'s 10-K (annual) and 10-Q (quarterly) filings, as reported (GAAP). ${r.hasT ? `Last 12 Mo. = the latest four quarters, to ${dlong(last)} (balance sheet: as of that date); the next annual report covers the fiscal year ending in ${fyM()}. ` : `Latest: ${P === 'A' ? 'fiscal year' : 'quarter'} ended ${dlong(last)}. `} ${ST.s === 'cf' ? 'Free cash flow = cash from operations minus capital spending. ' : ''}${ST.s === 'bs' ? 'Total liabilities = total assets minus shareholders’ equity. ' : ''}${P === 'Q' && ST.s === 'is' ? 'Fourth-quarter figures = full year minus the first three quarters; * fourth-quarter EPS is net income ÷ full-year diluted shares. ' : ''}${ST.s === 'cf' && P === 'Q' ? 'Quarterly cash flows are worked out from the year-to-date totals in each filing. ' : ''}${(d.splits || []).length ? `Shares and EPS are restated for the stock splits of ${d.splits.map(x => dlong(x[0]) + ' (' + x[1] + ' for 1)').join(' and ')}. ` : ''}${P === 'Q' && odd() ? `Quarters are named by the calendar; ${d.name}'s own fiscal year ends in ${fyM()}. ` : ''}Read ${dlong(d.read)}.</p>`;
  $$('[data-fs]', box).forEach(b => b.onclick = () => { const [k, v] = b.dataset.fs.split(':'); ST[k] = v; render(box); });
  const tw = $('.fs-tw', box); if (tw) tw.scrollLeft = tw.scrollWidth; const sc = $('.fs-sc', box); if (sc) { const go = () => { sc.scrollLeft = sc.scrollWidth; }; go(); setTimeout(go, 400); } /* phones: the chart is full size and slides; start at the latest */
}
const CSS = `#fs-box{margin-bottom:18px}#fs-box .card-h span{color:#64748B;font-size:13px}
.fs-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:4px 0 14px}.fs-bar2{display:flex;gap:10px;flex-wrap:wrap}
.fs-seg{display:inline-flex;background:#EEF2F8;border-radius:12px;padding:3px;gap:2px;max-width:100%;overflow-x:auto}.fs-seg button{border:0;background:none;padding:7px 13px;border-radius:9px;font:600 13.5px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.fs-seg button.on{background:#fff;color:#0B1B3F;box-shadow:0 1px 3px rgba(15,23,42,.12)}
.fs-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}.fs-chip{border:1.5px solid var(--line,#E5EAF3);border-radius:12px;padding:10px 13px;min-width:0;background:#fff}.fs-chip small{display:block;color:#64748B;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fs-chip b{display:block;font:800 21px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.fs-chip i{display:block;font-style:normal;font-size:12px;font-weight:700;color:#64748B}
.fs-up{color:#059669!important}.fs-dn{color:#DC2626!important}.fs-neg{color:#B91C1C}
.fs-card{border:1.5px solid var(--line,#E5EAF3);border-radius:14px;padding:14px 16px;margin-bottom:14px;background:#fff;min-width:0}.fs-card h4{margin:0 0 2px;font:700 16px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.fs-sub{color:#64748B;font-size:12.5px;margin-bottom:8px}
.fs-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:#64748B;margin:0 0 4px}.fs-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}.fs-leg i.ln{height:3px;border-radius:2px;vertical-align:2px}
.fs-svg{display:block;width:100%;height:auto}
.fs-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.fs-gauge{height:12px;border-radius:7px;background:#EEF2F7;overflow:hidden;display:flex;margin:4px 0 10px}.fs-gauge i{display:block;height:100%}
.fs-mrow{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:13.5px;border-bottom:1px solid #F1F5F9;padding:6px 0}.fs-mrow span{display:flex;align-items:center;gap:7px;min-width:0}.fs-mrow em{width:9px;height:9px;border-radius:3px;flex:none}.fs-mrow b{color:#0B1B3F;white-space:nowrap}.fs-mrow small{color:#64748B;font-weight:600;margin-left:4px}
.fs-tw{overflow-x:auto;border:1.5px solid var(--line,#E5EAF3);border-radius:12px;background:#fff}
.fs-t{border-collapse:collapse;width:100%;font-size:13.5px}.fs-t th,.fs-t td{padding:8px 10px;text-align:right;white-space:nowrap;border-bottom:1px solid #EEF2F7}
.fs-t th{background:#F8FAFC;color:#64748B;font:700 11.5px Inter,sans-serif;letter-spacing:.03em;text-transform:uppercase}
.fs-t td:first-child,.fs-t th:first-child{text-align:left;position:sticky;left:0;background:#fff;z-index:1;min-width:200px;box-shadow:1px 0 0 #EEF2F7}.fs-t th:first-child{background:#F8FAFC}
.fs-t tr.fs-k td{font-weight:700;color:#0B1B3F;background:#F5F8FF}.fs-t tr.fs-k td:first-child{background:#F5F8FF}.fs-t tr.fs-s td:first-child{padding-left:26px;color:#334155}
.fs-tr{width:86px}.fs-sp{width:80px;height:22px;display:block;margin-left:auto}.fs-yy{display:block;font-size:11px;font-weight:600}.fs-t sup{color:#7C3AED;font-weight:800}
.fs-fl{display:block;font:600 10.5px Inter,sans-serif;letter-spacing:0;text-transform:none;color:#2F6BFF;text-decoration:none;margin-top:2px}.fs-fl:hover{text-decoration:underline}
.fs-tools{display:flex;justify-content:space-between;align-items:center;gap:10px 16px;flex-wrap:wrap;margin:0 0 10px}.fs-tl a{font:700 13.5px Inter,sans-serif;color:#2F6BFF;text-decoration:none}.fs-tl a:hover{text-decoration:underline}.fs-tl small{display:block;color:#64748B;font-size:12px;margin-top:2px}
.fs-dl{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 14px;border:1.5px solid #0B1B3F;border-radius:12px;background:#fff;color:#0B1B3F;font:700 13.5px Inter,sans-serif;cursor:pointer;white-space:nowrap}.fs-dl:hover{background:#0B1B3F;color:#fff}.fs-dl span{font:800 11px Inter,sans-serif;background:#FEF3C7;color:#92400E;border-radius:999px;padding:2px 8px}
.fs-src{font-size:12px;color:#64748B;margin:10px 0 0;line-height:1.5}
@media(max-width:860px){.fs-chips{grid-template-columns:1fr 1fr}.fs-two{grid-template-columns:1fr}}
/* $ / % Of Revenue / Growth sits right above the table, beside View Latest Filing (Zev, December 27th, 2026) */.fs-tools .fs-vw{margin-right:auto;margin-left:14px}.fs-sm{display:none}@media(max-width:760px){.fs-tools .fs-vw{margin:0;order:3;width:100%}.fs-tools .fs-vw .fs-seg{display:flex}.fs-tools .fs-vw .fs-seg button{flex:1}.fs-sc{overflow-x:auto;-webkit-overflow-scrolling:touch}.fs-sc .fs-svg{width:900px;max-width:none}.fs-dl{max-width:100%;box-sizing:border-box;padding:0 8px;font-size:9.5px}}@media(max-width:520px){.fs-lg{display:none}.fs-sm{display:inline}#fs-box .card-h{flex-direction:column;align-items:flex-start;gap:2px}.fs-chip small{white-space:normal}.fs-t{font-size:12.5px}.fs-t td:first-child,.fs-t th:first-child{min-width:132px;white-space:normal}.fs-tr{display:none}.fs-chip b{font-size:18px}.fs-seg button{padding:7px 10px;font-size:12.5px}}`;
let busy = 0;
async function run() {
  const m = location.hash.match(/^#\/stock\/([A-Za-z.\-]+)\/financials/); if (!m) return; const t = m[1].toUpperCase(); if (window.TWNV && !window.TWNV(t) || DATA[t] === 'no') return;
  const main = $('#app .sp-body .main'); if (!main || $('#fs-box', main)) return;
  if (!$('#fs-css')) { const s = document.createElement('style'); s.id = 'fs-css'; s.textContent = CSS; document.head.appendChild(s); }
  if (busy) return; busy = 1;
  try { if (!DATA[t]) DATA[t] = await fetch(BASE + t + '.json?v=' + Math.floor(Date.now() / 36e5)).then(x => { if (!x.ok) throw 0; return x.json(); }); } catch (e) { DATA[t] = 'no'; busy = 0; return; }
  busy = 0; const main2 = $('#app .sp-body .main'); if (!main2 || $('#fs-box', main2)) return;
  if (DATA[t] === 'no') return; DATA.cur = DATA[t]; const box = document.createElement('div'); box.className = 'card'; box.id = 'fs-box'; main2.prepend(box); render(box);
}
window.addEventListener('hashchange', () => setTimeout(run, 50));
new MutationObserver(() => { if (/\/financials/.test(location.hash)) run(); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
setTimeout(run, 300);
})();
