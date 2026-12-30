/* Full chart for EVERY stock (December 30th, 2026). On a finance.yahoo.com tab:
   1) paste this file, then  pullAllOHLC(Object-of-tickers)  e.g. pullAllOHLC(window.TICKERS)  -> runs 6 at a time, about 10 minutes; window.__done / window.__fin show progress.
      (TICKERS = every key of TW.X: the list is in the repo as kit/tickers.json; paste it in.)
   2) packOHLC()  -> returns the number of 245,000-character pieces N.
   3) for k = 0..N-1:  window.__ck(k)  with javascript_tool. Each answer is too long for the chat, so it is saved to a file under /tmp/claude-tool-results/.
   4) python3 kit/ohlc_unpack.py  (finds the pieces, checks they are all there, writes /home/claude/tw2/data/ohlc_raw.json), then python3 kit/ohlc.py /home/claude/tw2/data/ohlc_raw.json <repo>. */
window.pullAllOHLC = async T => { window.__T = T; window.__O = {}; window.__E = []; window.__done = 0; window.__fin = 0;
  const one = async t => { const g = async q => { for (let k = 0; k < 3; k++) { try { const j = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t.replace('.', '-')) + '?' + q).then(r => r.json()); return j.chart.result[0]; } catch (e) { await new Promise(s => setTimeout(s, 800)); } } throw new Error('fail'); }, r = v => v == null ? '' : Math.round(v * 100);
    const pk = z => { const q = z.indicators.quote[0]; return (z.timestamp || []).map((s, i) => [s, r(q.open[i]), r(q.high[i]), r(q.low[i]), r(q.close[i]), Math.round((q.volume[i] || 0) / 1000)]); }, st = P => P.map((x, i) => [i ? x[0] - P[i - 1][0] : x[0], ...x.slice(1)]);
    const A = await g('range=2y&interval=1d'), B = await g('range=1d&interval=5m&includePrePost=true'), C = await g('range=5d&interval=15m&includePrePost=false');
    window.__O[t] = { D: st(pk(A).filter(x => x[4] !== '').map(x => [Math.floor(x[0] / 86400), ...x.slice(1)])), x: { b: st(pk(B).filter(x => x[4] !== '')), c: st(pk(C).filter(x => x[4] !== '')), pb: B.meta.chartPreviousClose, pc: C.meta.chartPreviousClose, off: B.meta.gmtoffset } }; };
  let i = 0; const W = async () => { while (i < T.length) { const t = T[i++]; try { await one(t); } catch (e) { window.__E.push(t); } window.__done++; } }; await Promise.all([W(), W(), W(), W(), W(), W()]); window.__fin = 1; };
window.packOHLC = () => { const b36 = v => v === '' || v == null ? '_' : (v < 0 ? '-' + (-v).toString(36) : v.toString(36));
  const enc = R => { let pc = null; return R.map(r => { const c = r[4], out = [r[0], pc == null ? c : c - pc, r[1] === '' ? '' : r[1] - c, r[2] === '' ? '' : r[2] - c, r[3] === '' ? '' : r[3] - c, r[5]]; pc = c; return out.map(b36).join(','); }).join(';'); };
  window.__K = Object.entries(window.__O).map(([t, o]) => [t, o.x.pb, o.x.pc, o.x.off, enc(o.D), enc(o.x.b), enc(o.x.c)].join('|')).join('\n');
  window.__ck = k => '@@K' + k + '@@' + window.__K.slice(k * 245000, (k + 1) * 245000) + '@@E' + k + '@@'; return Math.ceil(window.__K.length / 245000); };
