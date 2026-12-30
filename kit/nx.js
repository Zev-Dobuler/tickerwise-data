/* Tickerwise feature pulls (Nov 22, 2026). Run each block in Zev's Chrome on the site named, with window.TK = [all tickers from pub.json R].
   Each block is fire-and-forget: start it, poll window.__done === TK.length, then read window.__OUT (JSON) with get_page_text in <=45K slices
   (document.body.innerHTML='<main><article><pre id=o></pre></article></main>'; o.textContent=__OUT.slice(i*45000,(i+1)*45000)).
   Collect the outputs into /home/claude/tw2/data/nx_new.json as {read:'YYYY-MM-DD', SEA:{}, SEG:{}, SI:{}, CG:{}, ETF:{}, TH:{}, NEWS:{A,T}, CALL:{}} and run kit/nx.py (run.sh does).
   Same fields for every stock: holdings and wish list are pulled identically.
   ALSO EVERY RUN (added Nov 22, 2026, for the home page Market Movers, the Market Heatmap index tabs, Latest News and the S&P 500 forward P/E card):
   (1) INDEX UNIVERSE: follow the header of kit/ix.js (pullIX on a stockanalysis.com tab, then pullIXR on a finance.yahoo.com tab) and save
       /home/claude/tw2/data/ix_raw.json and ixr_raw.json. run.sh merges them (kit/ix.py). Step 3 there (pullStrip -> strip_raw.json) feeds the My Portfolio market strip.
   (1z) ARTICLE ARCHIVE (added December 30th, 2026, Zev: an article link must never die): at the START of the run, BEFORE anything new is pushed, open the live
       site in a NEW tab (?v=<anything>), paste kit/arts.js, read window.__ARTS with get_page_text (about 25K, one slice) and save it exactly as
       /home/claude/tw2/data/arts_raw.json, then python3 kit/arts.py /home/claude/tw2/data/arts_raw.json <repo>; arts/ goes into the night's commit (run.sh adds it).
       This saves the outgoing edition, so every edition is kept. If it fails, say so in the hand-over: that edition's links will show "Article not found" with a link to the latest one.
   (1m) MARKET TEMPERATURE (added December 30th, 2026; replaces CNN Fear & Greed on the whole site): on a finance.yahoo.com tab paste kit/mt.js, set window.__SYMS = the
       pub.json R tickers (funds are skipped by the script), run pullMT() fire-and-forget, poll window.__done === window.__total (about 3 to 5 minutes), then
       o = JSON.parse(window.__OUT); delete o.EP; read JSON.stringify(o) (about 16K, one slice) with get_page_text and save it exactly as /home/claude/tw2/data/mt_raw.json.
       run.sh runs kit/mt.py before bm.py. Run it after the US close (it drops today's bar before 5 PM New York). If it fails, say so in the hand-over: the site keeps the last reading.
   (0) STOCK OF THE DAY STORY (added Dec 4, 2026, Zev: "Stock of the Day deserves more text, more effort"): Pick the Stock of the Day for the coming morning: a stock on the
       site with Tickerwise Score (index 16 of each pub.json "R" row; index 4 is not the score) 7 or higher that has real news or company developments in the last few days, and that is not in the "hist" list of the current repo
       sotd.json (the last 30 picks). Research it with WebSearch/WebFetch (legal sources only: company press releases, filings, Reuters/AP-syndicated pages, trade press;
       never paywalled copy). Write /home/claude/tickerwise-data/sotd.json = {"d": "<the Israel date of the coming morning, YYYY-MM-DD (today's date if the run is after
       midnight)>", "t": "<ticker>", "h": "Why <Company> Is Today's Pick", "p": ["<paragraph 1>", "<paragraph 2>"], "src": [["<headline>", "<url>", "<publisher>"], …],
       "hist": [<this ticker>, then the previous hist, at most 30]}. Two paragraphs of 90–140 words each, entirely in our own words (no copied sentences, no quotes longer
       than a few words), Title-Case headline: paragraph 1 = what is going on with the company now (recent developments, news, guidance, deals) and why that makes it
       today's pick; paragraph 2 = what it means for the stock, the site's own numbers (score, 1-year move, distance from the 52-week high, analyst actions) and the main
       risks. Every fact must come from a source you read or from the site's data; never invent numbers or dates. Never mention Zev's portfolio. Add sotd.json to the
       commit (git add sotd.json). If nothing qualifies or research fails, keep the previous sotd.json (the page then falls back to its own daily pick) and say so in the
       hand-over.
   (0e) FORWARD P/E 2Y EPS (added Dec 6, 2026; weekly is enough: run it on Mondays, or whenever eps_fy.json in the repo is over 7 days old): in the
       Browser pane open https://www.nasdaq.com/market-activity/stocks/amd/earnings and run pullEPS() (block below) with window.TK set; save window.__OUT to
       /home/claude/tw2/data/eps_fy_raw.json. run.sh then runs kit/fpe2.py (Forward P/E 2Y) and keeps the pull in the repo as eps_fy.json.
   (0n) SALES BY BUSINESS / BIG CUSTOMERS (December 30th, 2026, every stock): on a www.sec.gov tab paste kit/sec_seg.js and run secNew(MAP, ACC) (MAP = kit/cik.json,
       ACC = output of python3 kit/seg.py --acc). It reads only companies with a new 10-Q / 10-K / 20-F since the last read, so each company updates within 24 hours of
       filing. Copy JSON.stringify(window.__S) out (245,000-character pieces if long), save it, run python3 kit/seg.py <file>, commit fin/seg.json. EVERY RUN, about 5 minutes.
   (0o) REPORTS AND TEAM DEBATES (December 30th, 2026): for EVERY stock in kit/featured.json "all" (about 124: the 50 biggest companies plus popular themes; never say why a
       stock is on it), rewrite report/<T>.json (kit/report_rules.md, check with kit/report_check.py) and debates/<T>.json (kit/debate_rules.md, DEBATE_T=<T> with
       kit/debate_brief.py and kit/debate_check.py). EVERY RUN. Use parallel helpers (about 8 stocks each). A stock whose check never says GOOD keeps yesterday's file.
       Commit report/ and debates/ (debate.json is AMD's old address and is updated by the checker too).
   (0m) NEW COMPANIES (December 29th, 2026): new listings for Markets > Calendar > New Companies: follow the header of kit/ipo.js. EVERY RUN, about a minute; write the words it asks for.
   (0l) FULL CHART (every stock since December 30th, 2026): candles, 5 days and before/after hours for EVERY covered stock: follow the header of kit/ohlc_all.js (pull, pack, copy out in 245,000-character pieces with javascript_tool, then kit/ohlc_unpack.py and kit/ohlc.py). EVERY RUN, after the US close, about 10 minutes of pulling plus about 40 short copy steps.
   (0k) OWNERS, DIVIDENDS, OPTIONS for every stock (December 28th, 2026): follow the header of kit/roll.js on a finance.yahoo.com tab, then python3 kit/roll.py. EVERY RUN: options (whole list, about 25 minutes, start it early and let it run while other steps go on in another tab; if time is short, skip it: the pages show the time of their prices). FRIDAYS: owners and dividends too. New stock: also add its two sentences to kit/about2.txt.
   (0d) BEST DAYS & MONTHS (added Dec 4, 2026): on a finance.yahoo.com (or query1.finance.yahoo.com) tab run pullDOW() (block below) and save window.__OUT to
       /home/claude/tw2/data/dow_raw.json; run.sh appends the new closes to the repo's dow.json (kit/dow.py) and commits it. It drops today's bar when the US market
       is still open. Without it the #/best-days page keeps its last closes.
   (0b) ETF NET ASSETS (added Dec 4, 2026): right after pullETF, open a stockanalysis.com tab, set window.EL = every unique ETF ticker in the ETF output, run pullAUM()
       (block below), and put window.__OUT into nx_new.json as AUM. The stock pages show only ETFs with $1B+ in net assets, with a Net Assets column, so without AUM the
       section stays as it was.
   (0c) SHARE SALES (added Dec 4, 2026; SEC method since the same day, Zev: "get better sources"): keep /home/claude/tickerwise-data/shares.json = {asof, note, E: [[date
       YYYY-MM-DD, ticker, type, amount in US$ or null, shares or null, price or null, details in our own words (1–2 sentences: what, terms, use of money), source title,
       source URL (the SEC filing folder https://www.sec.gov/Archives/edgar/data/<CIK>/<accession without dashes>/), 1 = dilutive (stock offering, ATM program,
       convertible, mandatory convertible preferred, PIPE / registered direct, warrants, stock-paid deal, IPO) / 0 = debt, loan or non-convertible preferred / -1 =
       buyback, display text when the amount is not in US$ (e.g. "C$6.0B", "155.3M shares")]]}. EVERY RUN (Zev, December 28th, 2026: daily, plus a full recheck every Friday): paste
       kit/shares_scan.js in a www.sec.gov tab (built-in browser, sec.gov is approved) and run pullSH(all stock tickers without the ETFs, 12); on FRIDAY's run use 185 days instead of 12.
       Poll window.__SH.end, then read window.__SH.new: every filing not read before, with its text and the total from its fee table. If __SH.fail is not empty, run those tickers again. Read each
       one for the real amounts (a preliminary prospectus has none: wait for the final one) and add EVERY accession number you read to "seen" in kit/shares_seen.json, also the ones you skip.
       Skip 424B3/424B7 resale prospectuses (selling holders, no new money), shelf registrations (S-3, S-3ASR) and small revolver amendments; keep term loans of $1B+. Add
       new events (no duplicates; use the final prospectus, not the preliminary one), drop events older than 6 months, set asof to today. Never invent amounts or dates.
       git add shares.json kit/shares_seen.json (run.sh does).
       CASH PAGE: when a stock with fin/raises.json data (or fin/cash/<T>.json) sells shares or convertibles for cash, add the net cash and the date it was received to its `past`, and to `since` when that is after its
       last quarter's end; when a new 10-Q or 10-K is in, empty `since`. IonQ was wrong for a day because $1.99B raised two weeks after its quarter was not counted.
   (0d) FINE PRINT (Zev, December 25th, 2026): keep fineprint.json fresh. In the same sec.gov tab, follow kit/fineprint.js: check the 10 stocks in fineprint.json for a newer 10-K or 10-Q,
       rebuild only a stock that has one, and set "checked" to today. Most nights nothing changed. If anything fails, leave the file alone. run.sh commits it.
   (0f) EARNINGS DATES (Zev, December 25th, 2026; every run): on a finance.yahoo.com tab run pullER() (block at the end) with window.TK set and save window.__OUT to
       /home/claude/tw2/data/er_raw.json. run.sh (kit/fixup.py) then replaces the next-earnings dates and marks the estimated ones. If it fails, skip it: the repo's
       erdates.json is used again and any date that has passed is blanked.
   (0g) EXACT CLOSES AND RETURNS (Zev, December 25th, 2026; every run, never skip): on the same finance.yahoo.com tab run pullCL() (block at the end) with window.TK set and
       save window.__OUT to /home/claude/tw2/data/closes_raw.json BEFORE run.sh. kit/rets.py then repairs missing or rounded prices of the last 30 sessions and calculates every
       1M/3M/6M/YTD/1Y return, "vs Nasdaq 100", beta and volatility for all stocks. These replace the numbers from any other script (analytics.py included).
       AFTER run.sh: the report must show the same numbers, so upload /home/claude/tw2/data/rets.json as rets.js and point datasets/rets source.url at it (ifVersion), and bump
       the 'analytics' and 'rets' rows in `updates`. The report page reads 'rets' over analytics, wish and wishx, so nothing else needs re-uploading. If run.sh printed
       "rets ... FAILED" or "a missing day", fix it (usually: run pullCL again) before calling the run done. A catch-up that re-runs run.sh does this step too.
   (0h) STRATEGY LAB (Zev, December 25th, 2026; EVERY run, never skip, before run.sh): 23 paper strategies race each other from the December 31st, 2026 close, picking from every US stock
       worth $10 billion or more. (a) `python3 kit/strat.py inputs /home/claude/tickerwise-data` prints one line of JavaScript; run it on a finance.yahoo.com tab. (b) Paste kit/strat.min.js
       (kit/strat.js is the readable version) into the same tab and start it: window.pullStrat().catch(e => window.__err = String(e)). (c) Poll until window.__OUT is set (about 40 seconds, up to 4
       minutes), then read window.__OUT with get_page_text (about 30,000 characters, one slice) and save it as /home/claude/tw2/data/strat_raw.json. run.sh does the rest and prints a "strat:" line.
       The run of Wednesday, December 30th, 2026 is the critical one: its picks are bought at the December 31st close. If "strat" prints ERROR, FAILED or WARNING, run the pull again and then
       `python3 kit/strat.py run /home/claude/tickerwise-data` before the push. Never edit or delete anything already in strat.json, and never change a rule once the race has started.
   (0i) VALUATION INPUTS (Zev, December 26th, 2026; EVERY run, never skip, before run.sh): P/E, P/S, both forward multiples, both Compressions, EPS Growth, PEG, Market Cap and the revenue
       forecast all come from this one pull. On the same finance.yahoo.com tab paste kit/yv.js, run window.pullYV().catch(e => window.__err = String(e)), poll until window.__OUT is set (about 30
       seconds), read it with get_page_text (about 51,000 characters, two slices) and save it as /home/claude/tw2/data/yv_raw.json. run.sh does the rest. AFTER run.sh: upload
       /home/claude/tw2/data/yv.json to the report as yv.js, point datasets/yv source.url at it (ifVersion) and bump the 'yv' row in `updates`; the report page reads 'yv' over the k:'yv' rows
       in erscore and wishx, so those need no re-upload. If run.sh prints "yv ERROR" or "yv ... FAILED", run the pull again and repeat before calling the run done. A catch-up does this step too.
   (0j) SCORE RECORD (Zev, December 26th, 2026; every run, automatic): run.sh runs kit/rec.py, which adds the day to rec.json (page #/score-record), and prints a "rec:" line. If it prints
       "rec ERROR" or "rec FAILED", fix the prices (step 0g) and run `python3 kit/rec.py /home/claude/tickerwise-data` before the push. Never edit or delete a past day in rec.json or scores_hist.json.
   (2) LATEST NEWS: write /home/claude/tw2/data/top_raw.json = {"read": "<NY trading date>", "A": [[headline, source name, source URL, unix time of the source's publication], ...]}
       with the 15 to 20 most market-moving US stories of the last 24 hours (markets, Fed and rates, economic data, big company news, earnings, deals),
       newest first, from this run's own research plus a few web searches. LEGAL RULES (Zev, Nov 22, 2026: only content we are allowed to use):
       every headline is written in Tickerwise's own words (at most 14 words, facts only, no quotes, never a publisher's headline copied or lightly edited),
       never any article text, summary paragraphs or photos; each item links to the original source and names it. Prefer primary and official
       sources when they exist (federalreserve.gov, bls.gov, bea.gov, sec.gov, treasury.gov, the company's own press release or investor-relations page).
       No lifestyle, personal-finance advice columns or opinion pieces. run.sh adds stock tags (kit/top.py).
   (3) S&P 500 FORWARD P/E: from the newest FactSet Earnings Insight (the macro step already reads it) write /home/claude/tw2/data/spe_raw.json =
       {"v": forward 12-month P/E, "d": "<report date YYYY-MM-DD>", "a5": 5-year average, "a10": 10-year average, "src": "FactSet Earnings Insight, <Mon D, YYYY>"}.
       Use FactSet's exact published numbers; if the report can't be read, skip the file (the site keeps last week's numbers).
   Cadence: dd.json gets every new close each night from kit/ddup.py inside run.sh (no pull needed; if it prints "run pullDD for" a ticker, run pullDD). The full SEA and DD pulls (Yahoo, together) weekly, always in the first run of a new month and after any stock split; SI (Dataroma) and SEG (stockanalysis) weekly on Mondays; CG (Quiver), ETF (etfdb) and TH (MarketBeat) nightly; AUM (stockanalysis ETF pages, right after ETF) nightly. NEWS and CALL (Yahoo Finance) nightly. */

