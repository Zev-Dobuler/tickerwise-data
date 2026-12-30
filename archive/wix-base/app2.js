(function () {
'use strict';
const TW = window.TW, S = TW.stocks, X = TW.X || {}, MK = TW.MK || {}, BY = {};
S.forEach(s => { BY[s.t] = s; });
const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nz = v => v !== null && v !== undefined && !Number.isNaN(v);
const sg = (v, d = 1) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const pc = (v, d = 0) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const num = (v, d = 1) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
const cls = v => !nz(v) ? '' : v > 0 ? 'up' : v < 0 ? 'dn' : '';
const money = m => { if (!nz(m)) return '—'; const a = Math.abs(m), s = m < 0 ? '−$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(a >= 10000 ? 0 : 1) + 'B' : a >= 1 ? s + (a >= 10 ? a.toFixed(0) : a.toFixed(1)) + 'M' : s + Math.round(a * 1000) + 'K'; };
const dfmt = d => { if (!d || !/^\d{4}-\d\d-\d\d/.test(d)) return '—'; return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
const dshort = d => dfmt(d).replace(/, \d{4}$/, '');
const daysTo = d => (!d || !/^\d{4}-\d\d-\d\d/.test(d)) ? null : Math.round((new Date(d + 'T12:00:00Z') - new Date(TW.asof + 'T12:00:00Z')) / 864e5);
const heat = v => !nz(v) ? '#F3F6FB' : v >= 0 ? `rgba(0,193,118,${Math.min(0.55, 0.08 + v / 30)})` : `rgba(240,50,79,${Math.min(0.5, 0.08 + -v / 30)})`;
const card = (title, sub, inner, extra) => `<div class="card"${extra || ''}><div class="card-h"><h3>${title}</h3>${sub ? `<span>${sub}</span>` : ''}</div>${inner}</div>`;
const proBox = (what, title, sub, btn) => `<div class="pro-t" data-pro data-what="${what}"><div class="pro-ic">✦</div><div class="pro-tx"><b>${title} <span class="pro-badge" style="display:inline-flex;margin-top:0">🔒 PRO</span></b><span>${sub}</span></div><button class="pro-btn" type="button">🔒 ${btn}</button></div>`;
const stat = (label, val, small, c) => `<div class="stat"><span>${label}</span><b${c ? ` class="${c}"` : ''}>${val}</b>${small ? `<small>${small}</small>` : ''}</div>`;
const badge = (t, k) => `<span class="badge ${k}">${t}</span>`;
const logo = s => { const t = s.t.replace('-', '.'); return `<div class="logo" style="background:linear-gradient(135deg,#2F6BFF,#00B3C7)">${esc(t.length > 4 ? t.slice(0, 4) : t)}</div>`; };
const pct = (arr, v) => { const a = arr.filter(nz).sort((x, y) => x - y); if (!a.length || !nz(v)) return null; return Math.round(a.filter(x => x <= v).length / a.length * 100); };
const avg = a => { a = a.filter(nz); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };
const css = `.subnav{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.subnav a{padding:8px 14px;border-radius:99px;background:#F3F6FB;color:#334155;font-weight:600;font-size:13.5px;border:1px solid #E5EAF3;white-space:nowrap}
.subnav a.on{background:linear-gradient(135deg,#2F6BFF,#7C4DFF);color:#fff;border-color:transparent}.subnav a:hover:not(.on){border-color:#2F6BFF;color:#2F6BFF}
.tabs a.x-new::after{content:'NEW';font:700 9px Inter;color:#fff;background:#00B86B;border-radius:4px;padding:1px 4px;margin-left:6px;vertical-align:2px}
.gauge-w{display:flex;align-items:center;gap:22px;flex-wrap:wrap}.gauge-w svg{max-width:280px;width:100%}
.chk{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #EEF2F8;font-size:14px}.chk:last-child{border-bottom:0}
.dot{width:12px;height:12px;border-radius:50%;display:inline-block}.src a{display:block;font-size:13px;margin:4px 0}
.callbox{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.callbox .big{font:700 34px 'Space Grotesk';padding:10px 22px;border-radius:16px;color:#fff}
.bar2{display:grid;grid-template-columns:150px 1fr 64px;gap:10px;align-items:center;margin:7px 0;font-size:13.5px}.bar2 .tr{position:relative;height:12px;background:#F3F6FB;border-radius:99px}
.bar2 .tr i{position:absolute;top:0;bottom:0;border-radius:99px}.bar2 .mid{position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:#CBD5E1}
@media (max-width:640px){.bar2{grid-template-columns:100px 1fr 56px}.page-h h1{font-size:28px}}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ---------- generic line chart ---------- */
const tparse = s => { s = String(s).replace(/-/g, ''); return Date.UTC(+s.slice(0, 4), (+s.slice(4, 6) || 1) - 1, +s.slice(6, 8) || 1); };
const fromM = ser => { if (!ser) return []; const [s0, v] = ser; let y = +String(s0).slice(0, 4), m = +String(s0).replace(/-/g, '').slice(4, 6) || 1; return v.map(x => { const p = [Date.UTC(y, m - 1, 1), x]; m++; if (m > 12) { m = 1; y++; } return p; }).filter(p => nz(p[1])); };
const fromW = ser => { if (!ser) return []; const t0 = tparse(ser[0]); return ser[1].map((x, i) => [t0 + i * 7 * 864e5, x]).filter(p => nz(p[1])); };
const fromRows = rows => (rows || []).map(r => [tparse(r[0]), r[1]]).filter(p => nz(p[1]));
/* Line-chart controls (Nov 21, 2026): a checkbox per line (all on by default) and time-range tabs on every multi-period chart. */
const LCB = [];
const LC_R = [['1M', 30], ['3M', 91], ['6M', 182], ['YTD', -1], ['1Y', 365], ['3Y', 1096], ['5Y', 1826], ['10Y', 3652], ['20Y', 7305], ['30Y', 10958], ['40Y', 14610], ['50Y', 18263], ['60Y', 21915], ['70Y', 25568], ['80Y', 29220], ['90Y', 32873], ['100Y', 36525], ['All', 0]];
function lineChart(series, o) { const id = LCB.push({ series, o: o || {}, off: {}, r: 'All' }) - 1; return lcBox(id); }
function lcBox(id) {
  const B = LCB[id], S = B.series, o = B.o, all = S.flatMap(s => s.pts), ts = all.length && Math.abs(all[0][0]) > 1e11;
  const x1 = ts ? Math.max(...all.map(p => p[0])) : 0, x0 = ts ? Math.min(...all.map(p => p[0])) : 0, spanD = (x1 - x0) / 864e5;
  const np = Math.max(...S.map(s => s.pts.length)), stepD = spanD / Math.max(1, np - 1), ranges = ts && spanD > 60 ? LC_R.filter(([k, d]) => d === 0 || (d === -1 ? spanD > 120 && 300 / stepD >= 6 : d < spanD * 0.9 && d / stepD >= 6)) : [];
  const R = (ranges.find(r => r[0] === B.r) || ['All', 0]), cut = R[1] === 0 ? -Infinity : R[1] === -1 ? Date.UTC(new Date(x1).getUTCFullYear(), 0, 1) : x1 - R[1] * 864e5;
  const vis = S.map((s, k) => B.off[k] ? null : Object.assign({}, s, { pts: s.pts.filter(p => p[0] >= cut) })).filter(Boolean);
  const multi = S.length > 1;
  const ctl = (ranges.length > 1 ? `<div class="seg lc-seg">${ranges.map(([k]) => `<button class="${k === R[0] ? 'on' : ''}" onclick="twLc(${id},'r','${k}')">${k}</button>`).join('')}</div>` : '')
    + (multi ? `<div class="lc-chk">${S.map((s, k) => `<label><input type="checkbox" ${B.off[k] ? '' : 'checked'} onchange="twLc(${id},'s',${k})"><i style="background:${s.c}"></i>${esc(s.n || 'Series ' + (k + 1))}</label>`).join('')}</div>` : '');
  const body = vis.length ? lineChartCore(vis, Object.assign({}, o, { _noLeg: multi })) : '<p class="muted" style="padding:30px 0;text-align:center">Tick at least one line to show the chart.</p>';
  return `<div class="lc-box" id="lcb-${id}">${ctl ? `<div class="lc-ctl">${ctl}</div>` : ''}${body}</div>`;
}
window.twLc = (id, k, v) => { const B = LCB[id]; if (!B) return; if (k === 'r') B.r = v; else B.off[v] = !B.off[v]; const el = document.getElementById('lcb-' + id); if (el) el.outerHTML = lcBox(id); };
function lineChartCore(series, o) {
  o = o || {}; const W = 760, H = o.h || 260, pl = 48, pr = 16, pt = 14, pb = 30, iw = W - pl - pr, ih = H - pt - pb;
  const all = series.flatMap(s => s.pts); if (all.length < 2) return '<p class="muted">Not enough data.</p>';
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]).concat((o.refs || []).map(r => r.y));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = nz(o.ymin) ? o.ymin : Math.min(...ys), y1 = nz(o.ymax) ? o.ymax : Math.max(...ys); const pad = (y1 - y0) * 0.06 || 1; if (!nz(o.ymin)) y0 -= pad; if (!nz(o.ymax)) y1 += pad;
  const X = t => pl + (t - x0) / ((x1 - x0) || 1) * iw, Y = v => pt + ih - (v - y0) / ((y1 - y0) || 1) * ih, f = o.f || (v => Math.abs(y1 - y0) < 10 ? v.toFixed(1) : Math.round(v));
  let g = '';
  (o.bands || []).forEach(b => { const a = Y(Math.min(y1, b.y1)), c = Y(Math.max(y0, b.y0)); if (c > a) g += `<rect x="${pl}" y="${a}" width="${iw}" height="${c - a}" fill="${b.c}"/>`; });
  for (let i = 0; i <= 4; i++) { const v = y0 + (y1 - y0) * i / 4, yy = Y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="#EEF2F8"/><text x="${pl - 6}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#64748B">${f(v)}</text>`; }
  const span = (x1 - x0) / 864e5 / 365, years = span > 2.5;
  const step = years ? Math.max(1, Math.ceil(span / 7)) : 0;
  if (years) { const yA = new Date(x0).getUTCFullYear() + 1, yB = new Date(x1).getUTCFullYear(); for (let y = yA; y <= yB; y += step) { const xx = X(Date.UTC(y, 0, 1)); g += `<line x1="${xx}" x2="${xx}" y1="${pt}" y2="${pt + ih}" stroke="#F3F6FB"/><text x="${xx}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#64748B">${y}</text>`; } }
  else { const n = 5; for (let i = 0; i <= n; i++) { const t = x0 + (x1 - x0) * i / n, xx = X(t); g += `<text x="${xx}" y="${H - 10}" text-anchor="${i === 0 ? 'start' : i === n ? 'end' : 'middle'}" font-size="11" fill="#64748B">${new Date(t).toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' })}</text>`; } }
  (o.refs || []).forEach(r => { if (r.y < y0 || r.y > y1) return; g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(r.y)}" y2="${Y(r.y)}" stroke="${r.c || '#94A3B8'}" stroke-dasharray="5 4" stroke-width="1.5"/>${r.l ? `<text x="${W - pr - 4}" y="${Y(r.y) - 5}" text-anchor="end" font-size="11" font-weight="600" fill="${r.c || '#64748B'}">${esc(r.l)}</text>` : ''}`; });
  series.forEach((s, k) => { if (s.pts.length < 2) return; const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    if (s.area) g += `<path d="${d} L${X(s.pts[s.pts.length - 1][0]).toFixed(1)} ${Y(Math.max(y0, 0)).toFixed(1)} L${X(s.pts[0][0]).toFixed(1)} ${Y(Math.max(y0, 0)).toFixed(1)} Z" fill="${s.c}" opacity=".12"/>`;
    g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.2}"${s.dash ? ' stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`;
    const lp = s.pts[s.pts.length - 1]; g += `<circle cx="${X(lp[0])}" cy="${Y(lp[1])}" r="3.5" fill="${s.c}"><title>${esc(s.n || '')} ${f(lp[1])}</title></circle>`; });
  const leg = !o._noLeg && (series.length > 1 || o.legend) ? `<div class="legend">${series.map(s => `<span><i style="background:${s.c}"></i>${esc(s.n)}${nz(s.last) ? '' : ''}</span>`).join('')}${(o.refs || []).filter(r => r.leg).map(r => `<span><i style="background:${r.c}"></i>${esc(r.leg)}</span>`).join('')}</div>` : '';
  const lcId = LCR.push({ series: series.filter(s => s.pts.length), X, Y, f, x0, x1, pl, pr, pt, ih, iw, W, H, span }) - 1;
  return `<div class="chart" data-lc="${lcId}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'chart')}">${g}</svg></div>${leg}`;
}
/* Hover line + pop-up for every line chart (Nov 21, 2026): snaps to the nearest date and lists each line's value. */
const LCR = [];
(function () { let cur = null;
  const NS = 'http://www.w3.org/2000/svg', mk = (t, a) => { const e = document.createElementNS(NS, t); Object.keys(a).forEach(k => e.setAttribute(k, a[k])); return e; };
  const clear = () => { if (cur) { const g = cur.querySelector('.lc-g'); if (g) g.remove(); cur = null; } if (window.twTip) window.twTip.hide(); };
  const near = (pts, t) => { let lo = 0, hi = pts.length - 1; if (pts[0][0] > pts[hi][0]) { let b = pts[0]; pts.forEach(p => { if (Math.abs(p[0] - t) < Math.abs(b[0] - t)) b = p; }); return b; }
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m][0] < t) lo = m; else hi = m; } return Math.abs(pts[lo][0] - t) <= Math.abs(pts[hi][0] - t) ? pts[lo] : pts[hi]; };
  const move = ev => { const c = ev.target.closest && ev.target.closest('[data-lc]'); if (!c) { if (cur) clear(); return; }
    const R = LCR[+c.dataset.lc], svg = c.querySelector('svg'); if (!R || !svg || !R.series.length) return;
    const r = svg.getBoundingClientRect(), vx = (ev.clientX - r.left) / r.width * R.W;
    if (vx < R.pl - 6 || vx > R.W - R.pr + 6) { clear(); return; }
    const t = R.x0 + (Math.min(Math.max(vx, R.pl), R.pl + R.iw) - R.pl) / R.iw * (R.x1 - R.x0);
    let best = null; R.series.forEach(s => { const p = near(s.pts, t); if (!best || Math.abs(p[0] - t) < Math.abs(best[0] - t)) best = p; });
    const T = best[0], rows = R.series.map(s => { const p = near(s.pts, T); return [s, p]; }).filter(([, p]) => Math.abs(p[0] - T) <= Math.max(864e5 * 4, (R.x1 - R.x0) / 60));
    if (cur && cur !== c) clear(); cur = c;
    let g = svg.querySelector('.lc-g'); if (!g) { g = mk('g', { class: 'lc-g', 'pointer-events': 'none' }); svg.appendChild(g); }
    while (g.firstChild) g.removeChild(g.firstChild);
    const xx = R.X(T); g.appendChild(mk('line', { x1: xx, x2: xx, y1: R.pt, y2: R.pt + R.ih, stroke: '#0B1B3F', 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: '.55' }));
    rows.forEach(([s, p]) => g.appendChild(mk('circle', { cx: R.X(p[0]), cy: R.Y(p[1]), r: 4.5, fill: s.c, stroke: '#fff', 'stroke-width': 2 })));
    const d = new Date(T), ds = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const html = `<b>${ds}</b>` + rows.map(([s, p]) => `<div class="tw-tip-r"><i style="background:${s.c}"></i><span>${esc(s.n || 'Value')}</span><b>${esc(String(R.f(p[1])))}</b></div>`).join('');
    if (window.twTip) window.twTip.show(html, ev); };
  document.addEventListener('mousemove', move); document.addEventListener('click', move);
  window.addEventListener('scroll', () => { if (cur) clear(); }, { passive: true }); window.addEventListener('hashchange', () => { cur = null; });
})();
const bars = (rows, o) => { o = o || {}; const mx = Math.max(o.min || 5, ...rows.map(r => Math.abs(r[1] || 0)));
  return rows.map(([n, v, href]) => { const w = nz(v) ? Math.min(50, Math.abs(v) / mx * 50) : 0;
    return `<div class="bar2 hv" data-tip="${esc(String(n).replace(/<[^>]*>/g, '') + '|!' + (o.fmt ? o.fmt(v) : sg(v)))}" data-c="${cls(v)}"><span>${href ? `<a href="${href}">${esc(n)}</a>` : esc(n)}</span><div class="tr"><div class="mid"></div><i style="${v >= 0 ? 'left:50%' : 'right:50%'};width:${w}%;background:${v >= 0 ? 'linear-gradient(90deg,#00C176,#00A86B)' : 'linear-gradient(270deg,#FF4D6D,#F0324F)'}"></i></div><b class="${cls(v)}" style="text-align:right">${o.fmt ? o.fmt(v) : sg(v)}</b></div>`; }).join(''); };
