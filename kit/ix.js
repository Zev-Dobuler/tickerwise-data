/* Tickerwise index universe (Nov 22, 2026): every S&P 500, Nasdaq-100 and Dow 30 stock, for the Market Heatmap index tabs and Home Market Movers.
   Run every night (see kit/nx.js header). Two steps, each fire-and-forget like kit/nx.js (start it, poll window.__done / window.__total, read window.__OUT with get_page_text in <=45K slices):
   1. On a stockanalysis.com tab: pullIX() -> {read, T:{sym:[name, sector, marketCap $B, index bits (1 = S&P 500, 2 = Nasdaq-100, 4 = Dow 30), 1-day %]}}.
      Save as /home/claude/tw2/data/ix_raw.json.
      Dec 10, 2026: stockanalysis now sends list/sector data as {columns, rows} tables and no longer sends inIndex; pullIX reads both that and the old record lists (index bits then come from which list a stock is on).
   2. On a finance.yahoo.com tab: set window.IXT = Object.keys(ix_raw.T), then pullIXR() -> {sym:[1W %, 1M %, 3M %, YTD %, 1Y %, 1D %]} (daily closes, 1 year; also ^GSPC ^IXIC ^NDX ^DJI).
      Save as /home/claude/tw2/data/ixr_raw.json. kit/ix.py merges both into nx_new.json key IX.
   3. MARKET STRIP (Dec 7, 2026; the Yahoo-style strip on top of My Portfolio): on the same finance.yahoo.com tab run pullStrip(), poll window.__done until
      it equals window.__total (9), then read window.__OUT (small, one get_page_text) and save it as /home/claude/tw2/data/strip_raw.json.
      run.sh checks it (9 rows, today's or the last trading day's session) and publishes it as strip.json (public: index/commodity levels only).
   4. HIGHS (Dec 9, 2026; My Portfolio "Distance From High" card): on the same tab set window.__SYMS = Object.keys(<TW.NX.IX.T from pub.json.gz>) plus the
      TW.stocks tickers (or run it from the site tab's list via copy), then run pullHighs(); poll window.__done until it equals window.__total, read window.__OUT
      in 45,000-character slices (pre + get_page_text) and save as /home/claude/tw2/data/hi_raw.json. run.sh publishes it as hi.json:
      {read, H:{sym:[last price, 52-week high, all-time high, 'YYYY-MM' of the all-time high]}} (split-adjusted monthly highs, Yahoo). */

window.pullIX = async () => { window.__done = 0; window.__total = 14; window.__OUT = null;
  const res = (d, i) => { const v = d[i]; if (Array.isArray(v)) return v.map(x => res(d, x)); if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = res(d, v[k]); return o; } return v; };
  const recs = v => Array.isArray(v) ? v : (v && Array.isArray(v.columns) && Array.isArray(v.rows)) ? v.rows.map(r => { const o = {}; v.columns.forEach((c, i) => { o[c] = r[i]; }); return o; }) : []; /* old: list of records; new (Dec 10, 2026): {columns, rows} */
  const get = async (u, key) => { for (let k = 0; k < 4; k++) { try { const r = await fetch(u); if (r.ok) { const j = await r.json(); const n = j.nodes.find(x => x && x.data && x.data[0] && x.data[0][key] != null); if (n) return recs(res(n.data, n.data[0][key])); } } catch (e) {} await new Promise(r => setTimeout(r, 1500 * (k + 1))); } return []; };
  const T = {}, BIT = { SP500: 1, NASDAQ100: 2, DOW30: 4 };
  for (const [u, b] of [['/list/sp-500-stocks/', 1], ['/list/nasdaq-100-stocks/', 2], ['/list/dow-jones-stocks/', 4]]) {
    for (const r of await get(u + '__data.json', 'stockData')) { const bits = (r.inIndex || []).reduce((a, x) => a | (BIT[x] || 0), b);
      T[r.s] = [r.n, null, r.marketCap ? +(r.marketCap / 1e9).toFixed(1) : null, (T[r.s] ? T[r.s][3] : 0) | bits, r.change != null ? +r.change : null]; }
    window.__done++; }
  for (const s of ['technology', 'healthcare', 'financials', 'consumer-discretionary', 'communication-services', 'industrials', 'consumer-staples', 'energy', 'utilities', 'real-estate', 'materials']) {
    for (const r of await get('/stocks/sector/' + s + '/__data.json', 'data')) if (T[r.s]) T[r.s][1] = r.sector || s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' '); /* Dec 8, 2026: sector pages no longer send a per-row sector, so name it from the page slug */ window.__done++; await new Promise(r => setTimeout(r, 400)); }
  window.__OUT = JSON.stringify({ read: new Date().toISOString().slice(0, 10), T }); return Object.keys(T).length; };