const sl = ms => new Promise(r => setTimeout(r, ms));
const rows = (d, sel) => [...d.querySelectorAll(sel || 'table tr')].map(r => [...r.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
const getDoc = async (u, tries) => { for (let k = 0; k < (tries || 5); k++) { const r = await fetch(u); if (r.status === 429 || r.status >= 500) { await sl(20000 * (k + 1)); continue; } if (r.status !== 200) return null; return new DOMParser().parseFromString(await r.text(), 'text/html'); } return null; };

/* --- SEA: finance.yahoo.com — monthly closes -> [exchange, type, years, 12 x [avg %, % of years up, years] over the last 10 finished ones | null, first month, [first month, [return of every finished month x 10]]].
   Include '^GSPC'. kit/nx.py moves the last item to sea.json (the period dropdown, Zev, December 26th, 2026). About 122 months are read so that every calendar month has 10 finished ones. --- */
window.pullSEA = async () => { const o = {}; window.__done = 0; const N = new Date(), cur = N.toISOString().slice(0, 7), p1 = Date.UTC(N.getUTCFullYear() - 10, N.getUTCMonth() - 2, 1) / 1000, p2 = Math.floor(N / 1000);
  const L = TK.concat(['^GSPC']); let q = 0; const one = async () => { while (q < L.length) { const t = L[q++]; for (let k = 0; k < 3 && !o[t]; k++) { try { const R = (await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t) + '?period1=' + p1 + '&period2=' + p2 + '&interval=1mo').then(x => x.json())).chart.result[0];
      const c = (R.indicators.adjclose && R.indicators.adjclose[0].adjclose) || R.indicators.quote[0].close, m = (R.timestamp || []).map((s, i) => [new Date(s * 1000).toISOString().slice(0, 7), c[i]]).filter(x => x[1] != null && x[0] < cur);
      const B = Array.from({ length: 12 }, () => []), Z = [], nx = a => { const [y, n] = a.split('-').map(Number); return n === 12 ? y + 1 + '-01' : y + '-' + String(n + 1).padStart(2, '0'); }; let ok = 1; for (let i = 1; i < m.length; i++) { if (m[i][0] !== nx(m[i - 1][0])) { ok = 0; continue; } const r = (m[i][1] / m[i - 1][1] - 1) * 100; B[+m[i][0].slice(5, 7) - 1].push(r); Z.push(Math.round(r * 10)); }
      const T = B.map(b => b.slice(-10)); o[t] = [R.meta.exchangeName, R.meta.instrumentType, Math.max(...T.map(b => b.length)), T.map(b => b.length ? [+(b.reduce((a, x) => a + x, 0) / b.length).toFixed(1), Math.round(b.filter(x => x > 0).length / b.length * 100), b.length] : null), m.length ? m[0][0] : null, ok && Z.length ? [m[1][0], Z] : null];
    } catch (e) { await new Promise(r => setTimeout(r, 600)); } } window.__done++; } }; await Promise.all([one(), one(), one(), one()]); window.__OUT = JSON.stringify(o); };

