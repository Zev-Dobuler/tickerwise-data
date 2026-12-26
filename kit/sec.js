/* SEC EDGAR company numbers (Zev, Dec 26, 2026: "lean on SEC EDGAR data as much as possible because that's free").
   Run on a www.sec.gov tab (any page) with window.STK = [tickers]; then: window.pullSEC().catch(e => window.__err = String(e)).
   Poll window.__sdone until it equals STK.length, then read window.__OUT (JSON) with get_page_text in <=45,000-character slices
   and save it as /home/claude/tw2/data/sec_raw.json. kit/sec.py turns it into quarterly rows, margins and goodwill numbers.
   Fair access: one request at a time, ~150 ms apart (SEC limit: 10 a second). Foreign filers (20-F/40-F, no us-gaap quarters) come back in __OUT.miss.
   Per ticker: {cik, name, rt (revenue tag used), nt (net income tag), Q: {field: [[end, value_musd], ...]} for quarters (3-month values, from direct facts
   or year-to-date differences; Q4 = year minus 9 months), I: {field: [[end, value_musd], ...]} for balance-sheet instants, sh: [[end, shares_m], ...]}. */
window.pullSEC = async () => {
  const sl = ms => new Promise(r => setTimeout(r, ms)), DAY = 864e5, dur = f => (new Date(f.end) - new Date(f.start)) / DAY;
  const map = await (await fetch('/files/company_tickers.json')).json(), CIK = {}; Object.values(map).forEach(x => { CIK[x.ticker.replace('.', '-')] = x; });
  const facts = (g, tag, unit) => { const t = g[tag]; if (!t || !t.units) return null; const u = t.units[unit || 'USD'] || null; if (!u) return null; const dd = {};
    u.forEach(f => { const k = (f.start || '') + '|' + f.end; if (!dd[k] || f.filed > dd[k].filed) dd[k] = f; }); return Object.values(dd); };
  const quarters = F => { if (!F) return null; const Q = {};
    F.filter(f => f.start && dur(f) >= 80 && dur(f) <= 120).forEach(f => { Q[f.end] = f.val; });
    const byS = {}; F.filter(f => f.start).forEach(f => { (byS[f.start] = byS[f.start] || []).push(f); });
    Object.values(byS).forEach(L => { L.sort((a, b) => a.end < b.end ? -1 : 1); for (let i = 1; i < L.length; i++) { const gap = (new Date(L[i].end) - new Date(L[i - 1].end)) / DAY;
      if (gap >= 80 && gap <= 120 && Q[L[i].end] == null) Q[L[i].end] = L[i].val - L[i - 1].val; } });
    /* Q4 when the 10-K's year and the 10-Qs' year-to-date start a few days apart (52/53-week years): year minus the three quarters inside it */
    F.filter(f => f.start && dur(f) >= 350 && dur(f) <= 380).forEach(y => { if (Q[y.end] != null) return; const inq = Object.keys(Q).filter(e => e > y.start && e < y.end && (new Date(y.end) - new Date(e)) / DAY >= 60);
      if (inq.length === 3) Q[y.end] = y.val - inq.reduce((a, e) => a + Q[e], 0); });
    /* a full year filed as if it were a quarter: drop a value over 2.5x both neighbouring quarters, then rebuild that Q4 from the year */
    const ks = Object.keys(Q).sort(), bad = !ks.every(e => Q[e] > 0) ? [] : ks.filter((e, i) => i > 0 && i < ks.length - 1 && Math.abs(Q[e]) > 2.5 * Math.max(Math.abs(Q[ks[i - 1]]), Math.abs(Q[ks[i + 1]])));
    bad.forEach(e => delete Q[e]);
    if (bad.length) F.filter(f => f.start && dur(f) >= 350 && dur(f) <= 380 && bad.includes(f.end)).forEach(y => { const inq = Object.keys(Q).filter(e => e > y.start && e < y.end && (new Date(y.end) - new Date(e)) / DAY >= 60);
      if (inq.length === 3) Q[y.end] = y.val - inq.reduce((a, e) => a + Q[e], 0); });
    const out = Object.entries(Q).filter(([e]) => e >= '2023-01-01').sort().map(([e, v]) => [e, Math.round(v / 1e4) / 100]); return out.length ? out : null; };
  const instants = F => { if (!F) return null; const out = F.filter(f => !f.start && f.end >= '2023-01-01').sort((a, b) => a.end < b.end ? -1 : 1).map(f => [f.end, Math.round(f.val / 1e4) / 100]);
    const m = {}; out.forEach(([e, v]) => m[e] = v); const o = Object.entries(m).sort(); return o.length ? o : null; };
  const fresh = s => s && s.length ? s[s.length - 1][0] : '';
  const pick = (g, tags, maxEnd) => { for (const t of tags) { const q = quarters(facts(g, t)); if (q && fresh(q) >= maxEnd) return [q, t]; } return [null, null]; };
  const BANK = new Set(['JPM', 'BAC', 'C', 'WFC', 'GS', 'MS', 'SCHW', 'IBKR', 'SOFI', 'USB', 'PNC', 'TFC', 'BNY', 'STT', 'NTRS', 'FITB', 'MTB', 'HBAN', 'RF', 'KEY', 'CFG', 'SYF', 'COF', 'AXP', 'RJF', 'HOOD', 'RKT', 'BLK', 'TROW', 'BEN', 'IVZ', 'AMP']);
  const out = {}, miss = []; window.__sdone = 0;
  for (const t of window.STK) {
    const c = CIK[t]; if (!c) { miss.push(t + ':nocik'); window.__sdone++; continue; }
    try { const r = await fetch('https://data.sec.gov/api/xbrl/companyfacts/CIK' + String(c.cik_str).padStart(10, '0') + '.json');
      if (!r.ok) { miss.push(t + ':' + r.status); } else { const j = await r.json(), g = (j.facts || {})['us-gaap'], dei = (j.facts || {}).dei || {};
        if (!g) miss.push(t + ':nogaap'); else {
          const revTags = BANK.has(t) ? ['RevenuesNetOfInterestExpense', 'Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax'] : ['RevenueFromContractWithCustomerExcludingAssessedTax', 'RevenueFromContractWithCustomerIncludingAssessedTax', 'Revenues', 'SalesRevenueNet', 'RevenuesNetOfInterestExpense'];
          let maxEnd = ''; revTags.forEach(x => { const q = quarters(facts(g, x)); if (fresh(q) > maxEnd) maxEnd = fresh(q); });
          const cut = maxEnd ? new Date(new Date(maxEnd) - 100 * DAY).toISOString().slice(0, 10) : '';
          const [rev, rt] = pick(g, revTags, cut);
          const [ni, nt] = pick(g, ['NetIncomeLoss', 'NetIncomeLossAvailableToCommonStockholdersBasic', 'ProfitLoss'], cut);
          const q = x => quarters(facts(g, x));
          const sh = (facts(dei, 'EntityCommonStockSharesOutstanding', 'shares') || []).filter(f => f.end >= '2023-01-01').sort((a, b) => a.end < b.end ? -1 : 1).map(f => [f.end, Math.round(f.val / 1e4) / 100]);
          out[t] = { cik: c.cik_str, name: c.title, rt, nt, Q: { rev, ni, op: q('OperatingIncomeLoss'), gp: q('GrossProfit'), cor: q('CostOfRevenue') || q('CostOfGoodsAndServicesSold'),
              cfo: q('NetCashProvidedByUsedInOperatingActivities'), cap: q('PaymentsToAcquirePropertyPlantAndEquipment') || q('PaymentsToAcquireProductiveAssets'),
              acq: q('PaymentsToAcquireBusinessesNetOfCashAcquired'), gwi: q('GoodwillImpairmentLoss'), iai: q('ImpairmentOfIntangibleAssetsExcludingGoodwill') || q('ImpairmentOfIntangibleAssetsFinitelived'),
              dil: (() => { const F = facts(g, 'WeightedAverageNumberOfDilutedSharesOutstanding', 'shares'); if (!F) return null; const m = {}; F.filter(f => f.start && dur(f) >= 80 && dur(f) <= 120 && f.end >= '2023-01-01').forEach(f => { m[f.end] = Math.round(f.val / 1e4) / 100; }); const o = Object.entries(m).sort(); return o.length ? o : null; })() },
            I: { gw: instants(facts(g, 'Goodwill')), ia: instants(facts(g, 'IntangibleAssetsNetExcludingGoodwill')), as: instants(facts(g, 'Assets')),
              cash: instants(facts(g, 'CashAndCashEquivalentsAtCarryingValue')), ltd: instants(facts(g, 'LongTermDebtNoncurrent')) || instants(facts(g, 'LongTermDebt')),
              eq: instants(facts(g, 'StockholdersEquity')) }, sh };
        } } } catch (e) { miss.push(t + ':err'); }
    window.__sdone++; await sl(150); }
  window.__OUT = JSON.stringify({ read: new Date().toISOString().slice(0, 10), src: 'SEC EDGAR filings (data.sec.gov XBRL companyfacts)', T: out, miss }); return Object.keys(out).length; };

/* Zacks consensus EPS by quarter via Nasdaq.com (Zev, Dec 26, 2026: "I want EPS estimates to come from Zacks"). Run on a www.nasdaq.com tab with window.STK set:
   window.pullNQ(); poll window.__ndone; read window.__OUT -> /home/claude/tw2/data/nq_raw.json = {read, src, T: {ticker: [[fiscal quarter end "Mon YYYY", consensus EPS, analysts], ...]}}. */
window.pullNQ = async () => { const T = {}; window.__ndone = 0;
  for (const t of window.STK) { try { const r = await fetch('https://api.nasdaq.com/api/analyst/' + encodeURIComponent(t.replace('-', '.')) + '/earnings-forecast').then(x => x.json());
      const q = r && r.data && r.data.quarterlyForecast && r.data.quarterlyForecast.rows; if (q) T[t] = q.map(x => [x.fiscalEnd, x.consensusEPSForecast, x.noOfEstimates]); } catch (e) {}
    window.__ndone++; await new Promise(z => setTimeout(z, 250)); }
  window.__OUT = JSON.stringify({ read: new Date().toISOString().slice(0, 10), src: 'Zacks consensus via Nasdaq.com', T }); return Object.keys(T).length; };
