/* SEC EDGAR company numbers (Zev, Dec 26, 2026: "lean on SEC EDGAR data as much as possible because that's free").
   Two steps, so a fix can be re-run without downloading again:
   1. On a www.sec.gov tab (any page), window.STK = [tickers]; window.pullSEC().catch(e => window.__err = String(e)).
      Poll window.__sdone until it equals STK.length. Raw facts for the tags below stay in window.__RAW (no reload!).
   2. window.buildSEC() -> window.__B (per ticker) and window.__OUT. __OUT is too big to read whole (2.7 MB for 667 tickers): read window.exportSEC(list)
      in 44,000-character chunks (see exportSEC below), then kit/secx.py sec -> sec_raw.json; add nq_raw.json (pullNQ) and ye_raw.json (Yahoo), run kit/sec.py -> sec.json.
      kit/sec_check.py compares sec.json with the stored Fiscal.ai numbers; kit/secwx.py writes sec.json into the report datasets.
   Fair access: one request at a time, ~150 ms apart (SEC limit: 10 a second). Foreign filers (20-F/40-F, no us-gaap quarters) come back in __OUT.miss.
   Per ticker: {cik, name, rt (revenue tag used), nt (net income tag), fill (quarters filled from a second tag), Q: {field: [[end, value_musd], ...]} for quarters
   (3-month values from direct facts or year-to-date differences; Q4 = year minus the three quarters inside it), I: {field: [[end, value_musd], ...]} balance-sheet instants, sh: [[end, shares_m], ...]}.
   Quarter rules (Dec 27, 2026): direct 3-month facts first, then year-to-date differences taken as of the same filing (APLD restated its Q1), then
   Q4 = year minus the three quarters inside it; quarter-ends within 10 days are one quarter (52/53-week calendars); a fact 50x off another filing of the same
   period is a scale slip and dropped (ANET FY2024 net income refiled as 2852); a full year tagged as a quarter is rebuilt, but only at a fiscal-year end (LHX;
   QBTS's genuine $15.0M Q1 2025 stays); revenue never negative; among current revenue tags the largest total wins (MET: Revenues, not contract revenue);
   banks/brokers use revenue after interest costs (RevenuesNetOfInterestExpense, else net interest income + noninterest income); net income = NetIncomeLoss.
   CIK overrides in window.SEC_CIK (SYY's new holding company has no financials, so SYY uses CIK 96021). Per-company tag choices: window.SEC_FIX. */
window.SEC_TAGS = ['RevenueFromContractWithCustomerExcludingAssessedTax', 'RevenueFromContractWithCustomerIncludingAssessedTax', 'Revenues', 'SalesRevenueNet', 'RegulatedAndUnregulatedOperatingRevenue', 'RevenuesNetOfInterestExpense',
  'InterestIncomeExpenseNet', 'NoninterestIncome', 'NetIncomeLoss', 'NetIncomeLossAvailableToCommonStockholdersBasic', 'ProfitLoss', 'OperatingIncomeLoss', 'GrossProfit', 'CostOfRevenue',
  'CostOfGoodsAndServicesSold', 'NetCashProvidedByUsedInOperatingActivities', 'NetCashProvidedByUsedInOperatingActivitiesContinuingOperations', 'PaymentsToAcquirePropertyPlantAndEquipment', 'PaymentsToAcquireProductiveAssets',
  'PaymentsToAcquireBusinessesNetOfCashAcquired', 'GoodwillImpairmentLoss', 'ImpairmentOfIntangibleAssetsExcludingGoodwill', 'ImpairmentOfIntangibleAssetsFinitelived',
  'WeightedAverageNumberOfDilutedSharesOutstanding', 'Goodwill', 'IntangibleAssetsNetExcludingGoodwill', 'Assets', 'CashAndCashEquivalentsAtCarryingValue', 'LongTermDebtNoncurrent', 'LongTermDebt', 'StockholdersEquity'];
