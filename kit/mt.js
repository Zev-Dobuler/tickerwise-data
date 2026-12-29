/* Tickerwise MARKET TEMPERATURE (Zev approved December 29th, 2026; replaces CNN's Fear & Greed everywhere on the site).
   Run every night on a finance.yahoo.com tab, fire-and-forget like kit/nx.js:
     1. Set window.__SYMS = the Tickerwise stock tickers (TW.stocks, or the R list in pub.json.gz; funds are skipped by the breadth counts).
     2. Run pullMT(); poll window.__done until it equals window.__total; read window.__OUT with get_page_text (one slice, about 30K)
        and save it as /home/claude/tw2/data/mt_raw.json. run.sh runs kit/mt.py, which checks it and publishes mt.json + the MK.mt / MK.fg data.
   The recipe (seven readings, each ranked against its own last 756 trading days = 3 years, equal weight, 5-day average):
     part   Participation: share of our stocks above their 50-day average
     ground New ground: our stocks at 52-week highs minus those at lows, as a share of stocks with a year of history
     trend  Index trend: S&P 500 against its 200-day average
     prot   Protection price: VIX against 3-month VIX (flipped: high = fear)
     credit Credit appetite: junk-bond fund (HYG) against Treasury fund (IEF), 20 trading days
     rot    Risk-on rotation: consumer + tech funds (XLY, XLK) against staples + utilities (XLP, XLU), 20 trading days
     thrill Thrill seeking: high-beta stocks (SPHB) against low-volatility stocks (SPLV), 20 trading days
   Bands: Freezing 0-20, Cold 20-40, Mild 40-60, Warm 60-80, Hot 80-100. Back-tested December 29th, 2026 (deck: Tickerwise: Our Own Market Mood Index).
   Known limit: past breadth uses today's stock list (survivor bias); today's reading is not affected. */