/* --- DD: finance.yahoo.com — every drop of 5% or more on daily closes over 12 years (Crashes & Recoveries, Zev, December 26th, 2026). Weekly, right after SEA, on the same tab; put window.__OUT into nx_new.json as DD.
   {ticker: [first day, [[peak day, drop % x 10, days to the bottom, days until back at the peak or 0]], [peak day, peak close, bottom day or 0, bottom close, last day read]]}. kit/nx.py writes dd.json. --- */
window.pullDD = async () => { const o = {}; window.__done = 0; const N = new Date(), p1 = Math.floor(Date.UTC(N.getUTCFullYear() - 12, N.getUTCMonth(), 1) / 1000), p2 = Math.floor(N / 1000);
  const ny = new Date(N.toLocaleString('en-US', { timeZone: 'America/New_York' })), open = ny.getHours() * 60 + ny.getMinutes() < 975, td = Math.round(Date.UTC(ny.getFullYear(), ny.getMonth(), ny.getDate()) / 864e5);
  const L = TK.concat(['^GSPC']); let q = 0; const one = async () => { while (q < L.length) { const t = L[q++]; for (let k = 0; k < 3 && !o[t]; k++) { try { const R = (await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t) + '?period1=' + p1 + '&period2=' + p2 + '&interval=1d').then(x => x.json())).chart.result[0], c = R.indicators.quote[0].close;
      const z = (R.timestamp || []).map((s, i) => [Math.floor(s / 86400), c[i]]).filter(x => x[1] != null && !(x[0] === td && open)); let pk = z[0], lo = null; const E = [], add = r => { const d = lo ? (1 - lo[1] / pk[1]) * 100 : 0; if (d >= 4.95) E.push([pk[0], Math.round(d * 10), lo[0] - pk[0], r ? r - pk[0] : 0]); };
      for (const p of z) { if (p[1] >= pk[1]) { add(p[0]); pk = p; lo = null; } else if (!lo || p[1] < lo[1]) lo = p; } const l = z[z.length - 1], r4 = v => +v.toPrecision(7);
      o[t] = [z[0][0], E, [pk[0], r4(pk[1]), lo ? lo[0] : 0, lo ? r4(lo[1]) : 0, l[0]]];
    } catch (e) { await new Promise(r => setTimeout(r, 600)); } } window.__done++; } }; await Promise.all([one(), one(), one(), one()]); window.__OUT = JSON.stringify(o); };

