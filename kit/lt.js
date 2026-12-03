/* Tickerwise long-term returns (Dec 3, 2026) -> lt.json: 5, 10, 20 and 30-year price changes for the Markets tables
   (Global Markets, Currencies, Commodities, Volatility, Sector & Style Returns) and the Market Heatmap 5Y/10Y/20Y/30Y tabs,
   plus the monthly RSP/IWM vs SPY long-run chart on Breadth.
   Nightly: on a finance.yahoo.com tab, javascript_tool with `window.LTK = [every Holdings and Wish List ticker + every key of
   "T" in the repo's nx.json IX]` followed by this file, then `pullLT()` (not awaited); poll window.__done; window.__LT is the
   JSON text (about 21,000 characters). Show it in <main><article><pre>, read with get_page_text, save the exact JSON to
   /home/claude/tw2/data/lt_raw.json. run.sh copies it to lt.json. A failed pull keeps the previous lt.json. */
window.__done = false; window.__LT = null;
const LTM = ['^GSPC','^IXIC','^DJI','^RUT','RSP','ES=F','NQ=F','YM=F','RTY=F','^STOXX50E','^GDAXI','^FTSE','^FCHI','^N225','^HSI','000001.SS','^KS11','^TWII','^BSESN','^TA125.TA','EEM','FXI','KWEB','EWT','DX-Y.NYB','EURUSD=X','JPY=X','CNY=X','TWD=X','BTC-USD','BZ=F','CL=F','NG=F','GC=F','SI=F','HG=F','URA','BDRY','ITA','^VIX','^VIX3M','^MOVE','HYG','IEF','SPY','QQQ','IWM','XLK','XLF','XLV','XLE','XLI','XLY','XLP','XLU','XLB','XLRE','XLC'];
async function ltChart(s) { for (let k = 0; k < 3; k++) { try { const j = await (await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(s.replace('.', '-')) + '?range=max&interval=1mo')).json(); return j.chart.result[0]; } catch (e) { await new Promise(r => setTimeout(r, 800)); } } return null; }
function ltRet(r) {
  const t = r.timestamp || [], c = r.indicators.quote[0].close, P = t.map((x, i) => [x, c[i]]).filter(p => p[1] != null); if (!P.length) return null;
  const last = r.meta.regularMarketPrice || P[P.length - 1][1], lt = P[P.length - 1][0];
  const f = y => { const tg = lt - y * 365.25 * 86400; let b = null; for (const p of P) { if (p[0] <= tg + 20 * 86400) b = p; else break; } if (!b || P[0][0] > tg + 40 * 86400) return null; return Math.round((last / b[1] - 1) * 1000) / 10; };
  return [f(5), f(10), f(20), f(30)];
}
async function pullLT() {
  const M = {}, T = {}, run = async (L, O) => { for (let i = 0; i < L.length; i += 15) await Promise.all(L.slice(i, i + 15).map(async s => { const r = await ltChart(s); const v = r && ltRet(r); if (v && v.some(x => x != null)) O[s] = v; })); };
  await run(LTM, M); await run([...new Set(window.LTK || [])], T);
  const adj = async s => { const r = await ltChart(s); return Object.fromEntries(r.timestamp.map((t, i) => [new Date(t * 1000).toISOString().slice(0, 7), r.indicators.adjclose[0].adjclose[i]]).filter(p => p[1] != null)); };
  let brl = null; try { const [R, S, I] = await Promise.all(['RSP', 'SPY', 'IWM'].map(adj)); const K = Object.keys(R).sort().filter(k => S[k] && I[k]), k0 = K[0];
    brl = { d0: k0, rsp: K.map(k => Math.round(((R[k] / S[k]) / (R[k0] / S[k0]) * 100 - 100) * 10) / 10), iwm: K.map(k => Math.round(((I[k] / S[k]) / (I[k0] / S[k0]) * 100 - 100) * 10) / 10) }; } catch (e) {}
  window.__LT = JSON.stringify({ asof: new Date().toISOString().slice(0, 10), M, T, brl }); window.__done = true;
}