window.pullSEC = async () => {
  const sl = ms => new Promise(r => setTimeout(r, ms));
  const map = await (await fetch('/files/company_tickers.json')).json(), CIK = {}; Object.values(map).forEach(x => { CIK[x.ticker.replace('.', '-')] = x; });
  window.__RAW = window.__RAW || {}; window.__smiss = []; window.__sdone = 0;
  for (const t of window.STK) {
    /* per-company filer override: SYY's new holding company (CIK 2134688, Dec 2026) has no financials yet; Sysco Corporation keeps filing them */
    const c = (window.SEC_CIK || { SYY: { cik_str: 96021, title: 'SYSCO CORP' } })[t] || CIK[t]; if (!c) { window.__smiss.push(t + ':nocik'); window.__sdone++; continue; }
    if (window.__RAW[t]) { window.__sdone++; continue; }
    try { const r = await fetch('https://data.sec.gov/api/xbrl/companyfacts/CIK' + String(c.cik_str).padStart(10, '0') + '.json');
      if (!r.ok) window.__smiss.push(t + ':' + r.status); else { const j = await r.json(), g = (j.facts || {})['us-gaap'], dei = (j.facts || {}).dei || {};
        if (!g) window.__smiss.push(t + ':nogaap'); else {
          const G = {}; window.SEC_TAGS.forEach(tag => { const u = g[tag] && g[tag].units; if (!u) return; const L = u.USD || u.shares; if (!L) return;
            G[tag] = L.filter(f => f.end >= '2022-01-01').map(f => [f.start || '', f.end, f.val, f.filed]); });
          const sh = ((dei.EntityCommonStockSharesOutstanding || {}).units || {}).shares || [];
          window.__RAW[t] = { cik: c.cik_str, name: c.title, G, sh: sh.filter(f => f.end >= '2023-01-01').map(f => [f.end, f.val, f.filed]) };
        } } } catch (e) { window.__smiss.push(t + ':err'); }
    window.__sdone++; await sl(150); }
  return Object.keys(window.__RAW).length; };

/* Quarters from one tag's facts [[start, end, value, filed], ...] -> {end: [value, filed, priority]} (3 = direct 3-month fact, 2 = year-to-date difference, 1 = year minus 3 quarters).
   nonneg (revenue): a negative quarter is a mixed-basis artefact (restated year minus original quarters) and is dropped, never shown. */
/* scale slips: a fact 50x+ smaller or larger than another filing of the same period (ANET's FY2024 net income refiled as 2852 instead of 2,852,054,000 in Apr 2026) is dropped */
window.secClean = raw => { const by = {}; (raw || []).forEach(f => { const k = f[0] + '|' + f[1]; (by[k] = by[k] || []).push(f); });
  const out = []; Object.values(by).forEach(L => { if (L.length < 2) { out.push(...L); return; }
    const mags = L.map(f => Math.abs(f[2])).filter(v => v > 0).sort((a, b) => a - b), med = mags.length ? mags[Math.floor(mags.length / 2)] : 0;
    L.forEach(f => { const a = Math.abs(f[2]); if (med && a > 0 && (a * 50 < med || a > med * 50)) return; out.push(f); }); }); return out; };