/* --- SEG: stockanalysis.com — revenue by segment and by geography, up to 8 report periods, values in $M. Throttled (the site rate-limits). --- */
window.pullSEG = async () => { const o = {}; window.__done = 0;
  const P = v => { const m = (v || '').match(/^(-?[\d.,]+)([KMBT]?)$/); return m ? +(+m[1].replace(/,/g, '') * ({ '': 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[m[2]]) / 1e6).toFixed(1) : null; };
  const tb = async u => { const d = await getDoc(u, 6); const t = d && d.querySelector('table'); if (!t) return null; const R = [...t.rows].map(r => [...r.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
    const seen = new Set(), out = []; for (const r of R.slice(1)) { if (seen.has(r[0])) continue; seen.add(r[0]); out.push([r[0], ...r.slice(1).map(P)]); if (out.length >= 8) break; } return [R[0].slice(1), out]; };
  for (const t of TK) { const s = t.toLowerCase(); const a = await tb('/stocks/' + s + '/metrics/revenue-by-segment/'); await sl(2500); const b = await tb('/stocks/' + s + '/metrics/revenue-by-geography/'); await sl(2500); if (a || b) o[t] = { s: a, g: b }; window.__done++; }
  window.__OUT = JSON.stringify(o); };

/* --- SI: dataroma.com — superinvestor 13F holders -> [count, '% of all portfolios', 'hold price', top 10 [manager, % of portfolio, activity, shares]]. --- */
window.pullSI = async () => { const o = {}; window.__done = 0;
  for (const t of TK) { const d = await getDoc('/m/stock.php?sym=' + t.replace('-', '.')); if (d) { const kv = {}; rows(d, '#t1 tr').forEach(c => { if (c.length >= 2) kv[c[0]] = c[1]; }); const g = d.querySelector('#grid');
      o[t] = [+(kv['Ownership count:'] || 0), kv['% of all portfolios:'] || null, kv['Hold Price * :'] || null, g ? [...g.rows].slice(1, 11).map(r => [...r.cells].slice(1).map(c => c.textContent.replace(/\s+/g, ' ').trim())).map(r => [r[0], +r[1] || 0, r[2] || '', r[3] || '']) : []]; }
    window.__done++; await sl(800); } window.__OUT = JSON.stringify(o); };

/* --- CG: quiverquant.com — Congress trades in the last 12 months -> [purchases, sales, latest 8 [P/S/O, amount range, member, H/S, party, traded date]]. --- */
window.pullCG = async () => { const o = {}; window.__done = 0; const cut = new Date(Date.now() - 365 * 864e5), dd = s => { const d = new Date(s); return isNaN(d) ? null : d.toISOString().slice(0, 10); };
  for (const t of TK) { const d = await getDoc('/congresstrading/stock/' + t.replace('-', '.'), 4); if (d) { const R = rows(d).slice(1).filter(c => c.length >= 5).map(r => { const a = r[1].match(/^(\w+)\s*(.*)$/) || [], p = r[2].match(/^(.*?)\s+(House|Senate)\s*\/\s*(\w)$/) || [];
        return [/^Purch/i.test(a[1] || '') ? 'P' : /^Sale/i.test(a[1] || '') ? 'S' : 'O', (a[2] || '').replace(/\$/g, ''), p[1] || r[2], (p[2] || '')[0] || '', p[3] || '', dd(r[4]) || dd(r[3])]; }).filter(r => r[5] && new Date(r[5]) >= cut);
      o[t] = [R.filter(r => r[0] === 'P').length, R.filter(r => r[0] === 'S').length, R.slice(0, 8)]; } window.__done++; await sl(2500); } window.__OUT = JSON.stringify(o); };

/* --- ETF: etfdb.com — ETFs holding the stock -> [number of ETFs, top 25 by weight [ticker, name, expense ratio %, weight %]] (25 since Dec 4, 2026: the site shows only ETFs with $1B+ in net assets, see pullAUM). --- */
window.pullETF = async () => { const o = {}; window.__done = 0;
  for (const t of TK) { const d = await getDoc('/stock/' + t.replace('-', '.') + '/'); if (d) { const n = (d.body.textContent.match(/(\d[\d,]*) ETFs with exposure/) || [])[1];
      const seen = new Set(); /* Dec 7, 2026: etfdb now renders every row twice, so drop repeats before taking the top 25 */
      const R = rows(d).slice(1).filter(c => c.length === 5 && !seen.has(c[0]) && seen.add(c[0])).slice(0, 25).map(r => [r[0], r[1].replace(/ ETF$/, '').slice(0, 36), r[3].replace('%', ''), r[4].replace('%', '')]); if (R.length) o[t] = [n ? +n.replace(/,/g, '') : null, R]; }
    window.__done++; await sl(500); } window.__OUT = JSON.stringify(o); };

/* --- AUM (added Dec 4, 2026, Zev: "only ETFs that have $1 billion or more in net assets", with a Net Assets column): on a stockanalysis.com tab, after pullETF,
   set window.EL = [every unique ETF ticker in the ETF output] and run pullAUM(); output {ETF ticker: net assets in dollars}. Collect it as nx_new.json AUM. --- */
window.pullAUM = async () => { const o = {}, mult = { T: 1e12, B: 1e9, M: 1e6, K: 1e3 }; window.__done = 0; window.TK = EL;
  for (const s of EL) { try { const h = await (await fetch('/etf/' + s.toLowerCase() + '/')).text(), m = h.match(/Assets<\/[^>]+>\s*<[^>]+>\$?([\d.,]+)([TBMK])?</); if (m) o[s] = Math.round(parseFloat(m[1].replace(/,/g, '')) * (mult[m[2]] || 1)); } catch (e) {} window.__done++; }
  window.__OUT = JSON.stringify(o); };
/* --- TH: marketbeat.com — analyst target history. window.MX = {ticker: 'NASDAQ'|'NYSE'|'NYSEAMERICAN'} for stocks (from SEA exchange codes NMS/NGM/NCM -> NASDAQ, NYQ -> NYSE, ASE -> NYSEAMERICAN; skip ETFs).
   For each of the last 12 month-ends and today: average of each firm's latest target dated within the prior 365 days -> [[date, avg, firms]]. kit/nx.py keeps points with 3+ firms. --- */
window.pullTH = async () => { const o = {}; window.__done = 0; const now = new Date(), ends = [];
  for (let k = 12; k >= 1; k--) ends.push(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k + 1, 0))); ends.push(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())));
  for (const [t, ex] of Object.entries(MX)) { const d = await getDoc('/stocks/' + ex + '/' + t.replace('-', '.') + '/forecast/'); if (d) { let R = [];
      for (const tb of d.querySelectorAll('table')) { const h = (tb.rows[0] ? tb.rows[0].textContent : '').replace(/\s+/g, ' '); if (/DATE/i.test(h) && /BROKERAGE/i.test(h) && /PRICE TARGET/i.test(h)) { R = [...tb.rows].slice(1).map(r => [...r.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim())); break; } }
      const X = R.filter(c => c.length >= 6).map(c => { const m = (c[5] || '').match(/\$([\d,.]+)\s*$/), [mm, dd, yy] = c[0].split('/').map(Number), rt = (c[4] || '').split(/➝|->|→/).pop().trim(); return { d: new Date(Date.UTC(yy, mm - 1, dd)), f: c[1].replace(/\d of 5 stars/, '').replace(/Subscribe to MarketBeat.*$/, '').trim(), a: (c[2] || '').replace(/\d of 5 stars.*$/, '').replace(/Not Rated.*$/, '').replace(/Subscribe to MarketBeat.*$/, '').trim().slice(0, 40), r: rt.slice(0, 24), tg: m ? +m[1].replace(/,/g, '') : null }; }).filter(r => r.tg && !isNaN(r.d));
      const pts = []; for (const e of ends) { const lo = new Date(e - 365 * 864e5), lat = {}; X.forEach(r => { if (r.d <= e && r.d >= lo && (!lat[r.f] || r.d > lat[r.f].d)) lat[r.f] = r; }); const L = Object.values(lat); if (L.length >= 2) pts.push([e.toISOString().slice(0, 10), +(L.reduce((a, b) => a + b.tg, 0) / L.length).toFixed(2), L.length]); }
      /* the last point also carries every firm's target in the last 25 months, [date, firm, analyst, rating, target], so the site can list who was in each month's average (Zev, Nov 24, 2026) */
      if (pts.length >= 3) { const lo2 = new Date(now - 760 * 864e5); pts[pts.length - 1].push(X.filter(r => r.d >= lo2).sort((p, q) => q.d - p.d).map(r => [r.d.toISOString().slice(0, 10), r.f, r.a, r.r, r.tg])); o[t] = pts; } } window.__done++; await sl(700); } window.__OUT = JSON.stringify(o); };