function gauge(v, lbl) {
  const W = 280, H = 160, cx = 140, cy = 140, r = 110, seg = [['#F0324F', 0, 25], ['#FF8A00', 25, 45], ['#CBD5E1', 45, 55], ['#7FD9A8', 55, 75], ['#00B86B', 75, 100]];
  const P = (val, rr) => { const a = Math.PI * (1 - val / 100); return [cx + Math.cos(a) * rr, cy - Math.sin(a) * rr]; };
  let g = seg.map(([c, a, b]) => { const [x1, y1] = P(a, r), [x2, y2] = P(b, r); return `<path d="M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="22"/>`; }).join('');
  const [nx, ny] = P(v, r - 30); g += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#0B1B3F" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="#0B1B3F"/>`;
  g += `<text x="${cx}" y="${cy - 34}" text-anchor="middle" font-size="34" font-weight="700" font-family="Space Grotesk" fill="#0B1B3F">${Math.round(v)}</text><text x="20" y="${H - 2}" font-size="11" fill="#64748B">Extreme fear</text><text x="${W - 20}" y="${H - 2}" text-anchor="end" font-size="11" fill="#64748B">Extreme greed</text>`;
  const zone = v < 25 ? 'Extreme fear' : v < 45 ? 'Fear' : v <= 55 ? 'Neutral' : v <= 75 ? 'Greed' : 'Extreme greed';
  return `<svg viewBox="0 0 ${W} ${H}" class="hv" data-tip="${esc((lbl || 'Fear & Greed Index') + '|Reading: ' + Math.round(v) + ' / 100|!' + zone + '|~0 = extreme fear · 100 = extreme greed')}" data-c="${v < 45 ? 'dn' : v > 55 ? 'up' : ''}">${g}</svg>`;
}
const fgCol = v => v < 25 ? '#F0324F' : v < 45 ? '#FF8A00' : v <= 55 ? '#64748B' : v < 75 ? '#00A86B' : '#00B86B';
const title = s => s.replace(/\b\w/g, c => c.toUpperCase());

/* ---------- per-stock extras ---------- */
const XT = [['analysts', 'Analysts'], ['quality', 'Long-Term Quality'], ['insiders', 'Insiders'], ['institutions', 'Institutions'], ['short', 'Short Interest'], ['cash', 'Cash & Dilution'], ['strength', 'Relative Strength'], ['news', 'News & Editor\'s Call']];
const xget = t => { const x = X[t] || {}; return {
  i: x.i ? { n: x.i[0], b: x.i[1], s: x.i[2], bv: x.i[3], sv: x.i[4], tx: (x.i[5] || []).map(r => ({ nm: r[0], role: r[1], side: r[2], v: r[3], d: r[4] })), rd: x.i[6] } : null,
  h: x.h ? { p: x.h[0], c: x.h[1] } : null, sh: x.sh ? { p: x.sh[0], d: x.sh[1], ch: x.sh[2] } : null,
  rw: x.rw ? { p: x.rw[0], m: x.rw[1], cash: x.rw[2], burn: x.rw[3], debt: x.rw[4] } : null,
  bs: x.bs && !Array.isArray(x.bs) ? x.bs : x.bs ? { cr: x.bs[0], qr: x.bs[1], de: x.bs[2], cash: x.bs[3], debt: x.bs[4], net: x.bs[5], ocf: x.bs[6], fcf: x.bs[7], z: x.bs[8], f: x.bs[9] } : null,
  rs: x.rs ? { r: x.rs[0], q: x.rs[1], b: x.rs[2], c: x.rs[3], v: x.rs[4] } : null,
  nw: x.nw ? { d: x.nw[0], x: x.nw[1], src: x.nw[2] } : null, v: x.v || null }; };
const ALL = S.map(s => [s, xget(s.t)]);
const shortLvl = p => !nz(p) ? ['—', 'b-gr'] : p >= 20 ? ['Very high', 'b-dn'] : p >= 10 ? ['High', 'b-dn'] : p >= 5 ? ['Moderate', 'b-am'] : ['Low', 'b-up'];
const PER = ['1 Month', '3 Months', '6 Months', 'Year to Date', '1 Year'], PK = ['r1m', 'r3m', 'r6m', 'rytd', 'r1y'];

