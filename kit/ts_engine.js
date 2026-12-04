/* Technical alert engine, ported unchanged from the stock-schwab-chart-list dashboard (Dec 4, 2026). Pure functions: techPrep, techClusters, techScanAt, techFull. */
// Technical alert engine: support/resistance (daily + weekly), 50/200-day averages, golden/death cross, RSI divergence,
// plus a per-stock backtest of each signal, "new since the previous session", and a combined score.
// closes: [[YYYY-MM-DD, close], ...] oldest first; vol: {date: volume}
function techPrep(closes, vol) {
const C = closes.map(r => +r[1]), D = closes.map(r => r[0]), n = C.length;
const sma = (w) => { const o = new Array(n).fill(null); let s = 0; for (let i = 0; i < n; i++) { s += C[i]; if (i >= w) s -= C[i - w]; if (i >= w - 1) o[i] = s / w; } return o; };
const RSI = new Array(n).fill(null); { let g = 0, l = 0; for (let i = 1; i < n; i++) { const ch = C[i] - C[i - 1], up = Math.max(ch, 0), dn = Math.max(-ch, 0); if (i <= 14) { g += up; l += dn; } if (i === 14) { g /= 14; l /= 14; } if (i > 14) { g = (g * 13 + up) / 14; l = (l * 13 + dn) / 14; } if (i >= 14) RSI[i] = l ? 100 - 100 / (1 + g / l) : 100; } }
const piv = (A, k) => { const H = [], Lo = []; for (let i = k; i < A.length - k; i++) { let hi = true, lo = true; for (let j = i - k; j <= i + k; j++) { if (j === i) continue; if (j < i ? A[j] >= A[i] : A[j] > A[i]) hi = false; if (j < i ? A[j] <= A[i] : A[j] < A[i]) lo = false; } if (hi) H.push(i); if (lo) Lo.push(i); } return { H, Lo }; };
const mv = new Array(n).fill(null); for (let i = 1; i < n; i++) mv[i] = Math.abs(C[i] / C[i - 1] - 1) * 100;
// weekly closes: last session of each week (weeks split where the weekday number goes down or 3+ days pass)
const wid = i => Math.floor((Date.parse(D[i] + 'T00:00:00Z') / 864e5 + 3) / 7);
const WK = []; for (let i = 0; i < n; i++) if (i === n - 1 || wid(i + 1) !== wid(i)) WK.push(i);
const WC = WK.map(i => C[i]);
return { C, D, n, vol: vol || {}, M50: sma(50), M200: sma(200), RSI, P8: piv(C, 8), P5: piv(C, 5), mv, WK, WC, PW: piv(WC, 3) };
}
function techClusters(pts, tol, D, p) {
pts = pts.slice().sort((a, b) => a.v - b.v);
const cl = []; pts.forEach(pt => { const c = cl[cl.length - 1]; if (c && pt.v <= c.lo * (1 + tol / 100)) c.m.push(pt); else cl.push({ lo: pt.v, m: [pt] }); });
const mk = (m) => { const idx = m.map(x => x.i).sort((a, b) => a - b); const lv = m.reduce((s, x) => s + x.v, 0) / m.length; return { level: lv, touches: m.length, first: D[idx[0]], last: D[idx[idx.length - 1]], lastI: idx[idx.length - 1], idx, dist: (lv / p - 1) * 100, m }; };
let lv = cl.filter(c => c.m.length >= 2).map(c => mk(c.m));
lv.sort((a, b) => a.level - b.level);
for (let i = lv.length - 1; i > 0; i--) { const a = lv[i - 1], b = lv[i]; if (b.level <= a.level * (1 + tol / 100)) lv.splice(i - 1, 2, mk(a.m.concat(b.m))); }
return lv;
}
function techScanAt(P, L, opts) {
opts = opts || {};
const { C, D, M50, M200, RSI, vol } = P;
if (L < 60) return null;
const p = C[L];
const mv = P.mv.slice(Math.max(1, L - 251), L + 1).sort((a, b) => a - b);
const tol = Math.min(4, Math.max(2, (mv[Math.floor(mv.length / 2)] || 2) * 1.2));
// ---- support / resistance: swing points (8 sessions each side) confirmed by L, last 2 years
const pts = P.P8.H.concat(P.P8.Lo).filter(i => i >= L - 504 && i <= L - 8).map(i => ({ i, v: C[i] }));
let levels = techClusters(pts, tol, D, p);
// weekly-chart levels (major)
if (opts.weekly) {
const wpts = P.PW.H.concat(P.PW.Lo).filter(w => P.WK[w] <= L - 15).map(w => ({ i: P.WK[w], v: P.WC[w] }));
techClusters(wpts, tol * 1.5, D, p).filter(w => w.touches >= 3).forEach(w => {
const near = levels.filter(l => Math.abs(l.level / w.level - 1) * 100 <= tol);
if (near.length) near.forEach(l => { l.major = true; l.wTouches = w.touches; });
else levels.push(Object.assign(w, { major: true, weeklyOnly: true, wTouches: w.touches }));
});
}
const W = C.slice(Math.max(0, L - 251), L + 1), hi52 = Math.max(...W), lo52 = Math.min(...W), hiI = L - W.length + 1 + W.lastIndexOf(hi52), loI = L - W.length + 1 + W.lastIndexOf(lo52);
[[hi52, hiI, '52-week high'], [lo52, loI, '52-week low']].forEach(([v, i, nm]) => { if (i >= L - 4) return; const near = levels.find(l => Math.abs(l.level / v - 1) * 100 <= tol); if (near) { near.special = nm; return; }
levels.push({ level: v, touches: 1, first: D[i], last: D[i], lastI: i, idx: [i], dist: (v / p - 1) * 100, special: nm }); });
levels.forEach(l => { l.kind = l.level < p ? 'support' : 'resistance'; delete l.m; });
const alerts = [];
const fmt = v => '$' + (v >= 100 ? v.toFixed(0) : v.toFixed(2));
const desc = l => (l.touches > 1 ? 'tested ' + l.touches + ' times since ' + l.first + ', last on ' + l.last : 'the ' + (l.special || 'swing point') + ' from ' + l.last) + (l.major ? '; a major level on the weekly chart' + (l.wTouches ? ' (' + l.wTouches + ' weekly turns)' : '') : '');
const avgVol = (i) => { const a = []; for (let j = Math.max(0, i - 50); j < i; j++) if (vol[D[j]] != null) a.push(+vol[D[j]]); return a.length >= 20 ? a.reduce((s, x) => s + x, 0) / a.length : null; };
const lastVolD = opts.lastVolD;
const volNote = (i) => { if (!opts.text) return ''; const v = vol[D[i]], av = avgVol(i); if (D[i] === lastVolD) return ' (volume for the latest session not counted yet)'; if (v == null || !av) return ''; const r = v / av; return r >= 1.3 ? ' on ' + r.toFixed(1) + '× average volume (convincing)' : r < 0.8 ? ' on light volume (' + r.toFixed(1) + '× average, less convincing)' : ' on normal volume'; };
const add = a => { a.key = a.type + '|' + a.state + '|' + a.bias; alerts.push(a); };
const brk = new Set();
levels.filter(l => (l.touches >= 2 || l.major) && l.lastI < L - 5).forEach(l => {
const b5 = C[L - 5], m = tol / 2 / 100;
if (b5 > l.level && p < l.level * (1 - m)) { let i = L; for (let j = L - 4; j <= L; j++) if (C[j] < l.level) { i = j; break; } brk.add(l);
add({ ei: i, state: 'Triggered', bias: 'Bearish', type: 'Support', level: l.level, major: l.major, title: 'Broke support at ' + fmt(l.level), text: 'Closed below a level ' + desc(l) + ', on ' + D[i] + volNote(i) + '. Old support often becomes resistance on the way back up.' }); }
if (b5 < l.level && p > l.level * (1 + m)) { let i = L; for (let j = L - 4; j <= L; j++) if (C[j] > l.level) { i = j; break; } brk.add(l);
add({ ei: i, state: 'Triggered', bias: 'Bullish', type: 'Resistance', level: l.level, major: l.major, title: 'Broke out above resistance at ' + fmt(l.level), text: 'Closed above a level ' + desc(l) + ', on ' + D[i] + volNote(i) + '. Old resistance often becomes support on pullbacks.' }); }
});
if (hiI >= L - 4) add({ ei: hiI, state: 'Triggered', bias: 'Bullish', type: '52-week high', level: hi52, title: 'New 52-week closing high (' + fmt(hi52) + ')', text: 'Set on ' + D[hiI] + volNote(hiI) + '. No overhead resistance from the past year; strong momentum, but check how stretched it is above the 50-day.' });
if (loI >= L - 4) add({ ei: loI, state: 'Triggered', bias: 'Bearish', type: '52-week low', level: lo52, title: 'New 52-week closing low (' + fmt(lo52) + ')', text: 'Set on ' + D[loI] + volNote(loI) + '. No support from the past year below this price; the downtrend is intact until it stops making new lows.' });
const sup = levels.filter(l => l.kind === 'support' && !brk.has(l)).sort((a, b) => b.level - a.level)[0];
const res = levels.filter(l => l.kind === 'resistance' && !brk.has(l)).sort((a, b) => a.level - b.level)[0];
const at = [sup, res].filter(l => l && Math.abs(l.dist) < 0.3).sort((a, b) => b.touches - a.touches)[0];
if (at) add({ state: 'Approaching', bias: 'Watch', type: 'Level', level: at.level, major: at.major, title: 'Sitting on a key level at ' + fmt(at.level), text: 'The level was ' + desc(at) + '. A close above ' + fmt(at.level * (1 + tol / 200)) + ' is bullish; a close below ' + fmt(at.level * (1 - tol / 200)) + ' is bearish.' });
if (sup && sup !== at && -sup.dist <= 3) add({ state: 'Approaching', bias: 'Bullish', type: 'Support', level: sup.level, major: sup.major, title: 'Near support at ' + fmt(sup.level) + ' (' + Math.abs(sup.dist).toFixed(1) + '% below)', text: 'The level was ' + desc(sup) + '. A bounce here is a possible buy zone; a close below ' + fmt(sup.level * (1 - tol / 200)) + ' would turn it bearish.' });
if (res && res !== at && res.dist <= 3) add({ state: 'Approaching', bias: 'Bearish', type: 'Resistance', level: res.level, major: res.major, title: 'Near resistance at ' + fmt(res.level) + ' (' + res.dist.toFixed(1) + '% above)', text: 'The level was ' + desc(res) + '. A stall here is a possible trim zone; a close above ' + fmt(res.level * (1 + tol / 200)) + ' would be a bullish breakout.' });
[[M50, '50-day average'], [M200, '200-day average']].forEach(([M, nm]) => {
if (M[L] == null || M[L - 5] == null) return;
let crossI = null; for (let j = L - 4; j <= L; j++) if (M[j - 1] != null && Math.sign(C[j] - M[j]) !== Math.sign(C[j - 1] - M[j - 1])) crossI = j;
const above = p > M[L];
if (crossI != null && Math.sign(C[crossI] - M[crossI]) === Math.sign(p - M[L]) && Math.abs(p / M[L] - 1) >= 0.005) {
add({ ei: crossI, state: 'Triggered', bias: above ? 'Bullish' : 'Bearish', type: nm, level: M[L], title: (above ? 'Closed back above the ' : 'Closed below the ') + nm + ' (' + fmt(M[L]) + ')', text: 'Crossed on ' + D[crossI] + volNote(crossI) + '. ' + (above ? 'Trend support regained.' : 'The ' + nm + ' often acts as support; losing it is a warning sign.') });
} else { const d = (p / M[L] - 1) * 100;
if (Math.abs(d) <= 2) add({ state: 'Approaching', bias: above ? 'Bullish' : 'Bearish', type: nm, level: M[L], title: 'Testing the ' + nm + ' (' + fmt(M[L]) + '; price ' + Math.abs(d).toFixed(1) + '% ' + (above ? 'above' : 'below') + ' it)', text: above ? 'Price is pulling back to it from above; it often acts as support (possible buy zone). A close below would be bearish.' : 'Price is rising toward it from below; it often acts as resistance (possible trim zone). A close above would be bullish.' }); }
});
if (M200[L] != null && M200[L - 10] != null) {
const G = i => (M50[i] / M200[i] - 1) * 100;
let cx = null; for (let j = L - 9; j <= L; j++) if (Math.sign(G(j)) !== Math.sign(G(j - 1))) cx = j;
if (cx != null) add({ ei: cx, state: 'Triggered', bias: G(L) > 0 ? 'Bullish' : 'Bearish', type: 'Cross', title: G(L) > 0 ? 'Golden cross: the 50-day rose above the 200-day' : 'Death cross: the 50-day fell below the 200-day', text: 'On ' + D[cx] + '. ' + (G(L) > 0 ? 'A long-term trend turn up.' : 'A long-term trend turn down.') + ' Crosses lag the price, so the move is often partly done.' });
else { const sl = (G(L) - G(L - 5)) / 5; if (sl && Math.sign(sl) !== Math.sign(G(L))) { const days = Math.abs(G(L) / sl); if (days <= 10) add({ state: 'Approaching', bias: G(L) < 0 ? 'Bullish' : 'Bearish', type: 'Cross', title: (G(L) < 0 ? 'Golden cross' : 'Death cross') + ' likely in about ' + Math.max(1, Math.round(days)) + ' sessions', text: 'The 50-day (' + fmt(M50[L]) + ') is ' + Math.abs(G(L)).toFixed(1) + '% ' + (G(L) < 0 ? 'below' : 'above') + ' the 200-day (' + fmt(M200[L]) + ') and closing in at the recent pace.' }); } }
}
let div = null;
const lo5 = P.P5.Lo.filter(i => i >= L - 90 && i <= L - 5), hi5 = P.P5.H.filter(i => i >= L - 90 && i <= L - 5);
const pair = (arr, bull) => { for (let a = arr.length - 1; a >= 1; a--) { const i2 = arr[a]; if (i2 < L - 15) break; for (let b = a - 1; b >= 0; b--) { const i1 = arr[b], sep = i2 - i1; if (sep < 8) continue; if (sep > 60) break;
if (bull ? (C[i2] < C[i1] && RSI[i2] > RSI[i1] + 2 && RSI[i1] < 45) : (C[i2] > C[i1] && RSI[i2] < RSI[i1] - 2 && RSI[i1] > 55)) return { i1, i2 }; } } return null; };
const bu = pair(lo5, true), be = pair(hi5, false);
if (bu) { div = Object.assign({ bull: true }, bu); add({ ei: bu.i2 + 5, state: 'Triggered', bias: 'Bullish', type: 'RSI divergence', title: 'Bullish RSI divergence', text: 'Price made a lower low (' + fmt(C[bu.i2]) + ' on ' + D[bu.i2] + ' vs ' + fmt(C[bu.i1]) + ' on ' + D[bu.i1] + ') but RSI made a higher low (' + RSI[bu.i2].toFixed(0) + ' vs ' + RSI[bu.i1].toFixed(0) + '). Selling pressure is fading; often comes before a bounce.' }); }
if (be) { div = Object.assign({ bull: false }, be); add({ ei: be.i2 + 5, state: 'Triggered', bias: 'Bearish', type: 'RSI divergence', title: 'Bearish RSI divergence', text: 'Price made a higher high (' + fmt(C[be.i2]) + ' on ' + D[be.i2] + ' vs ' + fmt(C[be.i1]) + ' on ' + D[be.i1] + ') but RSI made a lower high (' + RSI[be.i2].toFixed(0) + ' vs ' + RSI[be.i1].toFixed(0) + '). Buying pressure is fading; often comes before a pullback.' }); }
if (!bu && !be) {
const lo = lo5.filter(i => i >= L - 60 && i <= L - 8).pop(), hi = hi5.filter(i => i >= L - 60 && i <= L - 8).pop();
const min5 = Math.min(...C.slice(L - 4, L + 1)), max5 = Math.max(...C.slice(L - 4, L + 1));
if (lo != null && p < C[lo] && p <= min5 && RSI[L] > RSI[lo] + 2 && RSI[lo] < 45) { div = { bull: true, i1: lo, i2: L, forming: true }; add({ state: 'Approaching', bias: 'Bullish', type: 'RSI divergence', title: 'Bullish RSI divergence may be forming', text: 'Price is below its ' + D[lo] + ' low (' + fmt(C[lo]) + ') but RSI is higher (' + RSI[L].toFixed(0) + ' vs ' + RSI[lo].toFixed(0) + '). Confirmed if price turns up from here.' }); }
if (hi != null && p > C[hi] && p >= max5 && RSI[L] < RSI[hi] - 2 && RSI[hi] > 55) { div = { bull: false, i1: hi, i2: L, forming: true }; add({ state: 'Approaching', bias: 'Bearish', type: 'RSI divergence', title: 'Bearish RSI divergence may be forming', text: 'Price is above its ' + D[hi] + ' high (' + fmt(C[hi]) + ') but RSI is lower (' + RSI[L].toFixed(0) + ' vs ' + RSI[hi].toFixed(0) + '). Confirmed if price turns down from here.' }); }
}
if (opts.text) {
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], yr = D[L].slice(0, 4);
const fd = x => MN[+x.slice(5, 7) - 1] + ' ' + (+x.slice(8, 10)) + (x.slice(0, 4) !== yr ? ', ' + x.slice(0, 4) : '');
alerts.forEach(a => { a.text = a.text.replace(/\d{4}-\d{2}-\d{2}/g, fd); a.title = a.title.replace(/\d{4}-\d{2}-\d{2}/g, fd); });
}
alerts.sort((a, b) => (a.state === b.state ? 0 : a.state === 'Triggered' ? -1 : 1));
const supAll = levels.filter(l => l.kind === 'support').sort((a, b) => b.level - a.level)[0];
const resAll = levels.filter(l => l.kind === 'resistance').sort((a, b) => a.level - b.level)[0];
return { L, date: D[L], price: p, ma50: M50[L], ma200: M200[L], rsi: RSI[L], tol, levels, sup: supAll, res: resAll, alerts, div };
}
// Full analysis for the page: today's scan, the previous session's scan, a backtest of every signal on this stock, and a score.
function techFull(closes, vol) {
const P = techPrep(closes, vol); const n = P.n, L = n - 1;
if (n < 70) return null;
const lastVolD = Object.keys(P.vol).sort().pop();
const s = techScanAt(P, L, { weekly: true, text: true, lastVolD });
const prev = techScanAt(P, L - 1, { weekly: true });
const pa = prev ? prev.alerts : [];
s.alerts.forEach(a => { a.isNew = a.ei != null ? a.ei === L : !pa.some(b => b.key === a.key && (a.level == null || b.level == null || Math.abs(b.level / a.level - 1) * 100 <= s.tol)); });
// backtest: every session with 20 sessions of future data; an event = a signal that wasn't there the session before
const H = 20, stats = {}, base = []; let pk = new Set();
for (let t = 260; t < n - H; t++) {
const r = techScanAt(P, t, {}); const keys = new Set(r.alerts.map(a => a.key)); const fwd = (P.C[t + H] / P.C[t] - 1) * 100; base.push(fwd);
keys.forEach(k => { if (!pk.has(k)) (stats[k] = stats[k] || []).push(fwd); }); pk = keys;
}
const baseUp = base.length ? base.filter(x => x > 0).length / base.length : null;
s.alerts.forEach(a => { const arr = stats[a.key] || []; const nn = arr.length;
a.hist = { n: nn, avg: nn ? arr.reduce((x, y) => x + y, 0) / nn : null, hit: a.bias === 'Watch' || !nn ? null : arr.filter(x => a.bias === 'Bullish' ? x > 0 : x < 0).length / nn, absAvg: nn ? arr.reduce((x, y) => x + Math.abs(y), 0) / nn : null }; });
s.baseUp = baseUp; s.baseN = base.length; s.horizon = H;
// trend
const { M200, C } = P;
const m200up = M200[L] != null && M200[L - 20] != null ? M200[L] > M200[L - 20] : null;
s.trend = M200[L] == null ? 'Unclear' : (s.price > M200[L] && m200up) ? 'Uptrend' : (s.price < M200[L] && m200up === false) ? 'Downtrend' : 'Sideways';
// support strength: daily turns + 2 x weekly-chart turns + 2 if it sits on the 200-day average; tiers for the table
// support strength: daily turns + 2 x weekly-chart turns + 2 if the 200-day average sits there + a bounce bonus
// (+1 if the stock rallied 30%+ within 60 sessions of its lowest touch, +2 if 60%+), because a level that launched a big rally is a real floor
const bounce = i => { let mx = P.C[i]; for (let j = i; j <= Math.min(L, i + 60); j++) mx = Math.max(mx, P.C[j]); const r = mx / P.C[i] - 1; return r >= 0.6 ? 2 : r >= 0.3 ? 1 : 0; };
const lowIdx = l => l.idx.reduce((a, i) => P.C[i] < P.C[a] ? i : a, l.idx[0]);
s.levels.forEach(l => { l.strength = (l.weeklyOnly ? 0 : l.touches) + 2 * (l.wTouches || 0) + (s.ma200 != null && Math.abs(l.level / s.ma200 - 1) * 100 <= s.tol ? 2 : 0) + (l.kind === 'support' ? bounce(lowIdx(l)) : 0); });
// candidates for the tiers: the support levels, plus single swing lows of the last 2 years that launched a 30%+ rally (not near an existing level)
const singles = P.P8.Lo.filter(i => i >= L - 504 && i <= L - 8 && P.C[i] < s.price && bounce(i) >= 1 && !s.levels.some(l => Math.abs(l.level / P.C[i] - 1) * 100 <= s.tol))
.map(i => ({ level: P.C[i], dist: (P.C[i] / s.price - 1) * 100, touches: 1, strength: 1 + bounce(i), first: P.D[i], last: P.D[i], idx: [i], kind: 'support', single: true }));
const supsBelow = s.levels.filter(l => l.kind === 'support' && l.dist >= -50).concat(singles.filter(l => l.dist >= -50)).sort((a, b) => b.level - a.level);
s.tierCands = supsBelow;
s.vsup = supsBelow.find(l => l.strength >= 6) || null;
s.fort = null;  // chosen after the 5-year floor is known (below)
// 5-year support: the floor of the whole 5-year chart: the lowest close, plus every other dip (swing low) that came back within ~2x the
// typical daily move of it; the level is the average of those dips, so a double/triple bottom shows as one zone
{ const lo = Math.min(...P.C.slice(0, L + 1)), loI = P.C.indexOf(lo), band = lo * (1 + 2 * s.tol / 100);
let dips = P.P8.Lo.filter(i => i <= L - 8 && P.C[i] <= band).concat([loI]).sort((a, b) => a - b);
const kept = []; dips.forEach(i => { const k = kept[kept.length - 1]; if (k != null && i - k < 20) { if (P.C[i] < P.C[k]) kept[kept.length - 1] = i; } else kept.push(i); });
const lvl = kept.reduce((x, i) => x + P.C[i], 0) / kept.length;
s.y5 = lo < s.price ? { level: lvl, dist: (lvl / s.price - 1) * 100, turns: kept.length, low: lo, lowD: P.D[loI], dips: kept.map(i => P.D[i]), first: P.D[kept[0]], last: P.D[kept[kept.length - 1]], kind: 'floor' } : null;
s.y5years = Math.round(P.n / 252 * 10) / 10; }
// never leave a tier empty: best guess = the strongest candidate below the tier above it (closest wins ties), else the 5-year floor
{ const strongest = (c, deeper) => c.length ? c.reduce((a, b) => b.strength > a.strength || (b.strength === a.strength && (deeper ? b.level < a.level : b.level > a.level)) ? b : a) : null;
const g = l => l ? Object.assign({}, l, { guess: true }) : null;
const floorG = () => s.y5 ? { level: s.y5.level, dist: s.y5.dist, strength: null, guess: true, floor: true } : null;
const allSup = s.levels.filter(l => l.kind === 'support').concat(singles).sort((a, b) => b.level - a.level);
// Strong: the strongest level below the nearest support within 50% (closer wins ties)
if (!s.vsup) s.vsup = g(strongest(s.tierCands.filter(l => !s.sup || l.level < s.sup.level - 1e-9), false)) || g(s.sup) || floorG();
// Fortress: the strongest level below Strong within 50% (deeper wins ties), else the closest 10+ level at any depth, else the 5-year floor
// Fortress = the backup floor UNDER Strong Support: the strongest level at least one tolerance band below it, down to 60% below the price
// (deeper wins ties); the 5-year floor competes too. It equals Strong only when Strong is itself fortress-grade (strength 20+) and nothing below is stronger.
if (s.vsup) { const deepCands = s.levels.filter(l => l.kind === 'support' && l.dist >= -60).concat(singles.filter(l => l.dist >= -60))
.filter(l => l.level < s.vsup.level * (1 - s.tol / 100));
if (s.y5 && s.y5.dist >= -60 && s.y5.level < s.vsup.level * (1 - s.tol / 100)) deepCands.push({ level: s.y5.level, dist: s.y5.dist, strength: s.y5.turns + 2 + bounce(P.C.indexOf(s.y5.low)), first: s.y5.first, last: s.y5.last, kind: 'support', floor5: true });
const best = strongest(deepCands, true);
if (best) s.fort = best.strength >= 10 ? best : Object.assign({}, best, { guess: true });
else s.fort = g(allSup.find(l => l.level < s.vsup.level * (1 - s.tol / 100) && l.strength >= 10)) || (s.y5 && s.y5.level < s.vsup.level * (1 - s.tol / 100) ? floorG() : null);
// no history below Strong at all (short histories): estimate two typical swings (4 x the daily move) under it, clearly marked
if (!s.fort || s.fort.level >= s.vsup.level * (1 - s.tol / 200)) s.fort = { level: s.vsup.level * (1 - 4 * s.tol / 100), dist: (s.vsup.level * (1 - 4 * s.tol / 100) / s.price - 1) * 100, strength: null, guess: true, estimate: true }; }
}
// confluence: other levels/averages in the same zone as a level-based alert
const refs = s.levels.map(l => ({ v: l.level, nm: l.special ? l.special : (l.kind === 'support' ? 'support' : 'resistance') + ' at $' + (l.level >= 100 ? l.level.toFixed(0) : l.level.toFixed(2)) }))
.concat(s.ma50 != null ? [{ v: s.ma50, nm: '50-day average' }] : [], s.ma200 != null ? [{ v: s.ma200, nm: '200-day average' }] : []);
let sum = s.trend === 'Uptrend' ? 0.7 : s.trend === 'Downtrend' ? -0.7 : 0;
const seen = {};
s.alerts.forEach(a => {
const sg = a.bias === 'Bullish' ? 1 : a.bias === 'Bearish' ? -1 : 0; let w = a.state === 'Triggered' ? 2 : 1; const why = [];
if (a.level != null) { const others = refs.filter(r => Math.abs(r.v / a.level - 1) * 100 <= s.tol && Math.abs(r.v - a.level) > 1e-9 && !(a.type === r.nm)); if (others.length) { w *= 1.4; a.confluence = others.map(r => r.nm).filter((x, i, A) => A.indexOf(x) === i).slice(0, 2); why.push('confluence'); } }
if (a.major) { w *= 1.4; why.push('weekly level'); }
if ((sg > 0 && s.trend === 'Downtrend') || (sg < 0 && s.trend === 'Uptrend')) { w *= 0.6; a.againstTrend = true; }
else if ((sg > 0 && s.trend === 'Uptrend') || (sg < 0 && s.trend === 'Downtrend')) w *= 1.2;
if (a.hist.n >= 5 && a.hist.hit != null) { if (a.hist.hit >= 0.65) w *= 1.3; else if (a.hist.hit <= 0.45) w *= 0.6; }
if (seen[a.key]) w *= 0.5; seen[a.key] = 1;  // a second signal of the same kind adds less
a.weight = sg * w; sum += a.weight;
});
s.score = Math.max(-100, Math.min(100, Math.round(sum * 10)));
s.scoreLabel = s.score >= 50 ? 'Strongly bullish' : s.score > 15 ? 'Bullish' : s.score <= -50 ? 'Strongly bearish' : s.score < -15 ? 'Bearish' : 'Neutral';
Object.assign(s, { C: P.C, D: P.D, M50: P.M50, M200: P.M200, RSI: P.RSI });
return s;
}
if (typeof module !== 'undefined') module.exports = { techPrep, techClusters, techScanAt, techFull };
