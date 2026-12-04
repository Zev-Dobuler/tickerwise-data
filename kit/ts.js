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
  out.T[t] = { p: r2(s.price), sc: s.score, lb: s.scoreLabel, tr: s.trend, rsi: r1(s.rsi), m50: r2(s.ma50), m200: r2(s.ma200), sup: lv(s.sup), vsup: lv(s.vsup), fort: lv(s.fort), y5: s.y5 ? [r2(s.y5.level), r1(s.y5.dist), 0, s.y5.turns] : null, y5y: s.y5years, res: lv(s.res), al };
}
fs.writeFileSync(path.join(REPO, 'ts.json'), JSON.stringify(out));
console.log('ts.json:', Object.keys(out.T).length, 'stocks, as of', out.asof); console.log(JSON.stringify(types));
