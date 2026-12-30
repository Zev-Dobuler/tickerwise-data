(function () {
'use strict';
const TW = window.TW, S = TW.stocks, BY = {};
S.forEach(s => { BY[s.t] = s; });
const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
const app = $('#app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nz = v => v !== null && v !== undefined && !Number.isNaN(v);
const sg = (v, d = 1) => { if (!nz(v)) return '—'; const r = +v.toFixed(d); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(d) + '%'; };
const pc = (v, d = 0) => { if (!nz(v)) return '—'; const r = +v.toFixed(d); return (r < 0 ? '−' : '') + Math.abs(r).toFixed(d) + '%'; };
const cls = v => !nz(v) ? '' : v > 0 ? 'up' : v < 0 ? 'dn' : '';
const money = m => { if (!nz(m)) return '—'; const a = Math.abs(m), s = m < 0 ? '−$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(a >= 10000 ? 0 : 1) + 'B' : s + (a >= 10 ? a.toFixed(0) : a.toFixed(1)) + 'M'; };
const dfmt = d => { if (!d || !/^\d{4}-\d\d-\d\d/.test(d)) return '—'; const x = new Date(d + 'T12:00:00Z'); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
const daysTo = d => { if (!d || !/^\d{4}-\d\d-\d\d/.test(d)) return null; return Math.round((new Date(d + 'T12:00:00Z') - new Date(TW.asof + 'T12:00:00Z')) / 864e5); };
$('#asof').textContent = dfmt(TW.asof);

const SEC_COL = { 'Semiconductors': ['#2F6BFF', '#00B3C7'], 'AI Infrastructure': ['#7C4DFF', '#2F6BFF'], 'Software & Internet': ['#00A3FF', '#7C4DFF'], 'Quantum': ['#9B5CFF', '#FF4DA6'],
  'Space & Defense': ['#0B1B3F', '#2F6BFF'], 'Energy & Power': ['#FFB020', '#FF6B35'], 'Financials': ['#00B86B', '#00A3FF'], 'Healthcare': ['#FF4D6D', '#FF8FA3'],
  'Industrials': ['#475569', '#0EA5E9'], 'Materials': ['#B45309', '#F59E0B'], 'Consumer': ['#EC4899', '#F59E0B'], 'Diversified': ['#64748B', '#94A3B8'] };
const logo = (s, big) => { const c = SEC_COL[s.sec] || SEC_COL.Diversified; const t = s.t.replace('-', '.'); return `<div class="logo${big ? ' lg' : ''}" style="background:linear-gradient(135deg,${c[0]},${c[1]})">${esc(t.length > 4 ? t.slice(0, 4) : t)}</div>`; };
const SC_COL = v => v >= 8 ? '#00B86B' : v >= 6 ? '#2F6BFF' : v >= 4 ? '#FFB020' : '#F0324F';
const SC_LBL = v => v >= 9 ? 'Outstanding' : v >= 7 ? 'Strong' : v >= 5 ? 'Neutral' : v >= 3 ? 'Weak' : 'Poor';
const P_COL = v => v >= 70 ? '#00B86B' : v >= 50 ? '#2F6BFF' : v >= 35 ? '#FFB020' : '#F0324F';
const PILLARS = [['m', 'Momentum'], ['e', 'Earnings'], ['g', 'Growth'], ['p', 'Profitability'], ['b', 'Financial Health']];
const ring = (v, size = 64, max = 10, label = '/10') => { const sw = size < 60 ? 4 : 7, r = size / 2 - sw / 2 - 1.5, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, v / max));
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#EEF2F8" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${max === 10 ? SC_COL(v) : P_COL(v)}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}"/></svg><div class="v"><b style="font-size:${size > 80 ? 30 : size > 60 ? 20 : 15}px">${v}</b>${size > 70 ? `<span>${label}</span>` : ''}</div></div>`; };
const pbars = s => PILLARS.map(([k, n]) => `<div class="pbar"><span>${n}</span><div class="t"><i style="width:${s.P[k]}%;background:${P_COL(s.P[k])}"></i></div><b>${s.P[k]}</b></div>`).join('');
const RISK = { china: 'China & Taiwan', tariffs: 'Tariffs & Trade', ai: 'AI Spending Cycle', rates_high: 'Higher Interest Rates', rates_low: 'Falling Interest Rates', rare: 'Rare Earths & Supply Chain',
  comp: 'Competition', policy: 'Government Policy', recession: 'Recession', funding: 'Funding & Dilution', concentration: 'Customer Concentration', crypto: 'Crypto Prices', oil: 'Oil Prices', energy: 'Energy Prices',
  credit: 'Credit Losses', regulation: 'Regulation', defense: 'Defense Budgets', execution: 'Execution', valuation: 'Valuation' };
const rname = k => RISK[k] || k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

/* ---------- watchlist (this browser only) ---------- */
const WL_KEY = 'tw-watchlist';
let WL = []; try { WL = JSON.parse(localStorage.getItem(WL_KEY) || '[]').filter(t => BY[t]); } catch (e) { WL = []; }
const wlSave = () => { try { localStorage.setItem(WL_KEY, JSON.stringify(WL)); } catch (e) {} };
const wlHas = t => WL.includes(t);
const wlToggle = t => { WL = wlHas(t) ? WL.filter(x => x !== t) : WL.concat(t); wlSave(); };

/* ---------- search ---------- */
const search = q => { q = q.trim().toUpperCase(); if (!q) return [];
  const sc = s => { const n = s.n.toUpperCase(); if (s.t === q) return 0; if (s.t.startsWith(q)) return 1; if (n.startsWith(q)) return 2; if (n.includes(q)) return 3; if (s.th.toUpperCase().includes(q) || s.sec.toUpperCase().includes(q)) return 4; return 9; };
  return S.map(s => [sc(s), s]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || b[1].ws - a[1].ws).slice(0, 8).map(x => x[1]); };
function attachSearch(input, box, onPick) {
  let hi = -1, res = [];
  const draw = () => { res = search(input.value); hi = res.length ? 0 : -1;
    box.innerHTML = res.length ? res.map((s, i) => `<a href="#/stock/${s.t}" data-t="${s.t}" class="${i === hi ? 'hi' : ''}">${logo(s)}<span class="tk">${esc(s.t)}</span><span class="nm">${esc(s.n)}</span><span class="badge" style="background:${SC_COL(s.ws)}1A;color:${SC_COL(s.ws)}">${s.ws}/10</span></a>`).join('')
      : (input.value.trim() ? `<div class="empty">No match in our coverage yet. Try a ticker like NVDA, or browse the <a href="#/screener">screener</a>.</div>` : '');
    box.classList.toggle('show', !!input.value.trim()); };
  input.addEventListener('input', draw);
  input.addEventListener('focus', () => { if (input.value.trim()) draw(); });
  input.addEventListener('keydown', e => { const items = $$('a', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((a, i) => a.classList.toggle('hi', i === hi)); }
    else if (e.key === 'Enter') { e.preventDefault(); const t = res[hi >= 0 ? hi : 0]; if (t) { pick(t.t); } }
    else if (e.key === 'Escape') { box.classList.remove('show'); input.blur(); } });
  box.addEventListener('mousedown', e => { const a = e.target.closest('a[data-t]'); if (a) { e.preventDefault(); pick(a.dataset.t); } });
  document.addEventListener('click', e => { if (!box.contains(e.target) && e.target !== input) box.classList.remove('show'); });
  function pick(t) { box.classList.remove('show'); input.value = ''; input.blur(); if (onPick) onPick(t); else location.hash = '#/stock/' + t; }
}
attachSearch($('#navq'), $('#navac'));

/* ---------- tape ---------- */
(function tape() { const L = S.filter(s => nz(s.ret.r1m)).sort((a, b) => b.ws - a.ws || a.t.localeCompare(b.t)).slice(0, 60);
  const item = s => `<a href="#/stock/${s.t}"><b>${esc(s.t)}</b><span class="${cls(s.ret.r1m)}">${sg(s.ret.r1m)} 1M</span><span style="color:#8FA0BF">· ${s.ws}/10</span></a>`;
  $('#tape').innerHTML = `<div class="tape-in">${L.map(item).join('')}</div>`; })();

/* ---------- derived insights ---------- */
function takeaways(s) {
  const bull = [], bear = [], T = s.tech, E = s.earn, M = s.mg;
  if (nz(T.v200)) (T.v200 >= 0 ? bull : bear).push(T.v200 >= 0 ? `Trading ${pc(T.v200)} above its 200-day trend line — the long-term trend is up.` : `Trading ${pc(-T.v200)} below its 200-day trend line — the long-term trend is down.`);
  if (nz(T.rsi)) { if (T.rsi < 30) bull.push(`Oversold (RSI ${T.rsi}): selling looks stretched, a zone where rebounds often start.`); else if (T.rsi > 70) bear.push(`Overbought (RSI ${T.rsi}): the run-up may need to cool off.`); }
  if (nz(T.off) && T.off <= -40) bear.push(`Down ${pc(-T.off)} from its 52-week high.`);
  if (nz(s.ret.vq)) { if (s.ret.vq >= 20) bull.push(`Beat the Nasdaq 100 by ${pc(s.ret.vq)} over the past year.`); else if (s.ret.vq <= -20) bear.push(`Lagged the Nasdaq 100 by ${pc(-s.ret.vq)} over the past year.`); }
  if (nz(E.l8)) { if (E.l8 >= 75) bull.push(`Beat earnings estimates in ${E.l8}% of the last 8 quarters.`); else if (E.l8 <= 40) bear.push(`Missed earnings estimates more often than not (beat rate ${E.l8}% over 8 quarters).`); }
  if (E.streak >= 4) bull.push(`On a ${E.streak}-quarter streak of earnings beats.`);
  if (E.rt === 'Accelerating') bull.push('Revenue growth is accelerating quarter over quarter.'); else if (E.rt === 'Decelerating') bear.push('Revenue growth is slowing down.');
  if (nz(s.rg)) { if (s.rg >= 25) bull.push(`Revenue grew ${pc(s.rg)} year over year.`); else if (s.rg < 0) bear.push(`Revenue shrank ${pc(-s.rg)} year over year.`); }
  if (nz(M.net)) { if (M.net >= 15) bull.push(`Highly profitable: ${pc(M.net)} net margin.`); else if (M.net < 0) bear.push(`Not yet profitable (net margin ${pc(M.net)}).`); }
  if (nz(M.fcf) && M.fcf >= 15) bull.push(`Strong cash generator: ${pc(M.fcf)} free-cash-flow margin.`);
  if (s.gw) { if (s.gw.s >= 85 && s.gw.gia < 10) bull.push('Clean balance sheet with little acquisition goodwill.'); else if (s.gw.s < 40) bear.push(`Acquisition-heavy balance sheet (Goodwill Score ${s.gw.s}/100: ${s.gw.f.toLowerCase()}).`); }
  if (s.run && s.run.p === false && nz(s.run.m) && s.run.m < 18) bear.push(`Burning cash: about ${s.run.m} months of runway at the current pace.`);
  if (s.risk && s.risk.top) bear.push(`Biggest risk factor: ${rname(s.risk.top)}.`);
  return { bull: bull.slice(0, 5), bear: bear.slice(0, 5) };
}
const trend = T => !nz(T.v50) || !nz(T.v200) ? 'Unclear' : T.v50 > 0 && T.v200 > 0 ? 'Uptrend' : T.v50 < 0 && T.v200 < 0 ? 'Downtrend' : 'Mixed';
const trendBadge = T => { const t = trend(T); return `<span class="badge ${t === 'Uptrend' ? 'b-up' : t === 'Downtrend' ? 'b-dn' : 'b-am'}">${t}</span>`; };
const rsiTxt = r => !nz(r) ? '—' : r < 30 ? 'Oversold' : r > 70 ? 'Overbought' : 'Neutral';

/* ---------- charts ---------- */
function revChart(s) {
  const q = s.fq.filter(x => nz(x.rev)); if (q.length < 2) return '<p class="muted">Quarterly financials are not available for this company yet.</p>';
  const W = 760, H = 280, pl = 54, pr = 46, pt = 16, pb = 34, iw = W - pl - pr, ih = H - pt - pb;
  const mx = Math.max(...q.map(x => x.rev)) * 1.1, mn = Math.min(0, ...q.map(x => x.rev));
  const bw = iw / q.length, y = v => pt + ih - (v - mn) / (mx - mn) * ih;
  const nm = q.map(x => x.npm).filter(nz), nmx = Math.max(10, ...nm), nmn = Math.min(-10, ...nm), ny = v => pt + ih - (Math.max(nmn, Math.min(nmx, v)) - nmn) / (nmx - nmn) * ih;
  let g = `<defs><linearGradient id="gA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2F6BFF"/><stop offset="1" stop-color="#00B3C7"/></linearGradient><pattern id="hE" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#DCE6FF"/><line x1="0" y1="0" x2="0" y2="6" stroke="#9DB5FF" stroke-width="2"/></pattern></defs>`;
  for (let i = 0; i <= 4; i++) { const v = mn + (mx - mn) * i / 4, yy = y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="#EEF2F8"/><text x="${pl - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#64748B">${money(v)}</text>`; }
  const fe = q.findIndex(x => x.k === 'E');
  if (fe >= 0) g += `<rect x="${pl + fe * bw}" y="${pt}" width="${(q.length - fe) * bw}" height="${ih}" fill="#F5F8FF"/><text x="${pl + fe * bw + 6}" y="${pt + 12}" font-size="11" fill="#2F6BFF" font-weight="700">ANALYST ESTIMATES</text>`;
  q.forEach((x, i) => { const bx = pl + i * bw + bw * 0.18, w = bw * 0.64, top = y(Math.max(0, x.rev)), bot = y(Math.min(0, x.rev));
    g += `<rect x="${bx}" y="${top}" width="${w}" height="${Math.max(1, bot - top)}" rx="4" fill="${x.k === 'E' ? 'url(#hE)' : 'url(#gA)'}"/>`;
    g += `<text x="${bx + w / 2}" y="${H - pb + 16}" text-anchor="middle" font-size="11" fill="#64748B">${esc(x.p)}</text>`; });
  const pts = q.map((x, i) => nz(x.npm) ? [pl + i * bw + bw / 2, ny(x.npm), x] : null).filter(Boolean);
  if (pts.length > 1) { g += `<polyline fill="none" stroke="#FF8A00" stroke-width="2.5" points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`;
    pts.forEach(p => { g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${p[2].k === 'E' ? '#fff' : '#FF8A00'}" stroke="#FF8A00" stroke-width="2"/>`; });
    [nmn, 0, nmx].forEach(v => { g += `<text x="${W - pr + 8}" y="${ny(v) + 4}" font-size="11" fill="#FF8A00">${Math.round(v)}%</text>`; }); }
  q.forEach((x, i) => { g += `<rect class="hv" x="${pl + i * bw}" y="${pt}" width="${bw}" height="${ih}" fill="transparent" data-tip="${esc([x.p, '~' + (x.k === 'E' ? 'Analyst estimate' : 'Reported'), 'Revenue: ' + money(x.rev), nz(x.npm) ? 'Net margin: ' + x.npm + '%' : '', nz(x.y) ? '!Y/Y growth: ' + sg(x.y) : ''].join('|'))}" data-c="${cls(x.y)}"/>`; });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Quarterly revenue and net margin">${g}</svg></div><div class="legend"><span><i style="background:#2F6BFF"></i>Revenue (reported)</span><span><i style="background:#9DB5FF"></i>Revenue (estimate)</span><span><i style="background:#FF8A00"></i>Net profit margin (right axis)</span></div>`;
}
/* ---------- Price chart (Nov 21, 2026): same data and look for every stock. Ranges 1D 1M 1Y 5Y YTD, 50/200-day averages, volume + RSI panel. ---------- */
const PX_AL = (() => { let s = ''; for (let c = 33; c < 127; c++) { const ch = String.fromCharCode(c); if (!'~|"\\,`\'<>&'.includes(ch)) s += ch; } return s; })();
const PXC = {}, PXR = {};
function pxData(t) {
  if (PXC[t]) return PXC[t]; const P = TW.PX; if (!P || !P.T || !P.T[t]) return null;
  const [e, nw, wd, nd, dd, vs, ii] = P.T[t], u = Math.pow(10, e), acc = a => { let s = 0; return a.map(x => (s += x) * u); };
  const cw = P.cw.slice(P.cw.length - nw), cd = P.cd.slice(P.cd.length - nd), wc = acc(wd), dc = acc(dd);
  const vd = P.cd.slice(P.cd.length - vs.length), vol = {}; for (let i = 0; i < vs.length; i++) if (vs[i] !== '!') vol[vd[i]] = Math.pow(10, PX_AL.indexOf(vs[i]) / 12 + 3);
  const D = cd.map((d, i) => ({ d, c: dc[i], v: vol[d] || 0 }));
  const ma = n => { let s = 0; D.forEach((x, i) => { s += x.c; if (i >= n) s -= D[i - n].c; x['m' + n] = i >= n - 1 ? s / n : null; }); }; ma(50); ma(200);
  let ag = 0, al = 0; D.forEach((x, i) => { if (!i) return; const ch = x.c - D[i - 1].c, g = Math.max(ch, 0), l = Math.max(-ch, 0);
    if (i <= 14) { ag += g / 14; al += l / 14; if (i === 14) x.rsi = al ? 100 - 100 / (1 + ag / al) : 100; }
    else { ag = (ag * 13 + g) / 14; al = (al * 13 + l) / 14; x.rsi = al ? 100 - 100 / (1 + ag / al) : 100; } });
  const Wk = cw.map((d, i) => ({ d, c: wc[i], wk: 1 }));
  let I = null; if (ii) { const iu = Math.pow(10, ii[2]); let ts = 0, ps = 0; I = { d: ii[0], prev: ii[5], p: ii[3].map((s, j) => ({ m: ii[1] + 15 * (ts += s), c: (ps += ii[4][j]) * iu })) }; }
  return (PXC[t] = { D, Wk, I });
}
const pxDate = d => new Date(d * 864e5), MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pxDs = (d, y) => { const x = pxDate(d); return MON[x.getUTCMonth()] + ' ' + x.getUTCDate() + (y ? ', ' + x.getUTCFullYear() : ''); };
const pxTm = m => { const h = Math.floor(m / 60) % 24, mm = m % 60; return (h % 12 || 12) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
const pxF = v => !nz(v) ? '—' : v >= 1000 ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '$' + v.toFixed(v < 1 ? 4 : 2);
function pxChart(s) {
  const X = pxData(s.t); if (!X || X.D.length < 5) return '<p class="muted">Price history is not available for this stock yet.</p>';
  const r = PXR[s.t] || '1Y', W = 900, pl = 12, pr = 64, pt = 14, H1 = 270, H2 = r === '1D' ? 0 : 96, gap = 26, H = pt + H1 + gap + H2 + 24, iw = W - pl - pr;
  let P, lab = '';
  const D = X.D, last = D[D.length - 1];
  if (r === '1D') { if (!X.I) return pxShell(s, r, '<p class="muted" style="padding:40px 0;text-align:center">Intraday prices are not available for this stock.</p>', ''); P = X.I.p; }
  else if (r === '1M') P = D.slice(-21);
  else if (r === '1Y') P = D.slice(-252);
  else if (r === 'YTD') { const y = pxDate(last.d).getUTCFullYear(); P = D.filter(x => pxDate(x.d).getUTCFullYear() === y); if (P.length < 2) P = D.slice(-5); }
  else { const dd = D.filter((x, i) => (D.length - 1 - i) % 5 === 0); P = X.Wk.filter(x => x.d >= last.d - 5 * 365.25 && x.d < D[0].d).concat(dd); }
  const intr = r === '1D', vals = P.map(x => x.c).concat(intr ? [X.I.prev] : P.flatMap(x => [x.m50, x.m200]).filter(nz));
  let mn = Math.min(...vals), mx = Math.max(...vals); const pad = (mx - mn) * 0.08 || mx * 0.02; mn -= pad; mx += pad;
  const xs = intr ? (m => pl + (m - 300) / (17 * 60 - 300) * iw) : (i => pl + i / (P.length - 1) * iw), y = v => pt + H1 - (v - mn) / (mx - mn) * H1;
  const xi = (x, i) => intr ? xs(x.m) : xs(i);
  let g = '';
  const tagY = [P[P.length - 1].c, P[P.length - 1].m50, P[P.length - 1].m200].filter(nz).map(v => y(v));
  for (let k = 0; k <= 4; k++) { const v = mn + (mx - mn) * k / 4; g += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#EEF2F8"/>${tagY.some(q => Math.abs(q - y(v)) < 22) ? '' : `<text x="${W - pr + 6}" y="${y(v) + 4}" font-size="11" fill="#64748B">${pxF(v)}</text>`}`; }
  if (intr) { [[300, 570, 'Pre-market'], [960, 1020, 'After hours']].forEach(([a, b, t]) => { g += `<rect x="${xs(a)}" y="${pt}" width="${xs(b) - xs(a)}" height="${H1}" fill="#F5F7FB"/><text x="${(xs(a) + xs(b)) / 2}" y="${pt + 14}" text-anchor="middle" font-size="11" fill="#94A3B8">${t}</text>`; });
    g += `<line x1="${pl}" x2="${W - pr}" y1="${y(X.I.prev)}" y2="${y(X.I.prev)}" stroke="#94A3B8" stroke-dasharray="4 4"/><text x="${pl + 4}" y="${y(X.I.prev) - 5}" font-size="11" fill="#64748B">Previous close ${pxF(X.I.prev)}</text>`; }
  const line = (k, col, w, dash) => { const pts = P.map((x, i) => nz(x[k]) ? xi(x, i).toFixed(1) + ',' + y(x[k]).toFixed(1) : null).filter(Boolean); return pts.length > 1 ? `<polyline fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" points="${pts.join(' ')}"/>` : ''; };
  const up = P[P.length - 1].c >= (intr ? X.I.prev : P[0].c), col = up ? '#00A862' : '#E5384F';
  const area = P.map((x, i) => xi(x, i).toFixed(1) + ',' + y(x.c).toFixed(1));
  g += `<defs><linearGradient id="pxg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2F6BFF" stop-opacity=".22"/><stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/></linearGradient></defs>`;
  g += `<polygon fill="url(#pxg)" points="${xi(P[0], 0).toFixed(1)},${pt + H1} ${area.join(' ')} ${xi(P[P.length - 1], P.length - 1).toFixed(1)},${pt + H1}"/>`;
  if (!intr) { g += line('m200', '#14B8A6', 1.8); g += line('m50', '#FF8A00', 1.8); }
  g += line('c', '#2F6BFF', 2.2);
  const lp = P[P.length - 1], tags = [[lp.c, '#2F6BFF']].concat(intr ? [] : [['m50', '#FF8A00'], ['m200', '#14B8A6']].filter(([k]) => nz(lp[k])).map(([k, c]) => [lp[k], c]));
  const ty = tags.map(a => y(a[0])), ord = ty.map((v, i) => i).sort((a, b) => ty[a] - ty[b]); for (let k = 1; k < ord.length; k++) if (ty[ord[k]] - ty[ord[k - 1]] < 18) ty[ord[k]] = ty[ord[k - 1]] + 18;
  tags.forEach(([v, c], k) => { g += `<rect x="${W - pr + 2}" y="${ty[k] - 9}" width="${pr - 4}" height="18" rx="4" fill="${c}"/><text x="${W - pr + 6}" y="${ty[k] + 4}" font-size="11" fill="#fff" font-weight="700">${pxF(v)}</text>`; });
  // x-axis labels
  const y2 = pt + H1 + gap, n = P.length, step = intr ? 0 : Math.max(1, Math.round(n / 7)); let lx = -99;
  if (intr) [300, 420, 570, 720, 870, 960, 1020].forEach(m => { g += `<text x="${xs(m)}" y="${y2 + H2 + 16 - gap + 8}" text-anchor="${m === 300 ? 'start' : m === 1020 ? 'end' : 'middle'}" font-size="11" fill="#64748B">${pxTm(m).replace(':00', '')}</text>`; });
  else P.forEach((x, i) => { if (i % step) return; const xx = xi(x, i); if (xx - lx < 60) return; lx = xx; const dt = pxDate(x.d); g += `<text x="${xx}" y="${y2 + H2 + 16}" text-anchor="${xx < pl + 30 ? 'start' : xx > W - pr - 30 ? 'end' : 'middle'}" font-size="11" fill="#64748B">${r === '1M' ? pxDs(x.d) : r === '5Y' ? dt.getUTCFullYear() : MON[dt.getUTCMonth()] + (dt.getUTCMonth() === 0 ? ' ' + dt.getUTCFullYear() : '')}</text>`; });
  // lower panel: volume bars + RSI (daily ranges only)
  let note = '';
  if (!intr) {
    const R = P, vmx = Math.max(1, ...R.map(x => x.v || 0)), rx = xs, bw = Math.max(1, iw / R.length * 0.7);
    g += `<text x="${pl}" y="${y2 - 6}" font-size="11" fill="#64748B" font-weight="600">${r === '5Y' ? 'RSI (14), weekly points' : 'Volume and RSI (14)'}</text>`;
    R.forEach((x, i) => { if (!x.v || r === '5Y') return; const h = x.v / vmx * H2 * 0.9, upd = i ? x.c >= R[i - 1].c : true; g += `<rect x="${rx(i) - bw / 2}" y="${y2 + H2 - h}" width="${bw}" height="${h}" fill="${upd ? '#00B86B' : '#F0324F'}" opacity=".35"/>`; });
    const ry = v => y2 + H2 - v / 100 * H2; [30, 70].forEach(v => { g += `<line x1="${pl}" x2="${W - pr}" y1="${ry(v)}" y2="${ry(v)}" stroke="#CBD5E1" stroke-dasharray="3 3"/><text x="${W - pr + 6}" y="${ry(v) + 4}" font-size="10.5" fill="#94A3B8">${v}</text>`; });
    const rp = R.map((x, i) => nz(x.rsi) ? rx(i).toFixed(1) + ',' + ry(x.rsi).toFixed(1) : null).filter(Boolean);
    if (rp.length > 1) g += `<polyline fill="none" stroke="#7C3AED" stroke-width="1.5" points="${rp.join(' ')}"/>`;
    g += `<rect x="${pl}" y="${y2}" width="${iw}" height="${H2}" fill="none" stroke="#EEF2F8"/>`;
  } else g += `<text x="${W - pr}" y="${y2 + 18}" text-anchor="end" font-size="11.5" fill="#94A3B8">New York time, 15-minute steps, ${pxDs(X.I.d, 1)}</text>`;
  g += `<line class="px-x" x1="0" x2="0" y1="${pt}" y2="${y2 + H2}" stroke="#0B1B3F" stroke-width="1" opacity="0"/><circle class="px-d" r="4.5" fill="#2F6BFF" stroke="#fff" stroke-width="2" opacity="0"/>`;
  g += `<rect class="px-hit" x="${pl}" y="${pt}" width="${iw}" height="${y2 + H2 - pt}" fill="transparent"/>`;
  const first = intr ? X.I.prev : P[0].c, ch = lp.c - first, chp = ch / first * 100;
  const span = intr ? 'today' : r === '1M' ? 'past month' : r === '1Y' ? 'past year' : r === '5Y' ? 'past 5 years' : 'year to date';
  lab = `<div class="px-chg"><b class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : '−'}${pxF(Math.abs(ch)).replace('$', '$')} (${sg(chp, 1)})</b> <span class="muted">${span}${intr ? '' : ' · ' + pxDs(P[0].d, 1) + ' – ' + pxDs(lp.d, 1)}</span></div>`;
  PXC[s.t]._P = P; PXC[s.t]._r = r; PXC[s.t]._g = { pl, iw, pt, H1, mn, mx, n, intr, xs };
  return pxShell(s, r, `<div class="chart px-wrap" data-px="${esc(s.t)}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.t)} price chart">${g}</svg></div>`, lab,
    intr ? '' : `<div class="legend"><span><i style="background:#2F6BFF"></i>Close</span><span><i style="background:#FF8A00"></i>50-Day Avg</span><span><i style="background:#14B8A6"></i>200-Day Avg</span><span><i style="background:#7C3AED"></i>RSI (14)</span></div>`);
}
function pxShell(s, r, inner, lab, leg) {
  return `<div class="px-box" id="px-${esc(s.t)}"><div class="px-top"><div class="seg px-seg">${['1D', '1M', '1Y', '5Y', 'YTD'].map(k => `<button class="${k === r ? 'on' : ''}" onclick="twPx('${esc(s.t)}','${k}')">${k}</button>`).join('')}</div>${lab}</div>${inner}${leg || ''}</div>`;
}
window.twPx = (t, r) => { PXR[t] = r; const el = document.getElementById('px-' + t); if (el) el.outerHTML = pxChart(BY[t]); };
document.addEventListener('mousemove', ev => {
  const hit = ev.target.closest && ev.target.closest('.px-hit'); const wrap = hit && hit.closest('.px-wrap');
  document.querySelectorAll('.px-wrap').forEach(w => { if (w !== wrap) { const l = w.querySelector('.px-x'), d = w.querySelector('.px-d'); if (l) l.setAttribute('opacity', 0); if (d) d.setAttribute('opacity', 0); } });
  if (!wrap) { if (document.querySelector('.px-wrap') && window.twTip && !ev.target.closest('[data-tip]')) window.twTip.hide(); return; }
  const t = wrap.dataset.px, X = PXC[t]; if (!X || !X._P) return; const svg = wrap.querySelector('svg'), bb = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, sx = (ev.clientX - bb.left) / bb.width * vb.width;
  const G = X._g, P = X._P; let i;
  if (G.intr) { let best = 1e9; P.forEach((x, j) => { const d = Math.abs(G.xs(x.m) - sx); if (d < best) { best = d; i = j; } }); }
  else i = Math.max(0, Math.min(P.length - 1, Math.round((sx - G.pl) / G.iw * (P.length - 1))));
  const x = P[i], xx = G.intr ? G.xs(x.m) : G.pl + i / (P.length - 1) * G.iw, yy = G.pt + G.H1 - (x.c - G.mn) / (G.mx - G.mn) * G.H1;
  const l = wrap.querySelector('.px-x'), d = wrap.querySelector('.px-d'); l.setAttribute('x1', xx); l.setAttribute('x2', xx); l.setAttribute('opacity', .35); d.setAttribute('cx', xx); d.setAttribute('cy', yy); d.setAttribute('opacity', 1);
  const prev = G.intr ? X.I.prev : i ? P[i - 1].c : null, chg = nz(prev) ? (x.c / prev - 1) * 100 : null;
  const rows = G.intr ? [`<b>${pxTm(x.m)}</b>`, `<div>Price: <b>${pxF(x.c)}</b></div>`, nz(chg) ? `<div class="${chg >= 0 ? 'up' : 'dn'}" style="font-weight:700">${sg(chg, 2)} vs previous close</div>` : '']
    : [`<b>${x.wk || X._r === '5Y' ? 'Week of ' : ''}${pxDs(x.d, 1)}</b>`, `<div>Close: <b>${pxF(x.c)}</b>${nz(chg) && !x.wk && X._r !== '5Y' ? ` <span class="${chg >= 0 ? 'up' : 'dn'}">${sg(chg, 2)}</span>` : ''}</div>`, nz(x.m50) ? `<div>50-day avg: ${pxF(x.m50)}</div>` : '', nz(x.m200) ? `<div>200-day avg: ${pxF(x.m200)}</div>` : '', x.v && X._r !== '5Y' ? `<div>Volume: ${(x.v / 1e6).toFixed(x.v >= 1e7 ? 0 : 1)}M</div>` : '', nz(x.rsi) ? `<div>RSI (14): ${x.rsi.toFixed(0)}</div>` : ''];
  if (window.twTip) window.twTip.show(rows.join(''), ev);
});
/* Quarterly results (reported only, same for every stock): revenue and net income bars, net margin and revenue growth lines. */
function qChart(s) {
  const GM = qhMap(s, 'gm'), q = s.fq.filter(x => nz(x.rev) && x.k !== 'E').map(x => Object.assign({}, x, { gm: GM[x.p] })); if (q.length < 2) return '<p class="muted">Quarterly results are not available for this company yet.</p>';
  const ni = x => nz(x.npm) ? x.rev * x.npm / 100 : null;
  const W = 900, H = 300, pl = 58, pr = 52, pt = 18, pb = 34, iw = W - pl - pr, ih = H - pt - pb;
  const vals = q.flatMap(x => [x.rev, ni(x)]).filter(nz), mx = Math.max(...vals, 0) * 1.12, mn = Math.min(0, ...vals) * 1.12 || 0;
  const y = v => pt + ih - (v - mn) / ((mx - mn) || 1) * ih, bw = iw / q.length;
  const pc2 = q.flatMap(x => [x.npm, x.y, x.gm]).filter(nz).map(v => Math.max(-100, Math.min(300, v))), pmx = Math.max(10, ...pc2) * 1.1, pmn = Math.min(0, ...pc2) * 1.1;
  const py = v => pt + ih - (Math.max(-100, Math.min(300, v)) - pmn) / ((pmx - pmn) || 1) * ih;
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = mn + (mx - mn) * i / 4; g += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#EEF2F8"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#64748B">${money(v)}</text>`; }
  [pmn, (pmn + pmx) / 2, pmx].forEach(v => { g += `<text x="${W - pr + 8}" y="${py(v) + 4}" font-size="11" fill="#7C3AED">${Math.round(v)}%</text>`; });
  q.forEach((x, i) => { const cx = pl + i * bw, w = bw * 0.32, n = ni(x);
    const bar = (v, xo, c) => { if (!nz(v)) return ''; const a = y(Math.max(0, v)), b = y(Math.min(0, v)); return `<rect x="${cx + xo}" y="${a}" width="${w}" height="${Math.max(1, b - a)}" rx="3" fill="${v < 0 ? '#E5384F' : c}"/>`; };
    g += bar(x.rev, bw * 0.16, '#2F6FDE') + bar(n, bw * 0.52, '#1AA37A');
    g += `<text x="${cx + bw / 2}" y="${H - pb + 16}" text-anchor="middle" font-size="11" fill="#64748B">${esc(x.p)}</text>`; });
  const ln = (k, c) => { const p = q.map((x, i) => nz(x[k]) ? [pl + i * bw + bw / 2, py(x[k])] : null).filter(Boolean); if (p.length < 2) return '';
    return `<polyline fill="none" stroke="${c}" stroke-width="2.4" points="${p.map(a => a[0].toFixed(1) + ',' + a[1].toFixed(1)).join(' ')}"/>` + p.map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="3.8" fill="${c}"/>`).join(''); };
  g += ln('gm', '#F28C28') + ln('npm', '#0EA5E9') + ln('y', '#9B6BDE');
  q.forEach((x, i) => { g += `<rect class="hv" x="${pl + i * bw}" y="${pt}" width="${bw}" height="${ih}" fill="transparent" data-tip="${esc([x.p, '~Reported quarter', 'Revenue: ' + money(x.rev), nz(ni(x)) ? 'Net income: ' + money(ni(x)) : '', nz(x.gm) ? 'Gross margin: ' + x.gm.toFixed(1) + '%' : '', nz(x.npm) ? 'Net margin: ' + x.npm + '%' : '', nz(x.y) ? '!Revenue growth y/y: ' + sg(x.y, 0) : ''].filter(Boolean).join('|'))}" data-c="${cls(x.y)}"/>`; });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Quarterly revenue, net income and margins">${g}</svg></div><div class="legend"><span><i style="background:#2F6FDE"></i>Revenue</span><span><i style="background:#1AA37A"></i>Net Income</span>${q.some(x => nz(x.gm)) ? '<span><i style="background:#F28C28;border-radius:50%"></i>Gross Margin %</span>' : ''}<span><i style="background:#0EA5E9;border-radius:50%"></i>Net Profit Margin %</span><span><i style="background:#9B6BDE;border-radius:50%"></i>Revenue Growth Y/Y %</span></div><p class="muted" style="font-size:12.5px;margin:8px 0 0">Reported (GAAP) results by calendar quarter. Net income is estimated from revenue × net margin. Gross margin from stockanalysis.com. Growth above 300% is drawn at the top edge; hover for the real number.</p>`;
}
/* ---------- Compare With Similar Stocks (Nov 21, 2026, v2): chips on top pick the chart lines (any number); "Compare" ticks on the cards pick up to 3 for the Compare page. Same for every stock. ---------- */
const PEER_P = {}, PEER_ON = {}, PEER_CK = {}, PEER_R = [['1M', '1 Month', 30], ['3M', '3 Months', 91], ['YTD', 'YTD', 'ytd'], ['1Y', '1 Year', 365]];
const capFmt = v => !nz(v) ? '—' : v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : '$' + (v / 1e6).toFixed(0) + 'M';
const peerList = s => S.filter(x => x.th === s.th && x.t !== s.t).sort((a, b) => b.ws - a.ws).slice(0, 5);
function peerCard(s, peers) {
  if (!peers || !peers.length) return '';
  const key = PEER_P[s.t] || '3M', R = PEER_R.find(r => r[0] === key), all = [s].concat(peers);
  if (!PEER_ON[s.t]) PEER_ON[s.t] = new Set([s.t].concat(peers.slice(0, 2).map(x => x.t)));
  if (!PEER_CK[s.t]) PEER_CK[s.t] = new Set();
  const ON = PEER_ON[s.t], CK = PEER_CK[s.t];
  const COL = ['#0B1B3F', '#2F6BFF', '#00B86B', '#F28C28', '#9B6BDE', '#E04B4B'];
  const ser = all.map((x, i) => { const S = pxSeries(x.t); if (!S || S.length < 2) return null; const last = S[S.length - 1], tgt = R[2] === 'ytd' ? Date.UTC(pxDate(last.d).getUTCFullYear(), 0, 1) / 864e5 - 1 : last.d - R[2];
    const P = S.filter(p => p.d >= tgt); if (P.length < 2) return null; const b = P[0].c; return { x, c: COL[i], pts: P.map(p => [p.d, (p.c / b - 1) * 100]), r: (last.c / b - 1) * 100, px: last.c }; }).filter(Boolean);
  const shown = ser.filter(z => z.x.t === s.t || ON.has(z.x.t));
  let chart = '';
  if (shown.length) { const W = 900, H = 250, pl = 50, pr = 92, pt = 14, pb = 26, iw = W - pl - pr, ih = H - pt - pb;
    const d0 = Math.min(...shown.map(z => z.pts[0][0])), d1 = Math.max(...shown.map(z => z.pts[z.pts.length - 1][0])), vs = shown.flatMap(z => z.pts.map(p => p[1])), mx = Math.max(5, ...vs), mn = Math.min(-5, ...vs);
    const X = d => pl + (d - d0) / ((d1 - d0) || 1) * iw, Yv = v => pt + ih - (v - mn) / ((mx - mn) || 1) * ih;
    let g = ''; [mn, 0, mx].forEach(v => { g += `<line x1="${pl}" x2="${W - pr}" y1="${Yv(v)}" y2="${Yv(v)}" stroke="${v === 0 ? '#CBD5E1' : '#EEF2F8'}"/><text x="${pl - 6}" y="${Yv(v) + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${sg(v, 0)}</text>`; });
    shown.slice().reverse().forEach(z => { g += `<polyline fill="none" stroke="${z.c}" stroke-width="${z.x.t === s.t ? 3.2 : 2}" points="${z.pts.map(p => X(p[0]).toFixed(1) + ',' + Yv(p[1]).toFixed(1)).join(' ')}"/>`; });
    const lab = shown.map(z => ({ z, y: Yv(z.r) })).sort((a, b) => a.y - b.y); for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 14) lab[i].y = lab[i - 1].y + 14;
    lab.forEach(l => { g += `<text x="${W - pr + 6}" y="${l.y + 4}" font-size="11.5" font-weight="${l.z.x.t === s.t ? 800 : 600}" fill="${l.z.c}">${esc(l.z.x.t)} ${sg(l.z.r, 0)}</text>`; });
    chart = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Performance vs similar stocks">${g}</svg></div>`; }
  const T = esc(s.t);
  const chips = all.map((x, i) => { const self = x.t === s.t, on = self || ON.has(x.t);
    return `<button type="button" class="pc-chip ${on ? 'on' : ''} ${self ? 'self' : ''}" style="--c:${COL[i]}" ${self ? `title="${T} is always on the chart"` : `onclick="twPeerLine('${T}','${esc(x.t)}')"`}><i></i>${esc(x.t)}</button>`; }).join('');
  const cards = all.map((x, i) => { const z = ser.find(q => q.x.t === x.t), self = x.t === s.t, ck = CK.has(x.t);
    return `<div class="pc ${self ? 'self' : ''} ${ck ? 'ck' : ''}" style="--c:${COL[i]}"><div class="pc-h"><b>${esc(x.t)}</b><span class="badge" style="background:${SC_COL(x.ws)}1A;color:${SC_COL(x.ws)}">${x.ws}/10</span></div><div class="pc-n">${esc(x.n)}</div>
      <div class="pc-p"><b>${z ? '$' + z.px.toFixed(2) : '—'}</b> <span class="${cls(z && z.r)}">${z ? sg(z.r, 1) : '—'}</span> <small>${R[1]}</small></div>
      <div class="pc-r"><span>Mkt Cap</span><b>${capFmt(fcv(x, 'Market Cap'))}</b></div><div class="pc-r"><span>Industry</span><b>${esc(x.th)}</b></div>
      <div class="pc-f">${self ? '<span class="pc-in">✓ Always included</span>' : `<label class="pc-cb"><input type="checkbox" class="pc-ck" value="${esc(x.t)}" ${ck ? 'checked' : ''} ${!ck && CK.size >= 3 ? 'disabled' : ''}> Compare</label><a class="pc-go" href="#/stock/${esc(x.t)}">Open →</a>`}</div></div>`; }).join('');
  const sel = [...CK];
  return `<div class="card" id="peer-${T}"><div class="card-h"><h3>Compare With Similar Stocks</h3><span>${esc(s.th)} · price change</span></div>
    <div class="pc-top"><div class="seg">${PEER_R.map(r => `<button type="button" class="${r[0] === key ? 'on' : ''}" onclick="twPeer('${T}','${r[0]}')">${r[0]}</button>`).join('')}</div>
      <div class="pc-chips"><span class="pc-lbl">Show on chart:</span>${chips}</div></div>
    ${chart}
    <div class="pc-sec"><b>Compare Side By Side</b><span>Tick <em>Compare</em> on up to 3 stocks, then press the button to open them next to ${T} on the Compare page.</span></div>
    <div class="pc-g">${cards}</div>
    <button type="button" class="btn primary pc-cmp" ${sel.length ? '' : 'disabled'} onclick="twPeerGo('${T}')">${sel.length ? `⇄ Compare ${T} With ${sel.map(esc).join(', ')}` : `Tick up to 3 stocks above to compare with ${T}`}</button></div>`;
}
const peerRedraw = t => { const el = document.getElementById('peer-' + t), s = BY[t]; if (!el || !s) return; el.outerHTML = peerCard(s, peerList(s)); };
window.twPeer = (t, k) => { PEER_P[t] = k; peerRedraw(t); };
window.twPeerLine = (t, x) => { const o = PEER_ON[t]; if (!o) return; o.has(x) ? o.delete(x) : o.add(x); peerRedraw(t); };
window.twPeerGo = t => { const sel = [...(PEER_CK[t] || [])].slice(0, 3); if (!sel.length) return; location.hash = '#/compare/' + [t].concat(sel).join(','); };
document.addEventListener('change', e => { const c = e.target.closest && e.target.closest('.pc-ck'); if (!c) return; const box = c.closest('.card'), t = box.id.replace(/^peer-/, ''), K = PEER_CK[t]; if (!K) return;
  if (c.checked) { if (K.size >= 3) { c.checked = false; return; } K.add(c.value); } else K.delete(c.value); peerRedraw(t); });
/* ---------- Quarterly history from stockanalysis.com (Nov 21, 2026): gross margin, forward P/E, P/S and FCF margin by quarter. Same source for every stock. ---------- */
const qhLab = k => { const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], [m, y] = String(k).split(' '), mo = M.indexOf(m) + 1; if (!mo) return k;
  const mm = mo - 1 || 12, yy = +y - (mo === 1 ? 1 : 0); return 'Q' + (Math.floor((mm - 1) / 3) + 1) + ' ' + String(yy).padStart(2, '0'); };
function qhMap(s, f) { const Q = (TW.QH || {})[s.t], o = {}; if (!Q || !Q[f]) return o; Q.k.forEach((k, i) => { if (nz(Q[f][i])) o[qhLab(k)] = Q[f][i]; }); return o; }
function qhPanel(title, L, vals, c, unit, today, fmtA) {
  const pts = L.map((l, i) => [l, vals[i]]), ok = pts.filter(p => nz(p[1]));
  const W = 900, H = 170, pl = 46, pr = 150, pt = 26, pb = 24, iw = W - pl - pr, ih = H - pt - pb, n = L.length + (nz(today) ? 1 : 0);
  if (ok.length < 2) return `<div class="qh-p"><div class="qh-t"><b>${title}</b></div><p class="muted" style="margin:6px 0 10px;font-size:13px">${unit === 'x' ? 'Not meaningful (losses or no estimates).' : 'Not reported for this company.'}</p></div>`;
  const vs = ok.map(p => p[1]).concat(nz(today) ? [today] : []), mx = Math.max(...vs, 0) * 1.15 || 1, mn = Math.min(0, ...vs) * 1.15;
  const x = i => pl + (n === 1 ? iw / 2 : i * iw / (n - 1)), y = v => pt + ih - (v - mn) / ((mx - mn) || 1) * ih, F = v => unit === 'x' ? Math.round(v) + 'x' : Math.round(v) + '%';
  const avg = ok.reduce((a, p) => a + p[1], 0) / ok.length;
  let g = '';
  [mn, (mn + mx) / 2, mx].forEach(v => { g += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#EEF2F8"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${F(v)}</text>`; });
  if (mn < 0) g += `<line x1="${pl}" x2="${W - pr}" y1="${y(0)}" y2="${y(0)}" stroke="#CBD5E1"/>`;
  g += `<line x1="${pl}" x2="${W - pr}" y1="${y(avg)}" y2="${y(avg)}" stroke="${c}" stroke-dasharray="3 4" opacity=".75"/>`;
  const seg = pts.map((p, i) => nz(p[1]) ? [x(i), y(p[1]), p] : null).filter(Boolean);
  g += `<polyline fill="none" stroke="${c}" stroke-width="2.4" points="${seg.map(a => a[0].toFixed(1) + ',' + a[1].toFixed(1)).join(' ')}"/>`;
  seg.forEach(a => { g += `<circle cx="${a[0]}" cy="${a[1]}" r="3.6" fill="${c}"/><text x="${a[0]}" y="${a[1] - 8}" text-anchor="middle" font-size="11" fill="${c}">${F(a[2][1])}</text><rect class="hv" x="${a[0] - 14}" y="${pt}" width="28" height="${ih}" fill="transparent" data-tip="${esc(a[2][0] + '|' + title.replace(/ at .*/, '') + ': ' + F(a[2][1]))}"/>`; });
  if (nz(today)) { const tx = x(n - 1), ty = y(today), last = seg[seg.length - 1];
    g += `<line x1="${last[0]}" y1="${last[1]}" x2="${tx}" y2="${ty}" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${tx}" cy="${ty}" r="6" fill="${c}"/><text x="${tx + 10}" y="${ty + 4}" font-size="12" font-weight="700" fill="${c}">${F(today)} today</text>`; }
  L.forEach((l, i) => { if (n <= 12 || i % 2 === 0) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#94A3B8">${esc(l)}</text>`; });
  const d = nz(today) && avg ? (today / avg - 1) * 100 : null;
  const lat = ok[ok.length - 1][1], dp = lat - avg;
  const bx = (l, v, sub, k) => `<div class="qh-b ${k || ''}"><span>${l}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const boxes = fmtA ? bx(`Average, ${ok.length} quarters`, F(avg), 'dotted line', 'avg') + bx('Latest quarter', F(lat), ok[ok.length - 1][0]) + bx('Latest vs average', `${dp >= 0 ? '+' : '−'}${Math.abs(dp).toFixed(0)} pts`, dp >= 0 ? 'above its average' : 'below its average', dp >= 0 ? 'good' : 'bad')
    : bx(`Average, ${ok.length} quarter-ends`, F(avg), 'dotted line', 'avg') + (nz(today) ? bx('Today', F(today), 'next 12 months', 'now') : bx('Latest quarter-end', F(lat), ok[ok.length - 1][0], 'now')) + (nz(d) ? bx('Today vs average', `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(0)}%`, d <= 0 ? 'cheaper than usual' : 'pricier than usual', d <= 0 ? 'good' : 'bad') : '');
  return `<div class="qh-p"><div class="qh-t"><b>${title}</b></div><div class="qh-bx" style="--c:${c}">${boxes}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}</svg></div>`;
}
function qhCard(s) {
  const Q = (TW.QH || {})[s.t]; if (!Q || !Q.k || Q.k.length < 2) return '';
  const idx = Q.k.map((_, i) => i).reverse(), L = idx.map(i => qhLab(Q.k[i])), col = f => idx.map(i => Q[f] ? Q[f][i] : null);
  const val = f => col(f).map(v => nz(v) && v > 0 && v <= 400 ? v : null), cur = (j) => Q.c && nz(Q.c[j]) && Q.c[j] > 0 && Q.c[j] <= 400 ? Q.c[j] : null;
  const fcf = col('fcf').map(v => nz(v) ? Math.max(-200, Math.min(200, v)) : null);
  return `<div class="card"><div class="card-h"><h3>Valuation &amp; Cash Flow by Quarter</h3><span>at each quarter-end, and today · stockanalysis.com, read ${dfmt(TW.QHd || TW.asof)}</span></div>
    ${qhPanel('Forward P/E at each quarter-end, and today', L, val('fpe'), '#C9A000', 'x', cur(0))}
    ${qhPanel('Price / Sales at each quarter-end, and today', L, val('ps'), '#E04B4B', 'x', cur(1))}
    ${qhPanel('Free Cash Flow Margin by quarter', L, fcf, '#D946EF', '%', null, (avg, ok, F) => `Avg ${F(avg)} over ${ok.length} quarters (dotted line) · latest ${F(ok[ok.length - 1][1])}`)}
    <p class="muted" style="margin:6px 0 0;font-size:12.5px">Dotted line = average of the quarter-ends shown. A multiple below its own average can mean the stock is cheaper than usual, or that the market expects slower growth. Price / sales uses the past 12 months of sales. Multiples above 400x or below zero (losses) are left out.</p></div>`;
}
/* ---------- What's Happening (last 30 days) and Zacks Style Scores + Industry Rank (Nov 21, 2026). Same data and layout for every stock. ---------- */
const ZG = { A: ['#00B86B', '#E7F8EF'], B: ['#3FA34D', '#EEF8EA'], C: ['#C99A00', '#FFF7DB'], D: ['#E8743B', '#FFF0E6'], F: ['#F0324F', '#FFEDF0'] };
function zsCard(s) {
  const Z = (TW.ZS || {})[s.t]; if (!Z) return '';
  const zr = fcv(s, 'Zacks Score'), zn = ['', 'Strong Buy', 'Buy', 'Hold', 'Sell', 'Strong Sell'][zr] || '';
  const tile = (l, v, sub) => { const c = ZG[v] || ['#94A3B8', '#F1F5F9']; return `<div class="zs-t" style="--c:${c[0]};--b:${c[1]}"><span>${l}</span><b>${v || '—'}</b><small>${sub}</small></div>`; };
  const pctTop = nz(Z.ir) && nz(Z.irn) ? Z.ir / Z.irn * 100 : null, top = nz(pctTop) && pctTop <= 50;
  const ir = nz(pctTop) ? `<div class="zs-ir"><div class="zs-irh"><b>Industry Rank #${Z.ir} of ${Z.irn}</b><span class="badge ${top ? 'b-up' : 'b-dn'}">${top ? 'Top' : 'Bottom'} ${Math.round(top ? pctTop : 100 - pctTop)}%</span></div>
    <div class="zs-bar"><i style="left:${(pctTop).toFixed(1)}%"></i></div><div class="zs-bl"><span>#1 best industry</span><span>#${Z.irn}</span></div>
    <p class="muted" style="margin:8px 0 0;font-size:13px">${esc(s.t)} is in <b>${esc(Z.ind || 'its industry')}</b>. Zacks ranks all ${Z.irn} industries by the average Zacks Rank of their stocks; industries in the top half have historically beaten those in the bottom half.</p></div>` : '';
  return `<div class="card"><div class="card-h"><h3>Zacks Style Scores &amp; Industry Rank</h3><span>Zacks, read ${dfmt(TW.ZSd || TW.asof)}</span></div>
    <div class="zs-g">${nz(zr) ? `<div class="zs-t zs-rk"><span>Zacks Rank</span><b>#${zr}</b><small>${zn}</small></div>` : ''}${tile('Value', Z.v, 'cheap vs earnings, sales, cash')}${tile('Growth', Z.g, 'earnings and sales growth')}${tile('Momentum', Z.m, 'price and estimate trend')}${tile('VGM', Z.vgm, 'all three combined')}</div>${ir}
    <p class="muted" style="margin:10px 0 0;font-size:12.5px">Grades run A (best) to F (worst). Zacks pairs them with the Zacks Rank: a Rank #1 or #2 with an A or B in your style is its strongest setup. Not investment advice.</p></div>`;
}
function whCard(s) {
  const W = (TW.WH || {})[s.t] || {}, A = (TW.AN || {})[s.t], XI = ((TW.X || {})[s.t] || {}).i, E = s.earn || {};
  const in30 = d => { const n = daysTo(d); return n != null && n <= 0 && n >= -30; };
  const ev = [];
  (W.e || []).forEach(e => { if (in30(e[0])) ev.push({ d: e[0], k: 'News', c: 'b-bl', h: esc(e[1]), src: e[3] ? `<a href="${esc(e[3])}" target="_blank" rel="noopener">${esc(e[2] || 'source')}</a>` : esc(e[2] || '') }); });
  const act = a => ({ upgraded: 'upgraded', downgraded: 'downgraded', reiterated: 'reiterated', assigned: 'initiated', initiated: 'initiated', maintained: 'maintained' }[a] || a || 'rated');
  if (A) (A[10] || []).forEach(r => { if (in30(r[5])) ev.push({ d: r[5], k: 'Analyst', c: r[2] === 'buy' ? 'b-up' : r[2] === 'sell' ? 'b-dn' : 'b-am', h: `${esc(r[0])} ${esc(act(r[3]))} ${esc(s.t)} ${/grade/.test(act(r[3])) ? 'to' : 'at'} <b>${esc((r[2] || '').replace(/^./, c => c.toUpperCase()) || '—')}</b>${nz(r[4]) ? `, $${r[4]} target` : ''}`, src: esc(r[1] || '') }); });
  if (XI && Array.isArray(XI[5])) XI[5].forEach(([nm, role, side, v, d]) => { if (in30(d) && (side === 'B' || side === 'S')) ev.push({ d: d, k: 'Insider', c: side === 'B' ? 'b-up' : 'b-dn', h: `${esc(role || 'Insider')} ${esc(nm)} ${side === 'B' ? 'bought' : 'sold'} ${money(v)} of stock`, src: 'informative trade · TipRanks' }); });
  (E.h || []).forEach(h => { if (in30(h.d)) { const b = nz(h.e) && nz(h.ee) ? (h.e > h.ee ? 'beat' : h.e < h.ee ? 'missed' : 'matched') : null;
    ev.push({ d: h.d, k: 'Earnings', c: b === 'beat' ? 'b-up' : b === 'missed' ? 'b-dn' : 'b-am', h: `Reported ${esc(h.q)} results${b ? `: EPS of $${h.e.toFixed(2)} ${b} the $${h.ee.toFixed(2)} estimate` : ''}`, src: '' }); } });
  ev.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
  const S = pxSeries(s.t), B = pxSeries('SPY'), r = retAt(S, 30), rb = retAt(B, 30), nd = daysTo(E.next);
  if (!ev.length && !W.s && !nz(r)) return '';
  const head = `<div class="wh-top">${nz(r) ? `<div><span>${esc(s.t)}, 30 days</span><b class="${cls(r)}">${sg(r, 1)}</b></div>` : ''}${nz(rb) ? `<div><span>S&amp;P 500, 30 days</span><b class="${cls(rb)}">${sg(rb, 1)}</b></div>` : ''}${nz(r) && nz(rb) ? `<div><span>Vs the market</span><b class="${cls(r - rb)}">${r - rb >= 0 ? '+' : '−'}${Math.abs(r - rb).toFixed(1)} pts</b></div>` : ''}${nd != null && nd >= 0 && nd <= 45 ? `<div><span>Next earnings</span><b>${dfmt(E.next).replace(/, \d{4}$/, '')}</b><small>${nd === 0 ? 'today' : 'in ' + nd + ' day' + (nd === 1 ? '' : 's')}</small></div>` : ''}</div>`;
  const list = ev.slice(0, 10).map(e => `<li><span class="wh-d">${dfmt(e.d).replace(/, \d{4}$/, '')}</span><span class="badge ${e.c}">${e.k}</span><div class="wh-h">${e.h}${e.src ? `<small>${e.src}</small>` : ''}</div></li>`).join('');
  return `<div class="card"><div class="card-h"><h3>What's Happening</h3><span>last 30 days${TW.WHd ? ', updated ' + dfmt(TW.WHd) : ''}</span></div>${head}
    ${W.s ? `<p class="wh-s">${esc(W.s)}</p>` : ''}${list ? `<ul class="wh">${list}</ul>` : '<p class="muted" style="margin:8px 0 0">No news, rating changes, informative insider trades or earnings reports in the last 30 days.</p>'}
    ${ev.length > 10 ? `<p class="muted" style="font-size:12.5px;margin:8px 0 0">Showing the 10 most recent of ${ev.length} events.</p>` : ''}</div>`;
}
/* ---------- Returns vs the S&P 500, Analysts tab, Long-Term Quality tab, Bull/Bear card (Nov 21, 2026). Same data and layout for every stock. ---------- */
const nbStat = (label, val, small, c) => `<div class="stat"><span>${label}</span><b${c ? ` class="${c}"` : ''}>${val}</b>${small ? `<small>${small}</small>` : ''}</div>`;
const nbBadge = (t, k) => `<span class="badge ${k}">${t}</span>`;
function pxSeries(t) { const X = pxData(t); if (!X) return null; return X.Wk.concat(X.D); }
function retAt(S, days) { if (!S || S.length < 2) return null; const last = S[S.length - 1], tgt = days === 'ytd' ? Date.UTC(pxDate(last.d).getUTCFullYear(), 0, 1) / 864e5 - 1 : last.d - days;
  if (S[0].d > tgt + 7) return null; let b = S[0]; for (const x of S) { if (x.d <= tgt) b = x; else break; } return (last.c / b.c - 1) * 100; }
function vsSpx(s) {
  const A = pxSeries(s.t), B = pxSeries('SPY'); if (!A || !B) return '';
  const K = [['ytd', 'Year to Date'], [365, '1 Year'], [1096, '3 Years'], [1826, '5 Years']].map(([d, n]) => [n, retAt(A, d), retAt(B, d)]).filter(r => nz(r[1]));
  if (!K.length) return '';
  return `<div class="card"><div class="card-h"><h3>Returns vs the S&amp;P 500</h3><span>price change, ${esc(s.t)} vs SPY</span></div><div class="vs-grid">${K.map(([n, a, b]) => { const d = nz(b) ? a - b : null;
    return `<div class="vs-box"><div class="vs-n">${n}</div><div class="vs-r"><span>${esc(s.t)}</span><b class="${cls(a)}">${sg(a, 1)}</b></div><div class="vs-r"><span>S&amp;P 500</span><b class="${cls(b)}">${nz(b) ? sg(b, 1) : '—'}</b></div>${nz(d) ? `<div class="vs-d ${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? 'Beat' : 'Trailed'} by ${Math.abs(d).toFixed(1)} pts</div>` : ''}</div>`; }).join('')}</div></div>`;
}
function bbCard(s) {
  const B = (TW.BB || {})[s.t]; if (!B || !(B.b || []).length) return '';
  const li = a => (a || []).map(x => `<li><b>${esc(x[0])}</b>${x[1] ? ' ' + esc(x[1]) : ''}</li>`).join('');
  return `<div class="card"><div class="card-h"><h3>Bull Case vs Bear Case</h3><span>written from the data, ${dfmt(TW.BBd || TW.asof)}</span></div><div class="bb"><div class="bb-c bull"><h4>▲ Bull case</h4><ul>${li(B.b)}</ul></div><div class="bb-c bear"><h4>▼ Bear case</h4><ul>${li(B.r)}</ul></div></div><p class="muted" style="font-size:12.5px;margin:10px 0 0">Both sides, for balance. Not investment advice.</p></div>`;
}
function analystsTab(s) {
  const A = (TW.AN || {})[s.t]; const X = pxData(s.t), px = X ? X.D[X.D.length - 1].c : null;
  if (!A) return `<div class="card"><div class="card-h"><h3>Analyst Forecasts</h3></div><p class="muted" style="margin:0">No Wall Street analyst coverage for this ${/ETF|Fund/i.test(s.sec || '') ? 'fund' : 'stock'} right now.</p></div>`;
  const [avg, hi, lo, n, buy, hold, sell, cons, rd, t12, tx] = A, up = v => nz(v) && nz(px) ? (v / px - 1) * 100 : null;
  const tot = (buy || 0) + (hold || 0) + (sell || 0) || 1, cc = /Buy/.test(cons || '') ? 'b-up' : /Sell/.test(cons || '') ? 'b-dn' : 'b-am';
  const mn = Math.min(lo || avg, px || avg) * 0.92, mx = Math.max(hi || avg, px || avg) * 1.05, X0 = v => ((v - mn) / (mx - mn) * 100).toFixed(1) + '%';
  const rng = nz(lo) && nz(hi) ? `<div class="pt-wrap"><div class="pt-bar" style="left:${X0(lo)};width:calc(${X0(hi)} - ${X0(lo)})"></div>
    ${[[lo, 'Low', '#F0324F'], [avg, 'Average', '#2F6BFF'], [hi, 'High', '#00B86B']].map(([v, l, c]) => `<div class="pt-mk hv" style="left:${X0(v)};--c:${c}" data-tip="${esc(l + ' price target|$' + v.toFixed(2) + (nz(up(v)) ? '|!' + sg(up(v), 1) + ' vs current price' : ''))}" data-c="${up(v) >= 0 ? 'up' : 'dn'}"><i></i><span><b>$${Math.round(v).toLocaleString('en-US')}</b>${l}</span></div>`).join('')}
    ${nz(px) ? `<div class="pt-now" style="left:${X0(px)}"><i></i><span>Now $${px.toFixed(2)}</span></div>` : ''}</div>` : '';
  const act = a => ({ upgraded: 'Upgraded', downgraded: 'Downgraded', reiterated: 'Reiterated', assigned: 'Initiated', initiated: 'Initiated', maintained: 'Maintained' }[a] || (a ? a[0].toUpperCase() + a.slice(1) : '—'));
  const pos = p => p === 'buy' ? nbBadge('Buy', 'b-up') : p === 'sell' ? nbBadge('Sell', 'b-dn') : p === 'hold' ? nbBadge('Hold', 'b-am') : '—';
  const rows = (tx || []).map(r => `<tr><td>${dfmt(r[5])}</td><td><b>${esc(r[0])}</b><div class="muted" style="font-size:12.5px">${esc(r[1])}</div></td><td>${esc(act(r[3]))}</td><td>${pos(r[2])}</td><td class="num">${nz(r[4]) ? '$' + r[4] : '—'}</td><td class="num ${cls(up(r[4]))}">${nz(up(r[4])) ? sg(up(r[4]), 0) : '—'}</td></tr>`).join('');
  return `<div class="card"><div class="card-h"><h3>Analyst Consensus</h3><span>Wall Street analysts, last 3 months · TipRanks, read ${dfmt(rd)}</span></div>
    <div class="an-top"><div><span class="badge ${cc}" style="font-size:15px;padding:7px 14px">${esc(cons || '—')}</span><div class="muted" style="margin-top:8px;font-size:13.5px">${n} analysts${nz(t12) ? ` · ${t12} ratings in the past year` : ''}</div></div>
    <div class="an-bar"><div style="width:${buy / tot * 100}%;background:#00B86B" class="hv" data-tip="Buy|${buy} analysts"></div><div style="width:${hold / tot * 100}%;background:#F5B400" class="hv" data-tip="Hold|${hold} analysts"></div><div style="width:${sell / tot * 100}%;background:#F0324F" class="hv" data-tip="Sell|${sell} analysts"></div></div>
    <div class="an-leg"><span><i style="background:#00B86B"></i>Buy <b>${buy}</b></span><span><i style="background:#F5B400"></i>Hold <b>${hold}</b></span><span><i style="background:#F0324F"></i>Sell <b>${sell}</b></span></div></div></div>
    <div class="card"><div class="card-h"><h3>12-Month Price Targets</h3><span>low, average and high</span></div>${nz(up(avg)) ? `<div class="an-up ${up(avg) >= 0 ? 'pos' : 'neg'}"><b>${sg(up(avg), 1)}</b><div><strong>${up(avg) >= 0 ? 'Upside' : 'Downside'} to the average analyst target</strong><span>$${avg.toFixed(2)} average target vs $${px.toFixed(2)} today · ${n} analysts</span></div></div>` : ''}${rng}
      <div class="stat-grid" style="margin-top:14px">${nbStat('Low target', nz(lo) ? '$' + lo.toFixed(2) : '—', nz(up(lo)) ? sg(up(lo), 1) + ' vs now' : '', cls(up(lo)))}${nbStat('Average target', nz(avg) ? '$' + avg.toFixed(2) : '—', nz(up(avg)) ? sg(up(avg), 1) + ' vs now' : '', cls(up(avg)))}${nbStat('High target', nz(hi) ? '$' + hi.toFixed(2) : '—', nz(up(hi)) ? sg(up(hi), 1) + ' vs now' : '', cls(up(hi)))}</div></div>
    ${rows ? `<div class="card"><div class="card-h"><h3>Latest Rating Actions</h3><span>most recent first</span></div><div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>Date</th><th>Firm</th><th>Action</th><th>Rating</th><th class="num">Target</th><th class="num">Upside</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : ''}
    <div class="card"><div class="card-h"><h3>How to read this</h3></div><p class="muted" style="margin:0">Price targets are where analysts expect the stock in 12 months. They lean optimistic and move after the price does, so the range and the direction of recent changes say more than the average alone. Upgrades and new Buy ratings after a selloff are the most telling.</p></div>`;
}
const QS_D = [
  ['Growth', [['r3', 'Revenue growth, 3 years', 'per year (CAGR)', '%', 15, 5], ['r4', 'Revenue growth, 4 years', 'per year (CAGR)', '%', 15, 5], ['e3', 'EPS growth, 3 years', 'per year (CAGR)', '%', 15, 0], ['e4', 'EPS growth, 4 years', 'per year (CAGR)', '%', 15, 0]]],
  ['Returns on Capital', [['roic', 'Return on invested capital', 'ROIC, trailing 12 months', '%', 15, 5], ['roe', 'Return on equity', 'ROE', '%', 15, 5], ['roa', 'Return on assets', 'ROA', '%', 8, 2]]],
  ['Balance Sheet & Dilution', [['sh1', 'Share count change, 1 year', 'positive = more shares (dilution)', '%', -1, 5, 1], ['de', 'Debt to equity', 'lower is safer', 'x', 0.5, 2, 1], ['ic', 'Interest coverage', 'operating profit ÷ interest', 'x', 8, 2], ['cr', 'Current ratio', 'short-term assets ÷ debts', 'x', 1.5, 1], ['z', 'Altman Z-Score', 'bankruptcy risk: above 3 safe, below 1.8 risky', '', 3, 1.8], ['f', 'Piotroski F-Score', 'financial strength, 0–9', '', 7, 3]]],
  ['Valuation', [['eve', 'EV / EBITDA', 'enterprise value ÷ cash earnings', 'x', 15, 40, 1], ['pfcf', 'Price / free cash flow', 'lower is cheaper', 'x', 20, 60, 1], ['pb', 'Price / book', 'price ÷ net assets', 'x', 3, 10, 1]]]];
function qualityTab(s) {
  const Q = (TW.QS || {})[s.t];
  if (!Q) return `<div class="card"><div class="card-h"><h3>Long-Term Quality</h3></div><p class="muted" style="margin:0">Long-term growth, returns and balance-sheet stats are not available for this ${/ETF|Fund/i.test(s.sec || '') ? 'fund' : 'stock'}.</p></div>`;
  const f = (v, u) => !nz(v) ? '—' : u === '%' ? sg(v, 1) : u === 'x' ? (+v).toFixed(v >= 100 ? 0 : 1) + 'x' : (+v).toFixed(v >= 10 ? 0 : 2).replace(/\.00$/, '');
  const col = (v, g, b, inv) => !nz(v) ? '' : inv ? (v <= g ? 'up' : v >= b ? 'dn' : '') : (v >= g ? 'up' : v <= b ? 'dn' : '');
  return QS_D.map(([h, L]) => `<div class="card"><div class="card-h"><h3>${h}</h3>${h === 'Growth' && Q.fy ? `<span>annual results through ${esc(Q.fy)}</span>` : ''}</div><div class="stat-grid">${L.map(([k, n, sub, u, g, b, inv]) => nbStat(n, f(Q[k], u), sub, col(Q[k], g, b, inv))).join('')}</div></div>`).join('')
    + `<div class="card"><div class="card-h"><h3>How to read this</h3></div><p class="muted" style="margin:0">Green is strong and red is weak against common rules of thumb. Growth uses fiscal-year results; ROIC above 15% usually means a real competitive edge. Rising share counts dilute existing owners, which matters most for young companies that fund themselves by selling stock. Source: stockanalysis.com, read ${dfmt(TW.QSd || TW.asof)}.</p></div>`;
}
window.twAnalystsTab = analystsTab; window.twQualityTab = qualityTab; window.twPxData = pxData;
function retChart(s) {
  const K = [['r1m', '1 Month'], ['r3m', '3 Months'], ['r6m', '6 Months'], ['rytd', 'Year to Date'], ['r1y', '1 Year']].filter(k => nz(s.ret[k[0]]));
  if (!K.length) return '<p class="muted">Not enough trading history yet.</p>';
  const mx = Math.max(10, ...K.map(k => Math.abs(s.ret[k[0]])));
  return K.map(([k, n]) => { const v = s.ret[k], w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="hv" data-tip="${esc(n + '|~Total price return|!' + sg(v))}" data-c="${cls(v)}" style="display:grid;grid-template-columns:110px 1fr 70px;align-items:center;gap:10px;margin:8px 0;font-size:13.5px"><span>${n}</span><div style="position:relative;height:14px;background:#F3F6FB;border-radius:99px"><div style="position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:#CBD5E1"></div><div style="position:absolute;top:0;bottom:0;border-radius:99px;${v >= 0 ? 'left:50%' : 'right:50%'};width:${w}%;background:${v >= 0 ? 'linear-gradient(90deg,#00C176,#00A86B)' : 'linear-gradient(270deg,#FF4D6D,#F0324F)'}"></div></div><b class="${cls(v)}" style="text-align:right">${sg(v)}</b></div>`; }).join('');
}
/* Earnings tab: Revenue / Earnings (EPS) views share one switch (Nov 21, 2026). */
let ETAB = 'rev';
const fmM = v => !nz(v) ? '—' : Math.abs(v) >= 1000 ? '$' + (v / 1000).toFixed(2) + 'B' : Math.abs(v) >= 1 ? '$' + v.toFixed(0) + 'M' : '$' + (v * 1000).toFixed(0) + 'K';
function twEtab(k) { ETAB = k; document.querySelectorAll('[data-et]').forEach(e => { e.style.display = e.dataset.et === k ? '' : 'none'; }); document.querySelectorAll('.et-seg button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); }
window.twEtab = twEtab;
/* Site-wide hover / tap pop-up (Nov 21, 2026). Any element with data-tip="Title|~subtitle|line|!highlighted line" shows it; data-c="up|dn" colors the highlighted line. window.twTip lets other charts use the same box. */
(function () { let tipEl = null;
  const el = () => { if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tw-tip'; document.body.appendChild(tipEl); } return tipEl; };
  const hide = () => { if (tipEl) tipEl.style.display = 'none'; };
  /* Dec 4, 2026 (Zev): measure at full width first (no squeezing near the edge), flip to the left of the cursor near the right side, and keep the box inside the chart's card and the screen. */
  const show = (html, ev) => { const t = el(); t.innerHTML = html; t.style.display = 'block'; t.style.left = '0px'; t.style.top = '0px'; t.style.maxWidth = 'min(340px, calc(100vw - 16px))'; const w = t.offsetWidth, hh = t.offsetHeight;
    const box = ev.target && ev.target.closest ? ev.target.closest('.card, .bx, .hm, .px-wrap') : null, B = box ? box.getBoundingClientRect() : { left: 0, right: innerWidth, top: 0, bottom: innerHeight };
    const L = Math.max(8, B.left + 6), R = Math.min(innerWidth - 8, B.right - 6);
    let x = ev.clientX + 16; if (x + w > R) x = ev.clientX - w - 16; x = Math.min(Math.max(x, L), Math.max(L, R - w));
    let yy = ev.clientY + 16; if (yy + hh > innerHeight - 8) yy = ev.clientY - hh - 16; yy = Math.min(Math.max(8, yy), innerHeight - hh - 8);
    t.style.left = x + 'px'; t.style.top = yy + 'px'; };
  const html = g => { const p = g.dataset.tip.split('|'), c = g.dataset.c || '';
    return p.map((l, i) => !l ? '' : i === 0 ? `<b>${esc(l)}</b>` : l[0] === '~' ? `<span class="tw-tip-s">${esc(l.slice(1))}</span>` : l[0] === '!' ? `<div class="${c}" style="font-weight:700">${esc(l.slice(1))}</div>` : `<div>${esc(l)}</div>`).join(''); };
  const on = ev => { if (!ev.target.closest) return; if (ev.target.closest('[data-lc]')) return; const g = ev.target.closest('[data-tip]'); if (g) show(html(g), ev); else hide(); };
  document.addEventListener('mousemove', on); document.addEventListener('click', on);
  window.addEventListener('scroll', hide, { passive: true }); window.addEventListener('hashchange', hide);
  window.twTip = { show, hide };
})();
const etSeg = () => `<div class="seg et-seg"><button data-k="rev" class="${ETAB === 'rev' ? 'on' : ''}" onclick="twEtab('rev')">Revenue</button><button data-k="eps" class="${ETAB === 'eps' ? 'on' : ''}" onclick="twEtab('eps')">Earnings (EPS)</button></div>`;
function epsChart(s, kind) {
  const R = kind === 'rev', A = x => R ? x.ra : x.e, Es = x => R ? x.re : x.ee, B = x => R ? x.rb : x.eb, F = v => R ? fmM(v) : v.toFixed(2);
  const h = (s.earn.h || []).slice().reverse().filter(x => nz(A(x))); if (h.length < 2) return '';
  const W = 760, H = 220, pl = 62, pr = 20, pt = 16, pb = 34, iw = W - pl - pr, ih = H - pt - pb;
  const vals = h.flatMap(x => [A(x), Es(x)].filter(nz)), mx = Math.max(...vals), mn = Math.min(...vals), pad = (mx - mn) * 0.2 || Math.abs(mx) * 0.1 || 0.1;
  const y = v => pt + ih - (v - (mn - pad)) / ((mx + pad) - (mn - pad)) * ih, bw = iw / h.length, r = h.length > 5 ? 8 : 9;
  let g = ''; for (let i = 0; i <= 3; i++) { const v = (mn - pad) + ((mx + pad) - (mn - pad)) * i / 3; g += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#EEF2F8"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#64748B">${F(v)}</text>`; }
  h.forEach((x, i) => { const cx = pl + i * bw + bw / 2, b = B(x), a0 = A(x), e0 = Es(x);
    const pc0 = nz(e0) && e0 !== 0 ? (a0 - e0) / Math.abs(e0) * 100 : null;
    const tip = [x.q || '', '~' + (R ? 'Revenue' : 'Earnings per share') + (x.d ? ' · reported ' + dfmt(x.d) : ''), 'Estimate: ' + (nz(e0) ? F(e0) : '—'), 'Reported: ' + F(a0),
      nz(pc0) ? '!' + (pc0 >= 0 ? 'Beat by ' : 'Missed by ') + Math.abs(pc0).toFixed(1) + '%' : ''].join('|');
    g += `<g class="ep-pt" data-tip="${esc(tip)}" data-c="${b == null ? '' : b ? 'up' : 'dn'}"><rect x="${cx - bw / 2}" y="${pt}" width="${bw}" height="${ih}" fill="transparent"/>`;
    if (nz(e0)) g += `<circle cx="${cx}" cy="${y(e0)}" r="${r}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="3 2"/>`;
    g += `<circle class="ep-dot" cx="${cx}" cy="${y(a0)}" r="${r}" fill="${b == null ? '#94A3B8' : b ? '#00B86B' : '#F0324F'}"/></g>`;
    g += `<text x="${cx}" y="${H - pb + 16}" text-anchor="middle" font-size="11" fill="#64748B">${esc(x.q || '')}</text>`; });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${R ? 'Revenue' : 'Earnings per share'}, actual vs estimate">${g}</svg></div><div class="legend"><span><i style="background:#00B86B;border-radius:50%"></i>Beat</span><span><i style="background:#F0324F;border-radius:50%"></i>Missed</span><span><i style="border:2px dashed #94A3B8;background:#fff;border-radius:50%"></i>Analyst estimate</span></div>`;
}
function radar(s) {
  if (!s.risk) return ''; const R = Object.entries(s.risk.r).filter(([k, v]) => nz(v.e)).slice(0, 12); if (R.length < 3) return '';
  const W = 420, H = 380, cx = W / 2, cy = H / 2 + 6, rad = 135, n = R.length, ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const P = (i, v) => [cx + Math.cos(ang(i)) * rad * v / 10, cy + Math.sin(ang(i)) * rad * v / 10];
  let g = ''; [2.5, 5, 7.5, 10].forEach(l => { g += `<polygon points="${R.map((_, i) => P(i, l).join(',')).join(' ')}" fill="${l === 10 ? '#FAFCFF' : 'none'}" stroke="#E5EAF3"/>`; });
  R.forEach(([k], i) => { const [x, y] = P(i, 10), [lx, ly] = P(i, 11.6); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#EEF2F8"/><text x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end'}" font-size="13" fill="#334155" font-weight="600">${esc(rname(k))}</text>`; });
  g += `<polygon points="${R.map(([, v], i) => P(i, v.e).join(',')).join(' ')}" fill="rgba(240,50,79,.18)" stroke="#F0324F" stroke-width="2"/>`;
  g += `<polygon points="${R.map(([, v], i) => P(i, v.s || 0).join(',')).join(' ')}" fill="rgba(0,184,107,.14)" stroke="#00B86B" stroke-width="2" stroke-dasharray="4 3"/>`;
  R.forEach(([k, v], i) => { const [ex, ey] = P(i, v.e), [sx, sy] = P(i, v.s || 0), [lx, ly] = P(i, 11.6);
    const tip = esc([rname(k), 'Exposure: ' + v.e + ' / 10', 'Resilience: ' + (nz(v.s) ? v.s : '—') + ' / 10', v.w ? '~' + v.w : ''].join('|'));
    g += `<circle cx="${ex}" cy="${ey}" r="4" fill="#F0324F"/><circle cx="${sx}" cy="${sy}" r="3.5" fill="#00B86B"/>`;
    g += `<g class="hv" data-tip="${tip}"><circle cx="${ex}" cy="${ey}" r="14" fill="transparent"/><circle cx="${sx}" cy="${sy}" r="12" fill="transparent"/><circle cx="${lx}" cy="${ly}" r="18" fill="transparent"/></g>`; });
  return `<div class="chart" style="max-width:820px;margin:0 auto"><svg viewBox="-130 0 ${W + 260} ${H}" role="img" aria-label="Risk radar">${g}</svg></div><div class="legend" style="justify-content:center"><span><i style="background:#F0324F"></i>Exposure (0–10)</span><span><i style="background:#00B86B"></i>Resilience (0–10)</span></div>`;
}
function gwSpark(tr) {
  const v = tr.map(x => x[1] || 0); if (v.length < 2) return ''; const W = 300, H = 70, mx = Math.max(1, ...v);
  const pts = v.map((x, i) => [(i / (v.length - 1)) * (W - 8) + 4, H - 6 - x / mx * (H - 14)]);
  const cw = (W - 8) / (v.length - 1), hov = pts.map((p, i) => `<g class="hv" data-tip="${esc([tr[i][0] || (i === 0 ? 'Oldest quarter' : i === v.length - 1 ? 'Latest quarter' : 'Quarter ' + (i + 1) + ' of ' + v.length), 'Goodwill: ' + money(v[i]), i ? (v[i - 1] ? '!Change vs prior: ' + sg((v[i] / v[i - 1] - 1) * 100) : '') : ''].join('|'))}" data-c="${i && v[i - 1] ? cls(v[i] - v[i - 1]) : ''}"><rect x="${p[0] - cw / 2}" y="0" width="${cw}" height="${H}" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#7C4DFF"/></g>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><polygon points="4,${H - 6} ${pts.map(p => p.join(',')).join(' ')} ${W - 4},${H - 6}" fill="rgba(124,77,255,.12)"/><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#7C4DFF" stroke-width="2.5"/>${hov}</svg><div class="range-l"><span>${esc(tr[0][0])}: ${money(v[0])}</span><span>${esc(tr[tr.length - 1][0])}: ${money(v[v.length - 1])}</span></div>`;
}

/* ---------- cards ---------- */
const stockCard = (s, extra) => `<a class="card scard" href="#/stock/${s.t}"><div class="sc-top">${logo(s)}<div class="sc-name"><b>${esc(s.t)}</b><span>${esc(s.n)}</span></div>${ring(s.ws, 52)}</div>
  <div class="sc-row"><span>${esc(s.th)}</span>${trendBadge(s.tech)}</div>
  <div class="sc-row"><span>1-year return</span><b class="${cls(s.ret.r1y)}">${sg(s.ret.r1y)}</b></div>${extra || ''}</a>`;
const mrow = (s, val, sub) => `<a href="#/stock/${s.t}">${logo(s)}<div class="nm"><b>${esc(s.t)}</b><span>${esc(sub || s.n)}</span></div><span class="val">${val}</span></a>`;

/* ---------- pages ---------- */
function home() {
  const top = S.slice().sort((a, b) => b.ws - a.ws || (b.P.e + b.P.p) - (a.P.e + a.P.p)).slice(0, 8);
  const hero = top[0];
  const mom = S.filter(s => nz(s.tech.v200)).sort((a, b) => b.tech.v200 - a.tech.v200).slice(0, 6);
  const beats = S.filter(s => s.earn.streak).sort((a, b) => b.earn.streak - a.earn.streak || (b.earn.l8 || 0) - (a.earn.l8 || 0)).slice(0, 6);
  const over = S.filter(s => nz(s.tech.rsi) && s.tech.rsi < 30).sort((a, b) => b.ws - a.ws || a.tech.rsi - b.tech.rsi).slice(0, 6);
  const growth = S.filter(s => nz(s.rg) && s.rg < 1000).sort((a, b) => b.rg - a.rg).slice(0, 6);
  const upcoming = S.filter(s => { const d = daysTo(s.earn.next); return d != null && d >= 0 && d <= 45; }).sort((a, b) => daysTo(a.earn.next) - daysTo(b.earn.next)).slice(0, 6);
  const themes = themeStats().sort((a, b) => b.n - a.n).slice(0, 10);
  const above = Math.round(S.filter(s => s.tech.v200 > 0).length / S.filter(s => nz(s.tech.v200)).length * 100);
  app.innerHTML = `
  <section class="hero"><div class="wrap hero-in">
    <div>
      <span class="eyebrow"><i></i>${S.length} stocks scored · updated ${dfmt(TW.asof)}</span>
      <h1>Know your stock <em>before</em> you buy it.</h1>
      <p class="lead">Tickerwise rates every stock from 1 to 10 on five things that matter — momentum, earnings, growth, profitability and financial health — and shows you exactly why.</p>
      <div class="big-search"><div class="box"><svg viewBox="0 0 24 24" width="22" height="22" style="color:#64748B;margin-right:10px;flex:none"><path d="M10.5 3a7.5 7.5 0 0 1 5.96 12.05l4.25 4.24-1.42 1.42-4.24-4.25A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z" fill="currentColor"/></svg><input id="heroq" placeholder="Search a stock, e.g. NVDA, Rocket Lab, Quantum…" autocomplete="off" aria-label="Search stocks"><button class="btn primary" id="herogo">Analyze</button></div><div class="ac" id="heroac"></div></div>
      <div class="chips">${['NVDA', 'AMD', 'RKLB', 'PLTR', 'IONQ', 'MSFT', 'LLY'].filter(t => BY[t]).map(t => `<a class="chip" href="#/stock/${t}">${t}</a>`).join('')}<a class="chip" href="#/screener">Open screener →</a></div>
      <div class="hero-stats"><div><b>${S.length}</b><span>Stocks covered</span></div><div><b>${themeStats().length}</b><span>Investing themes</span></div><div><b>${above}%</b><span>Above 200-day trend</span></div></div>
    </div>
    <div class="hero-card">
      <div class="muted" style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px">Top-rated today</div>
      <div class="hc-top">${logo(hero, 1)}<div style="flex:1"><h3 style="font-size:24px">${esc(hero.t)}</h3><div class="muted">${esc(hero.n)}</div></div>${ring(hero.ws, 86)}</div>
      <div class="hc-pills">${PILLARS.map(([k, n]) => `<div class="hc-pill"><b style="color:${P_COL(hero.P[k])}">${hero.P[k]}</b><span>${n.split(' ')[0]}</span></div>`).join('')}</div>
      <ul style="margin:14px 0 0;padding-left:18px;color:#334155;font-size:14px">${takeaways(hero).bull.slice(0, 3).map(x => `<li style="margin:5px 0">${esc(x)}</li>`).join('')}</ul>
      <a class="btn primary wide" style="display:block;text-align:center;margin-top:14px" href="#/stock/${hero.t}">See full analysis</a>
    </div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sec-h"><div><h2>Highest Tickerwise Scores</h2><p>Stocks that score well across all five pillars right now.</p></div><a class="btn ghost" href="#/screener">View all ${S.length} →</a></div>
    <div class="grid g4">${top.map(s => stockCard(s)).join('')}</div>
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap grid g3">
    <div class="card"><div class="card-h"><h3>🚀 Momentum Leaders</h3><span>vs 200-day trend</span></div><div class="mlist">${mom.map(s => mrow(s, `<span class="up">${sg(s.tech.v200)}</span>`)).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>🎯 Earnings Beat Machines</h3><span>consecutive beats</span></div><div class="mlist">${beats.map(s => mrow(s, `<span class="badge b-up">${s.earn.streak} in a row</span>`)).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>📈 Fastest Growers</h3><span>revenue y/y</span></div><div class="mlist">${growth.map(s => mrow(s, `<span class="up">${sg(s.rg, 0)}</span>`)).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>🧊 Oversold Quality</h3><span>RSI under 30</span></div><div class="mlist">${over.length ? over.map(s => mrow(s, `<span class="badge b-bl">RSI ${s.tech.rsi}</span>`, s.ws + '/10 · ' + s.th)).join('') : '<p class="muted">No oversold stocks right now.</p>'}</div></div>
    <div class="card"><div class="card-h"><h3>📅 Earnings Coming Up</h3><span>next 45 days</span></div><div class="mlist">${upcoming.length ? upcoming.map(s => mrow(s, `<span class="badge b-am">${dfmt(s.earn.next).replace(/, \d{4}$/, '')}</span>`)).join('') : '<p class="muted">No reports in the next 45 days — earnings season is between rounds.</p>'}</div></div>
    <div class="card"><div class="card-h"><h3>🧭 Hot Themes</h3><span>avg 1-month return</span></div><div class="mlist">${themeStats().filter(t => t.n >= 3).sort((a, b) => b.r1m - a.r1m).slice(0, 6).map(t => `<a href="#/theme/${encodeURIComponent(t.th)}"><div class="logo" style="background:linear-gradient(135deg,${(SEC_COL[t.sec] || SEC_COL.Diversified).join(',')})">${t.n}</div><div class="nm"><b>${esc(t.th)}</b><span>${t.n} stocks · avg score ${t.ws.toFixed(1)}</span></div><span class="val ${cls(t.r1m)}">${sg(t.r1m)}</span></a>`).join('')}</div></div>
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-h"><div><h2>Explore by Theme</h2><p>From quantum computing to nuclear power — find the companies behind the trend.</p></div><a class="btn ghost" href="#/themes">All themes →</a></div>
    <div class="heat">${themes.map(t => `<a href="#/theme/${encodeURIComponent(t.th)}" class="hv" data-tip="${esc(t.th + '|~' + t.n + ' stocks · click to open|!Avg 1-month return: ' + sg(t.r1m))}" data-c="${cls(t.r1m)}" style="background:${heatCol(t.r1m)}"><b>${esc(t.th)}</b><span>${t.n} stocks</span><div class="pv ${cls(t.r1m)}">${sg(t.r1m)}</div><span>avg 1-month</span></a>`).join('')}</div>
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap grid g4">
    ${[['#E6F8EF', '#00B86B', 'M4 18l6-6 4 4 6-8', 'One score, five reasons', 'Every 1–10 score breaks down into momentum, earnings, growth, profitability and financial health, so you see the why, not just the what.'],
      ['#EAF0FF', '#2F6BFF', 'M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7z', 'Risk radar', 'See how exposed each company is to China, tariffs, interest rates, the AI cycle and more — and how resilient it is.'],
      ['#F1ECFF', '#7C4DFF', 'M4 7h16M4 12h16M4 17h10', 'Goodwill check', 'Our Goodwill Score flags companies growing by buying others with new shares — a risk most sites never show.'],
      ['#FFF6E0', '#D97706', 'M7 3v4M17 3v4M4 9h16v11H4z', 'Earnings track record', 'Beat-and-miss history, streaks and revenue trends at a glance before every report.']].map(f => `<div class="card feat"><div class="ic" style="background:${f[0]}"><svg viewBox="0 0 24 24" width="22" height="22"><path d="${f[2]}" fill="none" stroke="${f[1]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div><h3>${f[3]}</h3><p>${f[4]}</p></div></div>`).join('')}
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="band"><div><h2>Build your watchlist in seconds.</h2><p>Free account. Earnings alerts, score changes and saved screens — all in one place.</p></div><button class="btn" data-login="up">Create Free Account</button></div></div></section>`;
  attachSearch($('#heroq'), $('#heroac'));
  $('#herogo').onclick = () => { const r = search($('#heroq').value); if (r[0]) location.hash = '#/stock/' + r[0].t; else location.hash = '#/screener'; };
}
const heatCol = v => !nz(v) ? '#F3F6FB' : v >= 0 ? `rgba(0,193,118,${Math.min(0.55, 0.1 + v / 30)})` : `rgba(240,50,79,${Math.min(0.5, 0.1 + -v / 30)})`;
function themeStats() {
  const M = {}; S.forEach(s => { const t = M[s.th] = M[s.th] || { th: s.th, sec: s.sec, L: [] }; t.L.push(s); });
  return Object.values(M).map(t => { const av = k => { const v = t.L.map(k).filter(nz); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return { th: t.th, sec: t.sec, n: t.L.length, L: t.L, ws: av(s => s.ws), r1m: av(s => s.ret.r1m), r1y: av(s => s.ret.r1y), up: t.L.filter(s => s.tech.v200 > 0).length }; });
}

function stock(t, tab) {
  const s = BY[t]; if (!s) { app.innerHTML = `<div class="wrap empty-state"><h3>We don't cover ${esc(t)} yet</h3><p>Try the <a href="#/screener">screener</a> to browse the ${S.length} stocks we score.</p></div>`; return; }
  tab = tab || 'overview'; const T = s.tech, E = s.earn, tk = takeaways(s), nd = daysTo(E.next);
  const tabs = [['overview', 'Overview'], ['technicals', 'Technicals'], ['earnings', 'Earnings'], ['financials', 'Financials'], ['goodwill', 'Goodwill & Deals'], ['risk', 'Risk Radar']];
  const peers = S.filter(x => x.th === s.th && x.t !== s.t).sort((a, b) => b.ws - a.ws).slice(0, 5);
  let body = '';
  if (tab === 'overview') body = `
    <div class="card"><div class="card-h"><h3>Price Chart</h3><span>daily closes, 50- and 200-day averages</span></div>${pxChart(s)}</div>
    ${whCard(s)}${bbCard(s)}${vsSpx(s)}${peerCard(s, peers)}${zsCard(s)}
    <div class="card"><div class="card-h"><h3>Quarterly Results</h3><span>revenue, net income and margins, reported</span></div>${qChart(s)}</div>
    ${qhCard(s)}
    <div class="card"><div class="card-h"><h3>Tickerwise Take</h3><span>auto-generated from the data, ${dfmt(TW.asof)}</span></div>
      <div class="takes"><div class="take bull"><h4><span class="up">▲</span> What looks good</h4><ul>${tk.bull.length ? tk.bull.map(x => `<li>${esc(x)}</li>`).join('') : '<li>No standout strengths in the data right now.</li>'}</ul></div>
      <div class="take bear"><h4><span class="dn">▼</span> What to watch</h4><ul>${tk.bear.length ? tk.bear.map(x => `<li>${esc(x)}</li>`).join('') : '<li>No major red flags in the data right now.</li>'}</ul></div></div></div>
    ${s.risk && s.risk.sum ? `<div class="card"><div class="card-h"><h3>The Big Picture</h3></div><p style="margin:0;color:#334155;font-size:15.5px">${esc(s.risk.sum)}</p></div>` : ''}
    ${s.news && s.news.length ? `<div class="card"><div class="card-h"><h3>What's Moving It</h3><span>latest sessions</span></div><ul class="news">${s.news.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="card"><div class="card-h"><h3>Performance</h3><span>total price return</span></div>${retChart(s)}${nz(s.ret.vq) ? `<p class="muted" style="margin:10px 0 0;font-size:13.5px">Over the past year ${esc(s.t)} ${s.ret.vq >= 0 ? 'beat' : 'trailed'} the Nasdaq 100 by <b class="${cls(s.ret.vq)}">${pc(Math.abs(s.ret.vq))}</b>.</p>` : ''}</div>
`;
  if (tab === 'technicals') body = `
    <div class="card"><div class="card-h"><h3>52-Week Range Position</h3><span>where it sits between its yearly low and high</span></div><div class="range"><i style="left:${nz(T.pos) ? T.pos : 50}%"></i></div><div class="range-l"><span>52-week low</span><span>${nz(T.pos) ? T.pos + '% of the range' : ''}</span><span>52-week high</span></div></div>
    <div class="card"><div class="card-h"><h3>Trend & Momentum</h3>${trendBadge(T)}</div><div class="stat-grid">
      <div class="stat"><span>vs 50-day average</span><b class="${cls(T.v50)}">${sg(T.v50)}</b><small>short-term trend</small></div>
      <div class="stat"><span>vs 200-day average</span><b class="${cls(T.v200)}">${sg(T.v200)}</b><small>long-term trend</small></div>
      <div class="stat"><span>50-day vs 200-day</span><b class="${cls(T.x)}">${sg(T.x)}</b><small>${T.x > 0 ? 'Golden-cross territory' : T.x < 0 ? 'Death-cross territory' : ''}</small></div>
      <div class="stat"><span>RSI (14-day)</span><b style="color:${T.rsi < 30 ? '#2F6BFF' : T.rsi > 70 ? '#F0324F' : '#0B1B3F'}">${nz(T.rsi) ? T.rsi : '—'}</b><small>${rsiTxt(T.rsi)}</small></div>
      <div class="stat"><span>Off 52-week high</span><b class="${cls(T.off)}">${sg(T.off)}</b><small>drawdown</small></div>
      <div class="stat"><span>Above 52-week low</span><b class="${cls(T.up)}">${sg(T.up)}</b><small>rebound</small></div>
      <div class="stat"><span>Beta</span><b>${nz(s.beta) ? s.beta.toFixed(2) : '—'}</b><small>${s.beta > 1.5 ? 'Much more volatile than the market' : s.beta > 1 ? 'More volatile than the market' : 'Calmer than the market'}</small></div>
      <div class="stat"><span>Momentum pillar</span><b style="color:${P_COL(s.P.m)}">${s.P.m}/100</b><small>trend + relative strength</small></div>
      <div class="stat"><span>vs Nasdaq 100 (1Y)</span><b class="${cls(s.ret.vq)}">${sg(s.ret.vq)}</b><small>relative strength</small></div></div></div>
    <div class="card"><div class="card-h"><h3>Returns</h3></div>${retChart(s)}</div>
    <div class="card"><div class="card-h"><h3>How to read this</h3></div><p class="muted" style="margin:0">A stock above both its 50- and 200-day averages is in an uptrend. RSI under 30 means it has fallen fast (oversold); over 70 means it has risen fast (overbought). Beta above 1 means bigger swings than the market in both directions.</p></div>`;
  if (tab === 'earnings') { const H8 = E.h || [], nq = H8.length, rst = (() => { let n = 0; for (const h of H8) { if (h.rb === 1) n++; else break; } return H8.some(h => h.rb != null) ? n : null; })();
    const bc = v => v >= 75 ? 'up' : v <= 25 ? 'dn' : '', pct = v => nz(v) ? v + '%' : '—', sur = h => nz(h.e) && nz(h.ee) && h.ee > 0 ? (h.e / h.ee - 1) * 100 : null, rsur = h => nz(h.ra) && nz(h.re) && h.re > 0 ? (h.ra / h.re - 1) * 100 : h.rs;
    const res = b => b == null ? '—' : b ? '<span class="badge b-up">Beat</span>' : '<span class="badge b-dn">Miss</span>';
    const X = E.x || {}, MV = X.mv || [], mvBy = {}; MV.forEach(m => { mvBy[m[0]] = m[2]; });
    const qBy = {}, hByQ = {}; H8.forEach(h => { qBy[h.d] = h.q; if (h.q) hByQ[h.q] = h; });
    const ya = h => { const m = /^Q(\d) (\d{4})$/.exec(h.q || ''); return m ? hByQ[`Q${m[1]} ${+m[2] - 1}`] : null; };
    const yoyR = h => { const p = ya(h); return p && nz(h.ra) && nz(p.ra) && p.ra > 0 ? (h.ra / p.ra - 1) * 100 : null; }, yoyE = h => { const p = ya(h); return p && nz(h.e) && nz(p.e) && p.e > 0 ? (h.e / p.e - 1) * 100 : null; };
    const avg = a => { a = a.filter(nz); return a.length ? a.reduce((p, c) => p + c, 0) / a.length : null; };
    const pos = [], neg = [];
    if (nz(E.l8) && E.l8 >= 75) pos.push(`beat EPS in ${E.l8}% of the last 8 reports`); else if (nz(E.l8) && E.l8 < 50) neg.push(`beat EPS in only ${E.l8}% of the last 8 reports`);
    if (nz(E.rl8) && E.rl8 >= 75) pos.push(`beat revenue in ${E.rl8}% of the last ${Math.min(8, nq)}`); else if (nz(E.rl8) && E.rl8 < 50) neg.push(`beat revenue in only ${E.rl8}% of the last ${Math.min(8, nq)}`);
    if (X.rv === 'Rising') pos.push('analysts raising estimates'); else if (X.rv === 'Falling') neg.push('analysts cutting estimates');
    if (E.rt === 'Accelerating') pos.push('revenue growth accelerating'); else if (E.rt === 'Decelerating') neg.push('revenue growth decelerating');
    if (E.et === 'Accelerating') pos.push('earnings growth accelerating'); else if (E.et === 'Decelerating') neg.push('earnings growth decelerating');
    if (X.mt === 'Improving') pos.push('margins improving'); else if (X.mt === 'Deteriorating') neg.push('margins shrinking'); else if (X.mt === 'Stable') pos.push('margins stable');
    if (X.pt && /^Uptrend/.test(X.pt)) pos.push('stock in an uptrend'); else if (X.pt && /^Downtrend/.test(X.pt)) neg.push('stock in a downtrend');
    const SIGC = { Strong: '#00B86B', Positive: '#00B86B', Neutral: '#2F6BFF', Weak: '#FFB020', Poor: '#F0324F' }, sc = SIGC[X.l] || '#64748B';
    const sigCard = nz(X.s) ? `<div class="card es-card"><div class="es-top">${ring(X.s, 84, 100, '/100')}<div><h3 style="margin:0">Earnings Signal: <span style="color:${sc}">${X.s} · ${esc(X.l || '')}</span></h3>
      <p class="muted" style="margin:6px 0 0;font-size:13.5px">Built only from earnings data: estimate revisions, beat record, revenue and earnings growth trends, margins and price trend.${pos.length ? ' <b class="up">Working for it:</b> ' + esc(pos.join(', ')) + '.' : ''}${neg.length ? ' <b class="dn">Working against it:</b> ' + esc(neg.join(', ')) + '.' : ''} A screening signal, not a buy or sell call.</p></div></div></div>` : '';
    const GDC = g => /Raised|Above/.test(g || '') ? 'up' : /Lowered|Below/.test(g || '') ? 'dn' : '';
    const gdShort = d => { if (!d) return ''; const items = [...d.matchAll(/(Revenue|EPS) ([^:;]+): [^;]*? vs (consensus|prior) [^;(]*\(([+\-−]?[\d.]+%)\)/g)].map(m => `${m[1]} ${m[2]}: ${m[4]} vs ${m[3] === 'prior' ? 'prior guidance' : 'consensus'}`);
      const g = d.match(/given (\d{4}-\d{2}-\d{2})/); return items.length ? items.slice(0, 2).join(' · ') + (items.length > 2 ? ` · +${items.length - 2} more` : '') + (g ? ` (given ${dfmt(g[1])})` : '') : d; };
    const gdTxt = !X.gd || X.gd === 'Not Read' ? ['Not checked', "The company's latest guidance hasn't been checked yet."] : X.gd === 'None Given' ? ['None given', "The company didn't give guidance with its last report."] : [X.gd, gdShort(X.gdd)];
    const lookAhead = (nz(X.rvp) || nz(X.ie) || nz(X.ir) || X.iet || X.gd) ? `<div class="sc-sub">Looking ahead</div><div class="stat-grid es-4">
      <div class="stat"><span>EPS estimate revisions (90 days)</span><b class="${X.rv === 'Rising' ? 'up' : X.rv === 'Falling' ? 'dn' : ''}">${esc(X.rv || '—')}</b><small>${nz(X.rvp) ? sg(X.rvp) : ''}${X.rvb === 2 && nz(X.cy90) && nz(X.cy) ? ` · this year's EPS estimate $${X.cy90.toFixed(2)} → $${X.cy.toFixed(2)}` : ''}</small></div>
      <div class="stat"${X.gdd && !/Not Read|None Given/.test(X.gd || '') ? ` title="${esc(X.gdd)}"` : ''}><span>Guidance direction</span><b class="${GDC(X.gd)}">${esc(gdTxt[0])}</b><small>${esc(gdTxt[1])}</small></div>
      <div class="stat"><span>Next quarter expected EPS growth</span><b class="${X.iet ? '' : cls(X.ie)}">${X.iet ? esc(X.iet) : nz(X.ie) ? sg(X.ie, 0) : '—'}</b><small>${X.ied && X.ied.length === 2 && nz(X.ied[0]) && nz(X.ied[1]) ? `${esc(X.nq || 'Next quarter')} estimate $${X.ied[0].toFixed(2)} vs $${X.ied[1].toFixed(2)} a year ago` : ''}</small></div>
      <div class="stat"><span>Next quarter expected revenue growth</span><b class="${cls(X.ir)}">${nz(X.ir) ? sg(X.ir, 0) : '—'}</b><small>${X.ird && X.ird.length === 2 && nz(X.ird[0]) && nz(X.ird[1]) ? `${esc(X.nq || 'Next quarter')} estimate ${fmM(X.ird[0])} vs ${fmM(X.ird[1])} a year ago` : ''}</small></div></div>` : '';
    const mvAvg = [avg(MV.map(m => m[1])), avg(MV.map(m => m[2])), avg(MV.map(m => nz(m[2]) ? Math.abs(m[2]) : null)), avg(MV.map(m => m[3]))], up = MV.filter(m => m[2] > 0).length, dn = MV.filter(m => m[2] < 0).length;
    const reactCard = MV.length >= 2 ? `<div class="card"><div class="card-h"><h3>How The Stock Reacts To Earnings</h3><span>last ${MV.length} reports</span></div>
      <div class="stat-grid es-avg"><div class="stat"><span>Avg 7 days before</span><b class="${cls(mvAvg[0])}">${sg(mvAvg[0])}</b></div><div class="stat"><span>Avg reaction-day move</span><b class="${cls(mvAvg[1])}">${sg(mvAvg[1])}</b></div>
      <div class="stat"><span>Avg size of the move</span><b>${nz(mvAvg[2]) ? '±' + mvAvg[2].toFixed(1) + '%' : '—'}</b><small>up or down</small></div><div class="stat"><span>Avg 30 days later</span><b class="${cls(mvAvg[3])}">${sg(mvAvg[3])}</b></div>
      <div class="stat"><span>Reaction day up / down</span><b>${up} up · ${dn} down</b></div></div>
      <div class="tbl-wrap" style="max-height:none;margin-top:12px"><table class="tw"><thead><tr><th>Quarter</th><th>Reported</th><th class="num">7 days before</th><th class="num">Reaction day</th><th class="num">30 days later</th></tr></thead><tbody>
      ${MV.slice().reverse().map(m => `<tr><td><b>${esc(qBy[m[0]] || '')}</b></td><td>${dfmt(m[0])}</td><td class="num ${cls(m[1])}">${sg(m[1])}</td><td class="num ${cls(m[2])}"><b>${sg(m[2])}</b></td><td class="num ${cls(m[3])}">${nz(m[3]) ? sg(m[3]) : '<span class="muted">not yet</span>'}</td></tr>`).join('')}</tbody></table></div>
      <p class="muted" style="font-size:12px;margin:10px 0 0">Reaction day is the first trading day after the report (the same day if it reported before the open). 7 days before and 30 days later are measured from the close before the report.</p></div>` : '';
    body = `${sigCard}
    <div class="card"><div class="card-h"><h3>Earnings Scorecard</h3>${E.next ? `<span class="badge b-am">Next report ${dfmt(E.next)}${nd != null && nd >= 0 ? ' · in ' + nd + ' days' : ''}</span>` : ''}</div>${lookAhead}
      <div class="sc-sub">Earnings (EPS) vs analyst estimates</div><div class="stat-grid">
      <div class="stat"><span>EPS beat rate, last 4 quarters</span><b class="${bc(E.l4)}">${pct(E.l4)}</b></div>
      <div class="stat"><span>EPS beat rate, last 8 quarters</span><b class="${bc(E.l8)}">${pct(E.l8)}</b></div>
      <div class="stat"><span>EPS beat streak</span><b>${nz(E.streak) ? E.streak : '—'}</b><small>quarters in a row</small></div></div>
      <div class="sc-sub">Revenue vs analyst estimates</div><div class="stat-grid">
      <div class="stat"><span>Revenue beat rate, last 4 quarters</span><b class="${bc(E.rl4)}">${pct(E.rl4)}</b></div>
      <div class="stat"><span>Revenue beat rate, last 8 quarters</span><b class="${bc(E.rl8)}">${pct(E.rl8)}</b>${nq && nq < 8 && nz(E.rl8) ? `<small>only ${nq} quarters available</small>` : ''}</div>
      <div class="stat"><span>Revenue beat streak</span><b>${nz(rst) ? rst : '—'}</b><small>${nz(rst) && rst === nq ? `quarters in a row (every quarter we have)` : 'quarters in a row'}</small></div></div>
      <div class="sc-sub">Trends</div><div class="stat-grid es-4">
      <div class="stat"><span>Last report</span><b class="${E.last === 'Beat' ? 'up' : E.last === 'Miss' ? 'dn' : ''}">${esc(E.last || '—')}</b><small>${esc(E.div || '')}</small></div>
      <div class="stat"><span>Revenue trend</span><b>${esc(E.rt || '—')}</b><small>${E.yoy && E.yoy.length ? 'y/y: ' + E.yoy.map(v => sg(v, 0)).join(' → ') : ''}</small></div>
      <div class="stat"><span>Earnings trend</span><b>${esc(E.et || '—')}</b><small>${nz(E.prof4) ? 'profitable in ' + E.prof4 + '% of last 4 quarters' : ''}</small></div>
      <div class="stat"><span>Margin trajectory (3 quarters)</span><b class="${X.mt === 'Improving' ? 'up' : X.mt === 'Deteriorating' ? 'dn' : ''}">${esc(X.mt && X.mt !== 'N/A' ? X.mt : '—')}</b><small>${X.m3 && X.m3.length ? (X.mb === 'margin' || !X.mb ? 'net margin ' : esc(X.mb) + ' ') + X.m3.map(v => pc(v, 1)).join(' → ') : ''}</small></div></div></div>
    <div class="card"><div class="card-h"><h3>Actual vs Estimate</h3>${etSeg()}</div>
      <div data-et="rev"${ETAB === 'rev' ? '' : ' style="display:none"'}><p class="muted et-cap">Revenue, last ${nq || 0} quarters</p>${epsChart(s, 'rev') || '<p class="muted">Not enough revenue history.</p>'}</div>
      <div data-et="eps"${ETAB === 'eps' ? '' : ' style="display:none"'}><p class="muted et-cap">Earnings per share, last ${nq || 0} quarters</p>${epsChart(s, 'eps') || '<p class="muted">Not enough history.</p>'}</div></div>
    <div class="card"><div class="card-h"><h3>Report History</h3>${etSeg()}</div>
      <div data-et="rev"${ETAB === 'rev' ? '' : ' style="display:none"'}><div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>Quarter</th><th>Reported</th><th class="num">Revenue</th><th class="num">Estimate</th><th>Result</th><th class="num">Surprise</th><th class="num">Y/Y Growth</th><th class="num">Next-day move</th></tr></thead><tbody>
      ${H8.map(h => `<tr><td><b>${esc(h.q || '')}</b></td><td>${dfmt(h.d)}</td><td class="num">${fmM(h.ra)}</td><td class="num">${fmM(h.re)}</td><td>${res(h.rb)}</td><td class="num ${cls(rsur(h))}">${sg(rsur(h))}</td><td class="num ${cls(yoyR(h))}">${sg(yoyR(h))}</td><td class="num ${cls(nz(mvBy[h.d]) ? mvBy[h.d] : h.mv)}">${sg(nz(mvBy[h.d]) ? mvBy[h.d] : h.mv)}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">No history yet.</td></tr>'}</tbody></table></div></div>
      <div data-et="eps"${ETAB === 'eps' ? '' : ' style="display:none"'}><div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>Quarter</th><th>Reported</th><th class="num">EPS</th><th class="num">Estimate</th><th>Result</th><th class="num">Surprise</th><th class="num">Y/Y Growth</th><th class="num">Next-day move</th></tr></thead><tbody>
      ${H8.map(h => `<tr><td><b>${esc(h.q || '')}</b></td><td>${dfmt(h.d)}</td><td class="num">${nz(h.e) ? h.e.toFixed(2) : '—'}</td><td class="num">${nz(h.ee) ? h.ee.toFixed(2) : '—'}</td><td>${res(h.eb)}</td><td class="num ${cls(sur(h))}">${sg(sur(h))}</td><td class="num ${cls(yoyE(h))}">${nz(yoyE(h)) ? sg(yoyE(h)) : ya(h) && nz(h.e) && nz(ya(h).e) ? 'n/m' : '—'}</td><td class="num ${cls(nz(mvBy[h.d]) ? mvBy[h.d] : h.mv)}">${sg(nz(mvBy[h.d]) ? mvBy[h.d] : h.mv)}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">No history yet.</td></tr>'}</tbody></table></div></div>
      <p class="muted" style="font-size:12px;margin:10px 0 0">Year-over-year growth compares each quarter with the same quarter a year earlier, so it needs that earlier quarter in the history; the oldest quarters show "—". EPS growth shows "n/m" when the year-ago EPS was a loss.${H8.some(h => !nz(mvBy[h.d]) && !nz(h.mv)) ? ' "—" in Next-day move means no price data for that report.' : ''}</p></div>
    ${reactCard}`; }
  if (tab === 'financials') { const M = s.mg, V = s.val; body = `
    <div class="card"><div class="card-h"><h3>Quarterly Revenue & Net Margin</h3><span>USD</span></div>${revChart(s)}</div>
    <div class="card"><div class="card-h"><h3>Margins</h3><span>trailing</span></div><div class="stat-grid">
      ${[['Gross margin', M.gross], ['Operating margin', M.op], ['Net profit margin', M.net], ['Free-cash-flow margin', M.fcf]].map(([n, v]) => `<div class="stat"><span>${n}</span><b class="${cls(v)}">${pc(v)}</b></div>`).join('')}
      <div class="stat"><span>Revenue growth y/y</span><b class="${cls(s.rg)}">${sg(s.rg, 0)}</b></div>
      <div class="stat"><span>Profitability pillar</span><b style="color:${P_COL(s.P.p)}">${s.P.p}/100</b></div></div></div>
    <div class="card"><div class="card-h"><h3>Valuation Multiples</h3><span>lower can mean cheaper</span></div><div class="stat-grid">
      <div class="stat"><span>Forward P/E</span><b>${nz(V.fpe) && V.fpe > 0 ? V.fpe.toFixed(1) + 'x' : 'n/m'}</b><small>price ÷ next-year earnings</small></div>
      <div class="stat"><span>Price / Sales</span><b>${nz(V.ps) && V.ps > 0 ? V.ps.toFixed(1) + 'x' : 'n/m'}</b><small>price ÷ yearly revenue</small></div>
      <div class="stat"><span>PEG ratio</span><b>${nz(V.peg) && V.peg > 0 ? V.peg.toFixed(2) : 'n/m'}</b><small>under 1 = cheap for its growth</small></div></div></div>
    ${s.run ? `<div class="card"><div class="card-h"><h3>Cash Runway</h3></div><p style="margin:0">${s.run.p ? '<span class="badge b-up">Self-funding</span> The company generates cash, so runway is not a concern.' : `<span class="badge ${s.run.m < 18 ? 'b-dn' : 'b-am'}">${nz(s.run.m) ? s.run.m + ' months' : 'Unknown'}</span> At its recent cash-burn pace, cash on hand lasts about ${nz(s.run.m) ? s.run.m : '—'} months before it needs new funding.`}</p></div>` : ''}`; }
  if (tab === 'goodwill') { const G = s.gw; body = G ? `
    <div class="card"><div class="card-h"><h3>Goodwill Score</h3><span class="badge ${G.s >= 80 ? 'b-up' : G.s >= 50 ? 'b-bl' : G.s >= 35 ? 'b-am' : 'b-dn'}">${esc(G.f)}</span></div>
      <div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">${ring(G.s, 110, 100, '/100')}<div style="flex:1;min-width:240px"><p style="margin:0 0 8px;color:#334155">Goodwill is what a company paid for acquisitions above the value of what it bought. A low score means the balance sheet leans heavily on past deals — especially ones paid for with new shares — which can lead to write-downs later.</p><div class="stat-grid"><div class="stat"><span>Goodwill + intangibles</span><b>${pc(G.gia)}</b><small>of total assets</small></div><div class="stat"><span>Goodwill change, 1 yr</span><b class="${cls(-G.g4)}">${G.new ? 'New' : sg(G.g4, 0)}</b></div><div class="stat"><span>Write-downs, 2 yrs</span><b class="${G.imp ? 'dn' : 'up'}">${G.imp ? money(G.imp) : 'None'}</b></div></div></div></div></div>
    <div class="card"><div class="card-h"><h3>Goodwill Over Time</h3><span>quarterly</span></div>${gwSpark(G.tr)}</div>
    <div class="card"><div class="card-h"><h3>Our Read</h3></div><p style="margin:0;color:#334155">${esc(G.note)}</p></div>` : '<div class="card"><p class="muted">No goodwill data for this company.</p></div>'; }
  if (tab === 'risk') body = s.risk ? `
    <div class="card"><div class="card-h"><h3>Risk Radar</h3><span>exposure vs resilience, 0–10</span></div>${radar(s)}</div>
    <div class="card"><div class="card-h"><h3>Risk Breakdown</h3><span>sorted by exposure</span></div><div class="radar-list">${Object.entries(s.risk.r).filter(([, v]) => nz(v.e)).sort((a, b) => b[1].e - a[1].e).map(([k, v]) => `<div class="rl"><div><b>${esc(rname(k))}</b><div style="margin-top:6px"><span class="badge ${v.e >= 7 ? 'b-dn' : v.e >= 4 ? 'b-am' : 'b-up'}">Exposure ${v.e}</span> <span class="badge b-gr">Resilience ${nz(v.s) ? v.s : '—'}</span></div></div><div class="w">${esc(v.w) || '<span class="muted">Limited direct exposure.</span>'}</div></div>`).join('')}</div></div>` : '<div class="card"><p class="muted">No risk profile yet.</p></div>';
  app.innerHTML = `
  <section class="sp-head"><div class="wrap">
    <div class="sp-head-in" style="padding-left:0;padding-right:0">
      <div><div class="crumbs"><a href="#/">Home</a> / <a href="#/theme/${encodeURIComponent(s.th)}">${esc(s.th)}</a> / ${esc(s.t)}</div>
        <div class="sp-id">${logo(s, 1)}<div><h1>${esc(s.t.replace('-', '.'))} <small>${esc(s.n)}</small></h1>${(() => { const X = pxData(s.t); if (!X || X.D.length < 2) return ''; const L = X.D[X.D.length - 1], P = X.D[X.D.length - 2], ch = L.c - P.c, pc = ch / P.c * 100, d = pxDate(L.d); return `<div class="sp-px"><b>$${L.c.toFixed(2)}</b><span class="${cls(ch)}">${ch >= 0 ? '+' : '−'}$${Math.abs(ch).toFixed(2)} (${sg(pc, 2)})</span><small>Close as of ${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</small></div>`; })()}<div class="sp-tags"><span class="badge b-bl">${esc(s.sec)}</span>${s.th !== s.sec ? `<a class="badge b-vi" href="#/theme/${encodeURIComponent(s.th)}">${esc(s.th)}</a>` : ''}${trendBadge(T)}</div></div></div>
        <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="star ${wlHas(s.t) ? 'on' : ''}" id="star">${wlHas(s.t) ? '★ On your watchlist' : '☆ Add to watchlist'}</button><a class="star" href="#/compare/${s.t}${peers[0] ? ',' + peers[0].t : ''}">⇄ Compare</a></div><div class="pro-t hd-pro" data-pro data-what="Full Report"><div class="pro-ic">✦</div><div class="pro-tx"><b>The Full Report on ${esc(s.t)} <span class="pro-badge" style="display:inline-flex;margin-top:0">🔒 PRO</span></b><span>Our Buy, Hold or Sell call, what our analysts say, the bull and bear case in depth, and what to watch next.</span></div><button class="pro-btn" type="button">🔒 Get the Full Report</button></div></div>
      <div class="sp-score">${ring(s.ws, 96)}<div><div class="lbl">Tickerwise Score</div><div class="rt" style="color:${SC_COL(s.ws)}">${SC_LBL(s.ws)}</div><div class="pbw pbw-x">${PILLARS.map(([k, n]) => `<div class="pbar"><span>${n}</span><div class="t"><i style="width:${s.P[k]}%;background:${P_COL(s.P[k])}"></i></div><b>${s.P[k]}</b><em>${pillarWhy(s, k)}</em></div>`).join('')}<a class="pbw-how" href="#/method">How we score →</a></div></div></div>
    </div>
    <div class="tabs-box"><div class="tabs-lbl">Research sections for ${esc(s.t.replace('-', '.'))}</div><nav class="tabs">${tabs.map(([k, n]) => `<a href="#/stock/${s.t}/${k}" data-k="${k}" class="${k === tab ? 'on' : ''}">${n}</a>`).join('')}</nav></div>
    <div class="kpis">
      <div class="kpi"><span>Market cap</span><b>${capFmt(fcv(s, 'Market Cap'))}</b></div>
      <div class="kpi"><span>Trend</span><b class="${/^Down/i.test(trend(T)) ? 'dn' : /^Up/i.test(trend(T)) ? 'up' : ''}">${trend(T)}</b></div>
      <div class="kpi"><span>Off 52-week high</span><b class="${cls(T.off)}">${sg(T.off, 0)}</b></div>
      <div class="kpi"><span>30-day return</span><b class="${cls(s.ret.r1m)}">${sg(s.ret.r1m, 0)}</b></div>
      <div class="kpi"><span>90-day return</span><b class="${cls(s.ret.r3m)}">${sg(s.ret.r3m, 0)}</b></div>
      <div class="kpi"><span>1-year return</span><b class="${cls(s.ret.r1y)}">${sg(s.ret.r1y, 0)}</b></div>
      ${(() => { const A = (TW.AN || {})[s.t], X = pxData(s.t), px = X ? X.D[X.D.length - 1].c : null, u = A && nz(A[0]) && nz(px) ? (A[0] / px - 1) * 100 : null; return nz(u) ? `<a class="kpi kpi-up ${u >= 0 ? 'pos' : 'neg'}" href="#/stock/${s.t}/analysts"><span>Analyst upside</span><b>${sg(u, 0)}</b><small>to $${A[0].toFixed(2)} avg target</small></a>` : ''; })()}
      <div class="kpi"><span>Next earnings</span><b style="font-size:17px">${E.next ? dfmt(E.next).replace(/, \d{4}$/, '') : '—'}</b></div>
    </div>
  </div></section>
  <div class="wrap sp-body sp-full" style="padding-left:20px;padding-right:20px"><div class="main">${body}
    <div class="card sp-alert"><div><h3>Get Alerts For ${esc(s.t)}</h3><p>Score changes, earnings dates and trend breaks, straight to your inbox.</p></div><button class="btn primary" data-login="up">Sign Up Free</button></div>
  </div></div>`;
  $('#star').onclick = () => { wlToggle(s.t); const b = $('#star'); b.classList.toggle('on', wlHas(s.t)); b.textContent = wlHas(s.t) ? '★ On your watchlist' : '☆ Add to watchlist'; };
}
function pillarWhy(s, k) {
  const T = s.tech, E = s.earn, M = s.mg;
  if (k === 'm') return `${trend(T)}; ${sg(T.v200, 0)} vs 200-day`;
  if (k === 'e') return nz(E.l8) ? `Beat ${E.l8}% of last 8 reports` : 'Limited history';
  if (k === 'g') return nz(s.rg) ? `Revenue ${sg(s.rg, 0)} y/y` : 'Growth data limited';
  if (k === 'p') return nz(M.net) ? `Net margin ${pc(M.net)}${nz(M.fcf) ? ', FCF ' + pc(M.fcf) : ''}` : 'Margin data limited';
  if (k === 'b') return s.gw ? `Goodwill Score ${s.gw.s}${s.run && s.run.p === false && nz(s.run.m) ? ', ' + s.run.m + ' mo runway' : ''}` : '';
  return '';
}

/* screener */
/* Zev's sheet scores (Zacks, TipRanks Smart Score, consensus, Zev Score, analyst target), colored as in his Excel. */
const CONS_RANK = { 'Strong Buy': 5, 'Moderate Buy': 4, 'Buy': 4, 'Hold': 3, 'Moderate Sell': 2, 'Sell': 2, 'Strong Sell': 1 };
const fcv = (s, k) => { const a = ((TW.F || {})[s.t] || {})[k]; return a && a[0] !== '-' && a[0] !== '' ? a[0] : null; };
const fclr = c => c && /^#?[0-9a-f]{6}$/i.test(String(c)) && !/^#?(ffffff|000000)$/i.test(c) ? (c[0] === '#' ? c : '#' + c) : null;
const fcell = (s, k, f) => { const a = ((TW.F || {})[s.t] || {})[k], v = fcv(s, k); if (v === null) return '<span class="muted">—</span>';
  const bg = TW.tf ? TW.tf(a[1], k) : fclr(a[1]), fg = fclr(a[2]); return `<span class="fchip" style="${bg ? 'background:' + bg + ';' : ''}${fg ? 'color:' + fg + ';' : ''}">${esc(typeof v === 'number' && f ? f(v) : String(v))}</span>`; };
const COLS = [
  ['t', 'Stock', s => s.t, s => `<div style="display:flex;align-items:center;gap:10px">${logo(s)}<div><b>${esc(s.t)}</b><div class="muted" style="font-size:12.5px;max-width:200px;overflow:hidden;text-overflow:ellipsis">${esc(s.n)}</div></div></div>`],
  ['ws', 'Score', s => s.ws, s => `<span class="badge" style="background:${SC_COL(s.ws)}1A;color:${SC_COL(s.ws)};font-size:13px">${s.ws}/10</span>`, 1],
  ['zs', 'Zev Score', s => fcv(s, 'Zev Score'), s => fcell(s, 'Zev Score'), 1],
  ['zk', 'Zacks Score', s => fcv(s, 'Zacks Score'), s => fcell(s, 'Zacks Score'), 1],
  ['ss', 'Smart Score', s => fcv(s, 'Smart Score'), s => fcell(s, 'Smart Score'), 1],
  ['at', 'Analyst Target', s => fcv(s, 'Analyst Price Target %'), s => fcell(s, 'Analyst Price Target %', v => (v > 0 ? '+' : '') + Math.round(v) + '%'), 1],
  ['ac', 'Analyst Consensus', s => CONS_RANK[fcv(s, 'Analyst Consensus')] || null, s => fcell(s, 'Analyst Consensus')],
  ...PILLARS.map(([k, n]) => [k, n === 'Financial Health' ? 'Health' : n === 'Profitability' ? 'Profit' : n, s => s.P[k], s => `<span class="mini"><i style="width:${s.P[k]}%;background:${P_COL(s.P[k])}"></i></span>${s.P[k]}`, 1]),
  ['r1y', '1Y Return', s => s.ret.r1y, s => `<span class="${cls(s.ret.r1y)}">${sg(s.ret.r1y, 0)}</span>`, 1],
  ['r1m', '1M Return', s => s.ret.r1m, s => `<span class="${cls(s.ret.r1m)}">${sg(s.ret.r1m, 0)}</span>`, 1],
  ['off', 'Off High', s => s.tech.off, s => `<span class="${cls(s.tech.off)}">${sg(s.tech.off, 0)}</span>`, 1],
  ['v200', 'vs 200D', s => s.tech.v200, s => `<span class="${cls(s.tech.v200)}">${sg(s.tech.v200, 0)}</span>`, 1],
  ['rsi', 'RSI', s => s.tech.rsi, s => nz(s.tech.rsi) ? s.tech.rsi : '—', 1],
  ['rg', 'Rev Growth', s => s.rg, s => `<span class="${cls(s.rg)}">${sg(s.rg, 0)}</span>`, 1],
  ['net', 'Net Margin', s => s.mg.net, s => `<span class="${cls(s.mg.net)}">${pc(s.mg.net)}</span>`, 1],
  ['l8', 'Beat Rate (Last 8 Qtrs)', s => s.earn.l8, s => nz(s.earn.l8) ? s.earn.l8 + '%' : '—', 1],
  ['fpe', 'Fwd P/E', s => s.val.fpe > 0 ? s.val.fpe : null, s => s.val.fpe > 0 ? s.val.fpe.toFixed(1) : 'n/m', 1],
  ['th', 'Theme', s => s.th, s => `<span class="muted" style="white-space:nowrap">${esc(s.th)}</span>`]];
let SCR = { q: '', sec: '', min: 0, sort: 'ws', dir: -1, trend: '' };
function screener(list, title, sub, opts) {
  opts = opts || {};
  app.innerHTML = `<section class="page-h"><div class="wrap">${opts && opts.back ? `<a class="back-link" href="${opts.back[0]}"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z" fill="currentColor"/></svg>${opts.back[1]}</a>` : ''}<h1>${title || 'Stock Screener'}</h1>${opts.stats || ''}<p${opts.stats ? ' style="display:none"' : ''}>${sub || `Filter and sort all ${S.length} stocks we cover by score, trend, growth and more. Click any row for the full analysis.`}</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap">${opts.noFilter ? '' : `<div class="filters"><input id="fq" placeholder="Filter by ticker, name or theme" value="${esc(SCR.q)}" style="min-width:240px">
    <select id="fsec"><option value="">All sectors</option>${[...new Set(S.map(s => s.sec))].sort().map(x => `<option ${x === SCR.sec ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
    <select id="ftrend"><option value="">Any trend</option>${['Uptrend', 'Mixed', 'Downtrend'].map(x => `<option ${x === SCR.trend ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <div class="seg" id="fmin">${[0, 5, 7, 8].map(v => `<button data-v="${v}" class="${SCR.min === v ? 'on' : ''}">${v ? 'Score ' + v + '+' : 'All scores'}</button>`).join('')}</div>
    <span class="muted" id="fcount" style="margin-left:auto;font-size:13.5px"></span></div>`}
    <div class="tbl-wrap"><table class="tw"><thead><tr>${COLS.map(c => `<th data-k="${c[0]}" class="${c[4] ? 'num' : ''}">${c[1]} <span class="ar"></span></th>`).join('')}</tr></thead><tbody id="tb"></tbody></table></div>
    <p class="muted" style="font-size:12.5px;margin-top:10px">Scores update with each data refresh. Not investment advice.</p></div></section>`;
  const draw = () => {
    const c = COLS.find(x => x[0] === SCR.sort) || COLS.find(x => x[0] === 'ws');
    let L = (list || S).filter(s => opts.noFilter || ((!SCR.q || (s.t + ' ' + s.n + ' ' + s.th).toUpperCase().includes(SCR.q.toUpperCase())) && (!SCR.sec || s.sec === SCR.sec) && s.ws >= SCR.min && (!SCR.trend || trend(s.tech) === SCR.trend)));
    L = L.slice().sort((a, b) => { const x = c[2](a), y = c[2](b); if (!nz(x) && !nz(y)) return 0; if (!nz(x)) return 1; if (!nz(y)) return -1; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * SCR.dir; });
    $('#tb').innerHTML = L.map(s => `<tr class="clk" data-t="${s.t}">${COLS.map(cc => `<td class="${cc[4] ? 'num' : ''}">${cc[3](s)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${COLS.length}" class="muted" style="padding:30px;text-align:center">No stocks match these filters.</td></tr>`;
    $$('th', app).forEach(th => { th.querySelector('.ar').textContent = th.dataset.k === SCR.sort ? (SCR.dir > 0 ? '▲' : '▼') : ''; });
    const fc = $('#fcount'); if (fc) fc.textContent = L.length + ' of ' + (list || S).length + ' stocks';
  };
  $$('th', app).forEach(th => th.onclick = () => { const k = th.dataset.k; if (SCR.sort === k) SCR.dir = -SCR.dir; else { SCR.sort = k; SCR.dir = ['t', 'th', 'rsi', 'fpe', 'off', 'zk'].includes(k) ? 1 : -1; } draw(); });
  $('#tb').onclick = e => { const tr = e.target.closest('tr[data-t]'); if (tr) location.hash = '#/stock/' + tr.dataset.t; };
  if (!opts.noFilter) {
    $('#fq').oninput = e => { SCR.q = e.target.value; draw(); };
    $('#fsec').onchange = e => { SCR.sec = e.target.value; draw(); };
    $('#ftrend').onchange = e => { SCR.trend = e.target.value; draw(); };
    $('#fmin').onclick = e => { const b = e.target.closest('button'); if (!b) return; SCR.min = +b.dataset.v; $$('#fmin button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  }
  draw();
}
/* Theme filters and sorts (Zev, Nov 21, 2026). Style, rate and recession tags are editorial; risk is measured from each stock's 52-week price range. */
const TH_TAGS = {
  'Consumer': ['def', 'high', 1], 'Healthcare': ['def', 'none', 1], 'Index, Dividend & Value ETFs': ['def', 'fall', 1], 'Aerospace & Defense': ['def', 'none', 1],
  'Oil, Gas & Utilities': ['def', 'high', 1], 'Banks & Financials': ['cyc', 'high', 0], 'Industrials & Construction': ['cyc', 'fall', 0], 'Metals, Mining & Gold': ['cyc', 'fall', 0],
  'Big Tech & Internet': ['off', 'none', 0], 'Software & Cyber': ['off', 'fall', 0], 'AI Infrastructure': ['off', 'none', 0], 'Semiconductors & Memory': ['off', 'none', 0],
  'Semiconductors - Photonics': ['off', 'none', 0], 'Power, Nuclear & Storage': ['off', 'fall', 0], 'Robotics': ['off', 'fall', 0], 'Quantum': ['off', 'fall', 0],
  'Space': ['off', 'fall', 0], 'Drones & Defense': ['off', 'fall', 0], 'eVTOL & Air Mobility': ['off', 'fall', 0], 'Fintech & Crypto': ['off', 'fall', 0], 'China Tech & EVs': ['off', 'fall', 0] };
const TH_STYLE = { def: 'Defensive', cyc: 'Cyclical', off: 'Offensive' };
const TH_RATE = { high: 'Do Well With High Rates', fall: 'Do Well With Falling Rates', none: 'Not Rate-Driven' };
const TH_RATE_S = { high: 'High-Rate Winner', fall: 'Falling-Rate Winner', none: 'Not Rate-Driven' };
const TH_RISK = { lo: 'Lower Risk', md: 'Medium Risk', hi: 'Higher Risk' };
const TH_SORTS = [
  ['Quality', [['ws', 'Score', -1], ['beat', 'Earnings Beat Rate (Last 8 Quarters)', -1], ['net', 'Net Margin', -1], ['rg', 'Revenue Growth', -1]]],
  ['Risk', [['risk', 'Risk (52-Week Price Swing)', -1], ['off', 'Off 52-Week High (Most Beaten Down)', 1]]],
  ['Momentum', [['pr', 'Return Over The Selected Period', -1], ['r1m', '1-Month Return', -1], ['r3m', '3-Month Return', -1], ['rytd', 'YTD Return', -1], ['r1y', '1-Year Return', -1], ['upp', '% Of Stocks In An Uptrend', -1], ['rsi', 'Average RSI (Most Oversold)', 1]]],
  ['Value', [['fpe', 'Forward P/E (Cheapest)', 1]]],
  ['Other', [['n', 'Number Of Stocks', -1], ['az', 'Name (A–Z)', 1]]]];
const TH_SORT_MAP = {}; TH_SORTS.forEach(g => g[1].forEach(x => { TH_SORT_MAP[x[0]] = x; }));
let THS = { style: '', rate: '', risk: '', rec: '', sort: 'pr', dir: -1, per: '1M' };
const TH_PER = ['1D', '1W', '1M', '3M', 'YTD', '1Y', '5Y', '10Y', '20Y', '30Y'];
function themeMetrics() {
  const avg = a => { a = a.filter(nz); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };
  const med = a => { a = a.filter(nz).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  const T = themeStats().map(t => {
    const L = t.L, swing = s => nz(s.tech.up) && nz(s.tech.off) && s.tech.off > -100 ? ((1 + s.tech.up / 100) / (1 + s.tech.off / 100) - 1) * 100 : null;
    const g = TH_TAGS[t.th] || ['off', 'none', 0];
    return Object.assign(t, { style: g[0], rate: g[1], rec: g[2], risk: med(L.map(swing)), beat: avg(L.map(s => s.earn.l8)), net: med(L.map(s => s.mg.net)), rg: med(L.map(s => s.rg)),
      off: avg(L.map(s => s.tech.off)), r3m: avg(L.map(s => s.ret.r3m)), rytd: avg(L.map(s => s.ret.rytd)), upp: t.up / t.n * 100, rsi: avg(L.map(s => s.tech.rsi)),
      fpeNeg: L.filter(s => s.val.fpe < 0).length > L.length / 3, fpe: L.filter(s => s.val.fpe > 0 && s.val.fpe < 400).length >= L.length / 2 ? med(L.map(s => s.val.fpe > 0 && s.val.fpe < 400 ? s.val.fpe : null)) : null });
  });
  const R = T.filter(t => nz(t.risk)).sort((a, b) => a.risk - b.risk);
  R.forEach((t, i) => { t.rk = i < R.length / 3 ? 'lo' : i < R.length * 2 / 3 ? 'md' : 'hi'; });
  return T;
}
function thVal(t, k) {
  if (k === 'ws') return t.ws.toFixed(1) + ' / 10';
  if (k === 'risk') return nz(t.risk) ? `${TH_RISK[t.rk]} · ${Math.round(t.risk)}% swing` : '—';
  if (k === 'beat' || k === 'upp') return nz(t[k]) ? Math.round(t[k]) + '%' : '—';
  if (k === 'net') return pc(t.net);
  if (k === 'rsi') return nz(t.rsi) ? t.rsi.toFixed(0) : '—';
  if (k === 'fpe') return nz(t.fpe) ? t.fpe.toFixed(1) + 'x' : t.fpeNeg ? 'n/m (mostly unprofitable)' : 'Not available';
  if (k === 'n') return t.n + ' stocks';
  if (k === 'az') return '';
  return sg(t[k], ['r1y', 'rytd', 'rg', 'off'].includes(k) ? 0 : 1);
}
function themes() {
  const ALL = themeMetrics();
  const seg = (id, cur, opts) => `<div class="seg th-seg" data-f="${id}"><button data-v="" class="${cur === '' ? 'on' : ''}">All</button>${Object.keys(opts).map(k => `<button data-v="${k}" class="${cur === k ? 'on' : ''}">${opts[k]}</button>`).join('')}</div>`;
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Investing Themes</h1><p>Every stock we cover belongs to a theme. Filter themes by style, risk and recessions, then sort them any way you like.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap">
    <div class="card th-ctl">
      <div class="th-row"><b>Period</b><div class="seg" id="thper">${TH_PER.map(p => `<button data-v="${p}" class="${THS.per === p ? 'on' : ''}">${p}</button>`).join('')}</div></div>
      <div class="th-row"><b>Style</b>${seg('style', THS.style, TH_STYLE)}</div>
      <div class="th-row"><b>Risk</b>${seg('risk', THS.risk, TH_RISK)}</div>
      <div class="th-row"><b>Recessions</b>${seg('rec', THS.rec, { y: 'Recession-Resistant', n: 'Hit Harder In Recessions' })}</div>
      <div class="th-row"><b>Sort By</b><div class="th-sort"><select id="thsort">${TH_SORTS.map(g => `<optgroup label="${g[0]}">${g[1].map(x => `<option value="${x[0]}"${THS.sort === x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</optgroup>`).join('')}</select><button class="btn" id="thdir"></button></div></div>
      <div class="th-foot"><span id="thcount"></span><button class="btn" id="threset">Reset</button></div>
      <p class="th-note">Style, interest-rate and recession tags are Tickerwise's view, not a measurement. Risk is measured: the typical gap between each stock's 52-week high and low, split into three equal groups.</p>
    </div>
    <div class="grid g3" id="thgrid" style="margin-top:18px"></div></div></section>`;
  const draw = () => {
    /* Period bar (Zev, Dec 4, 2026): each theme's average change over the chosen period; 5Y+ only counts stocks with that much history. */
    const CP = (window.TWX || {}).chgP; ALL.forEach(t => { const v = t.L.map(s => CP ? CP(s.t, THS.per) : (THS.per === '1M' ? s.ret.r1m : THS.per === '1Y' ? s.ret.r1y : null)).filter(nz); t.pr = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; t.pk = v.length; t.prR = t.pk >= Math.min(3, t.n) || t.pk >= t.n / 2 ? t.pr : null; }); /* themes with too few long-history stocks show their number but rank last */
    const S0 = TH_SORT_MAP[THS.sort] || TH_SORT_MAP.ws, k = S0[0];
    let L = ALL.filter(t => (!THS.style || t.style === THS.style) && (!THS.rate || t.rate === THS.rate) && (!THS.risk || t.rk === THS.risk) && (!THS.rec || (THS.rec === 'y') === !!t.rec));
    L = L.slice().sort((a, b) => {
      if (k === 'az') return a.th.localeCompare(b.th) * THS.dir;
      const kk = k === 'pr' ? 'prR' : k, x = a[kk], y = b[kk]; if (!nz(x) && !nz(y)) return 0; if (!nz(x)) return 1; if (!nz(y)) return -1;
      return (x - y) * THS.dir || b.ws - a.ws;
    });
    $('#thdir').textContent = k === 'az' ? (THS.dir > 0 ? '↑ A → Z' : '↓ Z → A') : (THS.dir < 0 ? '↓ High → Low' : '↑ Low → High');
    $('#thcount').textContent = `Showing ${L.length} of ${ALL.length} themes`;
    $('#threset').style.visibility = (THS.style || THS.rate || THS.risk || THS.rec || THS.sort !== 'pr' || THS.dir !== -1 || THS.per !== '1M') ? 'visible' : 'hidden';
    $('#thgrid').innerHTML = L.map(t => { const best = t.L.slice().sort((a, b) => b.ws - a.ws).slice(0, 4);
      return `<a class="card scard" href="#/theme/${encodeURIComponent(t.th)}"><div class="sc-top"><div class="logo" style="background:linear-gradient(135deg,${(SEC_COL[t.sec] || SEC_COL.Diversified).join(',')})">${t.n}</div><div class="sc-name"><b>${esc(t.th)}</b><span>${esc(t.sec)} · ${t.n} stocks</span></div>${ring(Math.round(t.ws), 52)}</div>
      <div class="th-tags"><span class="th-tag t-${t.style}">${TH_STYLE[t.style]}</span><span class="th-tag">${TH_RATE_S[t.rate]}</span>${t.rk ? `<span class="th-tag r-${t.rk}">${TH_RISK[t.rk]}</span>` : ''}${t.rec ? '<span class="th-tag t-def">Recession-Resistant</span>' : ''}</div>
      ${k === 'ws' || k === 'az' || k === 'pr' ? '' : `<div class="sc-row th-hl"><span>${esc(S0[1])}</span><b class="${['r1m', 'r3m', 'rytd', 'r1y', 'rg', 'off'].includes(k) ? cls(t[k]) : ''}">${thVal(t, k)}</b></div>`}
      <div class="sc-row th-hl"><span>Avg ${THS.per} change${t.pk < t.n ? ` <small class="muted">(${t.pk} of ${t.n} stocks)</small>` : ''}</span><b class="${cls(t.pr)}" style="font-size:1.15em">${nz(t.pr) ? sg(t.pr, Math.abs(t.pr) >= 100 ? 0 : 1) : '—'}</b></div><div class="sc-row"><span>Avg 1-year</span><b class="${cls(t.r1y)}">${sg(t.r1y, 0)}</b></div><div class="sc-row"><span>In an uptrend</span><b>${t.up} of ${t.n}</b></div>
      <div class="sc-top4">${t.n > best.length ? `Top ${best.length} Of ${t.n} By Score` : `All ${t.n} Stocks By Score`}</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${best.map(s => `<span class="badge b-gr">${esc(s.t)} ${s.ws}</span>`).join('')}${t.n > best.length ? `<span class="badge sc-more">+${t.n - best.length} more →</span>` : ''}</div></a>`; }).join('') || '<p class="muted" style="grid-column:1/-1;text-align:center;padding:30px">No themes match these filters. <a href="#" id="thclear">Clear the filters</a></p>';
    const c = $('#thclear'); if (c) c.onclick = e => { e.preventDefault(); THS = { style: '', rate: '', risk: '', rec: '', sort: THS.sort, dir: THS.dir, per: THS.per }; themes(); };
  };
  $$('.th-seg').forEach(g => $$('button', g).forEach(b => b.onclick = () => { THS[g.dataset.f] = b.dataset.v; $$('button', g).forEach(x => x.classList.toggle('on', x === b)); draw(); }));
  $$('#thper button').forEach(b => b.onclick = () => { THS.per = b.dataset.v; THS.sort = 'pr'; THS.dir = -1; $$('#thper button').forEach(x => x.classList.toggle('on', x === b)); const sel = $('#thsort'); if (sel) sel.value = 'pr'; draw(); });
  $('#thsort').onchange = e => { THS.sort = e.target.value; THS.dir = TH_SORT_MAP[THS.sort][2]; draw(); };
  $('#thdir').onclick = () => { THS.dir = -THS.dir; draw(); };
  $('#threset').onclick = () => { THS = { style: '', rate: '', risk: '', rec: '', sort: 'pr', dir: -1, per: '1M' }; themes(); };
  draw();
}function theme(name) {
  const t = themeStats().find(x => x.th === name); if (!t) { themes(); return; }
  SCR.sort = 'ws'; SCR.dir = -1;
  const box = (l, v, c) => `<div class="th-stat"><span>${l}</span><b class="${c || ''}">${v}</b></div>`;
  const stats = `<div class="th-stats">${box('Stocks', t.n)}${box('Avg Tickerwise Score', t.ws.toFixed(1) + ' / 10')}${box('Avg 30-Day Return', sg(t.r1m), cls(+t.r1m.toFixed(1)))}${box('Avg 1-Year Return', sg(t.r1y, 0), cls(+t.r1y.toFixed(0)))}</div>`;
  screener(t.L, esc(t.th), ' ', { noFilter: true, back: ['#/themes', 'Back To All Themes'], stats });
}
function markets() {
  /* Dow Jones added under the S&P 500 and the major indexes listed first (Zev, Dec 4, 2026). The Dow row is the index itself (from the Markets data), the rest are their ETFs. */
  const sec = (() => { const L = (TW.sectors || []).slice(), g = ((TW.MK || {}).glob || []).flatMap(x => x[1] || []).find(r => r[0] === '^DJI');
    if (g && g[2] && !L.some(r => r.t === 'DJI')) L.push({ t: 'DJI', lt: '^DJI', n: 'Dow Jones', w1: g[2][1], m1: g[2][2], m3: g[2][3], ytd: g[2][4], y1: g[2][5] });
    const O = ['SPY', 'DJI', 'QQQ', 'IWM', 'RSP'], k = r => { const i = O.indexOf(r.t); return i < 0 ? 99 : i; }; return L.map((r, i) => [r, i]).sort((a, b) => k(a[0]) - k(b[0]) || a[1] - b[1]).map(x => x[0]); })(), T = themeStats().filter(t => t.n >= 2).sort((a, b) => b.r1m - a.r1m);
  const pct200 = Math.round(S.filter(s => s.tech.v200 > 0).length / S.filter(s => nz(s.tech.v200)).length * 100);
  const pct50 = Math.round(S.filter(s => s.tech.v50 > 0).length / S.filter(s => nz(s.tech.v50)).length * 100);
  const os = S.filter(s => s.tech.rsi < 30).length, ob = S.filter(s => s.tech.rsi > 70).length;
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Markets</h1><p>How the major indexes, sectors and our ${S.length}-stock universe are performing. Returns as of ${dfmt(TW.asof)}.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap">
    <div class="grid g4" style="margin-bottom:18px">
      <div class="card"><span class="muted" style="font-size:13px;font-weight:600">Above 200-day trend</span><div style="display:flex;align-items:center;gap:12px;margin-top:6px">${ring(pct200, 64, 100, '%')}<p class="muted" style="margin:0;font-size:13px">of our stocks are in a long-term uptrend</p></div></div>
      <div class="card"><span class="muted" style="font-size:13px;font-weight:600">Above 50-day trend</span><div style="display:flex;align-items:center;gap:12px;margin-top:6px">${ring(pct50, 64, 100, '%')}<p class="muted" style="margin:0;font-size:13px">short-term breadth</p></div></div>
      <div class="card"><span class="muted" style="font-size:13px;font-weight:600">Oversold (RSI &lt; 30)</span><div style="font:700 36px 'Space Grotesk';color:#2F6BFF">${os}</div><p class="muted" style="margin:0;font-size:13px">stocks stretched to the downside</p></div>
      <div class="card"><span class="muted" style="font-size:13px;font-weight:600">Overbought (RSI &gt; 70)</span><div style="font:700 36px 'Space Grotesk';color:#F0324F">${ob}</div><p class="muted" style="margin:0;font-size:13px">stocks stretched to the upside</p></div></div>
    <div class="card" style="margin-bottom:18px"><div class="card-h"><h3>Indexes & Sectors</h3><span>total price return</span></div><div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Index / Sector</th><th class="num">1 Week</th><th class="num">1 Month</th><th class="num">3 Months</th><th class="num">YTD</th><th class="num">1 Year</th><th class="num">5 Years</th><th class="num">10 Years</th><th class="num">20 Years</th><th class="num">30 Years</th></tr></thead><tbody>
      ${sec.map(r => `<tr><td><b>${esc(r.n)}</b> <span class="muted">${esc(r.t)}</span></td>${['w1', 'm1', 'm3', 'ytd', 'y1'].map(k => r[k]).concat((((window.TWLT || {}).M || {})[r.lt || r.t]) || [null, null, null, null]).map(v => `<td class="num" style="background:${heatCol(v)}"><b class="${cls(v)}">${sg(v)}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
    <div class="sec-h"><div><h2>Theme Heatmap</h2><p>Average 1-month return of the stocks in each theme.</p></div></div>
    <div class="heat">${T.map(t => `<a href="#/theme/${encodeURIComponent(t.th)}" class="hv" data-tip="${esc(t.th + '|~' + t.n + ' stocks · click to open|!Avg 1-month return: ' + sg(t.r1m))}" data-c="${cls(t.r1m)}" style="background:${heatCol(t.r1m)}"><b>${esc(t.th)}</b><span>${t.n} stocks</span><div class="pv ${cls(t.r1m)}">${sg(t.r1m)}</div></a>`).join('')}</div>
  </div></section>`;
}
function compare(list) {
  let L = (list || '').split(',').map(x => x.trim().toUpperCase()).filter(x => BY[x]).slice(0, 4);
  if (!L.length) L = ['NVDA', 'AMD'].filter(t => BY[t]);
  const go = () => { location.hash = '#/compare/' + L.join(','); };
  const badge = (x, k) => `<span class="badge ${k}">${x}</span>`;
  const XX = s => (TW.X || {})[s.t] || {}, EX = s => s.earn.x || {}, N = v => nz(v) ? v : null;
  const pct = (v, d) => `<span class="${cls(v)}">${sg(v, d || 0)}</span>`, plain = (v, f) => nz(v) ? (f ? f(v) : v) : '—';
  const bigM = v => !nz(v) ? '—' : v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : '$' + (v / 1e6).toFixed(0) + 'M';
  const mult = v => nz(v) && v > 0 ? (+v).toFixed(1) + 'x' : 'n/m', posv = v => nz(v) && v > 0 ? +v : null;
  const fF = k => s => N(fcv(s, k)), fP = k => s => { const v = fcv(s, k); return nz(v) ? pct(+v, 0) : '—'; };
  const zk = s => { const v = fcv(s, 'Zacks Score'); return nz(v) ? `${fcell(s, 'Zacks Score')} <span class="muted">${['', 'Strong Buy', 'Buy', 'Hold', 'Sell', 'Strong Sell'][v] || ''}</span>` : '—'; };
  const run = s => { const r = XX(s).rw; return !r ? '—' : r[0] === 1 || r[1] >= 120 ? badge('Self-funding', 'b-up') : nz(r[1]) ? Math.round(r[1]) + ' months' : '—'; };
  const runV = s => { const r = XX(s).rw; return !r ? null : r[0] === 1 || r[1] >= 120 ? 999 : N(r[1]); };
  const ins = s => { const i = XX(s).i; return i ? `<span class="up">${i[1]} buys</span> · <span class="${i[2] ? 'dn' : ''}">${i[2]} sells</span>` : '—'; };
  const SEC = n => [n];
  // [label, render, value-for-best (optional), 1 = higher is better / -1 = lower is better]
  const R = [SEC('Scores'),
    ['Tickerwise Score', s => `<b style="color:${SC_COL(s.ws)};font-size:20px">${s.ws}/10</b>`, s => s.ws, 1],
    ['Zev Score', s => fcell(s, 'Zev Score'), fF('Zev Score'), 1],
    ['Zacks Rank (1 = best)', zk, fF('Zacks Score'), -1],
    ...[['v', 'Zacks Value Score'], ['g', 'Zacks Growth Score'], ['m', 'Zacks Momentum Score'], ['vgm', 'Zacks VGM Score']].map(([k, n]) => [n, s => { const z = (TW.ZS || {})[s.t]; const v = z && z[k]; return v ? `<b style="color:${(ZG[v] || ['#0B1B3F'])[0]}">${v}</b>` : '—'; }, s => { const z = (TW.ZS || {})[s.t]; const v = z && z[k]; return v ? 'FDCBA'.indexOf(v) + 1 : null; }, 1]),
    ['Zacks Industry Rank', s => { const z = (TW.ZS || {})[s.t]; return z && nz(z.ir) ? `#${z.ir} <span class="muted">of ${z.irn} · ${esc(z.ind || '')}</span>` : '—'; }, s => { const z = (TW.ZS || {})[s.t]; return z && nz(z.ir) ? z.ir : null; }, -1],
    ['Smart Score (1–10)', s => fcell(s, 'Smart Score'), fF('Smart Score'), 1],
    ['Analyst consensus', s => fcell(s, 'Analyst Consensus'), s => CONS_RANK[fcv(s, 'Analyst Consensus')] || null, 1],
    ['Analyst target (upside)', s => fcell(s, 'Analyst Price Target %', v => (v > 0 ? '+' : '') + Math.round(v) + '%'), fF('Analyst Price Target %'), 1],
    ...PILLARS.map(([k, n]) => [n + ' pillar', s => `<span class="mini" style="width:80px"><i style="width:${s.P[k]}%;background:${P_COL(s.P[k])}"></i></span> <b>${s.P[k]}</b>`, s => s.P[k], 1]),
    SEC('Price & Returns'),
    ['30-day return', s => pct(s.ret.r1m), s => N(s.ret.r1m), 1],
    ['90-day return', s => pct(s.ret.r3m), s => N(s.ret.r3m), 1],
    ['6-month return', s => pct(s.ret.r6m), s => N(s.ret.r6m), 1],
    ['Year-to-date return', s => pct(s.ret.rytd), s => N(s.ret.rytd), 1],
    ['1-year return', s => `<b>${pct(s.ret.r1y)}</b>`, s => N(s.ret.r1y), 1],
    ['Off 52-week high', s => pct(s.tech.off), s => N(s.tech.off), 1],
    ['Up from 52-week low', s => pct(s.tech.up), s => N(s.tech.up), 1],
    SEC('Trend & Technicals'),
    ['Trend', s => trendBadge(s.tech)],
    ['vs 50-day average', s => pct(s.tech.v50), s => N(s.tech.v50), 1],
    ['vs 200-day average', s => pct(s.tech.v200), s => N(s.tech.v200), 1],
    ['RSI (14)', s => `${nz(s.tech.rsi) ? s.tech.rsi : '—'} <span class="muted">${rsiTxt(s.tech.rsi)}</span>`],
    ['Beta (volatility vs market)', s => plain(s.beta, v => (+v).toFixed(2))],
    SEC('Growth'),
    ['Revenue growth y/y', s => pct(s.rg), s => N(s.rg), 1],
    ['Revenue growth, next 12 months (est.)', fP('Revenue Forward 1Y CAGR'), fF('Revenue Forward 1Y CAGR'), 1],
    ['EPS growth (est.)', fP('EPS Growth'), fF('EPS Growth'), 1],
    ['Net income growth, 1 year', fP('Net Income 1Y Growth'), fF('Net Income 1Y Growth'), 1],
    ['Growth accelerating?', s => { const v = fcv(s, 'Accelerating Growth'); return v === 'Yes' ? badge('Yes', 'b-up') : v === 'No' ? badge('No', 'b-gr') : '—'; }],
    ['Revenue trend', s => esc(s.earn.rt || '—')],
    SEC('Profitability'),
    ['Gross margin', s => `<span class="${cls(s.mg.gross)}">${pc(s.mg.gross)}</span>`, s => N(s.mg.gross), 1],
    ['Operating margin', s => `<span class="${cls(s.mg.op)}">${pc(s.mg.op)}</span>`, s => N(s.mg.op), 1],
    ['Net margin', s => `<span class="${cls(s.mg.net)}">${pc(s.mg.net)}</span>`, s => N(s.mg.net), 1],
    ['Free-cash-flow margin', s => `<span class="${cls(s.mg.fcf)}">${pc(s.mg.fcf)}</span>`, s => N(s.mg.fcf), 1],
    ['Margin trend', s => esc(EX(s).mt || '—')],
    SEC('Valuation'),
    ['Market cap', s => bigM(fcv(s, 'Market Cap')), fF('Market Cap')],
    ['Forward P/E', s => mult(s.val.fpe), s => posv(s.val.fpe), -1],
    ['Trailing P/E', s => mult(fcv(s, 'P/E')), s => posv(fcv(s, 'P/E')), -1],
    ['PEG ratio', s => mult(s.val.peg), s => posv(s.val.peg), -1],
    ['Price / sales', s => mult(s.val.ps), s => posv(s.val.ps), -1],
    ['Forward price / sales', s => mult(fcv(s, 'Forward P/S')), s => posv(fcv(s, 'Forward P/S')), -1],
    SEC('Earnings'),
    ['Earnings Signal', s => { const x = EX(s); return nz(x.s) ? `<b>${x.s}</b>/100 <span class="muted">${esc(x.l || '')}</span>` : '—'; }, s => N(EX(s).s), 1],
    ['EPS beat rate, last 4 quarters', s => plain(s.earn.l4, v => v + '%'), s => N(s.earn.l4), 1],
    ['EPS beat rate, last 8 quarters', s => plain(s.earn.l8, v => v + '%'), s => N(s.earn.l8), 1],
    ['Revenue beat rate, last 8 quarters', s => plain(s.earn.rl8, v => v + '%'), s => N(s.earn.rl8), 1],
    ['EPS beat streak', s => plain(s.earn.streak, v => v + (v === 1 ? ' quarter' : ' quarters')), s => N(s.earn.streak), 1],
    ['EPS estimate revisions (90 days)', s => { const x = EX(s); return x.rv ? `${esc(x.rv)}${nz(x.rvp) ? ' <span class="' + cls(x.rvp) + '">(' + sg(x.rvp, 1) + ')</span>' : ''}` : '—'; }, s => N(EX(s).rvp), 1],
    ['Company guidance', s => { const g = EX(s).gd; return g && !/^(Not Read|None Given)$/.test(g) ? esc(g) : '—'; }],
    ['Last report', s => esc(s.earn.last || '—')],
    ['Next earnings', s => dfmt(s.earn.next)],
    SEC('Ownership & Risk'),
    ['Institutional ownership', s => { const h = XX(s).h; return h ? (h[0] > 100 ? '100%+' : pc(h[0], 0)) : '—'; }],
    ['Short interest (% of float)', s => { const h = XX(s).sh; return h && nz(h[0]) ? pc(h[0], 1) : '—'; }, s => { const h = XX(s).sh; return h ? N(h[0]) : null; }, -1],
    ['Days to cover short', s => { const h = XX(s).sh; return h && nz(h[1]) ? (+h[1]).toFixed(1) : '—'; }],
    ['Informative insider trades', ins],
    ['Cash runway', run, runV, 1],
    ['Goodwill Score', s => s.gw ? s.gw.s + '/100' : '—', s => s.gw ? s.gw.s : null, 1],
    ['Top risk', s => s.risk && s.risk.top ? esc(rname(s.risk.top)) : '—'],
    SEC('Company'),
    ['Theme', s => esc(s.th)], ['Sector', s => esc(s.sec || '—')],
    ['Employees', s => plain(fcv(s, 'Total Employees'), v => (+v).toLocaleString('en-US'))]];
  const best = (f, d) => { if (!f || !d || L.length < 2) return null; const v = L.map(t => { const x = f(BY[t]); return nz(x) ? +x : null; }); const ok = v.filter(x => x != null); if (ok.length < 2) return null; const b = d > 0 ? Math.max(...ok) : Math.min(...ok); return ok.filter(x => x === b).length === ok.length ? null : v.map(x => x === b); };
  const rowH = r => { if (r.length === 1) return `<tr class="cmp-sec"><td colspan="${L.length + 1}">${r[0]}</td></tr>`; const [n, f, vf, d] = r, B = best(vf, d); return `<tr><td class="muted" style="font-weight:600">${n}</td>${L.map((t, i) => `<td${B && B[i] ? ' class="cmp-best"' : ''}>${f(BY[t])}</td>`).join('')}</tr>`; };
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Compare Stocks</h1><p>Put up to four stocks side by side across scores, returns, growth, margins, valuation, earnings and risk.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap"><div class="cmp-pick">${L.map(t => `<span class="pk">${logo(BY[t])}${esc(t)}<button data-rm="${t}" aria-label="Remove">×</button></span>`).join('')}${L.length < 4 ? `<div class="cmp-add"><input id="cq" placeholder="+ Add a stock" autocomplete="off"><div class="ac" id="cac"></div></div>` : ''}</div>
  <div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th style="width:200px"></th>${L.map(t => `<th><a href="#/stock/${t}" style="display:flex;align-items:center;gap:8px;color:#0B1B3F;text-transform:none;font-size:14px">${logo(BY[t])}${esc(t)}</a></th>`).join('')}</tr></thead>
  <tbody>${R.map(rowH).join('')}</tbody></table></div><p class="muted" style="font-size:12.5px;margin-top:10px"><span class="cmp-best-k"></span> Green = the strongest value in that row. Insider trades count informative buys and sells only. Not investment advice.</p></div></section>`;
  $$('[data-rm]').forEach(b => b.onclick = () => { L = L.filter(x => x !== b.dataset.rm); go(); });
  if ($('#cq')) attachSearch($('#cq'), $('#cac'), t => { if (!L.includes(t)) L.push(t); go(); });
}
function watchlist() {
  if (!WL.length) { app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Your Watchlist</h1></div></section><div class="wrap empty-state"><h3>Your watchlist is empty</h3><p>Open any stock and tap “☆ Add to watchlist”. It's saved in this browser — create a free account to sync it everywhere.</p><p><a class="btn primary" href="#/screener">Find stocks</a></p></div>`; return; }
  screener(WL.map(t => BY[t]), 'Your Watchlist', `${WL.length} stock${WL.length > 1 ? 's' : ''} saved in this browser. <a href="#" data-login="up">Create a free account</a> to sync it across devices.`, { noFilter: true });
}
function method() {
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>How We Score</h1><p>The Tickerwise Score is a 1–10 rating built from five equally weighted pillars. Every pillar is shown on every stock page, so you can always see why a stock scores the way it does.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap prose">
    <div class="formula">${[['Momentum', '#2F6BFF', 'Price vs 50- and 200-day averages, plus 1-year strength vs the Nasdaq 100.'], ['Earnings', '#00B86B', 'How often the company beats estimates (last 4 and 8 quarters) and whether results are improving.'], ['Growth', '#7C4DFF', 'Year-over-year revenue growth.'], ['Profitability', '#FF8A00', 'Operating, net and free-cash-flow margins.'], ['Financial Health', '#F0324F', 'Goodwill Score, cash runway and the risk radar.']].map(p => `<div class="card"><b style="color:${p[1]}">20%</b><h3>${p[0]}</h3><p class="muted" style="font-size:13.5px;margin:6px 0 0">${p[2]}</p></div>`).join('')}</div>
    <h2>Reading the score</h2><p><b style="color:#00B86B">8–10 Strong to Outstanding</b> · <b style="color:#2F6BFF">6–7 Above average</b> · <b style="color:#D97706">4–5 Neutral to weak</b> · <b style="color:#F0324F">1–3 Poor</b>. A high score is not a buy signal by itself — a great company can be expensive, and a low score can mean a turnaround story at an early stage.</p>
    <h2>The Goodwill Score</h2><p>Goodwill is the premium a company paid for acquisitions above the value of what it bought. We score it 0–100 (higher is cleaner) from five parts: goodwill and intangibles as a share of assets, tangible book value, goodwill growth versus revenue growth, deals paid for in stock, and write-downs. Companies that grow mainly by buying others with newly issued shares score low.</p>
    <h2>The Risk Radar</h2><p>Each company is rated 0–10 on how exposed it is to macro and business risks — China and Taiwan, tariffs, interest rates, recession, the AI spending cycle, competition, customer concentration and funding needs — and how resilient it is if that risk hits.</p>
    <h2 id="glossary">Glossary</h2><ul><li><b>RSI (14):</b> a 0–100 momentum gauge. Under 30 is oversold, over 70 overbought.</li><li><b>50/200-day average:</b> the average closing level over the last 50 or 200 trading days; above it means the trend is up.</li><li><b>Beat rate:</b> the share of recent quarters where earnings per share came in at or above the analyst average estimate.</li><li><b>Forward P/E:</b> price divided by expected earnings over the next year.</li><li><b>Free-cash-flow margin:</b> cash left after running the business and investing in it, as a share of revenue.</li></ul>
    <h2 id="about">About Tickerwise</h2><p>Tickerwise was built by an individual investor who wanted one place to see trend, earnings, growth, profitability, balance-sheet quality and risk for every stock on a watchlist — explained in plain English. Coverage starts with ${S.length} stocks across ${themeStats().length} themes and is growing.</p>
    <h2 id="disclaimer">Disclaimer</h2><p>Tickerwise provides information for educational purposes only. Nothing on this site is investment advice or a recommendation to buy or sell any security. Data comes from public company filings and market data, may contain errors and can be delayed. Always do your own research.</p>
  </div></section>`;
  const id = (location.hash.split('#')[2] || ''); if (id) setTimeout(() => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 50);
}

/* ---------- router ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '').split('#')[0], p = h.split('/');
  const r = p[0] || 'home';
  $$('#navlinks a').forEach(a => a.classList.toggle('on', a.dataset.r === (r === 'stock' || r === 'theme' ? '' : r)));
  $('#navlinks').classList.remove('open');
  if (r === 'stock') stock(decodeURIComponent(p[1] || '').toUpperCase(), p[2]);
  else if (r === 'screener') screener();
  else if (r === 'themes') themes();
  else if (r === 'theme') theme(decodeURIComponent(p[1] || ''));
  else if (r === 'markets') markets();
  else if (r === 'compare') compare(p[1]);
  else if (r === 'watchlist') watchlist();
  else if (r === 'method') method();
  else home();
  if (!/#/.test(h)) window.scrollTo(0, 0);
  document.title = r === 'stock' && BY[(p[1] || '').toUpperCase()] ? `${p[1].toUpperCase()} Stock Score & Analysis — Tickerwise` : 'Tickerwise — Smarter Stock Research for Every Investor';
}
window.addEventListener('hashchange', route);
$('#burger').onclick = () => $('#navlinks').classList.toggle('open');

/* ---------- login (preview: nothing is sent or stored) ---------- */
const modal = $('#modal');
const openM = mode => { modal.hidden = false; setM(mode); $('#demonote').hidden = true; $('#mform').reset(); };
const setM = mode => { $$('.m-tabs button').forEach(b => b.classList.toggle('on', b.dataset.mt === mode)); $('#fname').style.display = mode === 'up' ? '' : 'none';
  $('#mtitle').textContent = mode === 'up' ? 'Create your free account' : 'Welcome back'; $('#msubmit').textContent = mode === 'up' ? 'Create Free Account' : 'Log In'; };
document.addEventListener('click', e => { const b = e.target.closest('[data-login]'); if (b) { e.preventDefault(); openM(b.dataset.login); } });
$$('.m-tabs button').forEach(b => b.onclick = () => setM(b.dataset.mt));
$('#mclose').onclick = () => { modal.hidden = true; };
modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.hidden = true; });
$('#mform').addEventListener('submit', e => { e.preventDefault(); $('#mform').reset(); $('#demonote').hidden = false; });
$$('.sso button').forEach(b => b.onclick = () => { $('#demonote').hidden = false; });

window.TWX = { S, BY, esc, nz, sg, cls, dfmt, fcv, capFmt, pxSeries, pxDate, SCR };
route();
})();