window.secQuarters = (raw, nonneg) => {
  const DAY = 864e5, D = s => new Date(s), dur = f => (D(f[1]) - D(f[0])) / DAY, gap = (a, b) => Math.abs(D(a) - D(b)) / DAY;
  raw = window.secClean(raw);
  const all = (raw || []).filter(f => f[0]), dd = {}; (raw || []).forEach(f => { const k = f[0] + '|' + f[1]; if (!dd[k] || f[3] > dd[k][3]) dd[k] = f; });
  const F = Object.values(dd); if (!F.length) return null; const Q = {}, YD = {};
  const put = (e, v, fl, pr) => { if (Q[e] && (Q[e][2] > pr || (Q[e][2] === pr && Q[e][1] >= fl))) return; Q[e] = [v, fl, pr]; };
  F.filter(f => f[0] && dur(f) >= 80 && dur(f) <= 120).forEach(f => put(f[1], f[2], f[3], 3));
  /* year-to-date difference: the earlier period is taken as it stood when the later figure was filed (APLD restated its Q1 later; mixing the two gave a wrong Q2) */
  all.filter(b => dur(b) > 120 && dur(b) <= 380).forEach(b => { const cands = all.filter(a => a[0] === b[0] && gap(a[1], b[1]) >= 80 && gap(a[1], b[1]) <= 120 && a[1] < b[1]); if (!cands.length) return;
    const ends = [...new Set(cands.map(a => a[1]))]; if (ends.length !== 1) return;
    const asof = cands.filter(a => a[3] <= b[3]).sort((x, y) => x[3] < y[3] ? 1 : -1)[0] || cands.sort((x, y) => x[3] < y[3] ? -1 : 1)[0];
    const e = b[1], v = b[2] - asof[2]; if (!YD[e] || b[3] > YD[e][1]) YD[e] = [v, b[3]]; });
  /* a direct 3-month fact that copies another quarter's value and disagrees with its year-to-date difference by 2%+ is a tagging slip: use the difference (APLD Feb 2026) */
  Object.entries(YD).forEach(([e, [v, fl]]) => { const q = Q[e]; if (!q) { put(e, v, fl, 2); return; }
    if (q[2] === 3 && Math.abs(q[0] - v) > 0.02 * Math.abs(v) && Object.keys(Q).some(e2 => e2 !== e && gap(e2, e) > 10 && Q[e2][2] === 3 && Math.abs(Q[e2][0] - q[0]) <= 0.001 * Math.abs(q[0]))) Q[e] = [v, fl, 2]; });
  /* one quarter = ends within 10 days (52/53-week calendars): keep the direct fact, then the newest filing */
  const merge = () => { const ks = Object.keys(Q).sort(); for (let i = 1; i < ks.length; i++) { const a = ks[i - 1], b = ks[i]; if (!Q[a] || !Q[b] || gap(a, b) > 10) continue;
    const ka = Q[a][2] > Q[b][2] || (Q[a][2] === Q[b][2] && Q[a][1] >= Q[b][1]) ? a : b; delete Q[ka === a ? b : a]; } };
  merge();
  const yrs = F.filter(f => f[0] && dur(f) >= 350 && dur(f) <= 380);
  const q4 = force => yrs.forEach(y => { const have = Object.keys(Q).find(e => gap(e, y[1]) <= 10); if (have && !force) return; if (have && force && !force.includes(have)) return;
    const inq = Object.keys(Q).filter(e => e > y[0] && gap(e, y[1]) >= 60 && D(e) < D(y[1])); if (inq.length !== 3) return;
    if (have) delete Q[have]; Q[y[1]] = [y[2] - inq.reduce((a, e) => a + Q[e][0], 0), y[3], 1]; });
  q4(null); merge();
  /* a full year filed as if it were a quarter: a value over 2.5x both neighbours (all positive) is rebuilt from the year */
  const ks = Object.keys(Q).sort(), pos = ks.every(e => Q[e][0] > 0);
  const bad = !pos ? [] : ks.filter((e, i) => i > 0 && i < ks.length - 1 && Math.abs(Q[e][0]) > 2.5 * Math.max(Math.abs(Q[ks[i - 1]][0]), Math.abs(Q[ks[i + 1]][0])));
  if (bad.length) q4(bad);
  /* no proper year fact (LHX tags its full year with Q4 dates): the oversized value is the year, so Q4 = it minus the three quarters before it */
  const fyMD = yrs.map(y => y[1].slice(5)), atFYE = e => fyMD.some(md => Math.abs(D('2001-' + md) - D('2001-' + e.slice(5))) / DAY <= 10 || Math.abs(D('2001-' + md) - D('2001-' + e.slice(5))) / DAY >= 355);
  /* only at a fiscal-year end: a genuine one-off spike (QBTS's $15.0M Q1 2025 system sale) is kept as filed */
  bad.forEach(e => { if (!Q[e] || Q[e][2] === 1 || !atFYE(e)) return; const prev = Object.keys(Q).sort().filter(x => x < e && gap(x, e) <= 300); if (prev.length < 3) return;
    const p3 = prev.slice(-3); Q[e] = [Q[e][0] - p3.reduce((a, x) => a + Q[x][0], 0), Q[e][1], 1]; });
  if (nonneg) Object.keys(Q).forEach(e => { if (Q[e][0] < 0) delete Q[e]; });
  return Q; };