/* --- NEWS: finance.yahoo.com — latest 3 stories per stock with photos, de-duplicated -> {A:[[title, publisher, link (minus https://finance.yahoo.com/), unix time, image ('~' = https://media.zenfs.com/en/)]], T:{ticker:[index]}}. Links open the source. --- */
window.pullNEWS = async () => { const A = [], ix = {}, T = {}; window.__done = 0;
  for (const t of TK) { try { const r = await fetch('https://query1.finance.yahoo.com/v1/finance/search?q=' + encodeURIComponent(t) + '&newsCount=12&quotesCount=0&enableFuzzyQuery=false').then(x => x.json());
      const L = (r.news || []).filter(n => (n.relatedTickers || []).includes(t) && n.type === 'STORY').slice(0, 3); if (L.length) T[t] = L.map(n => { if (ix[n.link] == null) { const R = (n.thumbnail && n.thumbnail.resolutions) || [], o = R.find(x => x.tag === 'original'); ix[n.link] = A.length; A.push([n.title, n.publisher, n.link.replace('https://finance.yahoo.com/', ''), n.providerPublishTime, o ? o.url.replace('https://media.zenfs.com/en/', '~') : '']); } return ix[n.link]; });
    } catch (e) {} window.__done++; await sl(350); } window.__OUT = JSON.stringify({ A, T }); };

