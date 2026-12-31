/* Tickerwise app32 (Dec 3, 2026): My Portfolio insights — the scorecard and analytics around app31's portfolio.
   Top: Portfolio Scorecard (Tickerwise Score, Zacks Rank + Style Scores, TipRanks Smart Score [preview only: SHOW_PAID],
   Concentration Risk Score, investor personality). Below the holdings: factor speedometers (momentum, value, growth,
   profitability, balance sheet, earnings), Earnings Scorecard (last 8 EPS and revenue beats), Smart Money (famous
   investors, institutions, insiders, Congress), analyst view, risk-factor exposure, volatility and drawdown, pies
   (your sectors vs a suggested S&P 500 mix, countries, company size, stocks vs funds), seasonality, valuation vs the
   S&P 500, the next 30 days of earnings, and the famous investor you most resemble. Every number is value-weighted
   across the holdings Tickerwise covers. Hooks into app31 through window.__mpAfter. */
(function () {
if (window.TWMP2) return; window.TWMP2 = 1;
const SHOW_PAID = false /* Zev, December 30th, 2026: gone for everyone */; /* Zacks + TipRanks scores: owner only since December 30th, 2026 (app113, own.bin) */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { S, BY, esc, nz } = X, TW = window.TW || {}, NX = TW.NX || {}; if (!S || !esc) return;
const PX = {}, ser = t => PX[t] || (PX[t] = (X.pxSeries ? X.pxSeries(t) || [] : []).filter(p => nz(p.c) && p.c > 0));
const pct = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const f1 = (v, d = 1) => v == null || !isFinite(v) ? '—' : (+v).toFixed(d);
const cl = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
const dnum = s => Math.floor(Date.parse(s + 'T00:00:00Z') / 864e5), tday = Math.floor(Date.now() / 864e5);
const erF = s => window.erFmt ? window.erFmt(s) : s;
const card = (t, s, inner, id) => `<div class="card"${id ? ` id="${id}"` : ''}><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/* GICS sectors (Tickerwise's own sector names are themes, so each stock is mapped to the standard 11; funds by what they hold) */
const G = { IT: 'Information Technology', FIN: 'Financials', CS: 'Communication Services', CD: 'Consumer Discretionary', HC: 'Health Care', IND: 'Industrials', ST: 'Consumer Staples', EN: 'Energy', UT: 'Utilities', MAT: 'Materials', RE: 'Real Estate', BRD: 'Broad Market Funds', GOLD: 'Gold', CRY: 'Crypto' };
const SECT = {}; const add = (k, l) => l.split(' ').forEach(t => SECT[t] = G[k]);
add('IT', 'AAOI ALAB AMD AXTI CBRS CIEN COHR CRDO FN GLW INTC LITE MRVL MTSI MU MXL NVDA NVTS VIAV ANET DELL SMCI CRM CRWD DDOG MDB MNDY MSFT NOW PANW PLTR S SNOW ORCL IBM CGNX TER SOUN ONDS VSAT SHOP FICO APLD IREN NBIS CRWV INFQ IONQ QBTS QUBT RGTI VICR ANT TTD SMH IGV CIBR DRAM EUV HBMX');
add('CS', 'GOOGL META NFLX RDDT ASTS'); add('CD', 'AMZN TSLA BZUN NIO XPEV SCI'); add('ST', 'COST DLTR KO PG WMT XLP');
add('FIN', 'AXP BAC BRK-B GS HOOD IBKR JPM MA MS RKT SCHW SOFI V BMNR'); add('HC', 'BSX ISRG JNJ LLY UNH XLV');
add('IND', 'ACHR AVAV BA BETA BKSY DPRO ESLT FLY GD JOBY KRMN KTOS LHX LMT LUNR MNTS NOC PL RCAT RDW RKLB RTX SATL VOYG SPCX CAT MTZ NVT QXO ROK SERV SYM WM VRT PWR GEV FTAI BE FCEL PLUG AMPX SMR ITA UFO NASA IVEP');
add('EN', 'CVX XOM CCJ UUUU XLE'); add('UT', 'CEG VST OKLO XLU NLR'); add('MAT', 'FCX MP USAR VMC GDX'); add('BRD', 'SPY TQQQ VTV VYM SCHD LVHD SPLV USMV'); add('GOLD', 'IAU'); add('CRY', 'BITX');
const secOf = t => SECT[t] || ({ Semiconductors: G.IT, 'Software & Internet': G.IT, 'AI Infrastructure': G.IT, Quantum: G.IT, Financials: G.FIN, Healthcare: G.HC, Industrials: G.IND, 'Space & Defense': G.IND, 'Energy & Power': G.EN, Consumer: G.ST, Materials: G.MAT, 'Real Estate': G.RE, 'Media & Telecom': G.CS, 'Tech Hardware': G.IT, 'ETFs & Funds': G.BRD, Diversified: G.BRD })[(BY[t] || {}).sec] || 'Other';
/* S&P 500 sector weights (approximate, 2026; westmountfundamentals.com) — the "suggested" mix */
const SPX = [[G.IT, 31.96], [G.FIN, 12.48], [G.CS, 11.39], [G.CD, 10.47], [G.HC, 9.33], [G.IND, 8.74], [G.ST, 5.91], [G.EN, 3.49], [G.UT, 2.42], [G.MAT, 1.92], [G.RE, 1.88]];
/* Company home country (headquarters); funds are "Funds (Multi-Country)" */
const CTRY = { NIO: 'China', XPEV: 'China', BZUN: 'China', ESLT: 'Israel', MNDY: 'Israel', SHOP: 'Canada', CCJ: 'Canada', NBIS: 'Netherlands', IREN: 'Australia', FN: 'Thailand', SATL: 'Uruguay' };
const isFund = t => ((NX.SEA || {})[t] || [])[1] === 'ETF';
const ctryOf = t => isFund(t) ? 'Funds (Multi-Country)' : CTRY[t] || 'United States';
const FLAG = { 'United States': '🇺🇸', China: '🇨🇳', Israel: '🇮🇱', Canada: '🇨🇦', Netherlands: '🇳🇱', Australia: '🇦🇺', Thailand: '🇹🇭', Uruguay: '🇺🇾', 'Funds (Multi-Country)': '🌐' };
const PAL = ['#2F6FDE', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#F97316', '#64748B', '#0EA5E9', '#A855F7', '#14B8A6', '#EAB308'];
const RISKN = { china: 'China', tariffs: 'Tariffs & Trade', ai: 'AI Spending Slowdown', rates_high: 'Higher Interest Rates', rates_low: 'Falling Interest Rates', rare: 'Rare Earths & Supply', comp: 'Competition', policy: 'Government & Policy', recession: 'Recession', funding: 'Needs Funding', concentration: 'Customer Concentration', valuation: 'High Valuation' };

/* ---------- helpers: weights and weighted averages ---------- */
function holdingsW(R) { const H = R.open.filter(h => h.val != null && h.val > 0), T = H.reduce((a, h) => a + h.val, 0); return H.map(h => ({ t: h.t, w: h.val / T, h, s: BY[h.t] || {} })); }
function wav(W, f) { let w = 0, s = 0; W.forEach(x => { const v = f(x); if (v != null && isFinite(v)) { w += x.w; s += x.w * v; } }); return w > 0 ? { v: s / w, cov: w } : { v: null, cov: 0 }; }
const avgAll = f => { const L = S.map(s => f({ t: s.t, s, w: 1 })).filter(v => v != null && isFinite(v)); return L.length ? L.reduce((a, b) => a + b, 0) / L.length : null; };
const pctRank = (v, f) => { const L = S.map(s => f({ t: s.t, s })).filter(x => x != null && isFinite(x)); if (v == null || !L.length) return null; return L.filter(x => x < v).length / L.length * 100; };
const Fv = (t, k) => { const r = ((TW.F || {})[t] || {})[k]; return r && r[0] != null && r[0] !== '' && !isNaN(+r[0]) ? +r[0] : null; };
const LET = { A: 5, B: 4, C: 3, D: 2, F: 1 }, letOf = v => v == null ? '—' : v >= 4.5 ? 'A' : v >= 3.5 ? 'B' : v >= 2.5 ? 'C' : v >= 1.5 ? 'D' : 'F';

/* ---------- visuals ---------- */
function gauge(val, label, sub, opt = {}) { const v = val == null ? null : clamp(val), r = 64, cx = 80, cy = 78;
  const pt = a => [cx + r * Math.cos(Math.PI * (1 - a)), cy - r * Math.sin(Math.PI * (1 - a))];
  const seg = (a0, a1, c) => { const [x0, y0] = pt(a0), [x1, y1] = pt(a1); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${c}" stroke-width="14" fill="none"/>`; };
  const cols = opt.rev ? ['#10B981', '#84CC16', '#F59E0B', '#F97316', '#EF4444'] : ['#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981'];
  const arcs = cols.map((c, i) => seg(i / 5 + 0.004, (i + 1) / 5 - 0.004, c)).join('');
  const nd = v == null ? '' : (() => { const [x, y] = pt(v / 100); return `<line x1="${cx}" y1="${cy}" x2="${(cx + (x - cx) * .82).toFixed(1)}" y2="${(cy + (y - cy) * .82).toFixed(1)}" stroke="#0B1B3F" stroke-width="3.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="#0B1B3F"/>`; })();
  return `<div class="mi-g"><svg viewBox="0 0 160 92" width="100%" role="img" aria-label="${esc(label)} ${v == null ? 'not available' : Math.round(v)}">${arcs}${nd}</svg><b>${opt.big || (v == null ? '—' : Math.round(v))}</b><span>${label}</span><small>${sub || ''}</small></div>`; }
