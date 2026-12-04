/* Tickerwise technical levels (Dec 4, 2026): runs the dashboard's technical alert engine (kit/ts_engine.js) on every stock's 5-year daily closes
   and writes the repo's ts.json for the stock Technicals tab ("Support & Resistance") and the Technical Breakouts page.
   Inputs: /home/claude/tw2/data/twpx_hist.json (5-year daily closes, built by kit/bp.py) topped up with the repo's px.json (the exact closes the site shows).
   Usage: node kit/ts.js [repoDir]   (run.sh runs it after bp.py) */
const fs = require('fs'), path = require('path'), E = require('./ts_engine.js');
const REPO = process.argv[2] || path.dirname(__dirname), H = '/home/claude/tw2/data/twpx_hist.json';
const hist = fs.existsSync(H) ? JSON.parse(fs.readFileSync(H)) : {}, PX = JSON.parse(fs.readFileSync(path.join(REPO, 'px.json')));
const iso = d => new Date(d * 864e5).toISOString().slice(0, 10), r2 = v => v == null ? null : Math.round(v * 100) / 100, r1 = v => v == null ? null : Math.round(v * 10) / 10;
const acc = a => { let s = 0; return a.map(x => (s += x)); };
const out = { asof: null, T: {} }; const types = {};
for (const [t, a] of Object.entries(PX.T)) {
  const [e, nw, wd, nd, dd, vs] = a, u = 10 ** e, c = {}, v = {};
  const h = hist[t]; if (h) { Object.entries(h.c || {}).forEach(([k, x]) => c[+k] = +x); Object.entries(h.v || {}).forEach(([k, x]) => v[+k] = +x); }
  const dcd = PX.cd.slice(PX.cd.length - nd); acc(dd).forEach((q, i) => c[dcd[i]] = q * u);
  if (Array.isArray(vs)) PX.cd.slice(-vs.length).forEach((k, i) => { if (vs[i] != null) v[k] = vs[i]; });
  if (!h) { const wcd = PX.cw.slice(PX.cw.length - nw); acc(wd).forEach((q, i) => { if (c[wcd[i]] == null) c[wcd[i]] = q * u; }); }
  const ks = Object.keys(c).map(Number).sort((x, y) => x - y); if (ks.length < 70) continue;
  const closes = ks.map(k => [iso(k), c[k]]), vol = {}; Object.entries(v).forEach(([k, x]) => vol[iso(+k)] = x);
  let s; try { s = E.techFull(closes, vol); } catch (er) { console.error(t, er.message); continue; } if (!s) continue;
  out.asof = out.asof && out.asof > s.date ? out.asof : s.date;
  const lv = l => l ? [r2(l.level), r1(l.dist), l.guess ? 1 : 0, l.strength == null ? null : l.strength] : null;
  const al = s.alerts.slice().sort((x, y) => Math.abs(y.weight || 0) - Math.abs(x.weight || 0)).slice(0, 8)
    .map(x => { types[x.type + '|' + x.state] = (types[x.type + '|' + x.state] || 0) + 1; return [x.type, x.state, x.bias, x.text || '', x.isNew ? 1 : 0, r2(x.level), x.hist && x.hist.n ? [x.hist.n, x.hist.hit == null ? null : Math.round(x.hist.hit * 100), r1(x.hist.avg)] : null]; });
  /* Key Prices (Zev, Dec 4, 2026): how each level behaved before, on this stock's own 5 years of closes.
     Support test = a close arriving within tol% of the level from above (10+ sessions apart, 20+ sessions of future); it HELD if no close went more than tol% under the level in the next 20 sessions.
     Breakout = a close crossing above the level by tol/2 % from below (10+ sessions apart); it WORKED if the close 20 sessions later was higher. */
  const KC = s.C, KT = s.tol || 3;
  const held = L => { if (!L) return null; let n = 0, h = 0, last = -99; for (let i = 1; i < KC.length - 20; i++) { const c = KC[i], p = KC[i - 1];
      if (c <= L * (1 + KT / 100) && c >= L * (1 - KT / 100) && p > L * (1 + KT / 100) && i - last >= 10) { last = i; n++; let ok = true; for (let k = i + 1; k <= i + 20; k++) if (KC[k] < L * (1 - KT / 100)) { ok = false; break; } if (ok) h++; } } return [n, h]; };
  const brk = L => { if (!L) return null; let n = 0, w = 0, last = -99; for (let i = 1; i < KC.length - 20; i++) if (KC[i - 1] < L && KC[i] > L * (1 + KT / 200) && i - last >= 10) { last = i; n++; if (KC[i + 20] > KC[i]) w++; } return [n, w]; };
  /* New Highs & Lows page (Zev, Dec 4, 2026): the latest new 52-week CLOSING high and low within the last 30 sessions: [date, close, sessions ago, how many new highs/lows in those 30 sessions] */
  const hl = (() => { const n = KC.length, D = s.D, o = { h: null, l: null }; let nh = 0, nl = 0;
    for (let i = Math.max(253, n - 30); i < n; i++) { let mx = -Infinity, mn = Infinity; for (let k = i - 252; k < i; k++) { if (KC[k] > mx) mx = KC[k]; if (KC[k] < mn) mn = KC[k]; }
      if (KC[i] > mx) { nh++; o.h = [D[i], r2(KC[i]), n - 1 - i]; } if (KC[i] < mn) { nl++; o.l = [D[i], r2(KC[i]), n - 1 - i]; } }
    if (o.h) o.h.push(nh); if (o.l) o.l.push(nl); return o.h || o.l ? o : null; })();
  const kp = { res: s.res ? brk(s.res.level) : null, sup: s.sup ? held(s.sup.level) : null, vsup: s.vsup ? held(s.vsup.level) : null, fort: s.fort ? held(s.fort.level) : null };
  /* per-stock detail for the Technicals tab chart and tables (tsd/<T>.json, loaded only when that tab opens) */
  { const N = Math.min(252, s.C.length), o = s.C.length - N, rr = a2 => a2.slice(o).map(v => v == null ? null : r2(v));
    const lvs = s.levels.filter(l => Math.abs(l.dist) <= 30).map(l => ({ lv: r2(l.level), k: l.kind === 'support' ? 'S' : 'R', sp: l.special || null, st: l.strength, tt: l.touches, wo: l.weeklyOnly ? 1 : 0, mj: l.major ? 1 : 0, wt: l.wTouches || 0, f: l.first || null, l: l.last || null, d: r1(l.dist), ix: (l.idx || []).filter(i => i >= o).map(i => i - o) }));
    const als = s.alerts.map(x => ({ st: x.state, b: x.bias, ti: x.title, tx: x.text, nw: x.isNew ? 1 : 0, mj: x.major ? 1 : 0, cf: x.confluence || null, at: x.againstTrend ? 1 : 0, lv: r2(x.level), h: x.hist ? { n: x.hist.n, hit: x.hist.hit == null ? null : r2(x.hist.hit), avg: r1(x.hist.avg), abs: r1(x.hist.absAvg) } : null }));
    const dv = s.div && s.div.i1 >= o ? { a: s.div.i1 - o, b: s.div.i2 - o, bull: s.div.bull ? 1 : 0, fm: s.div.forming ? 1 : 0 } : null;
    fs.mkdirSync(path.join(REPO, 'tsd'), { recursive: true });
    fs.writeFileSync(path.join(REPO, 'tsd', t + '.json'), JSON.stringify({ t, date: s.date, p: r2(s.price), m50: r2(s.ma50), m200: r2(s.ma200), rsi: r1(s.rsi), sc: s.score, lb: s.scoreLabel, tr: s.trend, tol: r1(s.tol), bu: s.baseUp == null ? null : r2(s.baseUp), bn: s.baseN || 0,
      D: s.D.slice(o), C: rr(s.C), M50: rr(s.M50), M200: rr(s.M200), RSI: s.RSI.slice(o).map(v => v == null ? null : Math.round(v * 10) / 10), lvs, als, dv, kp,
      sup: lv(s.sup), vsup: lv(s.vsup), fort: lv(s.fort), y5: s.y5 ? [r2(s.y5.level), r1(s.y5.dist), 0, s.y5.turns] : null, y5y: s.y5years, res: lv(s.res) })); }
  out.T[t] = { p: r2(s.price), sc: s.score, lb: s.scoreLabel, tr: s.trend, rsi: r1(s.rsi), m50: r2(s.ma50), m200: r2(s.ma200), sup: lv(s.sup), vsup: lv(s.vsup), fort: lv(s.fort), y5: s.y5 ? [r2(s.y5.level), r1(s.y5.dist), 0, s.y5.turns] : null, y5y: s.y5years, res: lv(s.res), al, kp, hl };
}
fs.writeFileSync(path.join(REPO, 'ts.json'), JSON.stringify(out));
console.log('ts.json:', Object.keys(out.T).length, 'stocks, as of', out.asof); console.log(JSON.stringify(types));