/* --- CALL: finance.yahoo.com — latest earnings-call coverage per stock (highlights first, then transcript), last 130 days -> {ticker: [[title, publisher, link, unix time, image]] (up to 2)}. --- */
window.pullCALL = async () => { const o = {}; window.__done = 0; const cut = Date.now() / 1000 - 130 * 86400;
  for (const t of TK) { try { const r = await fetch('https://query1.finance.yahoo.com/v1/finance/search?q=' + encodeURIComponent(t) + '&newsCount=30&quotesCount=0&enableFuzzyQuery=false').then(x => x.json());
      const L = (r.news || []).filter(n => (n.relatedTickers || []).includes(t) && /earnings call|call transcript|call highlights/i.test(n.title) && n.providerPublishTime > cut).sort((a, b) => (/highlights/i.test(b.title) - /highlights/i.test(a.title)) || b.providerPublishTime - a.providerPublishTime).slice(0, 2)
        .map(n => { const R = (n.thumbnail && n.thumbnail.resolutions) || [], o2 = R.find(x => x.tag === 'original'); return [n.title, n.publisher, n.link.replace('https://finance.yahoo.com/', ''), n.providerPublishTime, o2 ? o2.url.replace('https://media.zenfs.com/en/', '~') : '']; });
      if (L.length) o[t] = L; } catch (e) {} window.__done++; await sl(300); } window.__OUT = JSON.stringify(o); };