function tabBody(s, tab) {
  const x = xget(s.t), t = esc(s.t);
  if (tab === 'analysts') return (window.twAnalystsTab ? window.twAnalystsTab(s) : '') + proBox('Rating Change Alerts', 'Rating Change Alerts: ' + t, 'Get an alert the day an analyst upgrades, downgrades or moves the price target on ' + t + ', with what changed and why.', 'Turn On Alerts');
  if (tab === 'quality') return (window.twQualityTab ? window.twQualityTab(s) : '') + proBox('Fair Value Estimate', 'Fair Value Estimate: ' + t, 'An AI-built fair value range for ' + t + ' from its growth, margins and cash flow, and how far the price sits from it.', 'See Fair Value');
  if (tab === 'insiders') { const I = x.i; if (!I) return card('Insider Transactions', '', '<p class="muted">No insider filings on record for this company.</p>');
    const net = (I.bv || 0) - (I.sv || 0), sig = I.b > I.s ? ['Insiders are net buyers', 'b-up'] : I.b && I.s ? ['Mixed buying and selling', 'b-am'] : I.s ? ['Insiders are selling', 'b-dn'] : ['No recent open-market trades', 'b-gr'];
    return `<div class="ins-only"><b>Informative buys and sells only.</b> Every trade on this tab is one TipRanks rates as <b>informative</b>: an open-market buy or sell that reflects how the insider sees the stock. <b>Uninformative trades are left out</b>: sales under pre-scheduled 10b5-1 plans, automatic sales to cover taxes, option exercises, stock grants and gifts. Those are usually scheduled in advance and are not tied to sentiment.</div>` + card('Insider Activity', `informative trades only · TipRanks, SEC Form 4${I.rd ? ', read ' + dshort(I.rd) : ''}`, `${(() => { const v = I.b > I.s ? ['Bullish', 'pos', '▲', 'Insiders bought more often than they sold. Insider buying is the stronger signal: they use their own money when they expect the stock to rise.'] : I.s > 0 && !I.b ? ['Bearish', 'neg', '▼', 'Only informative selling, no buying. Selling is a weaker signal than buying (it can be for taxes, diversification or a house), so read it as a caution, not an alarm.'] : ['Neutral', 'mid', '■', I.b || I.s ? 'A mix of informative buying and selling, with no clear lean either way.' : 'No informative buys or sells on record recently, so insiders are not sending a signal.'];
      return `<div class="ins-v ${v[1]}"><span class="ins-i">${v[2]}</span><div><small>Insider signal</small><b>${v[0]}</b><p>${sig[0]}. ${v[3]}</p></div></div>`; })()}<div class="stat-grid">
      ${stat('Informative buys', I.b, 'open-market purchases', I.b ? 'up' : '')}${stat('Informative sells', I.s, 'open-market sales', I.s ? 'dn' : '')}${stat('Net dollar flow', money(net), net >= 0 ? 'more bought than sold' : 'more sold than bought', cls(net))}
      ${stat('Value bought', money(I.bv))}${stat('Value sold', money(I.sv))}${stat('All filings on record', nz(I.n) ? I.n : '—', 'incl. uninformative trades, which are not counted above')}</div>`)
    + card('Latest Informative Transactions', 'most recent first · uninformative trades excluded', I.tx.length ? `<div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>Date</th><th>Insider</th><th>Role</th><th>Type</th><th class="num">Value</th></tr></thead><tbody>${I.tx.map(r => `<tr><td>${dfmt(r.d)}</td><td><b>${esc(r.nm)}</b></td><td class="muted">${esc(r.role)}</td><td>${r.side === 'B' ? badge('Buy', 'b-up') : r.side === 'S' ? badge('Sell', 'b-dn') : badge('Other', 'b-gr')}</td><td class="num">${money(r.v)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No recent transactions.</p>')
    + card('How to read this', '', '<p class="muted" style="margin:0">This tab counts only <b>informative</b> trades. Scheduled 10b5-1 plan sales, tax-withholding sales, option exercises, grants and gifts are excluded, because they are set up in advance and say little about what insiders think. Even informative selling can be for diversification or personal reasons, so it is a weaker signal. Informative <b>buying</b> is rarer and more telling: insiders put their own money in when they expect the stock to rise.</p>'); }
  if (tab === 'institutions') { const H = x.h; if (!H) return card('Institutional Ownership', '', '<p class="muted">Institutional ownership data is not available for this company.</p>');
    const pr = pct(ALL.map(a => a[1].h && a[1].h.p), H.p);
    return card('Institutional Ownership', 'share of stock held by funds, pensions and banks', `<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div style="font:700 48px 'Space Grotesk';color:#2F6BFF;line-height:1.1">${H.p > 100 ? '100%+' : pc(H.p, 1)}${H.p > 100 ? `<div style="font:600 13px Inter;color:#64748B;margin-top:4px">reported ${pc(H.p, 1)}</div>` : ''}</div><div style="flex:1;min-width:220px"><div class="range"><i style="left:${Math.min(100, H.p)}%"></i></div><div class="range-l"><span>0%</span><span>held by institutions</span><span>100%</span></div><p class="muted" style="margin:8px 0 0;font-size:13.5px">${H.p >= 70 ? 'Heavily owned by professional investors — typical of established companies.' : H.p >= 40 ? 'A healthy mix of institutional and individual investors.' : 'Mostly owned by individual investors and insiders, which can mean bigger swings.'}${nz(pr) ? (pr >= 99 ? ' Among the highest of the stocks we cover.' : ` Higher than ${pr}% of the stocks we cover.`) : ''}</p>${H.p > 100 ? '<p class="muted" style="margin:6px 0 0;font-size:13px"><b>Why above 100%?</b> Above 100% happens when shares lent to short sellers are counted twice, or when the company has bought back stock since the funds filed. In practice it means almost all shares are held by institutions.</p>' : ''}</div></div>`)
    + card('Recent Moves by Large Holders', 'change in shares held, latest 13F filings', H.c.length ? bars(H.c.map(c => [c[0], c[1]]), { min: 10 }) : '<p class="muted">No recent changes reported.</p>')
    + card('How to read this', '', '<p class="muted" style="margin:0">Institutions file holdings every quarter (Form 13F), so these moves can be up to 45 days old. Steady buying by many funds supports a stock; broad selling can weigh on it.</p>'); }
  if (tab === 'short') { const H = x.sh; if (!H) return card('Short Interest', '', '<p class="muted">Short-interest data is not available for this stock.</p>');
    const L = shortLvl(H.p), pr = pct(ALL.map(a => a[1].sh && a[1].sh.p), H.p), th = avg(ALL.filter(a => a[0].th === s.th).map(a => a[1].sh && a[1].sh.p));
    return card('Short Interest', 'bets that the stock will fall', `<p style="margin:0 0 14px">${badge(L[0] + ' short interest', L[1])}${H.p >= 15 && H.d >= 4 ? ' ' + badge('Squeeze potential', 'b-vi') : ''}</p><div class="stat-grid">
      ${stat('Short % of float', pc(H.p, 1), 'shares sold short ÷ tradable shares', H.p >= 10 ? 'dn' : '')}${stat('Days to cover', num(H.d), 'days of average volume to buy back')}${stat('Change vs prior report', sg(H.ch, 0), H.ch > 0 ? 'more shorts piling in' : H.ch < 0 ? 'shorts covering' : '', cls(-H.ch))}
      ${stat('Rank in coverage', nz(pr) ? 'Top ' + Math.max(1, 100 - pr) + '%' : '—', 'most shorted = top 1%')}${stat(esc(s.th) + ' average', pc(th, 1), 'peer short interest')}</div>`)
    + card('Short Interest Across Our Coverage', 'most shorted stocks', bars(ALL.filter(a => a[1].sh).sort((a, b) => b[1].sh.p - a[1].sh.p).slice(0, 10).map(a => [a[0].t + ' · ' + a[0].n.slice(0, 18), a[1].sh.p, '#/stock/' + a[0].t + '/short']), { fmt: v => pc(v, 1), min: 10 }))
    + card('How to read this', '', '<p class="muted" style="margin:0">Above 10% of the float is high; above 20% is very high. Heavy short interest shows skepticism, but if good news hits, short sellers must buy back shares and can drive a sharp rally — a "short squeeze". More days to cover makes a squeeze more likely.</p>'); }
  if (tab === 'cash') { const R = x.rw, B = x.bs; let h = '';
    if (R) { const m = R.m, prof = R.p === 1 || R.m >= 120;
      h += card('Cash Runway', 'how long cash lasts at the recent burn rate', prof ? `<p style="margin:0">${badge('Self-funding', 'b-up')} The company produces cash from its business, so it does not depend on raising money.</p>` :
        `<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div style="font:700 48px 'Space Grotesk';color:${m < 12 ? '#F0324F' : m < 24 ? '#FF8A00' : '#00B86B'}">${nz(m) ? Math.round(m) : '—'}<span style="font-size:18px"> months</span></div><div style="flex:1;min-width:220px"><div class="range" style="background:linear-gradient(90deg,#F0324F,#FFB020 33%,#00C176 66%)"><i style="left:${Math.min(100, (m || 0) / 36 * 100)}%"></i></div><div class="range-l"><span>0</span><span>12</span><span>24</span><span>36+ months</span></div></div></div>
        <div class="stat-grid" style="margin-top:14px">${stat('Cash & investments', money(R.cash))}${stat('Cash burn per quarter', money(R.burn), '', 'dn')}${stat('Total debt', money(R.debt))}</div>`); }
    if (B) { const zt = !nz(B.z) ? '' : B.z >= 3 ? 'Safe zone' : B.z >= 1.8 ? 'Grey zone' : 'Distress zone';
      h += card('Balance-Sheet Health', 'latest quarter', `<div class="stat-grid">
        ${stat('Net cash', money(B.net), B.net >= 0 ? 'more cash than debt' : 'more debt than cash', cls(B.net))}${stat('Current ratio', num(B.cr, 2), B.cr >= 1.5 ? 'comfortable' : B.cr >= 1 ? 'adequate' : 'tight', B.cr < 1 ? 'dn' : '')}${stat('Quick ratio', num(B.qr, 2), 'liquid assets ÷ short-term bills')}
        ${stat('Debt / equity', num(B.de, 2), B.de > 2 ? 'heavily leveraged' : B.de > 1 ? 'leveraged' : 'conservative')}${stat('Operating cash flow', money(B.ocf), 'trailing 12 months', cls(B.ocf))}${stat('Free cash flow', money(B.fcf), 'trailing 12 months', cls(B.fcf))}
        ${stat('Altman Z-Score', num(B.z, 2), zt, B.z >= 3 ? 'up' : B.z < 1.8 ? 'dn' : '')}${stat('Piotroski F-Score', nz(B.f) ? B.f + '/9' : '—', B.f >= 7 ? 'strong fundamentals' : B.f <= 3 ? 'weak fundamentals' : 'average')}</div>`); }
    if (!R && !B) return card('Cash & Dilution', '', '<p class="muted">Cash data is not available for this company.</p>');
    const risk = R && R.p !== 1 && nz(R.m) && R.m < 120 ? (R.m < 12 ? ['High', 'b-dn', 'With under a year of cash, a stock sale or convertible bond is likely soon — that dilutes existing shareholders.'] : R.m < 24 ? ['Moderate', 'b-am', 'The company will probably need new money within two years, unless it reaches break-even first.'] : ['Low', 'b-up', 'Plenty of cash for now, but ongoing losses mean dilution remains possible over time.']) : ['Low', 'b-up', 'The business funds itself, so it has no need to issue new shares.'];
    const stockDeal = s.gw && /stock/i.test(s.gw.f);
    h += card('Dilution Risk', '', `<p style="margin:0">${badge(risk[0] + ' dilution risk', risk[1])} ${esc(risk[2])}${stockDeal ? ' Past acquisitions were paid partly in stock, which has already added shares.' : ''}</p>`);
    return h; }
  if (tab === 'strength') { const R = x.rs; if (!R) return card('Relative Strength', '', '<p class="muted">Not enough trading history yet.</p>');
    const Q = TW.BENCH && TW.BENCH.QQQ || {}, P = TW.BENCH && TW.BENCH.SPY || {};
    const r3 = pct(ALL.map(a => a[1].rs && a[1].rs.r[1]), R.r[1]), r12 = pct(ALL.map(a => a[1].rs && a[1].rs.r[4]), R.r[4]);
    const peers = ALL.filter(a => a[0].th === s.th && a[1].rs && nz(a[1].rs.r[1])).sort((a, b) => b[1].rs.r[1] - a[1].rs.r[1]);
    const RS = s.tech.rsi, rk = !nz(RS) ? '' : RS >= 70 ? 'hot' : RS <= 30 ? 'cold' : 'mid';
    return (nz(RS) ? `<div class="rsi-big ${rk}"><div class="rsi-n"><small>RSI (14)</small><b>${Math.round(RS)}</b></div><div class="rsi-bar"><i style="left:${Math.max(0, Math.min(100, RS))}%"></i><span style="left:30%">30</span><span style="left:70%">70</span></div><p><b>${RS >= 70 ? 'Overbought' : RS <= 30 ? 'Oversold' : 'Neutral'}.</b> ${RS >= 70 ? 'The stock has run up fast; pullbacks are more common from here.' : RS <= 30 ? 'The stock has sold off hard; bounces are more common from here.' : 'Neither stretched up nor washed out.'} RSI measures the speed of the last 14 days of price moves, from 0 to 100.</p></div>` : '') + card('Relative Strength vs the Market', 'price return compared with the Nasdaq 100 (QQQ) and S&P 500 (SPY)', `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Period</th><th class="num">${t}</th><th class="num">Nasdaq 100</th><th class="num">S&P 500</th><th class="num">vs Nasdaq</th><th class="num">vs S&P</th></tr></thead><tbody>
      ${PER.map((n, i) => { const v = R.r[i], q = Q[PK[i]], p = P[PK[i]], vq = nz(R.q[i]) ? R.q[i] : nz(v) && nz(q) ? v - q : null, vp = nz(v) && nz(p) ? v - p : null;
        return `<tr><td><b>${n}</b></td><td class="num ${cls(v)}"><b>${sg(v, 0)}</b></td><td class="num ${cls(q)}">${sg(q)}</td><td class="num ${cls(p)}">${sg(p)}</td><td class="num" style="background:${heat(vq)}"><b class="${cls(vq)}">${sg(vq, 0)}</b></td><td class="num" style="background:${heat(vp)}"><b class="${cls(vp)}">${sg(vp, 0)}</b></td></tr>`; }).join('')}</tbody></table></div>`)
      + card('Strength Rank', 'percentile within the ' + S.length + ' stocks we cover', `<div class="stat-grid">${stat('3-month rank', nz(r3) ? r3 + 'th' : '—', 'percentile (100 = strongest)', r3 >= 70 ? 'up' : r3 <= 30 ? 'dn' : '')}${stat('1-year rank', nz(r12) ? r12 + 'th' : '—', 'percentile', r12 >= 70 ? 'up' : r12 <= 30 ? 'dn' : '')}
        ${stat('Beta to Nasdaq', num(R.b, 2), R.b > 1.5 ? 'swings much more than the index' : R.b > 1 ? 'swings more than the index' : 'calmer than the index')}${stat('Correlation', num(R.c, 2), R.c >= 0.7 ? 'moves closely with the index' : R.c >= 0.4 ? 'partly tied to the index' : 'moves on its own story')}${stat('Volatility', nz(R.v) ? Math.round(R.v) + '%' : '—', 'annualized')}</div>`)
      + (peers.length > 1 ? card('Within ' + esc(s.th), '3-month return, peers ranked', bars(peers.slice(0, 10).map(a => [a[0].t, a[1].rs.r[1], '#/stock/' + a[0].t + '/strength']), { fmt: v => sg(v, 0) })) : ''); }
  if (tab === 'news') { const N = x.nw, V = x.v, sc = s.ws, T = s.tech;
    const vc = V === 'Buy' ? '#00B86B' : V === 'Sell' ? '#F0324F' : '#FFB020';
    const why = []; why.push(`Tickerwise Score ${sc}/10 (${sc >= 7 ? 'strong' : sc >= 5 ? 'neutral' : 'weak'}).`);
    if (nz(T.v200)) why.push(T.v200 >= 0 ? `Above its 200-day trend line (${sg(T.v200, 0)}).` : `Below its 200-day trend line (${sg(T.v200, 0)}).`);
    if (nz(s.earn.l8)) why.push(`Beat estimates in ${s.earn.l8}% of the last 8 quarters.`);
    if (s.risk && s.risk.top) why.push(`Main risk to watch: ${title(s.risk.top.replace(/_/g, ' '))}.`);
    return (V ? card('Editor\'s Call', 'opinion, as of ' + dfmt(N ? N.d : TW.asof), `<div class="callbox"><div class="big" style="background:${vc}">${esc(V)}</div><ul class="news" style="flex:1;min-width:240px;margin:0;padding-left:18px">${why.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div><p class="muted" style="font-size:12.5px;margin:12px 0 0">The editor's personal view based on the data on this page. It is not investment advice and not a recommendation to buy or sell.</p>`)
      : proBox('Editor\'s Call', 'Editor\'s Call: ' + t, 'Upgrade to Pro for our call on ' + t + ': Buy, Hold or Sell, with the three reasons behind it, updated after every big move.', 'Get the Call'))
      + (N ? card('Latest News', 'what moved it, ' + dfmt(N.d), `<ul class="news">${N.x.map(n => `<li>${esc(n)}</li>`).join('')}</ul>${N.src && N.src.length ? `<div class="src" style="margin-top:10px"><b style="font-size:12.5px;color:#64748B">SOURCES</b>${N.src.map(r => `<a href="${esc(r[1])}" target="_blank" rel="noopener nofollow">${esc(r[0])} ↗</a>`).join('')}</div>` : ''}`)
        : proBox('Latest News', 'Latest News: ' + t, 'Upgrade to Pro for a daily digest of what moved ' + t + ', in plain English, with links to every source.', 'Get the News')); }
  return '';
}
function patchStock(t, tab) {
  const s = BY[t]; const nav = $('nav.tabs'); if (!s || !nav) return;
  if (!$('a.x-tab', nav)) nav.insertAdjacentHTML('beforeend', XT.map(([k, n]) => `<a href="#/stock/${s.t}/${k}" class="x-tab" data-k="${k}">${n}</a>`).join(''));
  if (XT.some(x => x[0] === tab)) { $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.k === tab)); const m = $('.main'); if (m) m.innerHTML = tabBody(s, tab);
    const on = $('a.on', nav); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
}

/* ---------- markets hub ---------- */
const MT = [['', 'Overview'], ['global', 'Global Markets'], ['rates', 'Rates & Fed'], ['sentiment', 'Sentiment'], ['breadth', 'Breadth'], ['regime', 'Regime & Recession'], ['valuation', 'Valuation'], ['calendar', 'Calendar'], ['geo', 'Geopolitics & Commodities'], ['since2000', 'Since 2000'], ['ownership', 'Ownership Signals']];
const MH = { global: ['Global Markets', 'Stock indexes, futures and currencies around the world — percent changes, as of '], rates: ['Rates & Fed', 'Interest rates, the yield curve, credit spreads and the Federal Reserve, as of '],
  sentiment: ['Sentiment & Positioning', 'How fearful or greedy investors are: CNN Fear & Greed, the AAII survey, volatility, margin debt and cash on the sidelines, as of '],
  breadth: ['Market Breadth', 'Is the rally broad or narrow? Equal-weight vs cap-weight, small caps, new highs and our own universe, as of '], regime: ['Market Regime & Recession Watch', 'A five-factor market-health score and the classic recession warning signs, as of '],
  valuation: ['Market Valuation', 'How expensive the stock market is versus history: P/E, CAPE, forward earnings and household stock allocation, as of '], calendar: ['Market Calendar', 'Economic releases, Fed meetings, options expiration and upcoming earnings for the stocks we cover, as of '],
  geo: ['Geopolitics & Commodities', 'Geopolitical risk, policy uncertainty and commodity moves, as of '], since2000: ['Since 2000', 'What $100 put into each index or sector in January 2000 would be worth now (price only), as of '],
  ownership: ['Ownership Signals', 'Short interest, insider trades and cash runways across all ' + S.length + ' stocks we cover, as of '] };
const fl = k => MK.fl && MK.fl[k] ? MK.fl[k][1] : null, fld = k => MK.fl && MK.fl[k] ? MK.fl[k][0] : null;
const chgTable = rows => `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Market</th>${['Day', 'Week', 'Month', '3 Months', 'YTD', '1 Year', '5 Years', '10 Years', '20 Years', '30 Years'].slice(0, Math.max(6, ...rows.map(r => (r[2] || []).length))).map(h => `<th class="num">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r[1])}</b></td>${(r[2] || []).map(v => `<td class="num" style="background:${heat(v)}"><b class="${cls(v)}">${sg(v)}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const lastOf = pts => pts.length ? pts[pts.length - 1][1] : null;

/* Long history (Dec 3, 2026): pre-2000 FRED months, the back-filled Market Health Score (1990+) and household stock allocation (1945+) live in mkhist.json in the data repo and are merged in once. */
let MKH = null;
function mkHist() { mkLT(); if (!MKH || !MK || MK.__h) return; MK.__h = 1; const F = MK.fm || {};
  Object.keys(MKH.fm || {}).forEach(k => { const c = F[k], h = MKH.fm[k]; if (c && c[0] === '200001') F[k] = [h[0], h[1].concat(c[1])]; });
  if (MK.rg && MK.rg.h && MK.rg.h.length) { const f = MK.rg.h[0][0]; MK.rg.h = (MKH.rg || []).filter(x => x[0] < f).concat(MK.rg.h); }
  if (MK.val && MK.val.hea && MK.val.hea.length) { const f = MK.val.hea[0][0]; MK.val.hea = (MKH.hea || []).filter(x => x[0] < f).concat(MK.val.hea); }
  mkLT(); }
/* 5, 10, 20 and 30-year returns (lt.json, Yahoo monthly closes, price only) added to every percent-change table. */
function mkLT() { const L = window.TWLT; if (!L || !MK || MK.__lt) return; MK.__lt = 1; const M = L.M || {};
  const add = rows => (rows || []).forEach(r => { if (r && r[2] && r[2].length === 6) r[2] = r[2].concat(M[r[0]] || [null, null, null, null]); });
  (MK.glob || []).forEach(g => add(g[1])); add(MK.fx); add(MK.cmd); add(MK.vol); }
Promise.all(['mkhist', 'lt'].map(f => fetch('https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/' + f + '.json?v=4&h=' + Math.floor(Date.now() / 36e5)).then(r => r.json()).catch(() => null))).then(([h, l]) => { MKH = h; window.TWLT = l; if (/^#\/?(markets|heat)/.test(location.hash)) { mkHist(); window.dispatchEvent(new HashChangeEvent('hashchange')); } });

/* Upcoming Earnings filters (Zev, Dec 4, 2026): Next 2 / 4 / 6 / 8 / 12 weeks, and a search box that finds a stock's next report date at any distance. */
/* Sort Upcoming Earnings by any column; Zacks Rank and report date sort low-first, everything else high-first; tap again to flip. */
window.twErS = th => { const tb = th.closest('table'), b = tb.tBodies[0], k = th.dataset.k, lowFirst = k === 'zk' || k === 'd' || k === 'n';
  const dir = th.dataset.dir ? -(+th.dataset.dir) : (lowFirst ? 1 : -1); tb.querySelectorAll('th').forEach(h => { delete h.dataset.dir; h.textContent = h.textContent.replace(/ [▲▼]$/, ''); }); th.dataset.dir = dir; th.textContent += dir > 0 ? ' ▲' : ' ▼';
  [...b.rows].sort((x, y) => { const a = x.dataset[k], c = y.dataset[k]; if (a === '' && c === '') return 0; if (a === '') return 1; if (c === '') return -1; return (k === 'n' ? a.localeCompare(c) : (+a) - (+c)) * dir; }).forEach(r => b.appendChild(r)); };window.twErF = el => { const c = el.closest('.card'); if (!c) return; if (el.dataset.w) c.querySelectorAll('.erf button').forEach(b => b.classList.toggle('on', b === el));
  const w = +((c.querySelector('.erf button.on') || {}).dataset || {}).w || 6, q = (c.querySelector('.ers').value || '').trim().toLowerCase(); let n = 0;
  c.querySelectorAll('.ert tbody tr').forEach(a => { const show = q ? a.dataset.s.includes(q) : +a.dataset.d <= w * 7; a.style.display = show ? '' : 'none'; if (show) n++; });
  const lab = c.querySelector('.erc'); if (lab) lab.textContent = q ? n + ' match' + (n === 1 ? '' : 'es') + ' for "' + q + '"' : 'stocks we cover reporting in the next ' + w + ' weeks (' + n + ')';
  const e = c.querySelector('.ern'); if (e) e.style.display = n ? 'none' : ''; };function mkPage(sub) {
  mkHist();
  const g = []; const asof = dfmt(MK.asof || TW.asof);
  if (sub === 'global') {
    MK.glob = (MK.glob || []).filter(g => g[0] !== 'Futures'); /* futures table removed (Zev, Dec 4, 2026): nightly data only repeats the index rows */
    (MK.glob || []).forEach(([n, rows]) => g.push(card(n, '', chgTable(rows))));
    const P = MK.gpath || {}, C = { '^GSPC': ['S&P 500', '#2F6BFF'], '^IXIC': ['Nasdaq', '#7C4DFF'], '^STOXX50E': ['Euro Stoxx 50', '#00B3C7'], '^N225': ['Nikkei 225', '#F0324F'], '^HSI': ['Hang Seng', '#FF8A00'], '^TA125.TA': ['Israel TA-125', '#00B86B'] };
    g.splice(1, 0, card('Two-Year Race', '% change since Nov 2024 (weekly)', lineChart(Object.keys(C).filter(k => P[k]).map(k => ({ n: C[k][0], c: C[k][1], pts: fromW(P[k]) })), { refs: [{ y: 0 }], f: v => Math.round(v) + '%', label: 'Global index race' })));
    g.push(card('Currencies & Crypto', '', chgTable(MK.fx || [])));
  }
  if (sub === 'rates') {
    g.push(card('Key Rates', 'latest, percent', `<div class="stat-grid">${[['Fed funds rate', 'DFF', 'what banks charge each other overnight'], ['3-month Treasury', 'DGS3MO', 'cash yield'], ['2-year Treasury', 'DGS2', 'tracks expected Fed moves'], ['10-year Treasury', 'DGS10', 'drives mortgages and valuations'], ['10-year real yield', 'DFII10', 'after inflation (TIPS)'], ['5-year inflation expectation', 'T5YIE', 'market breakeven']].map(([n, k, sm]) => stat(n, nz(fl(k)) ? fl(k).toFixed(2) + '%' : '—', sm)).join('')}</div>`));
    const c23 = fl('T10Y2Y'), c3m = fl('T10Y3M');
    g.push(card('Yield Curve', '10-year minus 3-month', `<p style="margin:0 0 10px">${badge(c3m < 0 ? 'Inverted — a classic recession warning' : 'Normal (upward sloping)', c3m < 0 ? 'b-dn' : 'b-up')} <span class="muted" style="font-size:13.5px">10y–3m ${num(c3m, 2)} pts · 10y–2y ${num(c23, 2)} pts</span></p>` + lineChart([{ n: '10y minus 3m', c: '#7C4DFF', pts: fromM(MK.fm.T10Y3M), area: 1 }], { refs: [{ y: 0, c: '#F0324F', l: 'Inversion line' }], label: 'Yield curve' })));
    { /* dotted full-period average for each rate (Zev, Dec 4, 2026) */ const RS = [['Fed funds', '#0B1B3F', fromM(MK.fm.DFF)], ['2-year', '#00B3C7', fromM(MK.fm.DGS2)], ['10-year', '#FF8A00', fromM(MK.fm.DGS10)]].map(([n, c, pts]) => { const v = pts.map(p => p[1]).filter(nz), av = v.length ? v.reduce((x, y) => x + y, 0) / v.length : null, y0 = pts.length ? new Date(pts[0][0]).getUTCFullYear() : ''; return { n: n + (nz(av) ? ' (avg ' + av.toFixed(1) + '% since ' + y0 + ')' : ''), c, pts, av }; });
    g.push(card('Interest Rates Since 1954', 'monthly average, percent · dotted lines = each rate\'s average over its full history', lineChart(RS.map(s => ({ n: s.n, c: s.c, pts: s.pts })), { ymin: 0, f: v => v.toFixed(0) + '%', label: 'Interest rates', refs: RS.filter(s => nz(s.av)).map(s => ({ y: s.av, c: s.c, l: '' })) }))); }
    g.push(`<div class="grid g2">${card('Inflation (CPI)', 'year over year', lineChart([{ n: 'CPI y/y', c: '#F0324F', pts: fromM(MK.fm.CPIY), area: 1 }], { refs: [{ y: 2, c: '#00B86B', l: 'Fed target 2%' }], f: v => v.toFixed(0) + '%', h: 220 }))}${card('Fed Balance Sheet', 'total assets, $ trillions', lineChart([{ n: 'Fed assets', c: '#2F6BFF', pts: fromM(MK.fm.WALCL), area: 1 }], { ymin: 0, f: v => '$' + v.toFixed(0) + 'T', h: 220 }))}</div>`);
    g.push(`<div class="grid g2">${card('Credit Spreads', 'extra yield over Treasuries', `<div class="stat-grid" style="grid-template-columns:1fr 1fr">${stat('High-yield (junk) spread', nz(fl('BAMLH0A0HYM2')) ? fl('BAMLH0A0HYM2').toFixed(2) + '%' : '—', fl('BAMLH0A0HYM2') > 5 ? 'stress' : 'calm', fl('BAMLH0A0HYM2') > 5 ? 'dn' : 'up')}${stat('Investment-grade spread', nz(fl('BAMLC0A0CM')) ? fl('BAMLC0A0CM').toFixed(2) + '%' : '—', fl('BAMLC0A0CM') > 1.5 ? 'widening' : 'calm')}</div><p class="muted" style="font-size:13px;margin:10px 0 0">Spreads widen when lenders worry about defaults — often before stocks fall.</p>`)}
      ${card('Next Fed Meetings', 'FOMC decision days', `<div style="display:flex;gap:8px;flex-wrap:wrap">${(MK.fomc || []).map((d, i) => `<span class="badge ${i === 0 ? 'b-vi' : 'b-gr'}" style="font-size:13px">${dfmt(d)}${i === 0 && nz(daysTo(d)) ? ' · in ' + daysTo(d) + ' days' : ''}</span>`).join('')}</div>${MK.ev ? `<p class="muted" style="font-size:13px;margin:12px 0 0">Since 2000 the S&P 500 has moved ${MK.ev.fomc.spx.absavg}% on an average Fed day (up ${MK.ev.fomc.spx.up}% of the time) and ${MK.ev.cpi.spx.absavg}% on CPI days.</p>` : ''}`)}</div>`);
  }
  if (sub === 'sentiment') { const F = MK.fg || {};
    g.push(card('CNN Fear & Greed Index', 'reading of ' + dfmt(F.t), `<div class="gauge-w">${gauge(F.s || 0)}<div style="flex:1;min-width:220px;align-self:flex-start"><div style="font:700 28px/1.1 'Space Grotesk';color:${fgCol(F.s)};margin:0 0 12px">${title(F.r || '')}</div><style>.fgh{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.fgh>div{background:#F5F8FC;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:14px 10px 12px;text-align:center}.fgh span{display:block;font:600 13.5px Inter,sans-serif;color:#64748B}.fgh b{display:block;font:800 46px/1.05 'Space Grotesk',Inter,sans-serif;margin:6px 0 4px}.fgh small{display:block;font:700 12.5px Inter,sans-serif;color:#475569}@media(max-width:640px){.fgh{grid-template-columns:repeat(2,minmax(0,1fr))}.fgh b{font-size:36px}}</style><div class="fgh">${[['Previous close', F.pc], ['1 week ago', F.pw], ['1 month ago', F.pm], ['1 year ago', F.py]].map(([n, v]) => `<div><span>${n}</span><b style="color:${fgCol(v)}">${nz(v) ? v : '—'}</b><small>${nz(v) ? (v < 25 ? 'Extreme Fear' : v < 45 ? 'Fear' : v < 55 ? 'Neutral' : v < 75 ? 'Greed' : 'Extreme Greed') : ''}</small></div>`).join('')}</div><p class="muted" style="font-size:13px;margin:10px 0 0">Extreme fear has often been a better time to buy than extreme greed — markets tend to overshoot both ways.</p></div></div>`));
    g.push(card('Fear & Greed History', 'weekly, 0–100', (() => { const P = fromW(F.h), vv = P.map(p => p[1]).filter(nz), av = vv.length ? vv.reduce((a, b) => a + b, 0) / vv.length : null; return lineChart([{ n: 'Fear & Greed', c: '#0B1B3F', pts: P }], { refs: nz(av) ? [{ y: av, c: '#7C4DFF', l: 'Average ' + av.toFixed(0) }] : [], ymin: 0, ymax: 100, bands: [{ y0: 0, y1: 25, c: 'rgba(240,50,79,.08)' }, { y0: 75, y1: 100, c: 'rgba(0,184,107,.08)' }], label: 'Fear and greed history' }); })()));
    g.push(card('What Drives the Reading', 'the seven Fear & Greed components', (F.comp || []).map(([k, v, r]) => `<div class="bar2"><span>${esc(title(k.replace(/_/g, ' ').replace('sp500', 'S&P 500').replace(/vix/i, 'VIX')))}</span><div class="tr"><i style="left:0;width:${v}%;background:${fgCol(v)}"></i></div><b style="text-align:right;color:${fgCol(v)}">${v}</b></div>`).join('') + '<p class="muted" style="font-size:12.5px;margin:8px 0 0">0 = extreme fear, 100 = extreme greed.</p>'));
    const A = MK.aaii || {}, lr = (A.rows || [])[A.rows ? A.rows.length - 1 : 0] || [];
    g.push(`<div class="grid g2">${card('AAII Investor Survey', 'week of ' + dfmt(lr[0]), `<div class="stat-grid">${stat('Bullish', pc(lr[1], 1), 'avg ' + (A.avg ? A.avg.bull : '—') + '%', lr[1] > (A.avg || {}).bull ? 'up' : '')}${stat('Neutral', pc(lr[2], 1), 'avg ' + (A.avg ? A.avg.neu : '—') + '%')}${stat('Bearish', pc(lr[3], 1), 'avg ' + (A.avg ? A.avg.bear : '—') + '%', lr[3] > (A.avg || {}).bear ? 'dn' : '')}</div>` + lineChart([{ n: 'Bulls minus bears', c: '#2F6BFF', pts: fromRows((A.rows || []).map(r => [r[0], r[1] - r[3]])), area: 1 }], { refs: [{ y: 0 }], h: 200, f: v => Math.round(v) }))}
      ${card('Volatility (VIX)', 'monthly average', `<p style="margin:0 0 8px"><b style="font:700 26px 'Space Grotesk'">${num(fl('VIXCLS'), 1)}</b> <span class="muted">${fl('VIXCLS') > 30 ? 'panic levels' : fl('VIXCLS') > 20 ? 'elevated' : 'calm'}</span></p>` + lineChart([{ n: 'VIX', c: '#F0324F', pts: fromM(MK.fm.VIXCLS), area: 1 }], { ymin: 0, refs: [{ y: 20, c: '#FF8A00' }], h: 200 }))}</div>`);
    g.push(`<div class="grid g2">${card('Margin Debt', 'borrowed money in brokerage accounts, $ billions', lineChart([{ n: 'Margin debt', c: '#7C4DFF', pts: fromRows(MK.margin), area: 1 }], { ymin: 0, f: v => '$' + Math.round(v) + 'B', h: 220 }) + '<p class="muted" style="font-size:12.5px;margin:6px 0 0">Record margin debt means investors are leaning in with leverage — fuel on the way up, forced selling on the way down.</p>')}
      ${(() => { /* $ amount or share of the money supply (M2), Zev, Dec 4, 2026 */ const mm = fromRows(MK.mmf), M2 = (MK.fm && MK.fm.M2SL) || (MKH && MKH.m2), mo = {}; if (M2) { let y = +M2[0].slice(0, 4), m = +M2[0].slice(4); M2[1].forEach(v => { mo[y + '-' + String(m).padStart(2, '0')] = v; m++; if (m > 12) { m = 1; y++; } }); }
      const ks = Object.keys(mo).sort(), m2at = d => { const k = new Date(d).toISOString().slice(0, 7); let v = mo[k]; if (v == null) { const p = ks.filter(x => x <= k).pop(); v = p ? mo[p] : null; } return v; };
      const pc = mm.map(p => { const v = m2at(p[0]); return v ? [p[0], +(p[1] / v * 100).toFixed(2)] : null; }).filter(Boolean);
      const tg = "const w=this.parentNode,i=[...w.children].indexOf(this);w.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this));w.nextElementSibling.style.display=i?'none':'';w.nextElementSibling.nextElementSibling.style.display=i?'':'none'";
      const sw = pc.length ? `<div class="seg" style="margin:0 0 8px"><button type="button" class="on" onclick="${tg}">$ Billions</button><button type="button" onclick="${tg}">% of Money Supply (M2)</button></div>` : '';
      const last = pc.length ? pc[pc.length - 1][1] : null, first = pc.length ? pc[0][1] : null, usd = v => '$' + Math.round(v) + 'B';
      return card('Cash on the Sidelines', 'retail money-market fund assets', sw + `<div>${lineChart([{ n: 'Money-market funds', c: '#00B86B', pts: mm, area: 1 }], { f: usd, h: 220 })}</div>` + (pc.length ? `<div style="display:none">${lineChart([{ n: 'Money-market funds, % of M2', c: '#00B86B', pts: pc, area: 1 }], { f: v => v.toFixed(1) + '%', h: 220 })}</div><p class="muted" style="font-size:12.5px;margin:6px 0 0">Today ${last.toFixed(1)}% of the money supply (M2) vs ${first.toFixed(1)}% in ${new Date(pc[0][0]).getUTCFullYear()}. The share adjusts for the economy simply having more money in it.</p>` : '')); })()}</div>`);
  }
  if (sub === 'breadth') {
    const v2 = S.filter(s => nz(s.tech.v200)), up200 = Math.round(v2.filter(s => s.tech.v200 > 0).length / v2.length * 100), up50 = Math.round(S.filter(s => s.tech.v50 > 0).length / S.filter(s => nz(s.tech.v50)).length * 100);
    const gold = S.filter(s => s.tech.x > 0).length, nh = S.filter(s => nz(s.tech.off) && s.tech.off > -5).length, nl = S.filter(s => nz(s.tech.pos) && s.tech.pos < 5).length;
    g.push(card('Our Universe', S.length + ' stocks', `<div class="stat-grid">${stat('Above 200-day', up200 + '%', 'long-term uptrends', up200 >= 50 ? 'up' : 'dn')}${stat('Above 50-day', up50 + '%', 'short-term uptrends', up50 >= 50 ? 'up' : 'dn')}${stat('Golden-cross setups', gold, '50-day above 200-day')}${stat('Near 52-week highs', nh, 'within 5% of the high', 'up')}${stat('Near 52-week lows', nl, 'bottom 5% of the range', 'dn')}${stat('Advancing last month', S.filter(s => s.ret.r1m > 0).length + ' of ' + S.length, '1-month return above zero')}</div>`));
    const B = MK.br || {}, mkpts = arr => (arr || []).map((v, i) => [Date.parse(B.d0 + 'T00:00:00Z') + i * (365 / 252) * 864e5, v]);
    const rsp = (B.rsp || [])[(B.rsp || []).length - 1], iwm = (B.iwm || [])[(B.iwm || []).length - 1];
    g.push(card('Equal-Weight vs Cap-Weight', 'RSP relative to SPY, % since ' + dfmt(B.d0), `<p style="margin:0 0 8px">${badge(rsp >= 0 ? 'The average stock is keeping up' : 'Gains concentrated in the biggest stocks', rsp >= 0 ? 'b-up' : 'b-am')} <span class="muted" style="font-size:13.5px">Equal-weight ${sg(rsp)} vs cap-weight · small caps ${sg(iwm)} vs S&P 500</span></p>` + lineChart([{ n: 'Equal weight vs S&P 500', c: '#2F6BFF', pts: mkpts(B.rsp) }, { n: 'Russell 2000 vs S&P 500', c: '#FF8A00', pts: mkpts(B.iwm) }], { refs: [{ y: 0 }], f: v => Math.round(v) + '%' })));
    g.push(`<div class="grid g2">${card('Net New Highs', 'NYSE stocks at 52-week highs minus lows, % (weekly)', lineChart([{ n: 'Net new highs', c: '#00B86B', pts: fromW(B.str), area: 1 }], { refs: [{ y: 0 }], h: 220 }))}${card('McClellan Volume Summation', 'advancing minus declining volume (weekly)', lineChart([{ n: 'McClellan', c: '#7C4DFF', pts: fromW(B.mcv), area: 1 }], { h: 220 }))}</div>`);
    { const LT = (window.TWLT || {}).M || {}, H = ['1 Week', '1 Month', '3 Months', '6 Months', 'YTD', '1 Year', '5 Years', '10 Years', '20 Years', '30 Years'];
      const g0 = (MK.glob || []).flatMap(x => x[1] || []).find(r => r[0] === '^DJI'), base = (MK.sec || []).map(r => [r[1], r.slice(2, 8).concat(LT[r[0]] || [null, null, null, null]), r[0]]);
      if (g0 && g0[2]) base.push(['Dow Jones', [g0[2][1], g0[2][2], g0[2][3], null, g0[2][4], g0[2][5]].concat(LT['^DJI'] || [null, null, null, null]), 'DJI']); /* Dow added (Zev, Dec 4, 2026); its 6-month figure is not in our data */
      const ORD = ['SPY', 'DJI', 'QQQ', 'IWM', 'RSP'], ok = r => { const i = ORD.indexOf(r[2]); return i < 0 ? 99 : i; }, rows = base.map((r, i) => [r, i]).sort((a, b) => ok(a[0]) - ok(b[0]) || a[1] - b[1]).map(x => x[0]);
      g.push(card('Sector & Style Returns', 'price change; long periods only where the fund has existed that long', `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Fund</th>${H.map(h => `<th class="num">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(String(r[0]).replace(/ Select Sector SPDR.*$/, ''))}</b></td>${r[1].map(v => `<td class="num" style="background:${heat(v)}"><b class="${cls(v)}">${nz(v) ? sg(v) : '—'}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>`));
      const BL = (window.TWLT || {}).brl; if (BL && BL.rsp) { const t0 = Date.parse(BL.d0 + '-15T00:00:00Z'), mp = a => a.map((v, i) => [t0 + i * 30.4375 * 864e5, v]);
        g.push(card('Equal-Weight vs Cap-Weight, Long Run', 'RSP and IWM relative to SPY, % since ' + esc(BL.d0) + ' (monthly, dividends included)', lineChart([{ n: 'Equal weight vs S&P 500', c: '#2F6BFF', pts: mp(BL.rsp) }, { n: 'Russell 2000 vs S&P 500', c: '#FF8A00', pts: mp(BL.iwm) }], { refs: [{ y: 0 }], f: v => Math.round(v) + '%' }))); } }
    g.push(card('Sector Participation', '1-month return of the S&P 500 sectors', bars((MK.sec || []).filter(r => /^XL/.test(r[0])).sort((a, b) => b[3] - a[3]).map(r => [r[1].replace(/ Select Sector SPDR.*$/, ''), r[3]]))));
  }
  if (sub === 'regime') { const R = MK.rg || {}, H = R.h || [], last = H[H.length - 1] || [], sc = last[1];
    const zone = sc >= 80 ? ['Healthy', 'b-up'] : sc >= 60 ? ['Constructive', 'b-bl'] : sc >= 40 ? ['Caution', 'b-am'] : ['Defensive', 'b-dn'];
    const fmM = k => k ? new Date(k + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''; g.push(card('Market Health Score', 'Core-5 model, month-end ' + esc(fmM(last[0])) + (R.mtd ? ' · ' + esc(fmM(R.mtd[0])) + ' so far: ' + R.mtd[1] + ' (month not finished)' : ''), `<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div style="font:700 56px 'Space Grotesk';color:${sc >= 60 ? '#00B86B' : sc >= 40 ? '#FF8A00' : '#F0324F'}">${sc}<span style="font-size:20px;color:#94A3B8">/100</span></div><div style="flex:1;min-width:240px">${badge(zone[0], zone[1])}<p class="muted" style="font-size:13.5px;margin:8px 0 0">${esc(R.rules || '')}</p></div></div>` + lineChart([{ n: 'Health score', c: '#2F6BFF', pts: fromRows(H), area: 1 }], { ymin: 0, ymax: 100, bands: [{ y0: 0, y1: 40, c: 'rgba(240,50,79,.07)' }, { y0: 80, y1: 100, c: 'rgba(0,184,107,.07)' }], label: 'Market health score' })));
    g.push(card('What Happened Next', 'average S&P 500 return after each score level, since 2000', `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Score</th><th class="num">Months</th><th class="num">Next 1M</th><th class="num">Next 3M</th><th class="num">Next 6M</th><th class="num">Next 12M</th><th class="num">12M up %</th></tr></thead><tbody>${(R.b || []).filter(b => b[1]).map(b => `<tr${sc >= +b[0].split('–')[0] && sc <= +b[0].split('–')[1] ? ' style="outline:2px solid #2F6BFF"' : ''}><td><b>${esc(b[0])}</b></td><td class="num">${b[1]}</td>${[2, 4, 6, 8].map(i => `<td class="num" style="background:${heat(b[i])}"><b class="${cls(b[i])}">${sg(b[i])}</b></td>`).join('')}<td class="num">${nz(b[9]) ? b[9] + '%' : '—'}</td></tr>`).join('')}</tbody></table></div>`));
    const lei = fromM(MK.fm.USALOLITONOSTSAM), lei6 = lei.length > 6 ? (lastOf(lei) / lei[lei.length - 7][1] - 1) * 100 : null;
    const un = fromM(MK.fm.UNRATE), unLow = un.length > 12 ? Math.min(...un.slice(-13).map(p => p[1])) : null;
    const CH = [['Sahm rule (unemployment trigger)', fl('SAHMREALTIME'), v => v >= 0.5, v => num(v, 2) + ' (triggers at 0.50)'], ['Yield curve 10y–3m', fl('T10Y3M'), v => v < 0, v => num(v, 2) + ' pts'],
      ['Unemployment rate vs 12-month low', fl('UNRATE'), v => nz(unLow) && v - unLow >= 0.5, v => num(v, 1) + '% (low ' + num(unLow, 1) + '%)'], ['Leading Economic Index, 6-month change', lei6, v => v < -1, v => sg(v)],
      ['Chicago Fed financial conditions', fl('NFCI'), v => v > 0, v => num(v, 2) + ' (above 0 = tight)'], ['St. Louis Fed financial stress', fl('STLFSI4'), v => v > 0, v => num(v, 2) + ' (above 0 = stress)'],
      ['High-yield credit spread', fl('BAMLH0A0HYM2'), v => v > 5, v => num(v, 2) + '%'], ['Weekly jobless claims', fl('ICSA'), v => v > 300000, v => nz(v) ? Math.round(v / 1000) + 'K' : '—'], ['Consumer sentiment', fl('UMCSENT'), v => v < 60, v => num(v, 1)]];
    const red = CH.filter(c => nz(c[1]) && c[2](c[1])).length;
    g.push(card('Recession Watch', `${red} of ${CH.length} warning lights on`, CH.map(([n, v, bad, f]) => `<div class="chk"><span class="dot" style="background:${!nz(v) ? '#CBD5E1' : bad(v) ? '#F0324F' : '#00B86B'}"></span><span>${esc(n)}</span><b>${nz(v) ? f(v) : '—'}</b></div>`).join('') + `<p class="muted" style="font-size:12.5px;margin:10px 0 0">Red = the signal is flashing a warning. Most recessions arrive with several lights on at once.</p>`));
    g.push(`<div class="grid g2">${card('Unemployment Rate', 'percent', lineChart([{ n: 'Unemployment', c: '#F0324F', pts: un, area: 1 }], { ymin: 0, h: 220, f: v => v.toFixed(0) + '%', refs: (() => { const v = un.map(p => p[1]).filter(nz); return v.length ? [{ y: v.reduce((x, y) => x + y, 0) / v.length, c: '#7C4DFF', l: 'Average ' + (v.reduce((x, y) => x + y, 0) / v.length).toFixed(1) + '% since ' + new Date(un[0][0]).getUTCFullYear() }] : []; })() }))}${card('Sahm Rule', 'recession trigger at 0.5', lineChart([{ n: 'Sahm rule', c: '#7C4DFF', pts: fromM(MK.fm.SAHMREALTIME), area: 1 }], { refs: [{ y: 0.5, c: '#F0324F', l: 'Trigger' }], h: 220 }))}</div>`);
  }
  if (sub === 'valuation') { const V = MK.val || {}, cape = fromRows(V.cape), pe = fromRows(V.pe), cA = avg(cape.map(p => p[1])), cur = V.cur || {};
    const ey = V.ey ? V.ey[1] : null, erp = nz(ey) && nz(fl('DGS10')) ? ey - fl('DGS10') : null, ps = V.ps && V.ps.length ? V.ps[V.ps.length - 1][1] : null, hea = V.hea && V.hea.length ? V.hea[V.hea.length - 1][1] : null;
    { /* Index Valuation tabs + Whole Market card (Zev, Dec 4, 2026). S&P 500: trailing from the long-run P/E series, forward from FactSet (same as Home);
       Nasdaq 100: our own constituent-weighted P/Es; Dow and Russell 2000: the latest Wall Street Journal market-data snapshot (dated). */
      const W = {}, t10 = fl('DGS10'); ((V.wsj || {}).rows || []).forEach(r => { W[r[0]] = r; });
      const peY = (() => { const a = pe; if (a.length < 5) return null; const lt = a[a.length - 1][0], tg = lt - 365 * 864e5; let b = null; a.forEach(p => { if (p[0] <= tg + 50 * 864e5) b = p; }); return b ? b[1] : null; })();
      const fpn = fromRows(V.fpen || []), fpnY = (() => { if (fpn.length < 5) return null; const lt = fpn[fpn.length - 1][0], tg = lt - 365 * 864e5; let b = null; fpn.forEach(p => { if (p[0] <= tg + 50 * 864e5) b = p; }); return b ? b[1] : null; })();
      const wj = n => W[n] || [], wd = n => W[n] && W[n][6] ? dfmt(W[n][6]) : '';
      const IX = [
        ['sp', 'S&P 500', lastOf(pe), cur.sp500 && cur.sp500.forward, peY, V.dy ? V.dy[1] : null, 'Trailing P/E: long-run S&P 500 series · Forward P/E: ' + (((TW.NX || {}).SPE || {}).src || 'FactSet Earnings Insight') + ' · Dividend yield: S&P 500 series'],
        ['ndx', 'Nasdaq 100', wj('Nasdaq 100')[1], cur.ndx && cur.ndx.forward, wj('Nasdaq 100')[2], wj('Nasdaq 100')[4], 'Trailing and year-ago P/E, dividend yield: Wall Street Journal market data, ' + wd('Nasdaq 100') + ' · Forward P/E: Tickerwise, weighted from the index members'],
        ['dow', 'Dow Jones', wj('Dow Jones Industrial Average')[1], wj('Dow Jones Industrial Average')[3], wj('Dow Jones Industrial Average')[2], wj('Dow Jones Industrial Average')[4], 'Wall Street Journal market data, ' + wd('Dow Jones Industrial Average') + ' · The Dow is 30 stocks weighted by share price, so it is a narrower gauge than the S&P 500'],
        ['rut', 'Russell 2000', wj('Russell 2000')[1], wj('Russell 2000')[3], wj('Russell 2000')[2], wj('Russell 2000')[4], 'Wall Street Journal market data, ' + wd('Russell 2000') + ' · Small companies; many have little or no profit, which pushes the trailing P/E up']];
      const pane = ([k, n, tp, fp, yp, dv, src], i) => { const ey = nz(tp) && tp > 0 ? 100 / tp : null, erp = nz(ey) && nz(t10) ? ey - t10 : null, ch = nz(tp) && nz(yp) ? (tp / yp - 1) * 100 : null;
        return `<div class="ivx" data-k="${k}" style="${i ? 'display:none' : ''}"><div class="stat-grid">${stat('Trailing P/E', nz(tp) ? num(tp, 1) + 'x' : '—', 'price ÷ last 12 months of earnings')}${stat('Forward P/E', nz(fp) ? num(fp, 1) + 'x' : '—', 'price ÷ next 12 months of estimates')}${stat('Year-ago P/E', nz(yp) ? num(yp, 1) + 'x' : '—', nz(ch) ? 'trailing P/E is ' + (ch >= 0 ? 'up ' : 'down ') + Math.abs(ch).toFixed(0) + '% in a year' : 'trailing P/E a year ago')}
          ${stat('Earnings yield', nz(ey) ? pc(ey, 2) : '—', 'inverse of the trailing P/E')}${stat('Equity risk premium', nz(erp) ? sg(erp, 2) : '—', 'earnings yield minus 10-year Treasury', cls(erp))}${stat('Dividend yield', nz(dv) ? pc(dv, 2) : '—', n)}</div><p class="muted" style="font-size:12px;margin:10px 2px 0">Sources: ${esc(src)}.</p></div>`; };
      const tg = "const w=this.closest('.card');w.querySelectorAll('.ivt button').forEach(b=>b.classList.toggle('on',b===this));w.querySelectorAll('.ivx').forEach(p=>p.style.display=p.dataset.k===this.dataset.k?'':'none')";
      g.push(card('Index Valuation', 'tap an index', `<div class="seg ivt" style="margin:0 0 12px;flex-wrap:wrap">${IX.map((x, i) => `<button type="button" class="${i ? '' : 'on'}" data-k="${x[0]}" onclick="${tg}">${x[1]}</button>`).join('')}</div>` + IX.map(pane).join('')));
      g.push(card('Whole Market', 'measures of the overall US stock market', `<div class="stat-grid">${stat('Shiller CAPE', num(lastOf(cape), 1) + 'x', 'average since ' + (cape.length ? new Date(cape[0][0]).getUTCFullYear() : '') + ': ' + num(cA, 1) + 'x', lastOf(cape) > cA * 1.3 ? 'dn' : '')}${stat('Price / sales', num(ps, 2) + 'x', 'S&P 500 price ÷ 12 months of sales')}${stat('Household stock allocation', pc(hea, 1), 'share of US household financial assets in stocks')}</div>`)); }
    g.push(card('Shiller CAPE Since 1980', 'price ÷ 10-year average inflation-adjusted earnings', lineChart([{ n: 'CAPE', c: '#F0324F', pts: cape, area: 1 }], { refs: [{ y: cA, c: '#64748B', l: 'Average ' + cA.toFixed(1) + 'x' }], f: v => Math.round(v) + 'x', label: 'CAPE' })));
    g.push(`<div class="grid g2">${card('Forward P/E Since 2000', 'S&P 500 and Nasdaq 100', lineChart([{ n: 'S&P 500', c: '#2F6BFF', pts: fromRows(V.fpe) }, { n: 'Nasdaq 100', c: '#7C4DFF', pts: fromRows(V.fpen).filter(p => p[1] < 60) }], { f: v => Math.round(v) + 'x', h: 230 }))}${card('Household Stock Allocation', '% of financial assets in stocks (Fed Z.1)', lineChart([{ n: 'Equity allocation', c: '#00B86B', pts: fromRows(V.hea), area: 1 }], { f: v => Math.round(v) + '%', h: 230 }) + '<p class="muted" style="font-size:12.5px;margin:6px 0 0">High readings have historically preceded lower 10-year returns.</p>')}</div>`);
    if (V.wsj && V.wsj.rows) g.push(card('Index P/E Ratios', 'WSJ, ' + dfmt(V.wsj.asof_pe), `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Index</th><th class="num">P/E</th><th class="num">Year ago</th><th class="num">Forward P/E</th><th class="num">Dividend yield</th></tr></thead><tbody>${V.wsj.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="num">${num(r[1], 1)}</td><td class="num muted">${num(r[2], 1)}</td><td class="num">${num(r[3], 1)}</td><td class="num">${pc(r[4], 2)}</td></tr>`).join('')}</tbody></table></div>`));
  }
  if (sub === 'calendar') { const E = (MK.cal || []), up = E.filter(e => e[0] >= TW.asof), past = E.filter(e => e[0] < TW.asof).slice(-12);
    const er = S.filter(s => { const d = daysTo(s.earn.next); return nz(d) && d >= 0; }).sort((a, b) => a.earn.next.localeCompare(b.earn.next));
    const row = e => `<tr><td>${dshort(e[0])}</td><td class="muted">${esc(e[1])}</td><td><b>${esc(e[2])}</b> <span class="muted">${esc(e[3])}</span></td><td class="num">${esc(e[4])}</td><td class="num">${esc(e[5])}</td><td class="num muted">${esc(e[6])}</td></tr>`;
    g.push(`<div class="grid g2">${card('Fed Meetings', '', `<div style="display:flex;gap:8px;flex-wrap:wrap">${(MK.fomc || []).map((d, i) => badge(dfmt(d), i ? 'b-gr' : 'b-vi')).join('')}</div>`)}${card('Monthly Options Expiration', 'often a volatile day', `<div style="display:flex;gap:8px;flex-wrap:wrap">${(MK.opex || []).map((d, i) => badge(dfmt(d), i ? 'b-gr' : 'b-am')).join('')}</div>`)}</div>`);
    { /* Upcoming Earnings as a sortable table with scores, beat records, estimate revisions and guidance (Zev, Dec 4, 2026) */
      const F = t => (TW.F || {})[t] || {}, num0 = v => nz(v) ? +v : null, FV = (s, k) => { const x = (TW.X && window.TWX && TWX.fcv) ? TWX.fcv(s, k) : null; if (nz(x)) return x; const r = ((TW.F || {})[s.t] || {})[k]; return Array.isArray(r) ? r[0] : r; };
      const beats = (s, k) => { const h = ((s.earn || {}).h || []).slice(0, 8).filter(q => q[k] === 0 || q[k] === 1); return h.length ? [h.filter(q => q[k] === 1).length, h.length] : null; };
      const rev = s => { const x = (s.earn || {}).x || {}; return nz(x.cy) && nz(x.cy90) && x.cy90 ? (x.cy / x.cy90 - 1) * 100 : null; };
      const GD = { Raised: 3, 'Raised Guidance': 3, Maintained: 2, Reaffirmed: 2, 'In Line': 2, Lowered: 1, 'Lowered Guidance': 1 };
      const scB = v => nz(v) ? `<span style="display:inline-block;min-width:34px;padding:2px 7px;border-radius:999px;font-weight:800;background:${v >= 8 ? '#DCFCE7' : v >= 6 ? '#ECFDF5' : v >= 4 ? '#FEF9C3' : '#FEE2E2'};color:${v >= 8 ? '#047857' : v >= 6 ? '#059669' : v >= 4 ? '#92400E' : '#B91C1C'}">${v}</span>` : '—';
      const zk = v => nz(v) ? `<b style="color:${v <= 2 ? '#059669' : v >= 4 ? '#DC2626' : '#64748B'}">${v}</b>` : '—';
      const COLS = [['Stock', 'n', 0], ['Reports', 'd', 1], ['Tickerwise Score', 'ws', 1], ['Zev Score', 'zs', 1], ['Zacks Rank', 'zk', 1], ['Smart Score', 'ss', 1], ['EPS Beats (Last 8)', 'eb', 1], ['Revenue Beats (Last 8)', 'rb', 1], ['EPS Estimate, 90-Day Change', 'rv', 1], ['Guidance', 'gd', 1]];
      const rows = er.map(s => { const d = daysTo(s.earn.next), f = F(s.t), eb = beats(s, 'eb'), rb = beats(s, 'rb'), rv = rev(s), gd = ((s.earn || {}).x || {}).gd || '';
        const v = { n: s.t, d, ws: num0(s.ws), zs: num0(FV(s, 'Zev Score')), zk: num0(FV(s, 'Zacks Score')), ss: num0(FV(s, 'Smart Score')), eb: eb ? eb[0] / eb[1] : null, rb: rb ? rb[0] / rb[1] : null, rv, gd: GD[gd] || (gd && !/none/i.test(gd) ? 1.5 : null) };
        return `<tr data-d="${d}" data-s="${esc((s.t + ' ' + s.n).toLowerCase())}" ${Object.entries(v).map(([k, x]) => `data-${k}="${x == null || x === '' || (typeof x === 'number' && isNaN(x)) ? '' : esc(String(x))}"`).join(' ')} style="${d > 42 ? 'display:none' : ''}">
          <td><a href="#/stock/${s.t}/earnings" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none">${logo(s)}<span><b>${esc(s.t)}</b><br><span class="muted" style="font-size:12px">${esc(String(s.n).slice(0, 28))}</span></span></a></td>
          <td class="num"><span class="badge ${d <= 14 ? 'b-am' : 'b-gr'}">${dshort(s.earn.next)} · ${d}d</span></td><td class="num">${scB(s.ws)}</td><td class="num">${nz(v.zs) ? v.zs : '—'}</td><td class="num">${zk(v.zk)}</td><td class="num">${nz(v.ss) ? v.ss : '—'}</td>
          <td class="num">${eb ? `<b class="${eb[0] / eb[1] >= 0.75 ? 'up' : eb[0] / eb[1] < 0.5 ? 'dn' : ''}">${eb[0]}/${eb[1]}</b>` : '—'}</td><td class="num">${rb ? `<b class="${rb[0] / rb[1] >= 0.75 ? 'up' : rb[0] / rb[1] < 0.5 ? 'dn' : ''}">${rb[0]}/${rb[1]}</b>` : '—'}</td>
          <td class="num">${nz(rv) ? `<b class="${cls(rv)}">${sg(rv, 1)}</b>` : '—'}</td><td>${gd && !/none/i.test(gd) ? `<span class="badge ${/rais/i.test(gd) ? 'b-up' : /lower|cut/i.test(gd) ? 'b-dn' : 'b-gr'}">${esc(gd)}</span>` : '<span class="muted">None given</span>'}</td></tr>`; }).join('');
      g.push(card('Upcoming Earnings', `<span class="erc">stocks we cover reporting in the next 6 weeks (${er.filter(s => daysTo(s.earn.next) <= 42).length})</span>`, er.length ? `<div class="erf" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 12px"><div class="seg">${[2, 4, 6, 8, 12].map(w => `<button type="button" class="${w === 6 ? 'on' : ''}" data-w="${w}" onclick="twErF(this)">Next ${w} weeks</button>`).join('')}</div><input type="search" class="ers" placeholder="Search a stock or company…" oninput="twErF(this)" style="flex:1;min-width:200px;max-width:320px;padding:9px 12px;border:1.5px solid var(--line,#E2E8F0);border-radius:10px;font:500 14px Inter,sans-serif"></div><div class="tbl-wrap" style="max-height:none;border:0"><table class="tw ert"><thead><tr>${COLS.map(([n, k, nm]) => `<th class="${nm ? 'num' : ''}" data-k="${k}" style="cursor:pointer;white-space:nowrap" onclick="twErS(this)" title="Sort by ${n}">${n}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="muted ern" style="display:none;margin:8px 0 0">No match. We only list stocks we cover that have a confirmed or expected report date.</p><p class="muted" style="font-size:12px;margin:8px 0 0">Tap a column heading to sort. Zacks Rank: 1 = Strong Buy, 5 = Strong Sell. EPS estimate change = this year's consensus EPS today vs 90 days ago. Guidance = the company's latest outlook update.</p>` : '<p class="muted">No upcoming reports on file.</p>')); }
    const tbl = rows => `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Date</th><th>Time (ET)</th><th>Release</th><th class="num">Actual</th><th class="num">Forecast</th><th class="num">Previous</th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`;
    g.push(card('Economic Calendar — Coming Up', 'US releases with consensus forecasts', up.length ? tbl(up) : '<p class="muted">No scheduled releases in the data window.</p>'));
    if (past.length) g.push(card('Recently Released', '', tbl(past)));
  }
  if (sub === 'geo') { const G = MK.gpr || {}, L = G.last || [], lr = L[L.length - 1] || [], cols = G.cols || [];
    const ctry = { GPRC_CHN: 'China', GPRC_TWN: 'Taiwan', GPRC_ISR: 'Israel', GPRC_RUS: 'Russia', GPRC_UKR: 'Ukraine', GPRC_SAU: 'Saudi Arabia', GPRC_KOR: 'South Korea', GPRC_USA: 'United States' };
    const gp = fromRows(G.M), gA = avg(gp.map(p => p[1]));
    g.push(card('Geopolitical Risk Index', 'Caldara–Iacoviello, based on news coverage of wars, threats and terror (100 = 1985–2019 average)', `<p style="margin:0 0 8px"><b style="font:700 28px 'Space Grotesk'">${num(lr[1], 0)}</b> <span class="muted">in ${esc(lr[0] || '')} · ${lr[1] > 150 ? 'very elevated' : lr[1] > 110 ? 'elevated' : 'normal'}</span></p>` + lineChart([{ n: 'GPR', c: '#F0324F', pts: gp, area: 1 }], { ymin: 0, refs: [{ y: 100, c: '#64748B', l: 'Long-run average' }], label: 'Geopolitical risk' })));
    const cr = Object.keys(ctry).map(k => { const i = cols.indexOf(k) + 1; if (!i) return null; const v = lr[i], a12 = avg(L.slice(0, -1).map(r => r[i])); return [ctry[k], v, a12]; }).filter(Boolean).sort((a, b) => b[1] - a[1]);
    g.push(card('Hot Spots', 'share of news articles mentioning each country with geopolitical tension, latest month vs prior 12-month average', `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Country</th><th class="num">Latest</th><th class="num">12-month avg</th><th class="num">Change</th></tr></thead><tbody>${cr.map(r => { const c = nz(r[2]) && r[2] ? (r[1] / r[2] - 1) * 100 : null; return `<tr><td><b>${r[0]}</b></td><td class="num">${num(r[1], 2)}</td><td class="num muted">${num(r[2], 2)}</td><td class="num" style="background:${heat(-c / 3)}"><b class="${cls(-c)}">${sg(c, 0)}</b></td></tr>`; }).join('')}</tbody></table></div>`));
    g.push(card('Commodities', 'percent change', chgTable(MK.cmd || [])));
    g.push(card('Global Economic Policy Uncertainty', 'monthly index', lineChart([{ n: 'Policy uncertainty', c: '#7C4DFF', pts: fromM(MK.gepu), area: 1 }], { ymin: 0, h: 220 })));
  }
  if (sub === 'since2000') { const D = MK.s2k || {}, SS = D.s || {}, ds = D.d || [];
    const pts = k => { const v = SS[k]; if (!v) return []; const i0 = ds.indexOf(v[0]); return v[1].map((x, i) => [tparse(ds[i0 + i]), x]).filter(p => nz(p[1])); };
    const yrs = (tparse(ds[ds.length - 1]) - tparse(ds[0])) / 864e5 / 365.25, cagr = v => (Math.pow(v / 100, 1 / yrs) - 1) * 100;
    const MAIN = [['^GSPC', 'S&P 500', '#2F6BFF'], ['^IXIC', 'Nasdaq Composite', '#7C4DFF'], ['^DJI', 'Dow Jones', '#0B1B3F'], ['RSP', 'S&P 500 Equal Weight', '#00B86B'], ['IWM', 'Russell 2000', '#FF8A00']];
    g.push(card('What $100 Invested in January 2000 Is Worth Now', 'each line starts at $100; price only, excluding dividends; quarterly', lineChart(MAIN.filter(m => SS[m[0]]).map(m => ({ n: m[1], c: m[2], pts: pts(m[0]) })), { refs: [{ y: 100, l: 'Starting $100' }], f: v => '$' + Math.round(v).toLocaleString('en-US'), label: 'Value of $100 since 2000' })));
    const lv = k => { const p = pts(k); return p.length ? p[p.length - 1][1] : null; };
    g.push(card('Scoreboard', `${yrs.toFixed(1)} years`, `<div class="tbl-wrap" style="max-height:none;border:0"><table class="tw"><thead><tr><th>Index</th><th class="num">$100 became</th><th class="num">Total change</th><th class="num">Per year</th></tr></thead><tbody>${MAIN.filter(m => SS[m[0]]).map(m => { const v = lv(m[0]); return `<tr><td><b>${m[1]}</b>${SS[m[0]][0] > '2000-02' ? ` <span class="muted">from ${esc(SS[m[0]][0].slice(0, 7))}</span>` : ''}</td><td class="num"><b>$${Math.round(v).toLocaleString('en-US')}</b></td><td class="num ${cls(v - 100)}">${sg(v - 100, 0)}</td><td class="num ${cls(cagr(v))}">${sg(cagr(v))}</td></tr>`; }).join('')}</tbody></table></div>`));
    const SEC = { XLK: 'Technology', XLF: 'Financials', XLV: 'Health Care', XLE: 'Energy', XLI: 'Industrials', XLY: 'Consumer Discretionary', XLP: 'Consumer Staples', XLU: 'Utilities', XLB: 'Materials', XLRE: 'Real Estate', XLC: 'Communication Services' };
    g.push(card('Sector Leaderboard', 'total price change since 2000 (or since launch)', bars(Object.keys(SEC).filter(k => SS[k]).map(k => [SEC[k] + (SS[k][0] > '2001' ? ' (since ' + SS[k][0].slice(0, 4) + ')' : ''), lv(k) - 100]).sort((a, b) => b[1] - a[1]), { fmt: v => sg(v, 0) })));
    const Y = MK.yr || {}, years = Object.keys(Y['^GSPC'] || {}).sort().reverse(), NM = [['^GSPC', 'S&P 500'], ['^IXIC', 'Nasdaq'], ['^DJI', 'Dow'], ['IWM', 'Russell 2000']];
    g.push(card('Calendar-Year Returns', 'price only', `<div class="tbl-wrap"><table class="tw"><thead><tr><th>Year</th>${NM.map(n => `<th class="num">${n[1]}</th>`).join('')}</tr></thead><tbody>${years.map(y => `<tr><td><b>${y}${y === TW.asof.slice(0, 4) ? ' YTD' : ''}</b></td>${NM.map(n => { const v = (Y[n[0]] || {})[y]; return `<td class="num" style="background:${heat(v / 2)}"><b class="${cls(v)}">${sg(v)}</b></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`));
  }
  if (sub === 'ownership') {
    const tbl = (rows, tab) => `<div class="mlist">${rows.map(([s, val, subt]) => `<a href="#/stock/${s.t}${tab ? '/' + tab : ''}">${logo(s)}<div class="nm"><b>${esc(s.t)}</b><span>${esc(subt || s.n)}</span></div><span class="val">${val}</span></a>`).join('') || '<p class="muted">None right now.</p>'}</div>`;
    const sh = ALL.filter(a => a[1].sh).sort((a, b) => b[1].sh.p - a[1].sh.p).slice(0, 12).map(a => [a[0], `<b class="dn">${pc(a[1].sh.p, 1)}</b>`, `${num(a[1].sh.d)} days to cover`]);
    const run = ALL.filter(a => a[1].rw && a[1].rw.p !== 1 && nz(a[1].rw.m) && a[1].rw.m < 120).sort((a, b) => a[1].rw.m - b[1].rw.m).slice(0, 12).map(a => [a[0], `<b class="${a[1].rw.m < 12 ? 'dn' : ''}">${Math.round(a[1].rw.m)} mo</b>`, `burns ${money(a[1].rw.burn)} a quarter`]);
    const inst = ALL.filter(a => a[1].h).sort((a, b) => b[1].h.p - a[1].h.p).slice(0, 12).map(a => [a[0], `<b>${a[1].h.p > 100 ? '100%+' : pc(a[1].h.p, 0)}</b>`, a[1].h.p > 100 ? 'reported ' + pc(a[1].h.p, 0) + ' (see stock page)' : 'held by institutions']);
    const rs = ALL.filter(a => a[1].rs && nz(a[1].rs.q[1])).sort((a, b) => b[1].rs.q[1] - a[1].rs.q[1]).slice(0, 12).map(a => [a[0], `<b class="up">${sg(a[1].rs.q[1], 0)}</b>`, 'vs Nasdaq, 3 months']);
    /* Insider tables by dollars, by number of insiders and by number of trades, last 12 months (Zev, Dec 4, 2026). Rows: TW.X[t].i[7] = every informative buy, i[8] = every informative sale [name, role, side, $M, date]. */
    const cut = new Date(Date.parse((TW.asof || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z') - 365 * 864e5).toISOString().slice(0, 10);
    const IN = S.map(s => { const I = ((TW.X || {})[s.t] || {}).i; if (!I) return null; const b = (I[7] || []).filter(r => (r[4] || '') >= cut), sl = I[8] ? I[8].filter(r => (r[4] || '') >= cut) : null;
      const agg = R => R ? { usd: R.reduce((x, r) => x + (+r[3] || 0), 0), n: R.length, ppl: new Set(R.map(r => String(r[0] || '').toLowerCase())).size } : null; return { s, b: agg(b), sl: agg(sl) }; }).filter(Boolean);
    const lbl = (o, w) => `${money(o.usd)} · ${o.ppl} insider${o.ppl === 1 ? '' : 's'} · ${o.n} ${w}${o.n === 1 ? '' : 's'}`;
    const top = (side, key, cl, w) => IN.filter(x => x[side] && x[side].n > 0).sort((a, b) => b[side][key] - a[side][key] || b[side].usd - a[side].usd).slice(0, 12)
      .map(x => [x.s, `<b class="${cl}">${key === 'usd' ? money(x[side].usd) : key === 'ppl' ? x[side].ppl + ' insider' + (x[side].ppl === 1 ? '' : 's') : x[side].n + ' ' + w + (x[side].n === 1 ? '' : 's')}</b>`, lbl(x[side], w)]);
    const sellReady = IN.some(x => x.sl);
    const wait = '<p class="muted" style="font-size:13px">Fills in with tonight\'s data refresh.</p>';
    const per = 'last 12 months · informative open-market trades only';
    g.push(`<p class="muted" style="margin:0 0 -6px;font-size:13px">Insider trades: the last 12 months (since ${dfmt(cut)}). Informative trades only (no scheduled 10b5-1 sales, option exercises, grants or tax sales). Dollar size alone favors big companies: a $1M buy at a small company can matter more than $100M at a giant, so also compare how many insiders are buying and how often.</p>`);
    g.push(`<div class="grid g3">${card('Insider Buying: Most Dollars', per, tbl(top('b', 'usd', 'up', 'buy'), 'insiders'))}${card('Insider Buying: Most Insiders', 'different people buying · ' + per, tbl(top('b', 'ppl', 'up', 'buy'), 'insiders'))}${card('Insider Buying: Most Purchases', 'number of buy trades · ' + per, tbl(top('b', 'n', 'up', 'buy'), 'insiders'))}</div>`);
    g.push(`<div class="grid g3">${card('Insider Selling: Most Dollars', per, sellReady ? tbl(top('sl', 'usd', 'dn', 'sale'), 'insiders') : tbl(ALL.filter(a => a[1].i && a[1].i.sv > 0).sort((a, b) => (b[1].i.sv || 0) - (a[1].i.sv || 0)).slice(0, 12).map(a => [a[0], `<b class="dn">${money(a[1].i.sv)}</b>`, `${a[1].i.s} sale${a[1].i.s > 1 ? 's' : ''}`]), 'insiders'))}${card('Insider Selling: Most Insiders', 'different people selling · ' + per, sellReady ? tbl(top('sl', 'ppl', 'dn', 'sale'), 'insiders') : wait)}${card('Insider Selling: Most Sales', 'number of sell trades · ' + per, sellReady ? tbl(top('sl', 'n', 'dn', 'sale'), 'insiders') : wait)}</div>`);
    g.push(`<div class="grid g2">${card('Most Shorted', '% of float', tbl(sh))}${card('Strongest vs Nasdaq', 'relative strength', tbl(rs))}</div>`);
    g.push(`<div class="grid g2">${card('Shortest Cash Runway', 'cash-burning companies', tbl(run))}${card('Most Institutional', 'ownership', tbl(inst))}</div>`);  }
  return g.join('');
}
function patchMarkets(sub) {
  const ph = $('.page-h .wrap'); if (!ph) return; sub = sub || '';
  if (!$('.subnav', ph)) ph.insertAdjacentHTML('beforeend', `<nav class="subnav">${MT.map(([k, n]) => `<a href="#/markets${k ? '/' + k : ''}" data-k="${k}">${n}</a>`).join('')}</nav>`);
  $$('.subnav a', ph).forEach(a => a.classList.toggle('on', a.dataset.k === sub));
  if (sub && MH[sub]) { $('h1', ph).textContent = MH[sub][0]; $('p', ph).textContent = MH[sub][1] + dfmt(MK.asof || TW.asof) + '.';
    const sec = $('#app > section.sec'); if (sec) sec.outerHTML = `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${mkPage(sub)}</div></section>`;
    document.title = MH[sub][0] + ' — Tickerwise'; }
  const on = $('.subnav a.on', ph); if (on && on.scrollIntoView && innerWidth < 700) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* ---------- home: market pulse strip ---------- */
function patchHome() {
  if ($('#x-pulse') || !MK.fg) return; const hero = $('#app > section'); if (!hero) return;
  const R = MK.rg && MK.rg.h ? MK.rg.h[MK.rg.h.length - 1][1] : null, F = MK.fg;
  const it = (href, lbl, val, sub, col) => `<a class="card" href="${href}" style="display:block"><span class="muted" style="font-size:12.5px;font-weight:600">${lbl}</span><div style="font:700 26px 'Space Grotesk';color:${col || '#0B1B3F'};margin:4px 0">${val}</div><span class="muted" style="font-size:12.5px">${sub}</span></a>`;
  hero.insertAdjacentHTML('afterend', `<section class="sec" id="x-pulse" style="padding:22px 0 0"><div class="wrap"><div class="sec-h"><div><h2>Market Pulse</h2><p>Mood, rates and health of the market today. <a href="#/markets/sentiment">Explore all market dashboards →</a></p></div></div><div class="grid g4">
    ${it('#/markets/sentiment', 'Fear & Greed', F.s, title(F.r), fgCol(F.s))}${it('#/markets/rates', '10-year Treasury', nz(fl('DGS10')) ? fl('DGS10').toFixed(2) + '%' : '—', 'Fed funds ' + (nz(fl('DFF')) ? fl('DFF').toFixed(2) + '%' : '—'))}
    ${it('#/markets/regime', 'Market Health', nz(R) ? R + '/100' : '—', 'Core-5 regime score', R >= 60 ? '#00B86B' : R >= 40 ? '#FF8A00' : '#F0324F')}${it('#/markets/valuation', 'S&P 500 Forward P/E', MK.val && MK.val.cur ? num(MK.val.cur.sp500.forward, 1) + 'x' : '—', 'CAPE ' + (MK.val ? num(MK.val.cape[MK.val.cape.length - 1][1], 1) + 'x' : '—'))}</div></div></section>`);
}

/* ---------- router hook (runs after the base router) ---------- */
function post() {
  const h = location.hash.replace(/^#\/?/, '').split('#')[0], p = h.split('/'), r = p[0] || 'home';
  try { if (r === 'stock') patchStock(decodeURIComponent(p[1] || '').toUpperCase(), p[2]); else if (r === 'markets') patchMarkets(p[1]); else if (r === 'home' || r === '') patchHome(); } catch (e) { if (window.console) console.error(e); }
}
window.addEventListener('hashchange', post);
post();
})();