window.buildSEC = (only) => {
  const DAY = 864e5, D = s => new Date(s), dur = f => (D(f[1]) - D(f[0])) / DAY, gap = (a, b) => Math.abs(D(a) - D(b)) / DAY;
  const BANK = new Set(['JPM', 'BAC', 'C', 'WFC', 'GS', 'MS', 'SCHW', 'IBKR', 'SOFI', 'USB', 'PNC', 'TFC', 'BNY', 'STT', 'NTRS', 'FITB', 'MTB', 'HBAN', 'RF', 'KEY', 'CFG', 'SYF', 'COF', 'AXP', 'RJF', 'HOOD', 'RKT', 'BLK', 'TROW', 'BEN', 'IVZ', 'AMP',
    'ALLY', 'EWBC', 'PNFP', 'FCNCA', 'CG', 'EVR', 'VIRT', 'SEIC', 'NU', 'COIN', 'SCHW', 'APO', 'KKR', 'BX', 'ARES', 'OWL', 'TPG', 'NDAQ', 'ICE', 'CME', 'CBOE']);
  /* Per-company choices (keep small): rev = revenue tags to try first. */
  const FIX = window.SEC_FIX || {};
  const dedupe = F => { const dd = {}; window.secClean(F).forEach(f => { const k = f[0] + '|' + f[1]; if (!dd[k] || f[3] > dd[k][3]) dd[k] = f; }); return Object.values(dd); };
  const quarters = (raw, nonneg) => window.secQuarters(raw, nonneg);
  const toArr = Q => { if (!Q) return null; const o = Object.entries(Q).filter(([e]) => e >= '2023-01-01').sort().map(([e, v]) => [e, Math.round(v[0] / 1e4) / 100]); return o.length ? o : null; };
  const fresh = Q => Q ? Object.keys(Q).sort().pop() || '' : '';
  /* primary tag = the freshest one in order; missing quarters filled from the other tags (no value within 10 days) */
  /* among tags whose latest quarter is current (within 10 days of the freshest), the largest total wins: MET's contract revenue (~$0.7B) leaves out insurance premiums, Revenues (~$20B) is the total */
  const series = (G, tags, nn, big) => { let best = null, bt = null; const qs = tags.map(t => [t, quarters(G[t], nn)]).filter(x => x[1]);
    const top = qs.reduce((m, x) => fresh(x[1]) > m ? fresh(x[1]) : m, '');
    qs.forEach(([t, q]) => { const f = fresh(q); if (!best) { if (big ? gap(f, top) <= 10 : f === top) { best = q; bt = t; } return; }
      if (big && gap(f, top) <= 10 && Math.abs(q[f][0]) > 1.5 * Math.abs(best[fresh(best)][0])) { best = q; bt = t; } });
    if (!best) return [null, null, 0]; let fill = 0; const recent = Object.keys(best).sort().slice(-14)[0] || '';
    tags.filter(t => t !== bt).forEach(t => { const q = quarters(G[t], nn); if (!q) return; Object.keys(q).forEach(e => { if (e < recent) return; if (Object.keys(best).some(b => gap(b, e) <= 10)) return; best[e] = q[e]; fill++; }); });
    return [best, bt, fill]; };
  const sumQ = (A, B) => { if (!A || !B) return null; const Q = {}; Object.keys(A).forEach(e => { const b = Object.keys(B).find(x => gap(x, e) <= 10); if (b) Q[e] = [A[e][0] + B[b][0], A[e][1], 3]; }); return Object.keys(Q).length ? Q : null; };
  const instants = F => { const out = dedupe(F).filter(f => !f[0] && f[1] >= '2023-01-01').sort((a, b) => a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[3] < b[3] ? -1 : 1);
    const m = {}; out.forEach(f => m[f[1]] = Math.round(f[2] / 1e4) / 100); const o = Object.entries(m).sort(); return o.length ? o : null; };
  const out = {};
  Object.entries(window.__RAW).forEach(([t, R]) => { if (only && !only.includes(t)) return; const G = R.G, fx = FIX[t] || {};
    const revTags = fx.rev || (BANK.has(t) ? ['RevenuesNetOfInterestExpense'] : ['RevenueFromContractWithCustomerExcludingAssessedTax', 'RevenueFromContractWithCustomerIncludingAssessedTax', 'Revenues', 'SalesRevenueNet', 'RegulatedAndUnregulatedOperatingRevenue']); /* utilities such as XEL tag only RegulatedAndUnregulatedOperatingRevenue */
    let [rev, rt, rf] = series(G, revTags, 1, !fx.rev);
    if (BANK.has(t) && !fx.rev) { const nii = sumQ(quarters(G.InterestIncomeExpenseNet), quarters(G.NoninterestIncome, 0));
      if (nii && fresh(nii) > fresh(rev)) { rev = nii; rt = 'InterestIncomeExpenseNet+NoninterestIncome'; rf = 0; }
      if (!rev) [rev, rt, rf] = series(G, ['Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax'], 1); }
    const [ni, nt, nf] = series(G, fx.ni || ['NetIncomeLoss', 'NetIncomeLossAvailableToCommonStockholdersBasic', 'ProfitLoss']);
    const q1 = tag => toArr(quarters(G[tag])), q2 = tags => toArr(series(G, tags)[0]);
    const dil = (() => { const m = {}; dedupe(G.WeightedAverageNumberOfDilutedSharesOutstanding).filter(f => f[0] && dur(f) >= 80 && dur(f) <= 120 && f[1] >= '2023-01-01').forEach(f => { m[f[1]] = Math.round(f[2] / 1e4) / 100; }); const o = Object.entries(m).sort(); return o.length ? o : null; })();
    out[t] = { cik: R.cik, name: R.name, rt, nt, fill: rf + nf, Q: { rev: toArr(rev), ni: toArr(ni), op: q1('OperatingIncomeLoss'), gp: q1('GrossProfit'), cor: q2(['CostOfRevenue', 'CostOfGoodsAndServicesSold']),
        cfo: q2(['NetCashProvidedByUsedInOperatingActivities', 'NetCashProvidedByUsedInOperatingActivitiesContinuingOperations']), cap: q2(['PaymentsToAcquirePropertyPlantAndEquipment', 'PaymentsToAcquireProductiveAssets']),
        acq: q1('PaymentsToAcquireBusinessesNetOfCashAcquired'), gwi: q1('GoodwillImpairmentLoss'), iai: q2(['ImpairmentOfIntangibleAssetsExcludingGoodwill', 'ImpairmentOfIntangibleAssetsFinitelived']), dil },
      I: { gw: instants(G.Goodwill), ia: instants(G.IntangibleAssetsNetExcludingGoodwill), as: instants(G.Assets), cash: instants(G.CashAndCashEquivalentsAtCarryingValue),
        ltd: instants(G.LongTermDebtNoncurrent) || instants(G.LongTermDebt), eq: instants(G.StockholdersEquity) },
      sh: R.sh.sort((a, b) => a[0] < b[0] ? -1 : 1).map(f => [f[0], Math.round(f[1] / 1e4) / 100]) }; });
  window.__OUT = JSON.stringify({ read: new Date().toISOString().slice(0, 10), src: 'SEC EDGAR filings (data.sec.gov XBRL companyfacts)', T: out, miss: window.__smiss || [] });
  window.__B = out; return Object.keys(out).length; };