/* --- DOW: query1.finance.yahoo.com — last month of daily closes and opens for the 4 indexes -> {SPX|NDX|DJI|RUT: [[day, close, open]]} --- */
async function pullDOW() { const IX = { SPX: '^GSPC', NDX: '^IXIC', DJI: '^DJI', RUT: '^RUT' }, O = {};
  const ny = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })), today = Math.floor(Date.UTC(ny.getFullYear(), ny.getMonth(), ny.getDate()) / 864e5), open = ny.getHours() * 60 + ny.getMinutes() < 16 * 60 + 10;
  for (const [k, t] of Object.entries(IX)) { try { const j = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t) + '?range=1mo&interval=1d').then(r => r.json()), r = j.chart.result[0], q = r.indicators.quote[0], tz = r.meta.gmtoffset || 0;
      O[k] = r.timestamp.map((x, i) => [Math.floor((x + tz) / 86400), q.close[i], q.open[i]]).filter(a => a[1] != null && !(open && a[0] >= today)); } catch (e) { } }
  window.__OUT = JSON.stringify(O); window.__done = 1; return Object.fromEntries(Object.entries(O).map(([k, v]) => [k, v.length])); }

/* (0e) Zacks consensus EPS by fiscal year, via Nasdaq.com (Forward P/E 2Y). Run on a www.nasdaq.com tab. */
async function pullEPS() { window.__OUT = null; const out = {}, sleep = ms => new Promise(r => setTimeout(r, ms));
  for (const t of window.TK) { try { const r = await fetch('https://api.nasdaq.com/api/analyst/' + encodeURIComponent(t.replace('-', '.')) + '/earnings-forecast').then(r => r.json());
    const rows = r && r.data && r.data.yearlyForecast && r.data.yearlyForecast.rows; out[t] = rows ? rows.map(x => [x.fiscalEnd, x.consensusEPSForecast, x.lowEPSForecast, x.highEPSForecast, x.noOfEstimates]) : null; } catch (e) { out[t] = null; }
    await sleep(250); }
  window.__OUT = JSON.stringify({ asof: new Date().toISOString().slice(0, 10), src: 'Zacks consensus via Nasdaq.com', d: out }); return Object.keys(out).length; }