window.pullIXR = async () => { IXT = IXT.filter(t => t[0] !== '^').concat(['^GSPC', '^IXIC', '^NDX', '^DJI']); /* index benchmarks for Industry Champions (IX.B) */ window.__done = 0; window.__total = IXT.length; window.__OUT = null; const o = {};
  const q = async u => { for (let k = 0; k < 3; k++) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) {} await new Promise(r => setTimeout(r, 800)); } return null; };
  const go = async t => { const j = await q('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t.replace('.', '-')) + '?range=1y&interval=1d');
    try { const R = j.chart.result[0], g = R.meta.gmtoffset, C = R.indicators.quote[0].close, D = []; R.timestamp.forEach((s, i) => { if (C[i] != null) D.push([Math.floor((s + g) / 86400), C[i]]); });
      const L = D[D.length - 1], at = d => { let p = D[0]; for (const x of D) { if (x[0] <= d) p = x; else break; } return p[1]; }, pc = b => b ? +((L[1] / b - 1) * 100).toFixed(1) : null;
      const y0 = Date.UTC(new Date(L[0] * 864e5).getUTCFullYear(), 0, 1) / 864e5 - 1;
      o[t] = [pc(at(L[0] - 7)), pc(at(L[0] - 30)), pc(at(L[0] - 91)), pc(at(y0)), D[0][0] <= L[0] - 360 ? pc(at(L[0] - 365)) : null, +((L[1] / D[D.length - 2][1] - 1) * 100).toFixed(2)]; } catch (e) {} window.__done++; };
  for (let i = 0; i < IXT.length; i += 6) await Promise.all(IXT.slice(i, i + 6).map(go));
  window.__OUT = JSON.stringify(o); return Object.keys(o).length; };

window.pullStrip = async () => { const S = [['^GSPC', 'S&P 500'], ['^DJI', 'Dow 30'], ['^IXIC', 'Nasdaq'], ['^RUT', 'Russell 2000'], ['^TNX', '10-Yr Bond'], ['^VIX', 'VIX'], ['GC=F', 'Gold'], ['BTC-USD', 'Bitcoin'], ['CL=F', 'Crude Oil']];
  window.__done = 0; window.__total = S.length; window.__OUT = null; const rows = [];
  const r4 = v => v == null ? null : +(+v).toPrecision(6);
  for (const [s, n] of S) { let row = null;
    for (let k = 0; k < 3 && !row; k++) { try { const j = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(s) + '?range=1d&interval=5m').then(r => r.json());
        const r = j.chart.result[0], m = r.meta, cl = (r.indicators.quote[0].close || []), _p = cl.filter(v => v != null).map(r4); let pts = _p;
        /* December 31st, 2026: Yahoo sometimes sends no 5-minute points for gold and oil: use its hourly points for the last day instead (never lose the row) */
        if (pts.length < 10) { try { const j5 = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(s) + '?range=1mo&interval=1h').then(q => q.json()), r5 = j5.chart.result[0], c5 = r5.indicators.quote[0].close || [], end = m.regularMarketTime; pts = (r5.timestamp || []).map((x, i) => [x, c5[i]]).filter(x => x[1] != null && x[0] <= end + 60 && x[0] >= end - 82800).map(x => r4(x[1])); } catch (e) {} }
        if (m.regularMarketPrice != null && m.chartPreviousClose != null) row = [s, n, r4(m.regularMarketPrice), r4(m.chartPreviousClose), new Date(m.regularMarketTime * 1000).toISOString(), pts]; } catch (e) {}
      if (!row) await new Promise(r => setTimeout(r, 1500)); }
    if (row) rows.push(row); window.__done++; }
  window.__OUT = JSON.stringify({ read: new Date().toISOString(), S: rows }); return rows.length; };

window.pullHighs = async () => { const S = (window.__SYMS || []).slice(); window.__done = 0; window.__total = S.length; window.__OUT = null; const H = {}, r4 = v => v == null ? null : +(+v).toPrecision(6);
  const one = async t => { for (let k = 0; k < 3; k++) { try { const j = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t.replace('.', '-')) + '?range=max&interval=1mo').then(r => r.json());
        const r = j.chart.result[0], m = r.meta, hi = r.indicators.quote[0].high || [], ts = r.timestamp || []; let a = -1, ai = -1; hi.forEach((v, i) => { if (v != null && v > a) { a = v; ai = i; } });
        const px = m.regularMarketPrice; if (px != null && a > 0) { H[t] = [r4(px), r4(Math.max(m.fiftyTwoWeekHigh || 0, px)), r4(Math.max(a, px)), ai >= 0 ? new Date(ts[ai] * 1000).toISOString().slice(0, 7) : null]; return; } } catch (e) {}
      await new Promise(r => setTimeout(r, 800)); } };
  let i = 0; const work = async () => { while (i < S.length) { const t = S[i++]; await one(t); window.__done++; } };
  await Promise.all(Array.from({ length: 6 }, work)); window.__OUT = JSON.stringify({ read: new Date().toISOString(), H }); return Object.keys(H).length; };