window.pullMT = async () => {
  const SYMS = (window.__SYMS || []).filter(s => s && s[0] !== '^');
  const SER = ['^GSPC', '^DJI', '^IXIC', 'HYG', 'IEF', 'XLY', 'XLK', 'XLP', 'XLU', '^VIX', '^VIX3M', 'SPHB', 'SPLV'];
  window.__total = SER.length + SYMS.length; window.__done = 0; window.__OUT = null;
  const get = async (t) => { for (let k = 0; k < 3; k++) { try { const r = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t) + '?period1=1262304000&period2='+Math.floor(Date.now()/1000)+'&interval=1d'); if (r.ok) { const j = await r.json(); const x = j.chart.result[0]; const ac = x.indicators.adjclose && x.indicators.adjclose[0].adjclose; const c = ac || x.indicators.quote[0].close; const o = {}; Object.defineProperty(o, '_t', { value: x.meta.instrumentType }); x.timestamp.forEach((ts, i) => { if (c[i] != null) o[new Date((ts - 3600 * 5) * 1000).toISOString().slice(0, 10)] = c[i]; }); return o; } } catch (e) {} await new Promise(r => setTimeout(r, 700)); } return null; };
  const H = {}; for (const t of SER) { H[t] = await get(t); window.__done++; }
  const ny = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date()).reduce((a, p) => (a[p.type] = p.value, a), {});
  const nyDay = ny.year + '-' + ny.month + '-' + ny.day, closed = +ny.hour >= 17;
  const dates = Object.keys(H['^GSPC']).filter(d => d >= '2010-01-01' && (d < nyDay || closed)).sort(); const N = dates.length; const di = {}; dates.forEach((d, i) => di[d] = i);
  const ser = t => { let l = null; return dates.map(d => { const v = H[t] && H[t][d]; if (v != null) l = v; return l; }); };
  const S = {}; SER.forEach(t => S[t] = ser(t));
  /* breadth across our stocks */
  const cnt = new Array(N).fill(0), above = new Array(N).fill(0), c52 = new Array(N).fill(0), hi = new Array(N).fill(0), lo = new Array(N).fill(0);
  const one = async t => { const o = await get(t); window.__done++; if (!o || (o._t && o._t !== 'EQUITY')) return; const s = dates.map(d => o[d] != null ? o[d] : null);
    let q = [], sum = 0; const win = [];
    for (let i = 0; i < N; i++) { const v = s[i]; if (v == null) { q = []; sum = 0; win.length = 0; continue; }
      q.push(v); sum += v; if (q.length > 50) sum -= q.shift(); if (q.length === 50) { cnt[i]++; if (v > sum / 50) above[i]++; }
      win.push(v); if (win.length > 252) win.shift(); if (win.length === 252) { c52[i]++; let mx = -1e18, mn = 1e18; for (const w of win) { if (w > mx) mx = w; if (w < mn) mn = w; } if (v >= mx) hi[i]++; else if (v <= mn) lo[i]++; } } };
  for (let k = 0; k < SYMS.length; k += 20) await Promise.all(SYMS.slice(k, k + 20).map(one));
  /* raw readings */
  const rN = (a, i, n) => i >= n && a[i] && a[i - n] ? a[i] / a[i - n] - 1 : null;
  const R = { part: [], ground: [], trend: [], prot: [], credit: [], rot: [], thrill: [] };
  for (let i = 0; i < N; i++) {
    R.part.push(cnt[i] > 150 ? above[i] / cnt[i] : null);
    R.ground.push(c52[i] > 150 ? (hi[i] - lo[i]) / c52[i] : null);
    let ma = null; if (i >= 199) { let s = 0, ok = true; for (let k = i - 199; k <= i; k++) { if (S['^GSPC'][k] == null) { ok = false; break; } s += S['^GSPC'][k]; } if (ok) ma = s / 200; }
    R.trend.push(ma ? S['^GSPC'][i] / ma - 1 : null);
    R.prot.push(S['^VIX'][i] && S['^VIX3M'][i] ? -(S['^VIX'][i] / S['^VIX3M'][i]) : null);
    const h = rN(S.HYG, i, 20), f = rN(S.IEF, i, 20); R.credit.push(h != null && f != null ? h - f : null);
    const a = [rN(S.XLY, i, 20), rN(S.XLK, i, 20), rN(S.XLP, i, 20), rN(S.XLU, i, 20)]; R.rot.push(a.every(x => x != null) ? (a[0] + a[1]) / 2 - (a[2] + a[3]) / 2 : null);
    const p = rN(S.SPHB, i, 20), q = rN(S.SPLV, i, 20); R.thrill.push(p != null && q != null ? p - q : null); }
  const W = 756, MINN = 500, keys = Object.keys(R);
  const pct = arr => arr.map((v, i) => { if (v == null) return null; let n = 0, b = 0; for (let k = Math.max(0, i - W); k < i; k++) { const x = arr[k]; if (x == null) continue; n++; if (x < v) b++; else if (x === v) b += 0.5; } return n >= MINN ? 100 * b / n : null; });
  const P = {}; keys.forEach(k => P[k] = pct(R[k]));
  const raw0 = dates.map((_, i) => { const v = keys.map(k => P[k][i]); return v.every(x => x != null) ? v.reduce((a, b) => a + b, 0) / v.length : null; });
  const T = raw0.map((v, i) => { if (v == null || i < 4) return null; let s = 0; for (let k = 0; k < 5; k++) { if (raw0[i - k] == null) return null; s += raw0[i - k]; } return s / 5; });
  const s0 = T.findIndex(x => x != null), L = N - 1;
  const band = v => v < 20 ? 'Freezing' : v < 40 ? 'Cold' : v < 60 ? 'Mild' : v < 80 ? 'Warm' : 'Hot';
  const ago = n => { const i = Math.max(s0, L - n); return T[i] != null ? Math.round(T[i]) : null; };
  const yy = d => d.slice(2, 4) + d.slice(5, 7) + d.slice(8, 10);
  /* weekly (last trading day of each week) since the start */
  const wk = []; for (let i = s0; i <= L; i++) { const nx = i < L ? new Date(dates[i + 1]) : null, cur = new Date(dates[i]); if (!nx || nx.getUTCDay() <= cur.getUTCDay() || (nx - cur) > 3 * 864e5) wk.push(i); }
  const r1 = v => v == null ? null : Math.round(v), r4 = v => v == null ? null : +v.toFixed(4);
  const BN = ['Freezing', 'Cold', 'Mild', 'Warm', 'Hot'], HZ = [21, 63, 126, 252], IX = ['^GSPC', '^DJI', '^IXIC'];
  const bi = v => Math.min(4, Math.floor(v / 20));
  /* every day in each band: average return and share of gains after 1, 3, 6, 12 months, per index */
  const FW = BN.map((b, k) => { const days = []; for (let i = s0; i <= L; i++) if (bi(T[i]) === k) days.push(i);
    return [b, days.length, IX.map(t => HZ.map(h => { let n = 0, s = 0, u = 0; days.forEach(i => { if (i + h <= L && S[t][i] && S[t][i + h]) { const r = S[t][i + h] / S[t][i] - 1; n++; s += r; if (r > 0) u++; } }); return n ? [+(100 * s / n).toFixed(1), Math.round(100 * u / n), n] : null; }))]; });
  /* episodes: first day in a band after 10+ trading days outside it; last 12 per band, S&P 500 / Dow / Nasdaq after 1, 3, 6, 12 months */
  const EP = {}; BN.forEach(b => EP[b] = []); const lastIn = {};
  for (let i = s0; i <= L; i++) { const b = BN[bi(T[i])]; if (lastIn[b] == null || i - lastIn[b] > 10) EP[b].push([yy(dates[i]), Math.round(T[i]), IX.map(t => HZ.map(h => i + h <= L && S[t][i] && S[t][i + h] ? +(100 * (S[t][i + h] / S[t][i] - 1)).toFixed(1) : null))]); lastIn[b] = i; }
  const EPN = {}; BN.forEach(b => { EPN[b] = EP[b].length; EP[b] = EP[b].slice(-12); });
  /* Off The High "what happened next": every entry into a band after 20+ trading days outside it; Dow, S&P 500, Nasdaq after 21, 42, 63, 126, 252 trading days
     (about 30, 60, 90, 180, 360 calendar days); per cell [median, average, % up, count, worst, best] */
  const EH = [21, 42, 63, 126, 252], IX2 = ['^DJI', '^GSPC', '^IXIC'], OE = BN.map(() => []), last2 = {};
  for (let i = s0; i <= L; i++) { const k = bi(T[i]); if (last2[k] == null || i - last2[k] > 20) OE[k].push(i); last2[k] = i; }
  const OH = BN.map((b, k) => [b, OE[k].length, OE[k].length ? yy(dates[OE[k][OE[k].length - 1]]) : null, IX2.map(t => EH.map(h => { const a = OE[k].filter(i => i + h <= L && S[t][i] && S[t][i + h]).map(i => 100 * (S[t][i + h] / S[t][i] - 1)).sort((x, y) => x - y); if (!a.length) return null; const f = v => +v.toFixed(1); return [f(a[Math.floor(a.length / 2)]), f(a.reduce((x, y) => x + y, 0) / a.length), Math.round(100 * a.filter(v => v > 0).length / a.length), a.length, f(a[0]), f(a[a.length - 1])]; }))]);
  const comp = keys.map(k => [k, r1(P[k][L]), r4(R[k][L])]);
  const out = { v: 1, read: new Date().toISOString().slice(0, 10), asof: dates[L], s: +T[L].toFixed(1), r: band(T[L]),
    pc: ago(1), pw: ago(5), pm: ago(21), py: ago(252), start: dates[s0], stocks: cnt[L],
    comp, extra: { above: above[L], cnt: cnt[L], hi: hi[L], lo: lo[L], c52: c52[L], vix: r4(S['^VIX'][L]), vix3m: r4(S['^VIX3M'][L]), spx: r4(S['^GSPC'][L]) },
    last5: [L - 4, L - 3, L - 2, L - 1, L].map(i => [yy(dates[i]), +raw0[i].toFixed(1), +T[i].toFixed(1)]),
    W0: yy(dates[wk[0]]), WD: wk.map(i => yy(dates[i])).join(''), W: wk.map(i => r1(T[i])).join(','), WS: wk.map(i => Math.round(S['^GSPC'][i])).join(','),
    CW: keys.map(k => [k, wk.slice(-104).map(i => r1(P[k][i])).join(',')]),
    FW, EP, EPN, OH };
  window.__OUT = JSON.stringify(out); return out.s; };