/* (0f) Next earnings date and whether Yahoo marks it as an estimate. Run on a finance.yahoo.com tab. -> {read, src, T: {ticker: [YYYY-MM-DD, 1|0]}} */
window.pullER = async () => { window.__OUT = null; const c = await (await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', { credentials: 'include' })).text(), T = {};
  const D = s => new Date(s * 1000).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  for (let i = 0; i < TK.length; i += 50) { const r = await fetch('https://query1.finance.yahoo.com/v7/finance/quote?fields=earningsTimestampStart,isEarningsDateEstimate&symbols=' + TK.slice(i, i + 50).join(',') + '&crumb=' + encodeURIComponent(c), { credentials: 'include' });
    if (r.ok) (await r.json()).quoteResponse.result.forEach(q => { if (q.earningsTimestampStart) T[q.symbol] = [D(q.earningsTimestampStart), q.isEarningsDateEstimate ? 1 : 0]; }); await sl(800); }
  window.__OUT = JSON.stringify({ read: D(Date.now() / 1000), src: 'Yahoo Finance', T }); return Object.keys(T).length; };

/* --- CL: finance.yahoo.com — exact official closes of the last 30 sessions for every stock plus QQQ -> closes_raw.json {d:[days since 1970], T:{ticker:[close|null,...]}}.
   Drops today's bar while the US market is open. --- */
window.pullCL = async () => { const T = [...new Set(TK.concat(['SPY', 'QQQ']))], Y = {}; window.__done = 0; window.__OUT = null; let i = 0;
  const one = async t => { for (let k = 0; k < 4; k++) { try { const R = (await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(t) + '?range=3mo&interval=1d').then(x => x.json())).chart.result[0], c = R.indicators.quote[0].close, p = R.meta.currentTradingPeriod && R.meta.currentTradingPeriod.regular;
      const open = p && Date.now() / 1000 < p.end && Date.now() / 1000 > p.start; Y[t] = new Map((R.timestamp || []).map((s, j) => [Math.floor((s - 18000) / 86400), c[j]]).filter(z => z[1] != null && !(open && z[0] === Math.floor((p.start - 18000) / 86400)))); return; } catch (e) { await sl(1500 * (k + 1)); } } };
  const w = async () => { while (i < T.length) { await one(T[i++]); window.__done++; } }; await Promise.all([w(), w(), w()]);
  const d = [...Y.SPY.keys()].slice(-30), o = {}; for (const t in Y) o[t] = d.map(x => Y[t].has(x) ? +Y[t].get(x).toFixed(Y[t].get(x) < 1 ? 4 : 2) : null);
  window.__OUT = JSON.stringify({ read: new Date().toISOString(), d, T: o, missing: T.filter(t => !Y[t]) }); };