function pie(rows, title, note) { const T = rows.reduce((a, r) => a + r[1], 0) || 1; let a0 = -Math.PI / 2; const R = 70, r0 = 42, C = 80;
  const arcs = rows.map(([k, v], i) => { const a1 = a0 + v / T * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, p = (a, rr) => [C + rr * Math.cos(a), C + rr * Math.sin(a)];
    const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [x2, y2] = p(a1, r0), [x3, y3] = p(a0, r0); const col = PAL[i % PAL.length];
    const d = v / T > 0.9999 ? `<circle cx="${C}" cy="${C}" r="${(R + r0) / 2}" stroke="${col}" stroke-width="${R - r0}" fill="none"/>` : `<path d="M${x0} ${y0}A${R} ${R} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${big} 0 ${x3} ${y3}Z" fill="${col}"><title>${esc(k)} ${(v / T * 100).toFixed(1)}%</title></path>`; a0 = a1; return d; }).join('');
  return `<div class="mi-pie"><h4>${title}</h4><div class="mi-pw"><svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="${esc(title)}">${arcs}</svg><ul>${rows.map(([k, v], i) => `<li><i style="background:${PAL[i % PAL.length]}"></i><span>${esc(k)}</span><b>${(v / T * 100).toFixed(1)}%</b></li>`).join('')}</ul></div>${note ? `<p class="mp-note">${note}</p>` : ''}</div>`; }
