/* Full chart data: candles, 5 days and before/after hours (December 29th, 2026). Every stock since December 30th, 2026.
   Every run, after the US close, on a finance.yahoo.com tab: paste this file, then `await pullOHLC(Object.keys(TW.X))` style list: every covered ticker (826; about 10 minutes with 6 at a time, see the parallel version used on December 30th, 2026 in HANDOVER.md).
   Put window.__OUT on the page and read it with get_page_text (add filler lines so the result is over 200,000 characters: only then it is saved as a file),
   save the JSON as /home/claude/tw2/data/ohlc_raw.json, then: python3 kit/ohlc.py /home/claude/tw2/data/ohlc_raw.json <repo>  and commit ohlc/.
   If it is skipped, the chart still works: candles miss the newest day, and 5D and before/after hours hide themselves. */
window.pullOHLC = async L => { const o = {}; for (const t of L) {
  const g = async q => (await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t.replace('.', '-')) + '?' + q).then(r => r.json())).chart.result[0], r = v => v == null ? '' : Math.round(v * 100);
  const pk = z => { const q = z.indicators.quote[0]; return z.timestamp.map((s, i) => [s, r(q.open[i]), r(q.high[i]), r(q.low[i]), r(q.close[i]), Math.round((q.volume[i] || 0) / 1000)]); }, st = P => P.map((x, i) => [i ? x[0] - P[i - 1][0] : x[0], ...x.slice(1)]);
  const A = await g('range=2y&interval=1d'), B = await g('range=1d&interval=5m&includePrePost=true'), C = await g('range=5d&interval=15m&includePrePost=false');
  o[t] = { D: st(pk(A).filter(x => x[4] !== '').map(x => [Math.floor(x[0] / 86400), ...x.slice(1)])), x: { b: st(pk(B).filter(x => x[4] !== '')), c: st(pk(C).filter(x => x[4] !== '')), pb: B.meta.chartPreviousClose, pc: C.meta.chartPreviousClose, off: B.meta.gmtoffset } }; }
  window.__OUT = JSON.stringify(o); return window.__OUT.length; };