/* Compact export for get_page_text (Dec 27, 2026). window.exportSEC(list) -> one line per ticker:
   T|rev tag initials|ni tag initials|filled|YYMMDD,rev,ni,op,gross profit,fcf;... (last 13 quarters)|YYMMDD,goodwill,intangibles,assets,equity;... (last 9)|cash,long-term debt|deal cash (last 6)|goodwill write-downs (last 10)|intangible write-downs (last 10)|shares outstanding (last 9)|diluted shares (last 9)
   Show it in 44,000-character chunks between @@TAGi@@ ... @@ENDTAGi@@ markers, read with get_page_text, then: python3 kit/secx.py sec <export.txt> sec_raw.json */
window.exportSEC = list => { const f = v => v == null ? '' : (Math.abs(v) >= 1000 ? String(Math.round(v)) : String(+v.toPrecision(4))), d = e => e.slice(2).replace(/-/g, ''); const near = (S, e, k) => { if (!S) return null; const t = +new Date(e); let b = null; S.forEach(([e2, v]) => { const g = Math.abs(+new Date(e2) - t) / 864e5; if (g <= (k || 20) && (!b || g < b[0])) b = [g, v]; }); return b ? b[1] : null; };
  const L = []; (list || Object.keys(window.__B)).forEach(t => { const b = window.__B[t]; if (!b || !b.Q.rev) return; const Q = b.Q, I = b.I;
    const q = Q.rev.slice(-13).map(([e, rv]) => { let gp = near(Q.gp, e); const cor = near(Q.cor, e); if (gp == null && cor != null) gp = rv - cor; const cfo = near(Q.cfo, e), cap = near(Q.cap, e); return [d(e), f(rv), f(near(Q.ni, e)), f(near(Q.op, e)), f(gp), f(cfo != null && cap != null ? cfo - cap : null)].join(','); }).join(';');
    const ends = (I.as || []).slice(-9).map(x => x[0]); const i = ends.map(e => [d(e), f(near(I.gw, e, 5)), f(near(I.ia, e, 5)), f(near(I.as, e, 5)), f(near(I.eq, e, 5))].join(',')).join(';');
    const le = ends[ends.length - 1]; const x = le ? [f(near(I.cash, le, 5)), f(near(I.ltd, le, 5))].join(',') : '';
    const s2 = S => (S || []).map(([e, v]) => d(e) + ',' + f(v)).join(';');
    L.push([t, (b.rt || '').replace(/[a-z]/g, ''), (b.nt || '').replace(/[a-z]/g, ''), b.fill, q, i, x, s2((Q.acq || []).slice(-6)), s2((Q.gwi || []).slice(-10)), s2((Q.iai || []).slice(-10)), s2(b.sh.slice(-9)), s2((Q.dil || []).slice(-9))].join('|')); });
  return L.join('\n'); };

/* Zacks consensus EPS by quarter via Nasdaq.com (Zev, Dec 26, 2026: "I want EPS estimates to come from Zacks"). Run on a www.nasdaq.com tab with window.STK set:
   window.pullNQ(); poll window.__ndone; read window.__OUT -> /home/claude/tw2/data/nq_raw.json = {read, src, T: {ticker: [[fiscal quarter end "Mon YYYY", consensus EPS, analysts], ...]}}. */
window.pullNQ = async () => { const T = {}; window.__ndone = 0; window.__NQ = T;
  for (const t of window.STK) { try { const r = await fetch('https://api.nasdaq.com/api/analyst/' + encodeURIComponent(t.replace('-', '.')) + '/earnings-forecast').then(x => x.json());
      const q = r && r.data && r.data.quarterlyForecast && r.data.quarterlyForecast.rows; if (q) T[t] = q.map(x => [x.fiscalEnd, x.consensusEPSForecast, x.noOfEstimates]); } catch (e) {}
    window.__ndone++; await new Promise(z => setTimeout(z, 250)); }
  window.__OUT = JSON.stringify({ read: new Date().toISOString().slice(0, 10), src: 'Zacks consensus via Nasdaq.com', T }); return Object.keys(T).length; };