const bars = (L, fmt = v => v.toFixed(1) + '%', max) => { const M = max || Math.max(...L.map(x => x[1]), 1); return `<div class="mp-al">${L.map(([k, v, c]) => `<div><span>${k}</span><i style="width:${Math.max(2, v / M * 100)}%;${c ? 'background:' + c : ''}"></i><em>${fmt(v)}</em></div>`).join('')}</div>`; };
const stat = (k, v, s, c) => `<div><span>${k}</span><b class="${c || ''}">${v}</b><small>${s || ''}</small></div>`;

/* ---------- metrics ---------- */
function returnsOf(t, days) { const z = ser(t).filter(p => p.d > tday - days - 400 && !p.wk); const o = {}; for (let i = 1; i < z.length; i++) o[z[i].d] = z[i].c / z[i - 1].c - 1; return o; }
function riskStats(W) { const days = 365, spy = returnsOf('SPY', days), R = W.map(x => ({ w: x.w, r: returnsOf(x.t, days) })), D = Object.keys(spy).map(Number).filter(d => d > tday - days).sort((a, b) => a - b);
  const pr = D.map(d => { let s = 0, w = 0; R.forEach(x => { const v = x.r[d]; if (v != null) { s += x.w * v; w += x.w; } }); return w > .5 ? s / w : null; }), ok = D.map((d, i) => [pr[i], spy[d]]).filter(x => x[0] != null && x[1] != null);
  if (ok.length < 60) return null; const mean = a => a.reduce((x, y) => x + y, 0) / a.length, P = ok.map(x => x[0]), M = ok.map(x => x[1]), mp = mean(P), mm = mean(M);
  const cov = mean(ok.map(x => (x[0] - mp) * (x[1] - mm))), vm = mean(M.map(x => (x - mm) ** 2)), vp = mean(P.map(x => (x - mp) ** 2));
  let eq = 1, peak = 1, dd = 0, se = 1, speak = 1, sdd = 0; ok.forEach(([p, m]) => { eq *= 1 + p; peak = Math.max(peak, eq); dd = Math.min(dd, eq / peak - 1); se *= 1 + m; speak = Math.max(speak, se); sdd = Math.min(sdd, se / speak - 1); });
  const vol = Math.sqrt(vp * 252) * 100, svol = Math.sqrt(vm * 252) * 100, beta = cov / vm, ret = (eq - 1) * 100, sret = (se - 1) * 100;
  /* average pairwise correlation of the holdings (value-weighted) */
  let cs = 0, cw = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = [], b = []; D.forEach(d => { const x = R[i].r[d], y = R[j].r[d]; if (x != null && y != null) { a.push(x); b.push(y); } }); if (a.length < 60) continue;
    const ma = mean(a), mb = mean(b), c = mean(a.map((x, k) => (x - ma) * (b[k] - mb))) / Math.sqrt(mean(a.map(x => (x - ma) ** 2)) * mean(b.map(x => (x - mb) ** 2))); const w = R[i].w * R[j].w; cs += c * w; cw += w; }
  return { vol, svol, beta, dd: dd * 100, sdd: sdd * 100, ret, sret, sharpe: vol ? (ret - 4) / vol : null, corr: cw ? cs / cw : null, n: ok.length }; }
/* Concentration Risk Score v2 (Zev, Dec 7, 2026: "I have a much higher concentration risk"): stricter scales, a top-5 share, and funds by what they hold
   (TQQQ = 3x the Nasdaq-100, counted as Technology; broad-market funds don't count toward the largest sector). */
const LEV = { TQQQ: 3, BITX: 2 }, SEC_AS = { TQQQ: G.IT };
function concentration(W, rs) { const ws = W.map(x => x.w * 100).sort((a, b) => b - a), effN = 1 / W.reduce((a, x) => a + x.w * x.w, 0), top = ws[0] || 0, top5 = ws.slice(0, 5).reduce((a, b) => a + b, 0);
  const sec = {}; let ex = 0; W.forEach(x => { const k = SEC_AS[x.t] || secOf(x.t), e = x.w * (LEV[x.t] || 1); ex += e; sec[k] = (sec[k] || 0) + e; });
  Object.keys(sec).forEach(k => { sec[k] = sec[k] / ex * 100; }); const cand = Object.keys(sec).filter(k => k !== G.BRD); const maxSecK = cand.sort((p, q) => sec[q] - sec[p])[0] || Object.keys(sec)[0], maxSec = sec[maxSecK] || 0;
  const a = clamp((top - 5) / 20 * 100), t5 = clamp((top5 - 25) / 50 * 100), b = clamp((30 - Math.min(Math.max(effN, 5), 30)) / 25 * 100), c = clamp((maxSec - 25) / 45 * 100), d = rs && rs.corr != null ? clamp((rs.corr - 0.2) / 0.6 * 100) : 50;
  const score = Math.round(0.25 * a + 0.2 * t5 + 0.2 * b + 0.2 * c + 0.15 * d); return { score, effN, top, top5, maxSec, maxSecK, corr: rs && rs.corr, parts: [a, b, c, d, t5], lab: score < 30 ? 'Low' : score < 60 ? 'Moderate' : 'High' }; }

/* ---------- render ---------- */
function render(st, P, R, wl) { /* wl = My Watchlist (app80): every stock counted equally, returns the two blocks instead of drawing them */
  const W = holdingsW(R); if (!wl) $$('.mi-sec').forEach(e => e.remove()); if (!W.length) return;
  const kp = $('.mp-k'), app = $('#app'); if (!wl && (!kp || !app)) return;
  const ws = wav(W, x => x.s.ws), zr = { v: null }, sm = { v: null }, rs = riskStats(W), cc = concentration(W, rs);
  const zs = k => wav(W, x => LET[((TW.ZS || {})[x.t] || {})[k]]), PIL = k => wav(W, x => (x.s.P || {})[k]);
  const zLab = v => v == null ? '—' : v <= 1.5 ? 'Strong Buy' : v <= 2.5 ? 'Buy' : v <= 3.5 ? 'Hold' : v <= 4.5 ? 'Sell' : 'Strong Sell';
  const smLab = v => v == null ? '—' : v >= 8 ? 'Outperform' : v >= 4 ? 'Neutral' : 'Underperform';
  const zTop = 0;
  const beta = rs ? rs.beta : wav(W, x => x.s.beta).v, gr = (PIL('g').v || 50), vl = (zs('v').v != null ? (zs('v').v - 1) / 4 * 100 : 50);
  const persona = beta > 1.4 && gr > 65 ? ['🚀', 'Aggressive Growth', 'High-growth, high-swing stocks: big upside, bigger drops.'] : beta > 1.15 ? ['⚡', 'Growth Seeker', 'Growth-tilted and more volatile than the market.'] : vl > 65 && beta < 1 ? ['🏛️', 'Value Investor', 'Cheaper, steadier companies.'] : beta < 0.85 ? ['🛡️', 'Defensive', 'Steadier than the market: smaller swings both ways.'] : ['⚖️', 'Balanced', 'Close to the market in both risk and style.'];
  const pctl = v => v == null ? '' : `better than ${Math.round(v)}% of the stocks we cover`;
  /* 1. Scorecard on top */
  const top = document.createElement('div'); top.className = 'mi-sec'; top.innerHTML = card('Portfolio Scorecard', 'value-weighted across your holdings', `
    <div class="mi-gg">${gauge(ws.v != null ? (ws.v - 1) / 9 * 100 : null, 'Tickerwise Score', ws.v != null ? pctl(pctRank(ws.v, x => x.s.ws)) : 'no covered holdings', { big: ws.v != null ? ws.v.toFixed(1) + '/10' : '—' })}
      ${wl ? '' : gauge(cc.score, 'Concentration Risk', cc.lab + ' risk · lower is safer', { rev: 1, big: cc.score + '/100' })}</div>
    
    ${(() => { const G = i => { let sw = 0, sp = 0; W.forEach(x => { const g = ((((window.TW || {}).X || {})[x.t] || {}).gr || [])[i]; if (g) { sw += x.w; sp += x.w * 'FDCBA'.indexOf(g); } }); if (!sw) return null; const p = sp / sw; return p >= 3.5 ? 'A' : p >= 2.5 ? 'B' : p >= 1.5 ? 'C' : p >= 0.5 ? 'D' : 'F'; };
      const L = [['Value', 0], ['Growth', 1], ['Momentum', 2], ['Quality', 3], ['Calm', 4], ['Goodwill', 5], ['Debt & Cash', 6]].map(([n, i]) => [n, G(i)]).filter(x => x[1]);
      return L.length ? `<div class="mi-z"><span>Tickerwise Grades <a href="#/how-we-score" style="font-weight:600">(how)</a></span>${L.map(([n, g]) => `<b class="mi-l mi-l${g}">${n} ${g}</b>`).join('')}</div>` : ''; })()}
    <div class="mi-per"><span class="mi-pe">${persona[0]}</span><div><b>Your style: ${persona[1]}</b><span>${persona[2]} Beta ${f1(beta, 2)} (the market = 1.00).</span></div></div>
    ${wl ? '' : `<details class="mi-d"><summary>How the Concentration Risk Score works</summary><p>0–100, higher = more concentrated. It blends five parts, each 0–100: your largest position (${cc.top.toFixed(0)}% → ${Math.round(cc.parts[0])}; 5% scores 0, 25%+ scores 100), your 5 largest positions together (${cc.top5.toFixed(0)}% → ${Math.round(cc.parts[4])}; 25% scores 0, 75%+ scores 100), how many stocks you effectively own (${cc.effN.toFixed(1)} equal-sized positions → ${Math.round(cc.parts[1])}; 30+ scores 0, 5 or fewer scores 100), your largest sector by exposure (${esc(cc.maxSecK)} ${cc.maxSec.toFixed(0)}% → ${Math.round(cc.parts[2])}; 25% scores 0, 70%+ scores 100; TQQQ counts 3x as Technology, broad-market funds are left out) and how closely your stocks move together (average correlation ${cc.corr != null ? cc.corr.toFixed(2) : '—'} → ${Math.round(cc.parts[3])}). Weights 25/20/20/20/15. Under 30 is low, 30–59 moderate, 60+ high.</p></details>`}
    ${W.length < R.open.length ? `<p class="mp-note">${R.open.length - W.length} holding(s) without a live price are left out of these scores.</p>` : ''}`);
  if (!wl) kp.after(top);
  /* 2. Insights below the allocation */
  const anchor = $('#mp-bench') ? $('#mp-bench').closest('.mp-2') : null; if (!wl && !anchor) return;
  const E = { eps: wav(W, x => (x.s.earn || {}).l8), rev: wav(W, x => (x.s.earn || {}).rl8), eps4: wav(W, x => (x.s.earn || {}).l4), sig: wav(W, x => ((x.s.earn || {}).x || {}).s), str: wav(W, x => (x.s.earn || {}).streak) };
  const beatBoth = W.filter(x => /both/i.test((x.s.earn || {}).div || '')).reduce((a, x) => a + x.w, 0) * 100, guideUp = W.filter(x => /above|raise/i.test(((x.s.earn || {}).x || {}).gd || '')).reduce((a, x) => a + x.w, 0) * 100;
  const SI = x => ((NX.SI || {})[x.t] || [])[0], siW = wav(W, x => SI(x) != null ? SI(x) : 0), siAll = avgAll(x => SI(x) != null ? SI(x) : 0), siAny = W.filter(x => SI(x) > 0).reduce((a, x) => a + x.w, 0) * 100;
  const siP = pctRank(siW.v, x => SI(x) != null ? SI(x) : 0), inst = wav(W, x => (((TW.X || {})[x.t] || {}).h || [])[0]), instAll = avgAll(x => (((TW.X || {})[x.t] || {}).h || [])[0]);
  const since = tday - 182; let ib = 0, isl = 0, cb = 0, cs = 0; W.forEach(x => { const I = (((TW.X || {})[x.t] || {}).i || [])[5] || []; I.forEach(r => { if (dnum(r[4]) >= since) { if (r[2] === 'B') ib++; else isl++; } });
    const C = (((NX.CG || {})[x.t]) || [])[2] || []; C.forEach(r => { if (dnum(r[5]) >= since) { if (r[0] === 'P') cb++; else cs++; } }); });
  const shortI = wav(W, x => ((((TW.X || {})[x.t] || {}).sh) || [])[0]), up = wav(W, x => { const A = (TW.AN || {})[x.t]; return A && nz(A[0]) && x.h.px ? (A[0] / x.h.px - 1) * 100 : null; });
  const cons = [0, 0, 0]; { let w = 0; W.forEach(x => { const r = window.TWRAT && window.TWRAT(x.t); if (!r) return; w += x.w; [0, 1, 2].forEach(i => { cons[i] += x.w * r[i] / r[3]; }); }); [0, 1, 2].forEach(i => { cons[i] = w ? cons[i] / w * 100 : null; }); }
  const risk = Object.keys(RISKN).map(k => [RISKN[k], wav(W, x => (((x.s.risk || {}).r || {})[k] || {}).e).v]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
  const mo = new Date().getMonth(), nm = (mo + 1) % 12, MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const seaA = wav(W, x => ((((NX.SEA || {})[x.t] || [])[3] || [])[nm] || [])[0]), seaW = wav(W, x => ((((NX.SEA || {})[x.t] || [])[3] || [])[nm] || [])[1]);
  const pe0 = (() => { let w = 0, s = 0; W.forEach(x => { const v = (x.s.val || {}).pe; if (v > 0 && v < 400) { w += x.w; s += x.w / v; } }); return s ? w / s : null; })();
  const fpe = (() => { let w = 0, s = 0; W.forEach(x => { const v = (x.s.val || {}).fpe; if (v > 0 && v < 400) { w += x.w; s += x.w / v; } }); return s ? w / s : null; })(), fpe2 = (() => { let w = 0, s = 0; W.forEach(x => { const v = (x.s.val || {}).fpe2; if (v > 0 && v < 400) { w += x.w; s += x.w / v; } }); return s ? w / s : null; })(), spe = (NX.SPE || {}).v, peg = wav(W, x => { const v = (x.s.val || {}).peg; return v > 0 && v < 20 ? v : null; });
  const revG = wav(W, x => x.s.rg), epsG = wav(W, x => Fv(x.t, 'EPS Growth')), gm = wav(W, x => (x.s.mg || {}).gross), nmg = wav(W, x => (x.s.mg || {}).net);
  const sec = {}; W.forEach(x => { const k = secOf(x.t); sec[k] = (sec[k] || 0) + x.w * 100; }); const secR = Object.entries(sec).sort((a, b) => b[1] - a[1]);
  const ctry = {}; W.forEach(x => { const k = ctryOf(x.t); ctry[k] = (ctry[k] || 0) + x.w * 100; }); const ctryR = Object.entries(ctry).sort((a, b) => b[1] - a[1]);
  const capB = x => { const m = Fv(x.t, 'Market Cap'); return isFund(x.t) ? 'Funds' : m == null ? 'Unknown' : m >= 200e9 ? 'Mega (over $200B)' : m >= 10e9 ? 'Large ($10B–200B)' : m >= 2e9 ? 'Mid ($2B–10B)' : 'Small (under $2B)'; };
  const cap = {}; W.forEach(x => { const k = capB(x); cap[k] = (cap[k] || 0) + x.w * 100; }); const capR = ['Mega (over $200B)', 'Large ($10B–200B)', 'Mid ($2B–10B)', 'Small (under $2B)', 'Funds', 'Unknown'].filter(k => cap[k]).map(k => [k, cap[k]]);
  const fundW = W.filter(x => isFund(x.t)).reduce((a, x) => a + x.w, 0) * 100;
  const gap = SPX.map(([k, v]) => [k, (sec[k] || 0) - v]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4);
  const er30 = W.map(x => ({ x, d: (x.s.earn || {}).next })).filter(o => /^\d{4}-\d\d-\d\d$/.test(o.d || '') && dnum(o.d) >= tday && dnum(o.d) - tday <= 30).sort((a, b) => a.d < b.d ? -1 : 1);
  const FI = window.TWFI, twin = FI && FI.INV ? FI.INV.map(m => { const H = {}; (m.H || []).forEach(h => H[h[0]] = h[2]); return { m, o: W.reduce((a, x) => a + Math.min(x.w * 100, H[x.t] || 0), 0), c: W.filter(x => H[x.t]).map(x => x.t) }; }).filter(o => o.o > 0).sort((a, b) => b.o - a.o).slice(0, 3) : [];
  const sec2 = document.createElement('div'); sec2.className = 'mi-sec'; sec2.style.cssText = 'display:flex;flex-direction:column;gap:18px';
  sec2.innerHTML = `
    ${card('Portfolio Factors', 'speedometers: 0 = weakest, 100 = strongest, value-weighted', `<div class="mi-gg mi-g6">${gauge(PIL('m').v, 'Momentum', 'price trend strength')}${gauge(zs('v').v != null ? (zs('v').v - 1) / 4 * 100 : (fpe && spe ? clamp(50 + (spe - fpe) / spe * 100) : null), 'Value', fpe ? 'forward P/E ' + fpe.toFixed(1) + ' vs S&P ' + (spe || '—') : '')}${gauge(PIL('g').v, 'Growth', 'revenue growth ' + pct(revG.v, 0))}${gauge(PIL('p').v, 'Profitability', 'net margin ' + f1(nmg.v, 0) + '%')}${gauge(PIL('b').v, 'Balance Sheet', 'debt and cash strength')}${gauge(PIL('e').v, 'Earnings', 'beats and trends')}</div>`)}
    <div class="mp-2">${card('Earnings Scorecard', 'how your companies report', `<div class="mp-k">${stat('EPS Beats, Last 8', f1(E.eps.v, 0) + '%', 'of quarters beat estimates', E.eps.v >= 75 ? 'up' : '')}${stat('Revenue Beats, Last 8', f1(E.rev.v, 0) + '%', 'of quarters beat estimates', E.rev.v >= 75 ? 'up' : '')}${stat('EPS Beats, Last 4', f1(E.eps4.v, 0) + '%', 'the last year')}${stat('Earnings Signal', f1(E.sig.v, 0) + '/100', 'Tickerwise earnings model')}${stat('Beat Both Last Quarter', beatBoth.toFixed(0) + '%', 'of your money (EPS and revenue)')}${stat('Raised or Beat Guidance', guideUp.toFixed(0) + '%', 'of your money')}</div><p class="mp-note">Average beat streak: ${f1(E.str.v, 1)} quarters in a row. The average stock we cover beats EPS ${f1(avgAll(x => (x.s.earn || {}).l8), 0)}% of the time.</p>`)}
      ${card('Smart Money', 'who else owns your stocks', `<div class="mp-k">${stat('Famous Investors Per Stock', f1(siW.v, 1), siP != null ? `more than ${Math.round(siP)}% of stocks we cover (avg ${f1(siAll, 1)})` : '', siW.v > siAll ? 'up' : '')}${stat('Held By Famous Investors', siAny.toFixed(0) + '%', 'of your money is in stocks at least one owns')}${stat('Institutional Ownership', f1(inst.v, 0) + '%', 'average stock we cover ' + f1(instAll, 0) + '%')}${stat('Insider Trades, 6 Months', ib + ' buys · ' + isl + ' sells', ib > isl ? 'insiders are net buyers' : isl > ib ? 'insiders are net sellers' : 'no clear direction', ib > isl ? 'up' : isl > ib ? 'dn' : '')}${stat('Congress Trades, 6 Months', cb + ' buys · ' + cs + ' sells', 'members of Congress, STOCK Act filings')}${stat('Short Interest', f1(shortI.v, 1) + '%', 'of shares sold short (value-weighted)', shortI.v > 10 ? 'dn' : '')}</div><p class="mp-note">Famous investors = the superinvestors and hedge-fund managers tracked through their official 13F filings. Insider trades are informative buys and sells only.</p>`)}</div>
    <div class="mp-2">${card('What Analysts Think', 'value-weighted', `<div class="mp-k" style="margin-bottom:18px">${stat('Upside To Analyst Targets', pct(up.v), 'average price target vs last close', cl(up.v))}${stat('Rated Buy', cons[0] == null ? '—' : cons[0].toFixed(0) + '%', 'of the analyst ratings from the last 12 months', '')}</div>${cons[0] == null ? '' : bars([['Say Buy', cons[0], '#059669'], ['Say Hold', cons[1], '#F28C28'], ['Say Sell', cons[2], '#DC2626']], v => v.toFixed(0) + '%', 100)}`)}
      ${card('Risk Exposure', 'how exposed your stocks are to 12 risks (1–10)', bars(risk.slice(0, 8).map(([k, v]) => [k, v, v >= 7 ? '#EF4444' : v >= 5 ? '#F59E0B' : '#10B981']), v => v.toFixed(1), 10) + `<p class="mp-note">Biggest exposures: ${risk.slice(0, 3).map(r => '<b>' + esc(r[0]) + '</b>').join(', ')}. From Tickerwise's risk review of each company.</p>`)}</div>
    ${rs ? card('Volatility And Drawdowns', 'your current mix over the last year vs the S&amp;P 500', `<div class="mp-k">${stat('1-Year Return (Current Mix)', pct(rs.ret), 'S&amp;P 500 ' + pct(rs.sret), cl(rs.ret - rs.sret))}${stat('Volatility', f1(rs.vol, 0) + '%', 'a year · S&amp;P 500 ' + f1(rs.svol, 0) + '%', rs.vol > rs.svol * 1.5 ? 'dn' : '')}${stat('Worst Drop', pct(rs.dd), 'peak to bottom · S&amp;P 500 ' + pct(rs.sdd), 'dn')}${stat('Beta', f1(rs.beta, 2), '1.00 moves with the market')}${stat('If The S&amp;P 500 Fell 20%', pct(-20 * rs.beta, 0), 'expected move for your mix', 'dn')}${stat('Return Per Unit Of Risk', f1(rs.sharpe, 2), 'Sharpe-style ratio (4% cash rate)')}${wl ? '' : stat('Effective Number Of Stocks', cc.effN.toFixed(1), 'equal-sized positions your mix behaves like')}${stat('Average Correlation', rs.corr != null ? rs.corr.toFixed(2) : '—', '1 = move together, 0 = independent')}</div><p class="mp-note">Based on today's holdings and weights applied to the last ${rs.n} trading days, so it shows how this mix behaves, not your actual past trades.</p>`) : ''}
    <div class="mp-2">${card('Your Sectors vs A Suggested Mix', 'standard GICS sectors', `<div class="mi-pp">${pie(secR, 'Your Portfolio')}${pie(SPX, 'Suggested: The S&amp;P 500 Mix')}</div><div class="mp-att" style="margin-top:10px">${gap.map(([k, d]) => `<div><span>${d > 0 ? '⬆️' : '⬇️'}</span><span><b>${esc(k)}</b>: ${Math.abs(d).toFixed(0)} points ${d > 0 ? 'more' : 'less'} than the S&amp;P 500 (${(sec[k] || 0).toFixed(0)}% vs ${SPX.find(x => x[0] === k)[1].toFixed(0)}%).</span></div>`).join('')}</div><p class="mp-note">The suggested mix is the S&amp;P 500's sector weights (approximate, 2026), a common starting point for a diversified stock portfolio, not personal advice. Funds are counted in the sector they focus on; broad funds are shown separately.</p>`)}
      ${card('Countries And Company Size', 'where your companies are based and how big they are', `<div class="mi-pp">${pie(ctryR, 'Countries', 'By headquarters, e.g. NIO counts as China.')}${pie(capR, 'Company Size', 'By market value. ' + (fundW ? fundW.toFixed(0) + '% of your money is in funds (ETFs).' : 'No funds (ETFs).'))}</div>`)}</div>
    <div class="mp-2">${card('Valuation And Growth', 'value-weighted vs the S&amp;P 500', `<div class="mp-k">${stat('P/E', pe0 ? pe0.toFixed(1) : '—', 'earnings of the last 4 quarters')}${stat('Forward P/E', fpe ? fpe.toFixed(1) : '—', 'S&amp;P 500 ' + (spe || '—') + (fpe && spe ? ' · ' + (fpe > spe ? 'pricier' : 'cheaper') + ' by ' + Math.abs((fpe / spe - 1) * 100).toFixed(0) + '%' : ''), fpe && spe ? (fpe > spe ? 'dn' : 'up') : '')}${stat('Forward P/E 2Y', fpe2 ? fpe2.toFixed(1) : '—', 'earnings 13 to 24 months out')}${stat('PEG Ratio', f1(peg.v, 2), 'under 1 = cheap for its growth')}${stat('Revenue Growth', pct(revG.v, 0), 'last year')}${stat('EPS Growth', pct(epsG.v, 0), 'expected')}${stat('Gross Margin', f1(gm.v, 0) + '%', '')}${stat('Net Margin', f1(nmg.v, 0) + '%', '')}</div>`)}
      ${card('Seasonality: ' + MN[nm], 'how your stocks did in ' + MN[nm] + ' in past years', `<div class="mp-k">${stat('Average ' + MN[nm] + ' Move', pct(seaA.v), 'value-weighted history', cl(seaA.v))}${stat('Up In ' + MN[nm], f1(seaW.v, 0) + '%', 'of past years')}</div><p class="mp-note">History, not a forecast. Based on up to 12 years per stock.</p>`)}</div>
    <div>${'' && card('Next 30 Days', er30.length + ' earnings report' + (er30.length === 1 ? '' : 's'), er30.length ? `<div class="mp-att">${er30.map(o => `<div><span>📅</span><span><b>${esc(o.x.t)}</b> reports ${esc(erF(o.d))} · ${(o.x.w * 100).toFixed(0)}% of your portfolio${((o.x.s.earn || {}).l8) != null ? ' · beats EPS ' + o.x.s.earn.l8 + '% of the time' : ''}</span></div>`).join('')}</div>` : '<p style="margin:0">None of your holdings report earnings in the next 30 days.</p>')}
      ${card('You Invest Most Like', 'overlap with famous investors\' 13F portfolios', twin.length ? `<div class="mp-att">${twin.map(o => `<div><span>🧠</span><span><a href="#/investors/${esc(o.m.id)}"><b>${esc(o.m.name)}</b></a> <small class="muted">${esc(o.m.firm || '')}</small>: ${o.o.toFixed(0)}% overlap (${esc(o.c.slice(0, 5).join(', '))})</span></div>`).join('')}</div>` : '<p style="margin:0">No overlap with the famous investors we track yet.</p>')}</div>`;
  if (wl) return [top.outerHTML, sec2.outerHTML]; anchor.after(sec2);
}

const css = document.createElement('style'); css.textContent = `
.mi-gg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.mi-g6{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
.mi-g{display:flex;flex-direction:column;align-items:center;text-align:center;background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:10px 10px 12px;min-width:0}
.mi-g svg{max-width:170px}.mi-g b{font:800 22px 'Space Grotesk',sans-serif;margin-top:-6px}.mi-g span{font:700 13px Inter,sans-serif;color:#0B1B3F;margin-top:2px}.mi-g small{font-size:11.5px;color:#64748B;margin-top:3px;line-height:1.35}
.mi-pv{font-style:normal;font:700 9.5px Inter,sans-serif;background:#FEF3C7;color:#92400E;border-radius:999px;padding:1px 6px;vertical-align:middle;text-transform:uppercase;letter-spacing:.04em}
.mi-z{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;font:600 13px Inter,sans-serif;color:#475569}.mi-l{padding:4px 10px;border-radius:999px;font:800 12.5px Inter,sans-serif}
.mi-lA{background:#DCFCE7;color:#047857}.mi-lB{background:#ECFCCB;color:#3F6212}.mi-lC{background:#FEF3C7;color:#92400E}.mi-lD{background:#FFEDD5;color:#C2410C}.mi-lF{background:#FEE2E2;color:#B91C1C}.mi-l—{background:#F1F5F9;color:#64748B}
.mi-per{display:flex;gap:12px;align-items:center;margin-top:12px;padding:12px 14px;border-radius:14px;background:linear-gradient(90deg,#EEF6FF,#F5F3FF)}.mi-pe{font-size:30px}.mi-per b{display:block;font:800 16px 'Space Grotesk',sans-serif}.mi-per span{font-size:13.5px;color:#475569}
.mi-d{margin-top:10px;font-size:13px;color:#475569}.mi-d summary{cursor:pointer;font-weight:700;color:#2F6FDE}.mi-d p{line-height:1.55;margin:8px 0 0}
.mi-pp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:16px}.mi-pie h4{margin:0 0 8px;font:800 14.5px Inter,sans-serif}
.mi-pw{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.mi-pw svg{flex:0 0 auto}.mi-pw ul{list-style:none;margin:0;padding:0;flex:1 1 140px;min-width:0;display:flex;flex-direction:column;gap:4px;font-size:12.5px}
.mi-pw li{display:grid;grid-template-columns:12px 1fr auto;gap:7px;align-items:center}.mi-pw li i{width:12px;height:12px;border-radius:3px}.mi-pw li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mi-pw li b{font-weight:700}
@media(max-width:640px){.mi-gg{grid-template-columns:1fr 1fr}.mi-g b{font-size:18px}.mi-pw{justify-content:center}}
`; document.head.appendChild(css);
window.TWGICS = { secOf, ctryOf, isFund, SPX, G, ser, holdingsW, riskStats, concentration, wav };
/* My Watchlist (app80): the same cards for a plain list of tickers, with the words changed from money to stocks */
const WLW = [['Portfolio Scorecard', 'Watchlist Scorecard'], ['value-weighted across your holdings', 'the average of your stocks'], ['Portfolio Factors', 'Watchlist Factors'], ['Your Portfolio', 'Your Watchlist'], ['no covered holdings', 'no scores yet'], ['% of money in Rank', '% of stocks in Rank'], ['of your money is in stocks at least one owns', 'of your stocks have at least one as an owner'], ['of your money is in funds', 'of your stocks are funds'], ['of your money', 'of your stocks'], ['who else owns your stocks', 'who owns the stocks you follow'],
  ['your current mix over the last year', 'the same amount in each stock, over the last year,'], ['(Current Mix)', '(Equal Mix)'], ['expected move for your mix', 'expected move for this mix'], ["Based on today's holdings and weights applied to the last", 'Based on the same amount in each stock over the last'], ['so it shows how this mix behaves, not your actual past trades', 'so it shows how these stocks behave together'], ['You Invest Most Like', 'Your Watchlist Looks Most Like'], ['Your Sectors vs A Suggested Mix', 'Your Sectors vs The S&amp;P 500'], ['Suggested: The S&amp;P 500 Mix', 'The S&amp;P 500'], ["The suggested mix is the S&amp;P 500's sector weights (approximate, 2026), a common starting point for a diversified stock portfolio, not personal advice.", 'S&amp;P 500 sector weights are approximate (2026).'], ['Your style:', 'Watchlist style:'],
  ['value-weighted vs the', 'average vs the'], ['value-weighted history', 'average history'], ['(value-weighted)', '(average)'], [', value-weighted', ', average of your stocks'], ['value-weighted', 'average of your stocks']];
window.TWMPW = L => { const px = t => { const z = ser(t); return z.length ? z[z.length - 1].c : null; }; try { const r = render(null, null, { open: L.filter(t => BY[t]).map(t => ({ t, val: 1, q: 1, px: px(t) })) }, 1); return r ? r.map(h => WLW.reduce((s, x) => s.split(x[0]).join(x[1]), h)) : ['', '']; } catch (e) { if (window.console) console.error('My Watchlist insights', e); return ['', '']; } };
window.__mpAfter = (st, P, R) => { try { render(st, P, R); } catch (e) { if (window.console) console.error('My Portfolio insights', e); } };
if (/^#\/myportfolio/.test(location.hash) && window.TWMPAPI && window.TWMPAPI.page) window.TWMPAPI.page(); /* first load: app31 drew before this file ran */
})();
