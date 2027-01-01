/* Bank and broker revenue (Zev, December 24th, 2026, JPM): the reported history holds revenue BEFORE interest costs, while Wall Street estimates are AFTER them,
   so the two can't be compared (JPM looked like -27% expected sales; GS, MS and IBKR like -40% growth; SOFI like a 43% sales beat).
   s.earn.gross = 1 marks such a stock. Its sales estimates in the history and any growth number built from both kinds are blanked. kit/bankrev.py does the same in the nightly job. */
(function () { const TW = window.TW || {}, F = TW.F || {}, n = v => typeof v === 'number' && isFinite(v); ((window.TWX || {}).S || []).forEach(s => { const E = s.earn || {}, h = E.h || [], ex = ((E.x || {}).ird || [])[0]; if (s.sec !== 'Financials' || !h.length || !n(h[0].ra)) return;
  const sur = h.filter(q => n(q.ra) && q.re > 0).map(q => q.ra / q.re - 1).sort((a, b) => a - b), med = sur.length ? sur[sur.length >> 1] : 0, none = !h.some(q => n(q.re)); if (!(none || med > .2 || (ex > 0 && ex / h[0].ra < .8))) return;
  E.gross = 1; h.forEach(q => { q.re = null; q.rb = null; }); const o = h.find(q => q.q === String(h[0].q).replace(/\d{4}/, y => y - 1)), g = o && o.ra > 0 ? (h[0].ra / o.ra - 1) * 100 : null, a = (F[s.t] || {})['Y/Y Revenue Growth'];
  if (g != null) { if (a && n(a[0]) && Math.abs(a[0] - g) > 25) delete F[s.t]['Y/Y Revenue Growth']; if (n(s.rg) && Math.abs(s.rg - g) > 25) s.rg = null; } }); })();
/* Accuracy rules (Zev, December 25th, 2026, the 8 errors from the site scan). Data side: kit/fixup.py.
   1. A next-earnings date that has passed is never shown (E.due keeps it, for the Earnings Crew). Estimated dates carry "est." (erOf).
   2. Risk Radar words must match the number: a high exposure without a written note says so, never "Limited direct exposure". */
(function () { const NX = (window.TW || {}).NX || {}, est = new Set((NX.ER || {}).est || []), td = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  ((window.TWX || {}).S || []).forEach(s => { const E = s.earn || (s.earn = {}); if (E.next && String(E.next).slice(0, 10) < td) { E.due = E.next; E.next = null; } E.est = E.next && est.has(s.t) ? 1 : 0;
    const r = (s.risk || {}).r || {}; Object.keys(r).forEach(k => { const v = r[k]; if (!v || v.w || typeof v.e !== 'number') return; v.w = v.e >= 7 ? 'High exposure. We have no written note on this risk yet.' : v.e >= 4 ? 'Moderate exposure.' : 'Limited direct exposure.'; }); });
  window.erOf = s => { const E = (s || {}).earn || {}; return E.next ? window.erFmt(E.next) + (E.est ? ' (est.)' : '') : ''; }; })();
/* Date style for the whole site (Zev, Dec 12, 2026): "July 5th, 2026".
   1. Written text always shows the year. 2. No relative words ("this year", "last month") in written text.
   3. Dates the site works out live may drop the year only when it is the current year. 4. Months alone: "February 2026"; quarters: "Q1 2027".
   TWX.dfmt (every add-on's date formatter) now returns "July 5th, 2026"; TWX.dfmtS(d) drops the year when it is the current year. */
(function () { const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const L = (d, short) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(typeof d === 'string' ? d : d instanceof Date && !isNaN(d) ? d.toISOString() : ''); if (!m) return d ? String(d) : '—';
    const y = +m[1], s = MN[+m[2] - 1] + ' ' + ord(+m[3]); return short && y === new Date().getFullYear() ? s : s + ', ' + y; };
  window.TWX = window.TWX || {}; window.TWX.dfmt = d => L(d, false); window.TWX.dfmtS = d => L(d, true);
  window.TWX.mfmt = d => { const m = /^(\d{4})-(\d\d)/.exec(String(d || '')); return m ? MN[+m[2] - 1] + ' ' + m[1] : String(d || '—'); }; })();
/* Bigger text on phones (Zev, Dec 8, 2026): every font on every page one size (+1px) larger on phones only, like Yahoo's easier-to-read mobile app.
   Rewrites the px font sizes in all stylesheets (including ones the pages add later) and in inline styles, once per sheet/element. TW_FZ = the step;
   set it to 2 for one more size. Desktop is untouched. */
(function () { const STEP = window.TW_FZ = window.TW_FZ || 4; /* +4px since Dec 8, 2026 (Zev: two more sizes) */ if (!window.matchMedia || !matchMedia('(max-width:640px)').matches) return;
  const doneS = new WeakSet(), doneE = new WeakSet(), bump = st => { const v = st.getPropertyValue('font-size'); const m = /^([\d.]+)px$/.exec((v || '').trim()); if (!m || +m[1] < 6) return; st.setProperty('font-size', (+m[1] + STEP) + 'px', st.getPropertyPriority('font-size')); };
  const walk = rules => { for (const r of rules) { if (r.style && r.style.fontSize) bump(r.style); if (r.cssRules && r.cssRules.length) walk(r.cssRules); } };
  const sheets = () => { for (const sh of document.styleSheets) { if (doneS.has(sh)) continue; let R; try { R = sh.cssRules; } catch (e) { doneS.add(sh); continue; } if (!R) continue; doneS.add(sh); try { walk(R); } catch (e) {} } };
  const inl = root => { const L = root.querySelectorAll ? root.querySelectorAll('[style*="font"]') : []; const one = el => { if (doneE.has(el) || !el.style || !el.style.fontSize) return; doneE.add(el); bump(el.style); };
    if (root.nodeType === 1 && root.getAttribute && /font/.test(root.getAttribute('style') || '')) one(root); L.forEach(one); };
  sheets(); inl(document.documentElement);
  let q = false; new MutationObserver(ms => { let ns = false; for (const m of ms) { if (m.type === 'attributes') { const el = m.target; if (el.style && el.style.fontSize && !doneE.has(el)) inl(el); continue; } if (m.target && m.target.tagName === 'STYLE') ns = true; for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; if (n.tagName === 'STYLE' || n.tagName === 'LINK') ns = true; else inl(n); } }
    if (ns && !q) { q = true; requestAnimationFrame(() => { q = false; sheets(); }); } }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', sheets);
  { const st = document.createElement('style'); st.textContent = '#r2-k{display:none!important}.wrap>.sp:has(~#r5-aa){display:none!important}#r5-aa{margin-left:auto;flex:none}.wrap:has(>#r5-aa){flex-wrap:wrap!important;row-gap:2px}.wrap:has(>#r5-aa)>span:first-child{flex-basis:100%}'; document.head.appendChild(st); } /* Ctrl+K search button means nothing on a phone; frees the header line */ })();
/* Forward P/E 2Y (Zev, Dec 6, 2026): one more year of forward P/E, to the right of every Forward P/E column, sort and filter.
   price ÷ expected EPS 13-24 months out (same blend as Forward P/E, one year later). Zacks consensus via Nasdaq.com, kit/fpe2.py. */
(function () { const TW = window.TW || {}, F = TW.F || {}, P = {}; Object.keys(F).forEach(t => { const a = F[t]['Forward P/E 2Y']; if (a) P[t] = [a[0]].concat(a.slice(3)); });
  (TW.stocks || []).forEach(s => { s.val = s.val || {}; const x = P[s.t]; s.val.fpe2 = x && x[0] != null ? x[0] : null; });
  /* P/E next to every Forward P/E (Zev, December 27th, 2026: "no table on the website that has a forward PE that does not have a PE also"). s.val.pe = P/E over the last 4 quarters; none = losses (n/m) or a fund (a dash) */
  (TW.stocks || []).forEach(s => { const a = (F[s.t] || {})['P/E'], v = a ? +a[0] : NaN; s.val.pe = isFinite(v) && v > 0 ? v : null; });
  window.twPE = { v: s => (s && s.val && s.val.pe) || null, txt: (s, d = 1, x = '') => { const v = s && s.val && s.val.pe; return v ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + x : s && ((s.val || {}).fpe != null || (s.mg || {}).net != null) ? 'n/m' : '—'; } };
  const yr = s => s ? 'FY' + String(s).slice(-4) : '';
  window.twFP2 = {
    v: t => { const x = P[t]; return x && x[0] != null ? x[0] : null; },
    txt: (t, d = 1) => { const x = P[t]; return !x || x[0] == null ? '—' : x[0] > 0 ? x[0].toFixed(d) + 'x' : 'n/m'; },
    tip: t => { const x = P[t]; if (!x) return 'Forward P/E 2Y: price ÷ expected earnings 13 to 24 months out. No estimate for this stock.';
      if (x[8] === 'mix') return 'Forward P/E 2Y: hidden. Its earnings estimates are a different kind from the ones behind this stock\'s Forward P/E, so the two can\'t be compared.';
      if (x[8] === 'nf') return 'Forward P/E 2Y: no analyst estimate yet for the year after ' + yr(x[5]) + '.';
      if (x[8] === 'few') return 'Forward P/E 2Y: hidden, fewer than 3 analysts estimate that far out (' + (x[1] || 0) + ').';
      return 'Forward P/E 2Y: price ÷ expected EPS 13 to 24 months out (' + yr(x[5]) + (x[6] ? ' and ' + yr(x[6]) : '') + ' blended), $' + x[2].toFixed(2) + ' a share. ' + x[1] + ' analysts, range $' + x[3].toFixed(2) + ' to $' + x[4].toFixed(2) + '. ' + (x[8] === 'neg' ? 'Losses expected, so n/m. ' : '') + 'Wall Street consensus.'; } };
})();
/* The base pages live on Wix, so these labels are added after they draw (Zev, December 25th, 2026): "est." on estimated earnings dates, the beta period. */
(function () { const app = document.getElementById('app'); if (!app) return; const BY = (window.TWX || {}).BY || {}, BW = new Set((((window.TW || {}).NX || {}).BETA || {}).wk || []); let q = false;
  const go = () => { q = false; const m = /^#\/stock\/([^/?]+)/.exec(location.hash), s = m && BY[decodeURIComponent(m[1])], E = (s || {}).earn || {};
    if (s) { app.querySelectorAll('.kpi,.stat').forEach(k => { if (k.dataset.ac) return; const l = k.querySelector('span'), b = k.querySelector('b'), t = l && l.textContent.trim().toLowerCase(); if (!b) return;
        if (t === 'next earnings' && E.est && !/est/.test(k.textContent)) { k.dataset.ac = 1; b.insertAdjacentHTML('afterend', '<small>estimated</small>'); }
        /* December 30th, 2026: stocks with under 3 years of monthly prices get a 2-year weekly beta (NX.BETA.wk, from kit/fixup.py), labelled as such */
        if (t === 'beta') { k.dataset.ac = 1; const c = k.querySelector('small'), w = BW.has(decodeURIComponent(m[1])); l.title = w ? 'Weekly returns over the last 2 years against the S&P 500 (used when there are under 3 years of monthly prices; at least 18 months needed)' : 'Monthly returns over the last 5 years against the S&P 500 (at least 3 years needed)'; if (typeof s.beta !== 'number') { if (c) c.textContent = 'needs 18 months of prices'; } else { l.textContent = w ? 'Beta (2 Years)' : 'Beta (5 Years)'; if (c && s.beta < 0) c.textContent = 'Tends to move against the market'; else if (c) c.textContent += ' (S&P 500)'; } } });
      app.querySelectorAll('.card-h .badge').forEach(b => { if (E.est && !b.dataset.ac && /^Next report /.test(b.textContent)) { b.dataset.ac = 1; b.textContent = b.textContent.replace('Next report', 'Next report (est.)').replace(/([A-Z][a-z]+ \d+)(?:st|nd|rd|th)(, \d{4}) · in \d+ days/, (m, a, y) => { const n = Math.round((Date.parse(a + y + ' UTC') - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5); return n > 1 ? m.replace(/in \d+ days/, 'in ' + n + ' days') : m; }); } }); }
    if (/^#\/markets\/calendar/.test(location.hash)) app.querySelectorAll('tr[data-n] .badge').forEach(b => { const t = b.textContent, x = BY[b.closest('tr').dataset.n]; if (x && x.earn && x.earn.est && /\d+d\s*$/.test(t)) b.insertAdjacentText('beforeend', ' · est.'); }); };
  new MutationObserver(() => { if (!q) { q = true; setTimeout(go, 30); } }).observe(app, { childList: true, subtree: true }); go(); })();
/* Next-earnings dates read "July 5th" (Zev, Nov 24, 2026); the year is added when it isn't the current year (date rule, Dec 12, 2026) */
window.erFmt = d => /^\d{4}-\d\d-\d\d/.test(d || '') ? window.TWX.dfmtS(d) : (d || '');
/* ---------- Tickerwise new features (Nov 22, 2026): Market Heatmap, Fair Value, Analyst Target History, Revenue by Segment & Geography, Seasonality,
   Superinvestors, Congress Trades, ETFs That Own This, Saved Screens, Pricing Plans and more Pro banners. Same data and layout for every stock. ---------- */
/* OFF THE TOOLS PAGE ONLY (Zev, January 2nd, 2027): these cards are removed from #/tools; the tools themselves are unchanged and open from the place named last.
   To put a card back, delete its line, bundle and push. The seven from December 30th, 2026 also forward elsewhere: delete their line in MERGED (app115) too.
   [link, icon, name, text on the card, section it was in, removed, where it is now]. Same list for people: project doc claude/tickerwise-retired-sections.md */
window.TW_TOOLS_OFF = [
  ["#/portfolio-check", "🩺", "Portfolio Check", "One check-up for your stocks: X-Ray, risk scan, crash test, how much they move together, and which big fallers look healthy.", "Analyze", "January 2nd, 2027", "Tools tab of My Portfolio, My Watchlist and My Built Portfolios; Research menu"],
  ["#/paper", "🏆", "Contests", "Paper Trading challenges, weekly Pick 5, earnings predictions and private leagues, all in one place.", "Analyze and Play", "January 2nd, 2027", "Trading menu"],
  ["#/community", "👥", "Community", "Discussions on every stock, the activity feed, members to follow and groups for families and clubs.", "Analyze and Community", "January 2nd, 2027", "Trading menu"],
  ["#/investors", "🏛️", "Famous Investors", "What Buffett, Ackman and 28 more legends own and changed last quarter.", "Analyze", "January 2nd, 2027", "Research menu"],
  ["#/trading-patterns", "📐", "Trading Patterns", "The popular shapes on a price chart, what people expect from them, and a quiz.", "Analyze", "January 2nd, 2027", "Research menu"],
  ["#/stay-invested", "🧘", "Stay Invested", "What missing the 10 best days costs, what happened to people who sold, and when buying the fall paid off.", "Analyze", "January 2nd, 2027", "Markets menu"],
  ["#/fed-watch", "🏛️", "Fed Watch", "Odds for every Fed meeting, inflation vs the 2% target, rates and what bettors expect.", "Analyze", "January 2nd, 2027", "Markets menu"],
  ["#/crashes", "📉", "Market Crashes", "Every drop since 1950, why it happened and how long recovery took, plus the VIX Spike Playbook.", "Analyze", "January 2nd, 2027", "Markets menu"],
  ["#/off-the-high", "🏔️", "Market Off The High", "How far the indexes are from their records, returns by period, and what came after each Market Temperature band.", "Analyze", "January 2nd, 2027", "Markets menu"],
  ["#/market-temperature", "🌡️", "Market Temperature", "Our own 0° to 100° mood index: is the market scared or chasing? Seven readings, explained.", "Analyze", "January 2nd, 2027", "Markets menu and the top strip"],
  ["#/champions", "🏆", "Industry Champions", "The leaders and laggards of every industry and theme, from one day to 30 years.", "Analyze", "January 2nd, 2027", "Research menu"],
  ["#/best-days", "📅", "Best Days & Months", "Which weekdays and months have been green or red for each index, over any period.", "Analyze", "January 2nd, 2027", "Markets menu"],
  ["#/my-agents", "🤖", "My Agents", "AI agents that debate a stock for you, and one that hunts for stocks that fit your rules.", "Analyze", "January 2nd, 2027", "Its own menu"],
  ["#/markets/calendar", "📅", "Calendar", "Earnings, Fed meetings and economic releases, and add them to your phone calendar.", "Track", "January 2nd, 2027", "Markets menu"],
  ["#/ask", "🤖", "Ask Tickerwise AI", "Research chat on any stock or portfolio.", "Analyze", "December 30th, 2026", "Page forwards to My Agents"],
  ["#/chartdesk", "🖥️", "Chart Desk", "Side-by-side charts with a synced crosshair.", "Analyze", "December 30th, 2026", "Page forwards to the SPY stock page"],
  ["#/orders", "🧾", "Limit & Stop Orders", "Paper orders that fill automatically at the close.", "Play", "December 30th, 2026", "Page forwards to Paper Trading"],
  ["#/recap", "📸", "Your Week", "Your week on Tickerwise as a shareable card, plus your year Wrapped.", "Track", "December 30th, 2026", "Page forwards to My Watchlist"],
  ["#/portfolio-lab", "🧪", "Portfolio Lab", "Benchmarks, rebalancing, sell regret and risk warnings for paper portfolios.", "Track", "December 30th, 2026", "Page forwards to My Portfolio"],
  ["#/theses", "🧭", "My Theses", "Why you own each stock, checked against the data every night.", "Track", "December 30th, 2026", "Page forwards to My Portfolio; Bodyguard does the same job"],
  ["#/mynews", "🗞️", "My News", "Headlines for your watchlist and paper holdings only.", "Track", "December 30th, 2026", "Page forwards to My Watchlist"]
];
window.twToolOff = h => window.TW_TOOLS_OFF.some(t => t[0] === h);
/* RETIRED SECTIONS (Zev, Nov 24, 2026): switched off, code kept. To restore one, remove its key from TW_OFF.
   Log with snapshots: project doc claude/tickerwise-retired-sections.md */
window.TW_OFF = window.TW_OFF || ['tickerdle', 'replay', 'subway', 'bots', 'widgets', 'brokers', 'legendquiz', 'showcase', 'dna', 'river'];
(function () { const R = { tickerdle: { h: ['#/tickerdle'], t: ['Tickerdle'] }, replay: { h: ['#/paper/replay', '#/replay-board'], t: ['Market Replay', 'Replay Leaderboard'] }, subway: { h: [], t: [] }, bots: { h: ['#/bots'], t: ['Strategy Bots', 'strategy bot'] }, widgets: { h: ['#/widgets', '#/embed'], t: ['Score Widgets'] }, brokers: { h: ['#/brokers'], t: ['Broker Comparison'] }, legendquiz: { h: ['#/legend-quiz'], t: ['Legend Quiz', 'Which Legend Are You'] },
    /* hidden, not retired: Motion Gallery still opens at #/showcase for Zev, but no link to it is shown anywhere */
    showcase: { h: [], x: ['#/showcase'], t: ['Motion Gallery'] }, dna: { h: [], t: [] }, river: { h: [], t: [] } }; /* river = 'Follow the money' banner on Famous Investors (Zev, Dec 1, 2026) */
  const on = () => (window.TW_OFF || []).filter(k => R[k]);
  window.twOff = k => on().includes(k);
  const hm = (h, L) => L.some(x => h === x || h.indexOf(x + '/') === 0 || h.indexOf(x + '?') === 0);
  window.twOffH = h => { h = String(h || ''); return on().some(k => hm(h, R[k].h.concat(R[k].x || []))); };
  const gH = h => { h = String(h || ''); return on().some(k => hm(h, R[k].h)); };
  window.twOffT = t => { t = String(t || ''); return on().some(k => R[k].t.some(x => t.indexOf(x) >= 0)); };
  const guard = () => { if (gH(location.hash)) history.replaceState(null, '', '#/tools'); };
  guard(); window.addEventListener('hashchange', guard); })();
(function () {
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const { S, BY, esc, nz, sg, cls, dfmt, fcv, capFmt, pxSeries, pxDate, SCR } = window.TWX || {};
const app = $('#app');
const __st = document.createElement('style'); __st.id = 'nx-css'; __st.textContent = "/* ---- Nov 22, 2026: heatmap, fair value, target history, segments, seasonality, superinvestors, congress, ETFs, saved screens, plans ---- */\n.nx-src{font-size:12.5px;color:var(--mut);margin:10px 0 0;line-height:1.5}\n.hm-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}.hm-leg{display:flex;margin-left:auto;border-radius:8px;overflow:hidden}.hm-leg span{font:700 11px Inter,sans-serif;color:#fff;padding:5px 5px}\n.hm-sum{display:flex;align-items:center;gap:18px;flex-wrap:wrap;font-size:15px;margin:16px 0 16px;line-height:24px;color:var(--mut)}.hm-sum b{color:inherit}.hm-empty{padding:46px 20px;text-align:center;border:1.5px dashed var(--line,#E2E8F0);border-radius:14px;color:#475569;font-size:15px}.hm-sum .hm-leg{margin-left:auto}.hm-sum b.up{color:#00995A}.hm-sum b.dn{color:#D72B45}\n.hm-svg{background:#0F172A;border-radius:12px;overflow:hidden}.hm-svg svg{display:block;width:100%;height:auto}.hm-c{cursor:pointer}.hm-c:hover{stroke:#fff;stroke-width:2}\n.subnav a.hm-tab{font-weight:700}\n.fv-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.fv-big{border:2px solid var(--line);border-radius:14px;padding:12px 16px}.fv-big span{display:block;font-size:13px;color:var(--mut);font-weight:600}.fv-big b{display:block;font:800 28px 'Space Grotesk',sans-serif;margin:2px 0}.fv-big small{font-size:12.5px;color:var(--mut)}\n.fv-bar{position:relative;height:12px;border-radius:8px;background:#EEF2F8;margin:40px 8px 18px}.fv-rng{position:absolute;top:0;bottom:0;background:#BDE8D1;border-radius:8px}\n.fv-mk{position:absolute;top:-6px;width:4px;height:24px;border-radius:3px;transform:translateX(-50%)}.fv-mk em{position:absolute;bottom:26px;left:50%;transform:translateX(-50%);white-space:nowrap;font:700 12px Inter,sans-serif;font-style:normal}\n.fv-px{background:#0B1B3F}.fv-px em{color:#0B1B3F}.fv-fv{background:#00995A;top:-6px}.fv-fv em{color:#00995A;bottom:auto;top:26px}\n.fv-m{margin:18px 0 0;padding-left:18px;font-size:13.5px;line-height:1.7}\n.th-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:10px}.th-k>div{background:#F7F9FC;border-radius:12px;padding:10px 14px}.th-k span{display:block;font-size:12.5px;color:var(--mut);font-weight:600}.th-k b{display:block;font:800 20px 'Space Grotesk',sans-serif;margin-top:2px}.th-k b .badge{font-size:12.5px}.th-k small{font-size:12px;color:var(--mut)}@media(max-width:760px){.th-k .th-n{grid-column:1/-1}}\n.th-read{font-size:14px;margin:4px 0 6px;font-weight:600}\n.sg-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:22px}.sg-b{min-width:0;display:flex;flex-direction:column}.sg-t{width:100%}.ov-al em{left:-6px!important;transform:none!important}.ov-ar em{left:auto!important;right:-6px;transform:none!important}.sg-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline;margin-bottom:8px}.sg-h b{font-size:15.5px}.sg-h span{font-size:12.5px}\n.sg-bar{display:flex;height:22px;border-radius:8px;overflow:hidden;margin-bottom:10px}.sg-bar i{display:block;height:100%}\n.sg-t td,.sg-t th{padding:6px 8px}.sg-dot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px;vertical-align:-1px}\n.sg-tl{font-size:12.5px;color:var(--mut);font-weight:600;margin:auto 0 6px;padding-top:14px}.sg-trend{display:flex;gap:8px;align-items:flex-end;min-height:180px}.sg-v{font:700 12.5px Inter,sans-serif;color:#0B1B3F;margin-bottom:4px;white-space:nowrap}@media(max-width:760px){.sg-trend{gap:4px;padding-bottom:12px}.sg-trend .sg-v{font-size:6.5px}.sg-trend .sg-col small{font-size:7px}}.sg-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}\n.sg-stack{width:70%;display:flex;flex-direction:column-reverse;border-radius:4px;overflow:hidden}.sg-stack i{display:block;width:100%}.sg-col small{font-size:12px;line-height:1.3;text-align:center;color:var(--mut);margin-top:5px;white-space:nowrap}\n.sg-warn{background:#FFF7E0;border:1px solid #F2D27A;border-radius:10px;padding:8px 12px;font-size:13px;margin:0 0 10px}\n.etf-w{display:inline-block;width:70px;height:8px;background:#EEF2F8;border-radius:4px;margin-right:8px;vertical-align:middle;overflow:hidden}.etf-w i{display:block;height:100%;background:#2F6BFF}\n#scr-saved{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px}.scr-chip{display:inline-flex;align-items:center;border:1.5px solid #2F6BFF;border-radius:999px;overflow:hidden}.scr-chip a{padding:4px 10px;font:600 13px Inter,sans-serif;color:#2F6BFF;text-decoration:none}.scr-chip button{border:0;background:#EEF4FF;color:#2F6BFF;cursor:pointer;padding:4px 8px;font-size:14px}\n#navlinks a.nav-plans{color:#7C3AED;font-weight:700}\n.pl-note{background:#F5F3FF;border:1px solid #DDD6FE;border-radius:12px;padding:12px 16px;font-size:14px;margin-bottom:18px}\n.pl-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-bottom:22px;align-items:stretch}\n.pl{position:relative;background:#fff;border:1.5px solid var(--line);border-top:5px solid var(--c);border-radius:18px;padding:22px 22px 18px;display:flex;flex-direction:column}\n.pl.hot{border-color:var(--c);box-shadow:0 14px 34px rgba(124,58,237,.18)}.pl-hot{position:absolute;top:-13px;right:18px;background:var(--c);color:#fff;font:800 11.5px Inter,sans-serif;letter-spacing:.04em;padding:4px 10px;border-radius:999px}\n.pl h3{margin:0;font:800 24px 'Space Grotesk',sans-serif;color:var(--c)}.pl-tag{margin:4px 0 12px;font-size:13.5px;color:var(--mut)}\n.pl-p b{font:800 40px 'Space Grotesk',sans-serif}.pl-p span{font-size:14px;color:var(--mut);margin-left:6px}.pl-yr{font-size:12.5px;color:var(--mut);margin:2px 0 14px}\n.pl-cta{width:100%;padding:12px;font-size:15px}.pl.hot .pl-cta{background:linear-gradient(120deg,#4C1D95,#7C3AED)}\n.pl ul{margin:16px 0 0;padding:0;list-style:none;font-size:13.5px;line-height:1.5}.pl li{padding:6px 0 6px 24px;position:relative;border-top:1px dashed var(--line)}.pl li::before{content:'\u2713';position:absolute;left:2px;color:var(--c);font-weight:800}\n.pl-t td,.pl-t th{padding:9px 10px}.pl-y{color:#00995A;font-size:16px}.pl-n{color:#CBD5E1}\n.pl-r{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.pl-rc{border:1px solid var(--line);border-radius:14px;padding:14px 16px}.pl-rh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.pl-rh b{font-size:15.5px}.pl-rc p{margin:0;font-size:13.5px;line-height:1.55;color:#334155}\n.pl-chat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pl-q{background:#F5F3FF;border-radius:14px 14px 14px 4px;padding:10px 14px;font-size:14px;color:#4C1D95;font-weight:600}\n.pl-faq{margin-top:18px}.pl-faq details{border-bottom:1px solid var(--line);padding:12px 4px}.pl-faq summary{cursor:pointer;font-weight:700}.pl-faq p{margin:8px 0 0;color:#334155;font-size:14px}\n@media (max-width:860px){.pl-g,.pl-r{grid-template-columns:1fr}.pl-chat{grid-template-columns:1fr}.fv-top{grid-template-columns:1fr}.sg-g{grid-template-columns:1fr}.hm-leg{margin-left:0}}\n.pl:last-child .pl-cta{background:linear-gradient(120deg,#A07800,#E0B400);color:#fff}\n"; if (!document.getElementById('nx-css')) document.head.appendChild(__st);

const NX = TW.NX || {}, ND = NX.d || {};
const card = (title, sub, inner, id, cls) => `<div class="card${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><div class="card-h"><h3>${title}</h3>${sub ? `<span>${sub}</span>` : ''}</div>${inner}</div>`;
const LOCK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const SPARK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2l1.8 5.6L19.5 9l-5.7 1.5L12 16l-1.8-5.5L4.5 9l5.7-1.4z"/><path d="M19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z" opacity=".7"/></svg>';
const pro = (what, title, sub, btn, id) => `<div class="pro-t" data-pro data-what="${esc(what)}"${id ? ` id="${id}"` : ''}><div class="pro-ic">${SPARK}</div><div class="pro-tx"><b>${title}<span class="pro-badge" style="display:inline-flex;margin-top:0">${LOCK} PRO</span></b><span>${sub}</span></div><button class="pro-btn" type="button">${LOCK} ${btn}</button></div>`;
window.TWPROB = pro;
const src = (txt, d) => `<p class="nx-src">${txt}${d ? ', read ' + dfmt(d) : ''}.</p>`;
const money = m => !nz(m) ? '—' : Math.abs(m) >= 1e6 ? '$' + (m / 1e6).toFixed(2) + 'T' : Math.abs(m) >= 1e3 ? '$' + (m / 1e3).toFixed(1) + 'B' : '$' + Math.round(m) + 'M';
const lastPx = t => { const S = pxSeries(t); return S && S.length ? S[S.length - 1] : null; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ===== 1. Market Heatmap (Markets → Heatmap) ===== */
const HP = [['1D', 1], ['1W', 7], ['1M', 30], ['3M', 91], ['YTD', 'ytd'], ['1Y', 365], ['5Y', 'y5'], ['10Y', 'y10'], ['20Y', 'y20'], ['30Y', 'y30']];
/* 5–30 year changes come from lt.json (Yahoo monthly closes, loaded by app2 as window.TWLT); grey when a stock has not traded that long. */
const LTI = { y5: 0, y10: 1, y20: 2, y30: 3 }, ltv = (t, p) => { const T = (window.TWLT || {}).T || {}, a = T[t] || T[String(t).replace('.', '-')]; return a ? a[LTI[p]] : null; };
let hmP = '1D', hmG = 'sec', hmU = 'sp';
const HU = [['sp', 'S&P 500', 1], ['ndx', 'Nasdaq-100', 2], ['dow', 'Dow 30', 4], ['all', 'All Three', 7], ['ours', 'Our Stocks', 0], ['port', 'My Portfolio', 0], ['wl', 'My Watchlist', 0]];
/* Market cap filter on the heatmap (Zev, Dec 14, 2026): a drop-down with tick boxes; pick any mix of sizes; default is all. */
const HCAP = [['mega', 'Mega Cap', '$200B+', 2e11, Infinity], ['large', 'Large Cap', '$10B–$200B', 1e10, 2e11], ['mid', 'Mid Cap', '$2B–$10B', 2e9, 1e10], ['small', 'Small Cap', '$300M–$2B', 3e8, 2e9], ['micro', 'Micro Cap', 'under $300M', 0, 3e8]];
let hmC = HCAP.map(x => x[0]), hmCO = 0, hmCC = {}; /* hmCO: 0 closed, 1 top bar, 2 bar above the lists (Zev, Dec 14, 2026: filter on both) */
const hcapK = c => { if (!nz(c) || c <= 0) return null; const b = HCAP.find(x => c >= x[3] && c < x[4]); return b ? b[0] : null; };
const hcapAll = () => hmC.length === HCAP.length;
const hcapDD = (cnt, w = 1) => { const op = hmCO === w; const lbl = hcapAll() ? 'All' : !hmC.length ? 'None' : hmC.length <= 2 ? hmC.map(k => HCAP.find(x => x[0] === k)[1].replace(' Cap', '')).join(' + ') : hmC.length + ' Sizes';
  return `<div class="hcap${op ? ' open' : ''}"><button type="button" class="hcap-b${hcapAll() ? '' : ' on'}" onclick="twHmCO(event,${w})" aria-haspopup="true" aria-expanded="${op}">Market Cap: <b>${lbl}</b> <span class="hcap-ar">▾</span></button>${op ? `<div class="hcap-p" onclick="event.stopPropagation()"><label class="hcap-r hcap-all"><input type="checkbox" ${hcapAll() ? 'checked' : ''} onchange="twHmC('*')"><span>All Market Caps</span></label>${HCAP.map(x => `<label class="hcap-r"><input type="checkbox" ${hmC.includes(x[0]) ? 'checked' : ''} onchange="twHmC('${x[0]}')"><span>${x[1]} <small>${x[2]}</small></span><em>${cnt[x[0]] || 0}</em></label>`).join('')}</div>` : ''}</div>`; };
const HCAP_CSS = `<style>.hm-top .hm-ix{margin-left:auto}.hm-top .hm-br{flex-basis:100%;height:0}@media(max-width:900px){.hm-top .hm-ix{margin-left:0}}.hcap{position:relative;display:inline-block}.hcap-b{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px;border:1.5px solid var(--line,#E2E8F0);border-radius:12px;background:#fff;font:600 14px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.hcap-b:hover{border-color:#94A3B8}.hcap-b.on{border-color:#6D4AFF;background:#F5F3FF;color:#4C1D95}.hcap-b b{font-weight:800}.hcap-ar{font-size:11px;color:#64748B}
.hcap-p{position:absolute;z-index:50;top:calc(100% + 6px);left:0;min-width:250px;background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;box-shadow:0 12px 30px rgba(15,23,42,.14);padding:6px}
.hcap-r{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;cursor:pointer;font:600 14px Inter,sans-serif;color:#0F172A}.hcap-r:hover{background:#F1F5F9}.hcap-r input{width:17px;height:17px;accent-color:#6D4AFF;cursor:pointer;margin:0}.hcap-r small{display:block;font-weight:500;font-size:12px;color:#64748B}.hcap-r em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;border-radius:999px;padding:2px 8px}.hcap-all{border-bottom:1px solid #EEF2F7;border-radius:9px 9px 0 0;margin-bottom:2px}
@media(max-width:600px){.hcap-p{min-width:230px;max-width:calc(100vw - 40px)}}</style>`;
/* My Portfolio and My Watchlist on the heatmap (Zev, Dec 6, 2026): the visitor's own lists from this browser / their account (app14 sync), never the owner's Schwab data.
   Portfolio boxes are sized by the value held; watchlist boxes by market cap. */
const hmMine = k => { try {
  if (k === 'wl') return (JSON.parse(localStorage.getItem('tw-watchlist') || '[]') || []).map(t => ({ t: String(t).toUpperCase() }));
  const P = JSON.parse(localStorage.getItem('tw_port') || 'null'); if (!P || !P.list || !P.list.length) return []; const pf = P.list.find(x => x.id === P.cur) || P.list[0], Q = {}, LP = {};
  (pf.tx || []).slice().sort((a, b) => String(a.d).localeCompare(String(b.d))).forEach(x => { const t = String(x.t || '').toUpperCase(); if (!t) return; Q[t] = (Q[t] || 0) + (x.k === 's' ? -1 : 1) * (+x.q || 0); if (+x.p) LP[t] = +x.p; });
  return Object.keys(Q).filter(t => Q[t] > 1e-9).map(t => ({ t, q: Q[t], lp: LP[t] }));
} catch (e) { return []; } };
function chg(t, p) {
  if (p in LTI) return ltv(t, p);
  const S = pxSeries(t); if (!S || S.length < 2) return null; const last = S[S.length - 1];
  if (p === 1) return (last.c / S[S.length - 2].c - 1) * 100;
  const tgt = p === 'ytd' ? Date.UTC(pxDate(last.d).getUTCFullYear(), 0, 1) / 864e5 - 1 : last.d - p;
  let b = null; for (let i = S.length - 1; i >= 0; i--) { if (S[i].d <= tgt) { b = S[i]; break; } } if (!b) return null; return (last.c / b.c - 1) * 100;
}
/* Second share classes and dotted tickers open the page we have (Zev, December 27th, 2026): GOOG opens GOOGL, BRK.B opens BRK-B. A name whose page is not built yet stays black and links by itself once it is. */
const HTWIN = { GOOG: 'GOOGL', FOX: 'FOXA', NWS: 'NWSA' }, hmStub = (t, n) => { const g = [HTWIN[t], t.replace('.', '-')].find(x => x && BY[x]); return { t, n, ix: 1, pg: g || '' }; };
const hmHref = s => !s.ix || s.pg ? ` href="#/stock/${esc(s.pg || s.t)}"` : '';
function hmCol(v, p) {
  if (!nz(v)) return '#CBD5E1'; const sc = { 1: 3, 7: 6, 30: 12, 91: 20, ytd: 30, 365: 40, y5: 100, y10: 250, y20: 500, y30: 1000 }[p] || 10, x = Math.max(-1, Math.min(1, v / sc));
  if (Math.abs(x) < 0.04) return '#414554';
  return x > 0 ? `rgb(${Math.round(65 - 55 * x)},${Math.round(69 + 110 * x)},${Math.round(84 - 10 * x)})` : `rgb(${Math.round(65 + 180 * -x)},${Math.round(69 - 25 * -x)},${Math.round(84 - 10 * -x)})`;
}
function squarify(items, x, y, w, h) {
  const out = [], tot = items.reduce((a, b) => a + b.v, 0); if (!tot || w <= 0 || h <= 0) return out;
  const sc = w * h / tot; let rest = items.map(i => Object.assign({}, i, { a: i.v * sc }));
  while (rest.length) {
    const short = Math.min(w, h); let row = [], best = Infinity;
    for (const it of rest) { const r = row.concat([it]), s = r.reduce((a, b) => a + b.a, 0), mx = Math.max(...r.map(z => z.a)), mn = Math.min(...r.map(z => z.a)), worst = Math.max(short * short * mx / (s * s), s * s / (short * short * mn)); if (worst > best) break; row = r; best = worst; }
    const s = row.reduce((a, b) => a + b.a, 0);
    if (w >= h) { const cw = s / h; let cy = y; row.forEach(it => { const ch = it.a / cw; out.push(Object.assign(it, { x, y: cy, w: cw, h: ch })); cy += ch; }); x += cw; w -= cw; }
    else { const rh = s / w; let cx = x; row.forEach(it => { const cw = it.a / rh; out.push(Object.assign(it, { x: cx, y, w: cw, h: rh })); cx += cw; }); y += rh; h -= rh; }
    rest = rest.slice(row.length);
  }
  return out;
}
/* Top and bottom 10/20/50/100/200 under the heatmap, for whatever period and universe is showing (Zev, Dec 4, 2026). */
/* The same period and index bars repeated above the lists (Zev, Dec 4, 2026); both bars drive the map and the lists, and switching keeps the scroll position. */
const hmSegs = () => `<div class="seg">${HP.map(x => `<button type="button" class="${x[0] === hmP ? 'on' : ''}" onclick="twHm('${x[0]}')">${x[0]}</button>`).join('')}</div>${((TW.NX || {}).IX) ? `<div class="seg hm-ix">${HU.map(x => `<button type="button" class="${x[0] === hmU ? 'on' : ''}" onclick="twHmU('${x[0]}')">${x[1]}</button>`).join('')}</div>` : ''}<div class="hm-br"></div>${hcapDD(hmCC, 2)}`;
let hmN = 20; window.twHmN = n => { hmN = n; const el = $('.card.hm'); if (el) { const y = scrollY; el.outerHTML = heatmap(); scrollTo(0, y); } };
function hmTop(best) {
  if (!best.length) return ''; const half = Math.floor(best.length / 2), NS = [10, 20, 50, 100, 200].filter(x => x <= half); { const nx = [10, 20, 50, 100, 200].find(x => x > half); if (nx && half >= nx * 0.75 && !NS.includes(half)) NS.push(half); } /* close to the next step: offer exactly half and half (Nasdaq-100 on 1Y/5Y: 49 or 46; Dow: 15) */ if (!NS.length) NS.push(half); /* 10 added (Zev, Dec 6, 2026); the Dow gets 10 and 15 */ const n = NS.includes(hmN) ? hmN : (NS.filter(x => x <= hmN).pop() || NS[0]), top = best.slice(0, n), bot = best.slice(-n).reverse();
  const tb = (L, t, k) => `<div class="hm-tt ${k}"><div class="hm-th"><span class="hm-ic">${k === 'up' ? '▲' : '▼'}</span><b>${t}</b><small>${hmP} change · ${({ sp: 'S&P 500', ndx: 'Nasdaq-100', dow: 'Dow 30', all: 'S&P 500, Nasdaq-100 and Dow 30', ours: 'stocks we cover', port: 'your portfolio', wl: 'your watchlist' })[(TW.NX || {}).IX || hmU === 'port' || hmU === 'wl' ? hmU : 'ours']}</small></div><table><thead><tr><th class="c">#</th><th>Stock</th><th class="hm-sec">Sector</th><th class="r">${hmP}</th></tr></thead><tbody>${L.map((o, i) => `<tr><td class="c"><span class="hm-rk">${i + 1}</span></td><td class="hm-nm">${hmHref(o.s) ? `<a${hmHref(o.s)}><b>${esc(o.s.t)}</b></a>` : `<b>${esc(o.s.t)}</b>`}<span>${esc(String(o.s.n || ''))}</span></td><td class="hm-sec">${esc(o.g || o.s.sec || '—')}</td><td class="r"><span class="hm-pill ${cls(o.r)}">${sg(o.r, 1)}</span></td></tr>`).join('')}</tbody></table></div>`;
  return `<style>.hm-top2{margin-top:22px;padding-top:18px;border-top:1.5px solid var(--line,#E2E8F0)}.hm-nb{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px}.hm-nb>span{font:700 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B}.hm-tg{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:12px}
.hm-tt{border:1.5px solid var(--line,#E2E8F0);border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.05)}
.hm-th{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1.5px solid var(--line,#E2E8F0)}.hm-tt.up .hm-th{background:linear-gradient(90deg,#ECFDF5,#fff)}.hm-tt.dn .hm-th{background:linear-gradient(90deg,#FEF2F2,#fff)}
.hm-th b{font:800 16px 'Space Grotesk',Inter,sans-serif;color:#0F172A}.hm-th small{margin-left:auto;font-size:12px;color:#64748B;text-align:right}
.hm-ic{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;font-size:12px;color:#fff}.hm-tt.up .hm-ic{background:#10B981}.hm-tt.dn .hm-ic{background:#EF4444}
.hm-tt table{width:100%;border-collapse:collapse;font-size:13.5px;table-layout:fixed}.hm-tt th{font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B;text-align:left;padding:8px 12px;background:#F8FAFC;border-bottom:1px solid var(--line,#E2E8F0)}
.hm-tt td{padding:8px 12px;border-bottom:1px solid #EEF2F7;vertical-align:middle}.hm-tt tbody tr:nth-child(even) td{background:#F5F8FC}.hm-tt tbody tr:last-child td{border-bottom:0}.hm-tt tbody tr:hover td{background:#EAF1FF}
.hm-tt .c{width:44px;text-align:center}.hm-tt .r{width:118px;text-align:right}.hm-tt .hm-sec{width:30%;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hm-rk{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:7px;background:#EEF2F7;font:700 12px Inter,sans-serif;color:#334155}
.hm-nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-nm b{color:#0F172A}.hm-nm a b{color:#2F6BFF}.hm-nm span{margin-left:7px;color:#64748B;font-size:12.5px}
.hm-pill{display:inline-block;min-width:70px;text-align:center;padding:3px 9px;border-radius:999px;font-weight:800;font-size:13px}.hm-pill.up{background:#DCFCE7;color:#047857}.hm-pill.dn{background:#FEE2E2;color:#B91C1C}
@media(max-width:820px){.hm-tg{grid-template-columns:1fr}}@media(max-width:520px){.hm-tt .hm-sec{display:none}.hm-th small{display:none}.hm-tt .r{width:96px}}</style><div class="hm-top hm-top2">${hmSegs()}</div><div class="hm-nb"><span>Show</span><div class="seg">${NS.map(x => `<button type="button" class="${x === n ? 'on' : ''}" onclick="twHmN(${x})">Top &amp; Bottom ${x}</button>`).join('')}</div></div><div class="hm-tg">${tb(top, 'Top ' + n, 'up')}${tb(bot, 'Bottom ' + n, 'dn')}</div>${/^(5|10|20|30)Y$/.test(hmP) ? '<p class="nx-src">Stocks that have not traded that long are left out of the lists.</p>' : ''}`;
}
let hmBig = 0; window.twHmBig = () => { hmBig = hmBig ? 0 : 1; const el = $('.card.hm'); if (!el) return; const y = scrollY; el.outerHTML = heatmap(); scrollTo(0, y); };
/* phones: a tap shows the stock and its change under the map; the button there opens the page (Zev, December 29th, 2026) */
document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('.hm-svg a'); if (!c || innerWidth > 760) return; const b = c.querySelector('.hm-c'), box = c.closest('.card.hm').querySelector('.hm-tap'); if (!b || !box) return; e.preventDefault(); e.stopPropagation(); const [n, d] = (b.dataset.tip || '').split('|'), h = c.getAttribute('href'), i = n.indexOf(' · '), ch = (/change: ([^·]+)/.exec(d || '') || [, ''])[1].trim(); document.querySelectorAll('.hm-svg .hm-on').forEach(x => x.classList.remove('hm-on')); b.classList.add('hm-on'); box.innerHTML = `<span><b>${esc(n.slice(0, i))}</b> ${esc(n.slice(i + 3))}</span><b class="${/^[−-]/.test(ch) ? 'dn' : /^\+/.test(ch) ? 'up' : ''}">${ch}</b>${h ? `<a href="${h}">Open →</a>` : ''}`; box.classList.add('on'); }, true);
const HM_CSS = `<style id="hm-css5">.hm-tap{display:none}.hm-on{stroke:#fff;stroke-width:4}@media(max-width:760px){.hm-tap{display:flex;align-items:center;gap:10px;margin:8px 0 0;padding:10px 12px;border-radius:12px;background:#F1F5FD;font-size:.95rem;color:#64748B;min-height:46px}.hm-tap.on{color:#0B1B3F;position:sticky;bottom:calc(76px + env(safe-area-inset-bottom));z-index:5;box-shadow:0 6px 20px rgba(11,27,63,.18);background:#fff;border:1.5px solid #CFDBF6}.hm-tap span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hm-tap a{font-weight:700;color:#1E4FD8;white-space:nowrap}.hm-bg{display:block;width:100%;min-height:44px;margin:0 0 10px;border:1.5px solid #C7D6FF;border-radius:12px;background:#F2F6FF;font-family:Inter,sans-serif;font-weight:700;font-size:.95rem;color:#1E4FD8}.hm-svg.big{overflow:auto!important;height:68vh;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:12px;touch-action:pan-x pan-y pinch-zoom}.hm-svg.big svg{width:1080px!important;max-width:none!important;height:auto!important;display:block}.hm .hm-leg{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr));width:100%}.hm .hm-leg span{padding:5px 0!important;text-align:center;font-size:.72rem!important;min-width:0!important}}@media(min-width:761px){.hm-bg{display:none}}</style>`;
function heatmap() {
  const p = HP.find(x => x[0] === hmP)[1], PH = innerWidth <= 760, BIG = PH && hmBig, W = BIG ? 1500 : PH ? 640 : 1200, H = BIG ? 2000 : PH ? 1500 : 660;
  const IX = ((TW.NX || {}).IX || {}).T, MINE = hmU === 'port' || hmU === 'wl', U = MINE ? hmU : IX ? hmU : 'ours', PI = { 1: 4, 7: 5, 30: 6, 91: 7, ytd: 8, 365: 9 }[p], LTP = p in LTI, BIT = (HU.find(x => x[0] === U) || [])[2];
  const miss = [];
  const mine = () => hmMine(U).map(m => { const t = m.t, s = BY[t], x = IX && (IX[t] || IX[t.replace('-', '.')] || IX[t.replace('.', '-')]);
      const r = s ? chg(t, p) : x ? (LTP ? ltv(t, p) : x[PI]) : null, cap = s ? fcv(s, 'Market Cap') : x ? x[2] * 1e9 : null;
      if (!s && !x) { miss.push(t); return null; }
      let v; if (U === 'port') { const ps = pxSeries(t), px = ps && ps.length ? ps[ps.length - 1].c : m.lp; const pv = px ? m.q * px : null; if (!pv) { miss.push(t); return null; } return { s: s || hmStub(t, x[0]), g: s ? undefined : (x[1] || 'Other'), v: pv, r, cap, pv }; }
      if (!nz(cap) || cap <= 0) { miss.push(t); return null; } return { s: s || hmStub(t, x[0]), g: s ? undefined : (x[1] || 'Other'), v: Math.sqrt(cap), r, cap }; }).filter(Boolean);
  const items0 = MINE ? mine() : U === 'ours' ? S.map(s => ({ s, cap: fcv(s, 'Market Cap') })).filter(o => nz(o.cap) && o.cap > 0).map(o => ({ s: o.s, v: Math.sqrt(o.cap), r: chg(o.s.t, p), cap: o.cap }))
    : Object.entries(IX).filter(([t, v]) => (v[3] & BIT) && nz(v[2]) && v[2] > 0).map(([t, v]) => ({ s: BY[t] || hmStub(t, v[0]), g: v[1] || 'Other', v: Math.sqrt(v[2]), r: LTP ? ltv(t, p) : v[PI], cap: v[2] * 1e9 }));
  const hcCnt = {}; items0.forEach(o => { const k = hcapK(o.cap); if (k) hcCnt[k] = (hcCnt[k] || 0) + 1; });
  hmCC = hcCnt; const items = hcapAll() ? items0 : items0.filter(o => hmC.includes(hcapK(o.cap)));
  const gk = o => o.g || (hmG === 'sec' ? (o.s.sec || 'Other') : (o.s.th || 'Other'));
  const G = {}; items.forEach(o => { (G[gk(o)] = G[gk(o)] || []).push(o); });
  let groups = Object.entries(G).map(([k, v]) => ({ k, v: v.reduce((a, b) => a + b.v, 0), list: v.sort((a, b) => b.v - a.v) })).sort((a, b) => b.v - a.v);
  const gl = squarify(groups, 0, 0, W, H); let g = '';
  /* every box gets its ticker, as big as fits; the change only where it fits and can be read. rem sizes: the phone rule that adds 4px to every px size made the words run over their boxes. */
  const tx = (x, y, z, w, t, o) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" style="font-size:${(z / 16).toFixed(3)}rem" font-weight="${w}" fill="#fff"${o ? ` opacity="${o}"` : ''} pointer-events="none">${t}</text>`, minP = BIG ? 11 : PH ? 14 : 8, HT = BIG ? 24 : PH ? 25 : 16, HF = BIG ? 15 : PH ? 17 : 10.5;
  gl.forEach(G1 => { const pad = 1.5, top = G1.h > 60 && G1.w > 70 ? HT : 0;
    g += `<rect x="${G1.x}" y="${G1.y}" width="${G1.w}" height="${G1.h}" fill="#0F172A"/>`;
    if (top) g += `<text x="${G1.x + (G1.x ? 6 : 12)}" y="${G1.y + top - (PH ? 7 : 4)}" style="font-size:${(HF / 16).toFixed(3)}rem" font-weight="700" fill="#CBD5E1">${esc(G1.k.toUpperCase().slice(0, Math.floor((G1.w - 8) / (HF * .7))))}</text>`;
    squarify(G1.list, G1.x + pad, G1.y + top + pad, G1.w - 2 * pad, G1.h - top - 2 * pad).forEach(c => {
      const n = c.s.t.length, fs = Math.min(PH ? 34 : 26, (c.w - 3) / (.82 * Math.max(n, 2)), c.h * .74), pt = nz(c.r) ? sg(c.r, 1) : '—', pf = Math.min(fs * .74, (c.w - 4) / (.66 * pt.length), (c.h - fs * 1.05) * .72), two = pf >= minP, tip = `${c.s.t} · ${c.s.n}|${hmP} change: ${pt} · ${c.pv ? 'Your position $' + Math.round(c.pv).toLocaleString('en-US') + ' · ' : ''}Market cap ${nz(c.cap) ? capFmt(c.cap) : '—'}${!c.s.ix && c.s.ws != null ? ` · Score ${c.s.ws}/10` : ''}`, mx = c.x + c.w / 2, my = c.y + c.h / 2;
      g += `<a${hmHref(c.s)}><rect class="hv hm-c" x="${c.x + 0.5}" y="${c.y + 0.5}" width="${Math.max(0, c.w - 1)}" height="${Math.max(0, c.h - 1)}" fill="${hmCol(c.r, p)}" data-tip="${esc(tip)}"/>`;
      if (fs > 3.5) g += tx(mx, two ? my - pf * .1 : my + fs * .36, fs, 800, esc(c.s.t)) + (two ? tx(mx, my + pf * 1.05, pf, 600, pt, .94) : '');
      g += '</a>'; });
  });
  const up = items.filter(o => o.r > 0).length, dn = items.filter(o => o.r < 0).length, avg = items.filter(o => nz(o.r)).reduce((a, b, i, A) => a + b.r / A.length, 0);
  const best = items.filter(o => nz(o.r)).sort((a, b) => b.r - a.r), sc = { 1: 3, 7: 6, 30: 12, 91: 20, ytd: 30, 365: 40, y5: 100, y10: 250, y20: 500, y30: 1000 }[p];
  const leg = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map(x => `<span style="background:${hmCol(x * sc, p)}">${sg(x * sc, 0)}</span>`).join('');
  if (!document.getElementById('hm-css5')) document.head.insertAdjacentHTML('beforeend', HM_CSS);
  if (!document.getElementById('hcap-css')) document.head.insertAdjacentHTML('beforeend', HCAP_CSS.replace('<style>', '<style id="hcap-css">'));
  return `<div class="card hm"><div class="hm-top"><div class="seg">${HP.map(x => `<button type="button" class="${x[0] === hmP ? 'on' : ''}" onclick="twHm('${x[0]}')">${x[0]}</button>`).join('')}</div>
      ${((TW.NX || {}).IX) ? `<div class="seg hm-ix">${HU.map(x => `<button type="button" class="${x[0] === hmU ? 'on' : ''}" onclick="twHmU('${x[0]}')">${x[1]}</button>`).join('')}</div>` : ''}<div class="hm-br"></div>${hcapDD(hcCnt, 1)}${hmU === 'ours' || hmU === 'port' || hmU === 'wl' || !((TW.NX || {}).IX) ? `<div class="seg">${[['sec', 'By Sector'], ['th', 'By Theme']].map(x => `<button type="button" class="${x[0] === hmG ? 'on' : ''}" onclick="twHmG('${x[0]}')">${x[1]}</button>`).join('')}</div>` : ''}</div>
    <div class="hm-sum"><span><b class="up">${up}</b> up</span><span><b class="dn">${dn}</b> down</span><span>Average <b class="${cls(avg)}">${sg(avg, 1)}</b></span>${best.length ? `<span>Best <a${hmHref(best[0].s)}><b>${esc(best[0].s.t)}</b></a> <b class="up">${sg(best[0].r, 1)}</b></span><span>Worst <a${hmHref(best[best.length - 1].s)}><b>${esc(best[best.length - 1].s.t)}</b></a> <b class="${cls(best[best.length - 1].r)}">${sg(best[best.length - 1].r, 1)}</b></span>` : ''}<div class="hm-leg">${leg}</div></div>
    ${!MINE && !items.length && items0.length ? `<div class="hm-empty">No stocks match that market cap choice. <a href="javascript:twHmC('*')">Show all market caps</a></div>` : MINE && !items.length ? `<div class="hm-empty">${U === 'port' ? 'Your portfolio is empty. <a href="#/myportfolio">Add your holdings in My Portfolio</a> to see them here.' : 'Your watchlist is empty. Tap the ☆ on any stock page to add it, then come back here.'}</div>` : `<button type="button" class="hm-bg" onclick="twHmBig()">${BIG ? 'Show The Whole Map' : 'Bigger Map With Every % Change'}</button><div class="chart hm-svg${BIG ? ' big' : ''}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Market heatmap">${g}</svg></div><div class="hm-tap"><span>Tap a box to see the company and its change.</span></div>`}${miss.length ? `<p class="nx-src">Not shown (no price data on Tickerwise): ${miss.map(esc).join(', ')}.</p>` : ''}
    <p class="nx-src">${U === 'port' ? 'Your current portfolio in My Portfolio: box size is the value you hold; color is the price move.' : U === 'wl' ? 'Your watchlist.' : U === 'ours' ? 'Every stock we cover (funds without a market cap are left out).' : `Every ${(HU.find(x => x[0] === U) || [])[1] === 'All Three' ? 'S&P 500, Nasdaq-100 and Dow 30' : (HU.find(x => x[0] === U) || [])[1]} stock (${items.length}); boxes for stocks we cover open their page. Index members, sectors, market caps and price changes as of ${dfmt((TW.NX.IX || {}).read)} close.`} ${U === 'port' ? '' : `Box size = market cap (square-root scaled, so smaller companies stay visible); color = price change over the period. ${U === 'ours' ? `Click a box to open the stock. Prices as of ${dfmt(TW.asof)} close.` : ''}`}</p>${hmTop(best)}</div>`;
}
/* Period change for any stock by heatmap period label (used by the Themes page period bar, Dec 4, 2026) */
window.TWX = window.TWX || {}; window.TWX.chgP = (t, label) => { const h = HP.find(x => x[0] === label); return h ? chg(t, h[1]) : null; };
window.TWX.cap = t => { const s = BY[t]; const v = s ? fcv(s, 'Market Cap') : null; return nz(v) && v > 0 ? v : null; }; /* Industry Champions size weighting (app39) */
window.twHm = p => { hmP = p; const el = $('.card.hm'); if (el) { const y = scrollY; el.outerHTML = heatmap(); scrollTo(0, y); } };
window.twHmU = u => { hmU = u; const el = $('.card.hm'); if (el) { const y = scrollY; el.outerHTML = heatmap(); scrollTo(0, y); } };
const hmRe = () => { const el = $('.card.hm'); if (el) { const y = scrollY; el.outerHTML = heatmap(); scrollTo(0, y); } };
window.twHmCO = (e, w) => { if (e) e.stopPropagation(); w = w || 1; hmCO = hmCO === w ? 0 : w; hmRe(); };
window.twHmC = k => { if (k === '*') hmC = hcapAll() ? [] : HCAP.map(x => x[0]); else hmC = hmC.includes(k) ? hmC.filter(x => x !== k) : HCAP.map(x => x[0]).filter(x => x === k || hmC.includes(x)); if (!hmCO) hmCO = 1; hmRe(); };
document.addEventListener('click', () => { if (hmCO) { hmCO = 0; hmRe(); } });
window.twHmG = g => { hmG = g; const el = $('.card.hm'); if (el) { const y = scrollY; el.outerHTML = heatmap(); scrollTo(0, y); } };
function patchMarketsHeat(sub) {
  const ph = $('.page-h .wrap'), nav = ph && $('.subnav', ph); if (!nav) return;
  if (!$('a[data-k="heatmap"]', nav)) nav.insertAdjacentHTML('afterbegin', `<a href="#/markets/heatmap" data-k="heatmap" class="hm-tab">🟩 Heatmap</a>`);
  $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.k === (sub || '')));
  if (sub !== 'heatmap') return;
  $('h1', ph).textContent = 'Market Heatmap'; const pp = $('p', ph); if (pp) pp.textContent = 'The S&P 500, Nasdaq-100 and Dow 30 at a glance, or just the stocks we cover: size is market cap, color is the price move.';
  const sec = $('#app > section.sec'); if (sec) sec.outerHTML = `<section class="sec" style="padding-top:22px"><div class="wrap">${heatmap()}</div></section>`;
  document.title = 'Market Heatmap — Tickerwise';
}
function patchHomeHeat() {
  const p = $('#x-pulse .sec-h p'); if (p && !$('a[href="#/markets/heatmap"]', p)) p.insertAdjacentHTML('beforeend', ' <a href="#/markets/heatmap">Open the Market Heatmap →</a>');
}

/* ===== 2. Fair Value Estimate (Overview) ===== */
function fairValue(s) {
  const Q = (TW.QH || {})[s.t], L = lastPx(s.t); if (!Q || !L) return '';
  const ok = v => nz(v) && v > 0 && v <= 400, avg = a => { const x = (a || []).filter(ok); return x.length >= 4 ? [x.reduce((p, c) => p + c, 0) / x.length, x.length] : null; };
  const fv0 = k => { const a = ((TW.F || {})[s.t] || {})[k]; return a && nz(+a[0]) ? +a[0] : null; };
  const fe = avg(Q.fpe), ps = avg(Q.ps), cf = [fv0('Forward P/E'), fv0('P/S')], px = L.c, M = [];
  if (fe && ok(cf[0])) M.push(['Forward P/E', px * fe[0] / cf[0], `today ${cf[0].toFixed(1)}x vs its ${fe[1]}-quarter average ${fe[0].toFixed(1)}x`]);
  if (ps && ok(cf[1])) M.push(['Price / Sales', px * ps[0] / cf[1], `today ${cf[1].toFixed(1)}x vs its ${ps[1]}-quarter average ${ps[0].toFixed(1)}x`]);
  if (!M.length) return '';
  const mid = M.reduce((a, b) => a + b[1], 0) / M.length, lo = Math.min(...M.map(m => m[1])), hi = Math.max(...M.map(m => m[1])), up = (mid / px - 1) * 100;
  const v = up >= 15 ? ['Below fair value', 'b-up', '#00995A'] : up <= -15 ? ['Above fair value', 'b-dn', '#D72B45'] : ['Near fair value', 'b-am', '#B07A00'];
  const mx = Math.max(hi, px) * 1.12, mn = Math.min(lo, px) * 0.88, X = x => ((x - mn) / ((mx - mn) || 1) * 100).toFixed(1) + '%';
  /* Fair value next to the analysts' target, and why they differ (Zev, December 27th, 2026: "not so clear what fair value is ... upside 189%, whereas analyst estimates are nowhere near"). Nvidia first (TWNV) */
  const why = (() => { if (window.TWNV ? !window.TWNV(s.t) : s.sec === 'ETF') return ''; /* drawn before app19 sets TWNV on a direct visit */ const A = (TW.AN || {})[s.t], tg = A && nz(+A[0]) && +A[0] > 0 ? +A[0] : null, eps = ok(cf[0]) ? px / cf[0] : null, tu = tg ? (tg / px - 1) * 100 : null, tm = tg && eps ? tg / eps : null, F1 = v => v.toFixed(1) + 'x', far = tg && Math.abs(up - tu) > 25;
    const box = (c, h, q, n, l) => `<div style="border:2px solid ${c};border-radius:14px;padding:11px 14px"><b style="display:block;font:700 15px Inter,sans-serif;color:${c}">${h}</b><div style="font:700 22px 'Space Grotesk',sans-serif;color:#0B1B3F;margin:2px 0 4px">${n}</div><p style="margin:0 0 5px;font-weight:700;color:#0B1B3F">${q}</p><p style="margin:0">${l}</p></div>`;
    return `<div style="margin-top:34px;font:500 14px/1.5 Inter,sans-serif;color:#334155"><h4 style="margin:0 0 7px;font:700 17px 'Space Grotesk',sans-serif;color:#0B1B3F">Fair Value And The Analyst Target Answer Two Different Questions</h4><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:10px">`
      + box('#00875A', 'Fair Value: Looks Back', 'What would the stock cost if investors paid their usual price for it?', `$${mid.toFixed(0)} <small style="font:600 13px Inter,sans-serif;color:#475569">(${sg(up, 0)})</small>`, `Nobody predicts anything here. ${fe && ok(cf[0]) ? `Over the last ${fe[1]} quarters investors paid about $${Math.round(fe[0])} for each $1 of expected yearly profit. Today they pay about $${Math.round(cf[0])}. ` : ''}We ask what the price would be if that old habit came back.`)
      + (tg ? box('#1E4FD8', 'Analyst Target: Looks Ahead', 'Where will the stock be in about 12 months?', `$${tg.toFixed(0)} <small style="font:600 13px Inter,sans-serif;color:#475569">(${sg(tu, 0)})</small>`, `This is the average forecast of Wall Street analysts. They weigh growth, competition and risks, and what they think investors will be willing to pay then.`) : '') + `</div>`
      + (far && tm ? `<div style="margin-top:10px;border-radius:14px;padding:10px 14px;background:#F1F5FD;border-left:5px solid #2F6BFF"><p style="margin:0 0 5px"><b>Why are they so far apart?</b> ${up > tu ? `At $${tg.toFixed(0)}, investors would pay about $${Math.round(tm)} for each $1 of expected yearly profit. That is ${tm > cf[0] ? 'more than today' : 'no more than today'}, but far below the old $${Math.round(fe ? fe[0] : tm)}. So analysts expect the price to rise, but <b>they don't expect the old valuation to come back</b>.` : 'Analysts expect more than a return to the usual valuation, so they are counting on growth.'}</p><p style="margin:0"><b>How to use it:</b> ${up > 60 ? `don't read ${sg(up, 0)} as a forecast. It shows how much cheaper the stock is than it used to be. A gap this big usually means investors believe something has changed, for example that growth will slow down. The question to ask is whether they are right.` : 'fair value tells you whether the stock is cheap or expensive compared with its own past. The analyst target tells you what professionals expect next. When both point the same way, the case is stronger.'}</p></div>` : '') + `</div>`; })();
  return card('Fair Value Estimate', 'what the price would be at the stock\'s own average valuation',
    `<div class="fv-top"><div class="fv-big" style="border-color:${v[2]}"><span>Fair value</span><b>$${mid.toFixed(2)}</b><small>${M.length > 1 ? `range $${lo.toFixed(2)} – $${hi.toFixed(2)}` : M[0][0] + ' method'}</small></div>
      <div class="fv-big"><span>Last close</span><b>$${px.toFixed(2)}</b><small>${dfmt(TW.asof)}</small></div>
      <div class="fv-big" style="border-color:${v[2]}"><span>Upside to fair value</span><b style="color:${v[2]}">${sg(up, 0)}</b><small><span class="badge ${v[1]}">${v[0]}</span></small></div></div>
    <div class="fv-bar"><i class="fv-rng" style="left:${X(lo)};width:calc(${X(hi)} - ${X(lo)})"></i><b class="fv-mk fv-px ${parseFloat(X(px)) < 25 ? 'ov-al' : parseFloat(X(px)) > 75 ? 'ov-ar' : ''}" style="left:${X(px)}"><em>Price $${px.toFixed(0)}</em></b><b class="fv-mk fv-fv ${parseFloat(X(mid)) < 25 ? 'ov-al' : parseFloat(X(mid)) > 75 ? 'ov-ar' : ''}" style="left:${X(mid)}"><em>Fair $${mid.toFixed(0)}</em></b></div>
    ${why}<ul class="fv-m"${why ? ' style="margin-top:12px"' : ''}>${M.map(m => `<li><b>${m[0]} method: $${m[1].toFixed(2)}</b> <span class="muted">(${m[2]})</span></li>`).join('')}</ul>
    <p class="nx-src">How it works: today's price × (the stock's average multiple over the last quarter-ends ÷ today's multiple), with today's Forward P/E and P/S from the Valuation &amp; Growth boxes and the average from the Valuation &amp; Cash Flow by Quarter card. It assumes the stock goes back to its usual valuation; it does not predict growth. Not financial advice.</p>`, 'fv-' + s.t);
}

/* ===== 3. Analyst Target History (Analysts tab) ===== */
window.TWFAN = t => !!(window.TWNV && window.TWNV(t));
function targetHist(s) {
  /* One chart for the Analysts tab (Zev, Nov 24, 2026: merged "Analyst Target History" + "Price vs Analyst Targets").
     Price line, the month-end average target (MarketBeat), every firm's individual target as a dot, and a hover that lists
     the firms behind each month's average. The firm list rides on the last target-history point (kit/nx.js). */
  const T = (NX.TH || {})[s.t], P = pxSeries(s.t); if (!T || T.length < 2 || !P) return '';
  /* The next 12 months: high, average and low from today's price (Zev, December 28th, 2026, with a TipRanks picture). NVIDIA ONLY until he approves it: window.TWFAN is its own switch. TipRanks numbers, the same as the rest of the page */
  const FA = (TW.AN || {})[s.t], fan = window.TWFAN(s.t) && FA && [0, 1, 2].every(k => +FA[k] > 0) ? { v: [['High', +FA[1], '#006B45'], ['Average', +FA[0], '#16A06A'], ['Low', +FA[2], '#16A06A']].map(z => z[1] < P[P.length - 1].c ? [z[0], z[1], '#C62828'] : z) /* green above today's price (lighter for the average), red below (Zev, December 28th, 2026) */, x: innerWidth < 761 ? 880 : 748 } : null;
  const W = 900, H = fan ? 350 : 300, pl = 56, pr = fan ? 400 : 120, pt = fan ? 34 : 16, pb = 28, iw = W - pl - pr, ih = H - pt - pb;
  const d0 = Math.round(new Date(T[0][0] + 'T12:00:00Z') / 864e5), last = P[P.length - 1], d1 = last.d, PP = P.filter(p => p.d >= d0);
  const dn = x => Math.floor(new Date(x + 'T00:00:00Z') / 864e5), pts = T.map(r => [dn(r[0]), r[1], r[2]]), LR = (T[T.length - 1][3] || []).filter(r => r && r[4] > 0);
  const DOTS = LR.filter(r => dn(r[0]) >= d0);
  const vs = PP.map(p => p.c).concat(pts.map(p => p[1]), DOTS.map(r => r[4]), fan ? fan.v.map(z => z[1]) : []), mx = Math.max(...vs) * 1.05, mn = Math.min(...vs) * 0.94;
  const X = d => pl + (d - d0) / ((d1 - d0) || 1) * iw, Y = v => pt + ih - (v - mn) / ((mx - mn) || 1) * ih, F = v => '$' + (v >= 100 ? v.toFixed(0) : v.toFixed(2));
  const rc = r => /buy|outperform|overweight|accumulate|positive/i.test(r) ? '#10B981' : /sell|underperform|underweight|reduce|negative/i.test(r) ? '#EF4444' : '#F59E0B';
  let g = ''; [mn, (mn + mx) / 2, mx].forEach(v => { g += `<line x1="${pl}" x2="${fan ? fan.x : W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#EEF2F8"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${F(v)}</text>`; });
  if (fan) g = `<rect x="${W - pr}" y="${pt}" width="${fan.x - W + pr}" height="${ih}" fill="#F5F8FF"/><text x="${pl + iw / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#475569">Past ${Math.round((d1 - d0) / 30.4)} Months</text><text x="${(W - pr + fan.x) / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#475569">Next 12 Months</text>` + g;
  g += DOTS.map(r => `<circle cx="${X(dn(r[0])).toFixed(1)}" cy="${Y(r[4]).toFixed(1)}" r="4.2" fill="${rc(r[3])}" opacity=".55"/>`).join('');
  g += `<polyline fill="none" stroke="#0B1B3F" stroke-width="2" points="${PP.map(p => X(p.d).toFixed(1) + ',' + Y(p.c).toFixed(1)).join(' ')}"/>`;
  g += `<polyline fill="none" stroke="#7C3AED" stroke-width="2.6" stroke-dasharray="6 4" points="${pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>`;
  pts.forEach((p, i) => { g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${i === pts.length - 1 ? 5.5 : 3.8}" fill="#7C3AED"/>`; });
  const lp = pts[pts.length - 1], ly = Y(lp[1]), lyp = Y(last.c), sep = Math.abs(ly - lyp) < 16 ? (ly < lyp ? -8 : 8) : 0;
  if (!fan) g += `<text x="${W - pr + 12}" y="${ly + 4 + sep}" font-size="12" font-weight="800" fill="#6D28D9">Target ${F(lp[1])}</text><text x="${W - pr + 12}" y="${lyp + 4 - sep}" font-size="12" font-weight="700" fill="#0B1B3F">Price ${F(last.c)}</text>`;
  else { const ph = innerWidth < 761, x0 = W - pr, y0 = lyp, pp = v => sg((v / last.c - 1) * 100, 0), L = fan.v.map(z => ({ n: z[0], v: z[1], c: z[2], y: Y(z[1]), t: Y(z[1]) })); for (let i = 1; i < 3; i++) if (L[i].t - L[i - 1].t < 42) L[i].t = L[i - 1].t + 42; const over = L[2].t + 19 - (H - 2); if (over > 0) { L[2].t -= over; for (let i = 1; i >= 0; i--) if (L[i + 1].t - L[i].t < 42) L[i].t = L[i + 1].t - 42; }
    g += `<line x1="${x0}" x2="${x0}" y1="${pt}" y2="${pt + ih}" stroke="#CBD5E1"/>` + L.map(z => `<line x1="${x0}" y1="${y0}" x2="${fan.x}" y2="${z.y}" stroke="${z.c}" stroke-width="2.6" stroke-dasharray="7 5"/><circle cx="${fan.x}" cy="${z.y}" r="4.5" fill="${z.c}"/>${ph ? '' : `<rect x="${fan.x + 12}" y="${z.t - 19}" width="134" height="38" rx="9" fill="#fff" stroke="${z.c}" stroke-width="1.5"/><text x="${fan.x + 79}" y="${z.t - 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${z.c}">${z.n}</text><text x="${fan.x + 79}" y="${z.t + 12}" text-anchor="middle" font-size="13" font-weight="800" fill="${z.c}">${F(z.v)} (${pp(z.v)})</text>`}`).join('') + `<circle cx="${x0}" cy="${y0}" r="6" fill="#0B1B3F" stroke="#fff" stroke-width="2"/><text x="${x0 + 10}" y="${y0 + 22}" font-size="12.5" font-weight="800" fill="#0B1B3F" paint-order="stroke" stroke="#F5F8FF" stroke-width="3">Now ${F(last.c)}</text>`
      + [0.5, 1].map(f => { const dt = pxDate(d1 + 365 * f); return `<text x="${x0 + (fan.x - x0) * f}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="#94A3B8">${MON[dt.getUTCMonth()]} ${String(dt.getUTCFullYear()).slice(2)}</text>`; }).join('') + `<rect class="hv" x="${x0 + 8}" y="${pt}" width="${W - x0 - 8}" height="${ih}" fill="transparent" data-tip="${esc(['In 12 months, from $' + last.c.toFixed(2) + ' now', ...fan.v.map(z => z[0] + ' target: $' + z[1].toFixed(2) + ' (' + pp(z[1]) + ')'), FA[3] + ' analysts'].join('|'))}"/>`; }
  [0, 0.25, 0.5, 0.75, 1].forEach(f => { const d = d0 + (d1 - d0) * f, dt = pxDate(d); g += `<text x="${X(d)}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="#94A3B8">${MON[dt.getUTCMonth()]} ${String(dt.getUTCFullYear()).slice(2)}</text>`; });
  g += `<line class="th-x" x1="0" x2="0" y1="${pt}" y2="${pt + ih}" stroke="#0B1B3F" stroke-width="1" opacity="0"/><rect class="th-hit" x="${pl}" y="${pt}" width="${iw}" height="${ih}" fill="transparent"/>`;
  const first = pts[0][1], chg = (lp[1] / first - 1) * 100, pchg = PP.length ? (last.c / PP[0].c - 1) * 100 : null, up = (lp[1] / last.c - 1) * 100;
  const NOW = (() => { const e = d1, lat = {}; LR.forEach(r => { const d = dn(r[0]); if (d <= e && d >= e - 365 && (!lat[r[1]] || d > dn(lat[r[1]][0]))) lat[r[1]] = r; }); return Object.values(lat); })(), hi = NOW.length ? Math.max(...NOW.map(r => r[4])) : null, lo = NOW.length ? Math.min(...NOW.map(r => r[4])) : null;
  const read = chg > 5 && nz(pchg) && pchg < chg - 10 ? 'Analysts have raised targets faster than the price has moved: they are getting ahead of the stock.' : chg < -5 ? 'Analysts have been cutting targets.' : nz(pchg) && pchg > chg + 15 ? 'The price has run ahead of analyst targets: they are chasing the stock.' : 'Targets and price have moved roughly together.';
  const p0 = PP.find(p => p.d >= pts[0][0]) || PP[0], g0 = p0 ? (first / p0.c - 1) * 100 : null, conv = nz(g0) ? (Math.abs(up) < Math.abs(g0) ? ` The gap to the average target <b>shrank</b> from ${sg(g0, 0)} to ${sg(up, 0)}.` : ` The gap to the average target <b>widened</b>, from ${sg(g0, 0)} to ${sg(up, 0)}.`) : '';
  window.__thD = window.__thD || {}; window.__thD[s.t] = { pts, PP, LR, d0, d1, mn, mx, W, H, pl, pr, pt, pb };
  return card(fan ? '12-Month Analyst Price Targets' : 'Analyst Target History', fan ? 'the past, and what analysts expect for the next 12 months · touch the chart for details' : 'price vs the average analyst target, last 12 months · hover a month to see every analyst',
    `<div class="th-k"><div><span>Average target, ${MON[pxDate(pts[0][0]).getUTCMonth()]} ${pxDate(pts[0][0]).getUTCFullYear()}</span><b>${F(first)}</b></div><div><span>Average target today</span><b>${F(lp[1])}</b></div><div><span>Target change</span><b class="${cls(chg)}">${sg(chg, 0)}</b></div><div><span>Price change, same period</span><b class="${cls(pchg)}">${sg(pchg, 0)}</b></div><div><span>Upside to average</span><b class="${cls(up)}">${sg(up, 0)}</b></div>${hi != null ? `<div><span>Highest / lowest target</span><b>${F(hi)} / ${F(lo)}</b></div>` : ''}<div><span>Analysts in the average</span><b>${lp[2]}</b></div>${fan ? `<div class="th-n"><span>Number of analysts</span><b>${FA[3]}</b></div>` : ''}</div>
    <p class="th-read">${read}${conv}${fan ? ` For the next 12 months, <b>${FA[3]} analysts</b> expect <b>${F(fan.v[1][1])}</b> on average (${sg((fan.v[1][1] / last.c - 1) * 100, 0)}). The most hopeful says <b>${F(fan.v[0][1])}</b> and the least hopeful says <b>${F(fan.v[2][1])}</b>.` : ''}</p><div class="chart" style="position:relative"><svg class="th-svg" data-t="${esc(s.t)}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Analyst target history" style="touch-action:pan-y">${g}</svg><div class="th-tip" style="position:absolute;display:none;pointer-events:none;background:#0B1B3F;color:#fff;border-radius:10px;padding:9px 11px;font-size:12.5px;line-height:1.45;z-index:5;max-width:330px;box-shadow:0 8px 24px rgba(11,27,63,.28)"></div></div>${fan && innerWidth < 761 ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0 4px">${fan.v.map(z => `<div style="border:1.5px solid ${z[2]};border-radius:10px;padding:7px 2px;text-align:center;color:${z[2]}"><b style="display:block;font:700 11px Inter,sans-serif">${z[0]}</b><b style="display:block;font:700 14px 'Space Grotesk',sans-serif">${F(z[1])}</b><span style="font:700 11px Inter,sans-serif">${sg((z[1] / last.c - 1) * 100, 0)}</span></div>`).join('')}</div>` : ''}
    <div class="legend"><span><i style="background:#0B1B3F"></i>Price</span><span><i style="background:#7C3AED"></i>Average analyst target${fan ? ' so far' : ''} (dashed)</span>${DOTS.length ? '<span><i style="background:#10B981;border-radius:50%"></i>Buy</span><span><i style="background:#F59E0B;border-radius:50%"></i>Hold</span><span><i style="background:#EF4444;border-radius:50%"></i>Sell target, on the day it was set</span>' : ''}</div>
    ${src('Month-end averages of each firm\'s latest price target in the 12 months before that date, from each firm’s rating history (last point = today). The Analyst Upside elsewhere on this page uses today\'s analyst average; the two count slightly different analysts' + (fan ? `. That is why the purple line ends at ${F(lp[1])} (${lp[2]} firms) while the forecast average is ${F(fan.v[1][1])} (${FA[3]} analysts). Targets are opinions, not promises` : ''), ND.TH)}`, 'th-' + s.t);
}
function thBind(t) { const D = (window.__thD || {})[t], svg = document.querySelector(`.th-svg[data-t="${t}"]`); if (!D || !svg || svg.dataset.b) return; svg.dataset.b = 1;
  const tip = svg.parentNode.querySelector('.th-tip'), xl = svg.querySelector('.th-x'), { pts, PP, LR, d0, d1, W, H, pl, pr, pt, pb } = D, iw = W - pl - pr, dn = x => Math.floor(new Date(x + 'T00:00:00Z') / 864e5), X = d => pl + (d - d0) / ((d1 - d0) || 1) * iw, F = v => '$' + (v >= 100 ? v.toFixed(0) : v.toFixed(2));
  const rc = r => /buy|outperform|overweight|accumulate|positive/i.test(r) ? '#34D399' : /sell|underperform|underweight|reduce|negative/i.test(r) ? '#F87171' : '#FBBF24';
  const mv = ev => { const r = svg.getBoundingClientRect(), vx = (ev.clientX - r.left) / r.width * W; let p = pts[0]; pts.forEach(q => { if (Math.abs(X(q[0]) - vx) < Math.abs(X(p[0]) - vx)) p = q; });
    const x = X(p[0]); xl.setAttribute('x1', x); xl.setAttribute('x2', x); xl.setAttribute('opacity', .3); const pc = PP.filter(q => q.d <= p[0]).pop(), gap = pc ? (p[1] / pc.c - 1) * 100 : null;
    const lat = {}; LR.forEach(rw => { const d = dn(rw[0]); if (d <= p[0] && d >= p[0] - 365 && (!lat[rw[1]] || d > dn(lat[rw[1]][0]))) lat[rw[1]] = rw; }); const L = Object.values(lat).sort((a, b) => b[4] - a[4]);
    tip.innerHTML = `<div style="font-weight:800;margin-bottom:2px">${esc(dfmt(new Date(p[0] * 864e5).toISOString().slice(0, 10)))}</div>Average target <b>${F(p[1])}</b> · <b>${p[2]} analyst${p[2] === 1 ? '' : 's'}</b>${pc ? `<br>Price ${F(pc.c)} · gap ${sg(gap, 0)}` : ''}` + (L.length ? `<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.15);max-height:220px;overflow:hidden">${L.slice(0, 18).map(rw => `<div style="display:flex;justify-content:space-between;gap:10px"><span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${rc(rw[3])};margin-right:5px"></i>${esc(rw[1])}${rw[2] ? ` <span style="opacity:.7">(${esc(rw[2])})</span>` : ''}</span><b>${F(rw[4])}</b></div>`).join('')}${L.length > 18 ? `<div style="opacity:.7">+${L.length - 18} more</div>` : ''}</div>` : `<div style="margin-top:5px;opacity:.75">Analyst names arrive with the next nightly update.</div>`);
    tip.style.display = 'block'; const px = x / W * r.width, tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(px + 14 + tw > r.width ? px - tw - 14 : px + 14, r.width - tw)) + 'px'; tip.style.top = '8px'; };
  svg.addEventListener('pointermove', mv); svg.addEventListener('pointerdown', mv); svg.addEventListener('pointerleave', () => { tip.style.display = 'none'; xl.setAttribute('opacity', 0); }); }

/* ===== 4. Revenue by Segment & Geography (Financials tab) ===== */
const SEGC = ['#2F6BFF', '#00B86B', '#F28C28', '#9B6BDE', '#E04B4B', '#0EA5E9', '#C9A000', '#64748B', '#D946EF', '#14B8A6'];
/* Zev, December 26th, 2026: bars of both blocks stand on the same line and use one dollar scale, with the 12-month total above every bar. chk() warns when the source's parts don't add up to the company's own revenue */
const mixT = r => r.slice(1).reduce((a, b) => a + (nz(b) && b > 0 ? b : 0), 0), mixTot = r => usdT(r.slice(1).reduce((a, b) => a + (nz(b) ? b : 0), 0));
const usdT = v => { const f = x => innerWidth <= 760 ? (x >= 10 ? x.toFixed(0) : x.toFixed(1)) : x.toFixed(1); return v >= 1000 ? '$' + f(v / 1000) + 'B' : v >= 1 ? '$' + Math.round(v) + 'M' : '$' + Math.round(v * 1000) + 'K'; };
function mixChk(s, r) { if (/bank|financ/i.test((s.sec || '') + ' ' + (s.th || ''))) return ''; const e = Date.parse(r[0] + ' UTC'), H = (s.earn && s.earn.h) || [], j = H.findIndex(h => { const d = (Date.parse(h.d) - e) / 864e5; return d >= 5 && d <= 80; }); if (j < 0) return ''; const q = H.slice(j, j + 4); if (q.length < 4 || q.some(h => !nz(h.ra))) return ''; const real = q.reduce((a, h) => a + h.ra, 0), sum = r.slice(1).reduce((a, b) => a + (nz(b) ? b : 0), 0); if (!real || Math.abs(sum / real - 1) < .05) return '';
  return `<p class="sg-warn" style="margin:10px 0 0">These parts add up to ${usdT(sum)}, but the company reported ${usdT(real)} for the same 12 months. ${sum > real ? 'The source counts some revenue twice' : 'The source is missing some revenue'}, so treat these amounts as rough.</p>`; }
function mixBlock(title, D, s, big) {
  if (!D || !D[1] || !D[1].length) return '';
  const [h, rows] = D, r0 = rows[0], vals = h.map((n, i) => [n, r0[i + 1]]).filter(x => nz(x[1]) && x[1] > 0), tot = vals.reduce((a, b) => a + b[1], 0); if (!tot) return '';
  const ya = rows.find(r => { const a = new Date(r[0]), b = new Date(r0[0]); return (b - a) / 864e5 > 330 && (b - a) / 864e5 < 400; });
  vals.sort((a, b) => b[1] - a[1]);
  const bar = `<div class="sg-bar">${vals.map((v, i) => `<i style="width:${(v[1] / tot * 100).toFixed(2)}%;background:${SEGC[i % 10]}" data-tip="${esc(v[0] + '|' + money(v[1]) + ' · ' + (v[1] / tot * 100).toFixed(1) + '% of total')}" class="hv"></i>`).join('')}</div>`;
  const list = vals.map((v, i) => { const j = h.indexOf(v[0]) + 1, p = ya && nz(ya[j]) && ya[j] > 0 ? (v[1] / ya[j] - 1) * 100 : null;
    return `<tr><td><i class="sg-dot" style="background:${SEGC[i % 10]}"></i>${esc(v[0])}</td><td class="num"><b>${money(v[1])}</b></td><td class="num">${(v[1] / tot * 100).toFixed(1)}%</td><td class="num"><b class="${cls(p)}">${nz(p) ? sg(p, 0) : '—'}</b></td></tr>`; }).join('');
  const trend = rows.slice(0, 8).reverse();
  const tb = `<div class="sg-trend">${trend.map(r => { const t = mixT(r), [mo, yr] = (r[0].match(/^(\w{3})\w* \d+, (\d{4})$/) || [0, r[0], '']).slice(1);
    return `<div class="sg-col"><b class="sg-v">${mixTot(r)}</b><div class="sg-stack" style="height:${Math.max(2, t / (big || 1) * 120).toFixed(1)}px">${vals.map((v, i) => { const x = r[h.indexOf(v[0]) + 1]; return nz(x) && x > 0 ? `<i class="hv" style="height:${(x / t * 100).toFixed(2)}%;background:${SEGC[i % 10]}" data-tip="${esc(mo + ' ' + yr + '|' + v[0] + ': ' + money(x))}"></i>` : ''; }).join('')}</div><small>${esc(mo)}<br>${esc(yr)}</small></div>`; }).join('')}</div>`;
  return `<div class="sg-b"><div class="sg-h"><b>${title}</b><span class="muted">12 months to ${esc(r0[0])} · total ${money(tot)}</span></div>${bar}
    <table class="tw sg-t"><thead><tr><th>${title.replace('By ', '')}</th><th class="num">Revenue</th><th class="num">Share</th><th class="num">Vs a year earlier</th></tr></thead><tbody>${list}</tbody></table>${mixChk(s, r0)}
    <div class="sg-tl">12-month revenue at each of the last ${trend.length} reports (current segments only)</div>${tb}</div>`;
}
function segments(s) {
  const D = (NX.SEG || {})[s.t]; if (!D) return '';
  const big = Math.max(1, ...[D.s, D.g].flatMap(x => x && x[1] ? x[1].slice(0, 8).map(mixT) : [])), a = mixBlock('By Segment', D.s, s, big), b = mixBlock('By Geography', D.g, s, big); if (!a && !b) return '';
  return card('Where The Revenue Comes From', 'revenue by business segment and by region', `<div class="sg-g">${a}${b}</div>${src('Company-reported segment and regional revenue, trailing 12 months at each report date. Segments a company has since renamed or dropped are left out', ND.SEG)}`, 'seg-' + s.t);
}

/* ===== 5. Seasonality (Technicals tab) ===== */
/* Period dropdown and equal bars (Zev, December 26th, 2026). The 10-year averages come from NX.SEA; every single month comes from sea.json, loaded only here. "Last N years" = the last N finished
   ones of each calendar month. Year to date and last year are single years: what happened, not an average. Months of this year that aren't in sea.json yet are worked out from our own closes. */
let SEAZ = null, SEAP = '10'; const seaLoad = () => SEAZ || (SEAZ = fetch((window.TW_BASE || 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/') + 'sea.json?h=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { if (!j) SEAZ = null; else SEAZ.J = j; return j; }));
const seaRow = (t, p) => { /* 12 x [return, % of years up, years, still running] or null */
  const Z = SEAZ && SEAZ.J, z = Z && Z.T[t], A = (NX.SEA || {})[t]; if (p === '10' || !z) return A ? A[3] : null;
  const [y0, m0] = z[0].split('-').map(Number), L = z[1].map((v, i) => { const k = (y0 * 12 + m0 - 1) + i; return [Math.floor(k / 12), k % 12, v / 10]; }), Y = +TW.asof.slice(0, 4), cm = +TW.asof.slice(5, 7) - 1;
  if (p === 'ytd' || p === 'ly') { const y = p === 'ytd' ? Y : Y - 1, o = Array(12).fill(null); L.forEach(x => { if (x[0] === y) o[x[1]] = [x[2], x[2] > 0 ? 100 : 0, 1]; });
    if (p === 'ytd') { const P = pxSeries(t === '^GSPC' ? 'SPY' : t) || [], end = (yy, mm) => { const lim = Date.UTC(yy, mm + 1, 1) / 864e5; let r = null; for (const q of P) { if (q.d < lim) r = q; else break; } return r; }; for (let m = 0; m <= cm; m++) if (!o[m] || m === cm) { const a = end(m ? Y : Y - 1, m ? m - 1 : 11), b = end(Y, m); if (a && b && b.d > a.d) { const v = (b.c / a.c - 1) * 100; o[m] = [v, v > 0 ? 100 : 0, 1, m === cm]; } } }
    return o; }
  const n = +p; return MON.map((_, m) => { const q = L.filter(x => x[1] === m).slice(-n).map(x => x[2]); return q.length ? [q.reduce((a, b) => a + b, 0) / q.length, Math.round(q.filter(v => v > 0).length / q.length * 100), q.length] : null; });
};
function seaBody(s, p) {
  const A = (NX.SEA || {})[s.t], one = p === 'ytd' || p === 'ly', M = seaRow(s.t, p) || [], SP = seaRow('^GSPC', p) || [], cur = new Date(TW.asof + 'T12:00:00Z').getUTCMonth(), nxt = (cur + 1) % 12, Y = +TW.asof.slice(0, 4), yr = p === 'ytd' ? Y : Y - 1, N = Math.max(0, ...M.filter(Boolean).map(m => m[2]));
  if (!M.some(Boolean)) return `<p class="sg-warn">${esc(s.t)} has no finished months in this period.</p>`;
  /* phones: more room under the bars (Zev, Dec 26, 2026) */ const ph = innerWidth <= 760, W = ph ? 1260 : 900, H = ph ? 308 : 246, pl = ph ? 58 : 46, pr = 14, pt = ph ? 28 : 18, pb = ph ? 100 : 56, iw = W - pl - pr, ih = H - pt - pb, bw = iw / 12, w = bw * 0.3, x1 = bw * 0.12, x2 = bw * 0.58;
  const vs = M.concat(SP).filter(Boolean).map(m => m[0]), mx = Math.max(2, ...vs) * 1.18, mn = Math.min(-2, ...vs) * 1.45, yy = v => pt + ih - (v - mn) / ((mx - mn) || 1) * ih, wd = one ? 'was ' : 'average ';
  let g = `<line x1="${pl}" x2="${W - pr}" y1="${yy(0)}" y2="${yy(0)}" stroke="#94A3B8"/>`; [mn, mx].forEach(v => { g += `<text x="${pl - 6}" y="${yy(v) + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${sg(v, 0)}</text>`; });
  MON.forEach((mo, i) => { const m = M[i], sp = SP[i], x = pl + i * bw, on = p !== 'ly' && (i === cur || (!one && i === nxt)), tip = (n, r) => `${n}: ${wd}${sg(r[0], 1)}${one ? (r[3] ? ' so far' : '') : `, up in ${r[1]}% of ${r[2]} year${r[2] === 1 ? '' : 's'}`}`;
    if (on) g += `<rect x="${x + 2}" y="${pt}" width="${bw - 4}" height="${ih}" fill="${i === cur ? '#FFF7E0' : '#EEF4FF'}"/>`;
    const bar = (r, bx, fill, n) => { const a = yy(0), b = yy(r[0]); g += `<rect class="hv" x="${x + bx}" y="${Math.min(a, b)}" width="${w}" height="${Math.max(1, Math.abs(b - a))}" rx="3" fill="${fill}"/>`; };
    if (sp) bar(sp, x2, '#94A3B8', 'S&P 500'); if (m) bar(m, x1, m[0] >= 0 ? '#00B86B' : '#F0324F', s.t);
    /* a number on every bar, ours and the S&P 500's (Zev, Dec 26, 2026); when the two would touch, the outer one steps further out */
    const ly = r => r[0] >= 0 ? yy(r[0]) - 6 : yy(r[0]) + (ph ? 18 : 13), st = ph ? 20 : m && sp && Math.max(Math.abs(m[0]), Math.abs(sp[0])) >= 10 ? 13 : 0; let a1 = m ? ly(m) : null, a2 = sp ? ly(sp) : null;
    if (m && sp && Math.abs(a1 - a2) < st) { const up = m[0] >= 0, up2 = sp[0] >= 0; if (up && up2) { if (a1 <= a2) a1 = a2 - st; else a2 = a1 - st; } else if (!up && !up2) { if (a1 >= a2) a1 = a2 + st; else a2 = a1 + st; } }
    const lab = (r, bx, y, f) => { g += `<text x="${x + bx + w / 2}" y="${y}" text-anchor="middle" font-size="${ph ? 10.5 : 8.8}" font-weight="700" fill="${f}">${sg(r[0], 1)}</text>`; };
    if (sp) lab(sp, x2, a2, '#64748B'); if (m) lab(m, x1, a1, m[0] >= 0 ? '#00995A' : '#D72B45');
    g += `<text x="${x + bw / 2}" y="${H - (ph ? 48 : 22)}" text-anchor="middle" font-size="11.5" font-weight="${on ? 800 : 600}" fill="${on ? '#0B1B3F' : '#64748B'}">${mo}</text>${m && !one ? `<text x="${x + bw / 2}" y="${H - (ph ? 20 : 8)}" text-anchor="middle" font-size="10" fill="#94A3B8">${m[1]}% up</text>` : m && m[3] ? `<text x="${x + bw / 2}" y="${H - (ph ? 20 : 8)}" text-anchor="middle" font-size="10" fill="#94A3B8">so far</text>` : ''}`;
    /* one pop-up for the whole month: the stock, the S&P 500 and the gap between them (Zev, Dec 26, 2026). The gap uses the rounded numbers on screen, so it always adds up */
    const r1 = v => Math.round(v * 10) / 10, df = m && sp ? r1(r1(m[0]) - r1(sp[0])) : null, dl = df === null ? '' : df === 0 ? '|!Matched the S&P 500' : `|!${df > 0 ? 'Beat' : 'Trailed'} the S&P 500 by ${Math.abs(df).toFixed(1)}%`;
    if (m || sp) g += `<rect x="${x}" y="${pt}" width="${bw}" height="${H - pt}" fill="transparent" data-c="${df > 0 ? 'up' : df < 0 ? 'dn' : ''}" data-tip="${esc(`${mo}${one ? ' ' + yr : ''}${m ? '|' + tip(s.t, m) : ''}${sp ? '|' + tip('S&P 500', sp) : ''}${dl}`)}"/>`; });
  const ok = M.map((m, i) => [m, i]).filter(x => x[0]).sort((a, b) => b[0][0] - a[0][0]), B = ok[0], Q = ok[ok.length - 1], c = M[cur], n = M[nxt], box = (l, v, k, sm) => `<div><span>${l}</span><b class="${k}">${v}</b>${sm ? `<small>${sm}</small>` : ''}</div>`, upn = m => `up in ${Math.round(m[1] * m[2] / 100)} of ${m[2]} year${m[2] === 1 ? '' : 's'}`;
  const ups = ok.filter(x => x[0][0] > 0).length, both = MON.map((_, i) => i).filter(i => M[i] && SP[i]), beat = both.filter(i => M[i][0] > SP[i][0]).length;
  const k = `<div class="th-k">${box('Best month', MON[B[1]] + ' ' + sg(B[0][0], 1), cls(B[0][0]))}${box('Worst month', MON[Q[1]] + ' ' + sg(Q[0][0], 1), cls(Q[0][0]))}${one ? box('Months up', ups + ' of ' + ok.length, '', p === 'ytd' ? 'this month is still running' : '') + box('Beat the S&amp;P 500 in', beat + ' of ' + both.length + ' months', '')
    : box(`This month (${MON[cur]})`, c ? sg(c[0], 1) : '—', cls(c && c[0]), c ? upn(c) : '') + box(`Next month (${MON[nxt]})`, n ? sg(n[0], 1) : '—', cls(n && n[0]), n ? upn(n) : '')}</div>`;
  const warn = one ? `This is what happened in ${yr}, month by month. One year doesn’t show a pattern.` : N < 4 ? `Each bar averages only ${N} year${N === 1 ? '' : 's'}, so one big month can drive it. Treat with caution.` : '';
  const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], how = m => { const u = Math.round(m[1] * m[2] / 100); return `${m[0] > 1 && m[1] >= 60 ? 'has usually been a good month' : m[0] < 0 && m[1] < 50 ? 'has usually been a weak month' : 'has been a mixed month'}: <b>${sg(m[0], 1)}</b> on average, and it rose in ${u} of ${m[2]} years`; };
  const say = !one && window.TWNV && window.TWNV(s.t) && c && n && N >= 4 ? `<p style="margin:0 0 14px;padding:11px 15px;border-radius:12px;background:#EEF4FF;border-left:5px solid #2F6BFF;font-size:15.5px;line-height:1.55;color:#0B1B3F"><b>In plain words:</b> ${FULL[cur]} ${how(c)}. ${FULL[nxt]} ${how(n)}. Its average month beat the S&amp;P 500's in ${beat} of ${both.length} months. This is history, not a forecast.</p>` : '';
  return `${warn ? `<p class="sg-warn">${warn}</p>` : ''}${say}${k}
    <div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Seasonality">${g}</svg></div><div class="legend"><span><i style="background:#00B86B"></i>${esc(s.t)} ${one ? 'in ' + yr : 'average month'} (green up, red down)</span><span><i style="background:#94A3B8"></i>S&amp;P 500 ${one ? 'in ' + yr : 'average month'}</span>${p === 'ly' ? '' : '<span><i style="background:#FFF7E0;border:1px solid #F2D27A"></i>This month</span>'}${one ? '' : '<span><i style="background:#EEF4FF;border:1px solid #BFD3FF"></i>Next month</span>'}</div>
    ${src(`Month-by-month price changes (adjusted for splits and dividends)${p === 'ytd' ? '; this month runs through the latest close, without dividends' : ''}. Past seasonality does not guarantee future returns`, ND.SEA)}`;
}
function seasonality(s) {
  const A = (NX.SEA || {})[s.t]; if (!A || !A[3] || !A[3].some(Boolean)) return ''; const y = A[2], Y = +TW.asof.slice(0, 4), first = +String(A[4] || '').slice(0, 4), O = [['ytd', `Year To Date (${Y})`, 1], ['ly', `Last Year (${Y - 1})`, first < Y], ['2', 'Last 2 Years', y >= 2], ['3', 'Last 3 Years', y >= 3], ['5', 'Last 5 Years', y >= 5], ['10', y >= 10 ? 'Last 10 Years' : y === 1 ? 'All History' : `All ${y} Years`, 1]].filter(o => o[2] && !(o[0] === String(y) && y < 10)), p = O.some(o => o[0] === SEAP) ? SEAP : '10';
  setTimeout(seaLoad, 0); return card('Seasonality', `<label class="sea-l">Period <select data-sea="${esc(s.t)}">${O.map(o => `<option value="${o[0]}"${o[0] === p ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label>`, `<div class="sea-b">${seaBody(s, SEAZ && SEAZ.J ? p : '10')}</div>`, 'sea-' + s.t);
}
document.addEventListener('change', async e => { const q = e.target.closest && e.target.closest('select[data-sea]'); if (!q) return; SEAP = q.value; const s = BY[q.dataset.sea], b = q.closest('.card').querySelector('.sea-b'); if (!s || !b) return; if (SEAP !== '10' && !await seaLoad()) { b.innerHTML = '<p class="sg-warn">This period couldn’t be loaded right now. Please try again in a minute.</p>'; return; } if (q.value === SEAP) b.innerHTML = seaBody(s, SEAP); });
{ const c = document.createElement('style'); c.textContent = '.sea-l{display:inline-flex;align-items:center;gap:8px;font:600 14px Inter,sans-serif;color:#475569}.sea-l select{font:700 15px Inter,sans-serif;color:#0B1B3F;background:#fff;border:2px solid #C7D6FF;border-radius:12px;padding:8px 12px;min-height:42px;cursor:pointer}.sea-l select:hover{border-color:#2F6BFF}@media(max-width:760px){.sea-l select{font-size:12px;padding:6px 8px}.sea-b .th-k{grid-template-columns:repeat(2,minmax(0,1fr))!important}.sea-b .chart{overflow-x:auto;-webkit-overflow-scrolling:touch}.sea-b .chart svg{width:950px!important;max-width:none!important;height:auto!important;min-height:0!important}}'; document.head.appendChild(c); }

/* ===== 6. Superinvestors & Congress (Institutions and Insiders tabs) ===== */
const actCls = a => /^(Buy|Add)/i.test(a) ? 'up' : /^(Reduce|Sell)/i.test(a) ? 'dn' : '';
function superInv(s) {
  if (window.TWNV && window.TWNV(s.t)) return ''; /* merged into Famous Investors (app12 famousTab; Zev, December 26th, 2026) */
  const D = (NX.SI || {})[s.t]; if (!D) return '';
  const [n, pct, hp, R] = D, buys = R.filter(r => /^(Buy|Add)/i.test(r[2])).length, sells = R.filter(r => /^Reduce/i.test(r[2])).length;
  const body = !n ? `<p class="muted" style="margin:6px 0 0">None of the ~80 well-known value and growth investors we follow reported owning ${esc(s.t)} in their latest 13F filing.</p>`
    : `<div class="th-k"><div><span>Superinvestors holding</span><b>${n}</b></div><div><span>Share of all their portfolios</span><b>${esc(pct || '—')}</b></div><div><span>Latest quarter, top 10 holders</span><b><span class="up">${buys} added</span> · <span class="dn">${sells} cut</span></b></div>${hp ? `<div><span>Their average buy price</span><b>${esc(hp)}</b></div>` : ''}</div>
    <div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>Investor</th><th class="num">% of their portfolio</th><th>Latest quarter</th><th class="num">Shares</th></tr></thead><tbody>${R.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="num">${r[1].toFixed(2)}%</td><td><b class="${actCls(r[2])}">${esc(r[2] || 'No change')}</b></td><td class="num">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>`;
  return card('Superinvestors', 'famous fund managers who own ' + esc(s.t) + ' (13F filings)', body + src('Each fund\'s latest quarterly 13F filing (filed up to 45 days after quarter-end, so it can be months old)', ND.SI), 'si-' + s.t);
}
function congress(s) {
  const D = (NX.CG || {})[s.t]; if (!D) return '';
  const [b, sl, R] = D, net = b > sl ? ['More buying than selling', 'b-up'] : sl > b ? ['More selling than buying', 'b-dn'] : b ? ['Even buying and selling', 'b-am'] : ['No trades in the last year', 'b-gr'];
  const amt = a => String(a || '').replace(/^\((Full|Partial)\)\s*/, '').replace(/^\s*/, '$').replace(/\s*-\s*/, ' – $');
  const body = `<div class="th-k"><div><span>Purchases, last 12 months</span><b class="up">${b}</b></div><div><span>Sales, last 12 months</span><b class="dn">${sl}</b></div><div><span>Signal</span><b><span class="badge ${net[1]}">${net[0]}</span></b></div></div>
    ${R.length ? `<div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>Traded</th><th>Member</th><th>Trade</th><th class="num">Amount</th></tr></thead><tbody>${R.map(r => `<tr><td>${dfmt(r[5])}</td><td><b>${esc(r[2])}</b> <span class="muted">${r[3] === 'S' ? 'Senate' : 'House'}${r[4] ? ' · ' + esc(r[4]) : ''}</span></td><td><b class="${r[0] === 'P' ? 'up' : r[0] === 'S' ? 'dn' : ''}">${r[0] === 'P' ? 'Purchase' : r[0] === 'S' ? 'Sale' : 'Exchange'}</b></td><td class="num">${esc(amt(r[1]))}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  return card('Congress Trades', 'stock trades by members of Congress', body + src('Their official disclosures (STOCK Act). Members report trades up to 45 days late and only as dollar ranges. Showing the latest trades', ND.CG), 'cg-' + s.t);
}

/* ===== 7. ETFs That Own This (Institutions tab) ===== */
function etfs(s) {
  const D = (NX.ETF || {})[s.t]; if (!D || !D[1] || !D[1].length) return '';
  const [n, R] = D, mx = Math.max(...R.map(r => parseFloat(r[3]) || 0));
  return card('ETFs That Own ' + esc(s.t), 'the funds with the biggest weight in it',
    `<p class="muted" style="margin:0 0 10px;font-size:13.5px">${n ? `<b>${n.toLocaleString()}</b> ETFs hold ${esc(s.t)}. ` : ''}When money flows into or out of these funds, they have to buy or sell ${esc(s.t)}, which can move the price regardless of company news.</p>
    <div class="tbl-wrap" style="max-height:none"><table class="tw"><thead><tr><th>ETF</th><th>Name</th><th class="num">Expense ratio</th><th class="num">${esc(s.t)}'s weight in the fund</th></tr></thead><tbody>${R.map(r => { const w = parseFloat(r[3]) || 0;
      return `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="num">${esc(r[2])}%</td><td class="num"><span class="etf-w"><i style="width:${(w / (mx || 1) * 100).toFixed(0)}%"></i></span><b>${w.toFixed(2)}%</b></td></tr>`; }).join('')}</tbody></table></div>${src('ETF Database (etfdb.com), top holders by weight', ND.ETF)}`, 'etf-' + s.t);
}

/* ===== 8. Saved Screens (Screener) and Pro alerts ===== */
const SKEY = 'tw_screens', rdS = () => { try { return JSON.parse(localStorage.getItem(SKEY) || '[]'); } catch (e) { return []; } }, wrS = a => { try { localStorage.setItem(SKEY, JSON.stringify(a)); } catch (e) {} };
const scrDesc = c => [c.q && '“' + c.q + '”', c.sec, c.trend, c.min ? 'Score ' + c.min + '+' : ''].filter(Boolean).join(' · ') || 'All stocks';
function savedBar() {
  const ph = $('#app > section.sec .wrap'), f = ph && $('.filters', ph); if (!f || $('#scr-saved')) return; const L = rdS();
  f.insertAdjacentHTML('afterend', `<div id="scr-saved"><button type="button" class="btn ghost" id="scr-save">★ Save This Screen</button>
    ${L.length ? `<span class="muted" style="font-size:13px">My screens:</span>${L.map((c, i) => `<span class="scr-chip"><a href="#" data-i="${i}" title="${esc(scrDesc(c))}">${esc(c.name)}</a><button type="button" data-x="${i}" aria-label="Delete">×</button></span>`).join('')}` : `<span class="muted" style="font-size:13px">Set the filters and sort, then save them to come back with one click. Saved in this browser.</span>`}</div>
    ${pro('Screen Alerts', 'Screen Alerts', 'Get an email when a new stock enters one of your saved screens, or when one drops out.', 'Turn On Alerts', 'scr-pro')}`);
  $('#scr-save').onclick = () => { const nm = prompt('Name this screen:', scrDesc(SCR)); if (!nm) return; const a = rdS(); a.push(Object.assign({ name: nm.slice(0, 40), h: location.hash }, SCR)); wrS(a.slice(-12)); const el = $('#scr-saved'); el.nextElementSibling && el.nextElementSibling.id === 'scr-pro' && el.nextElementSibling.remove(); el.remove(); savedBar(); };
  $('#scr-saved').onclick = e => { const x = e.target.closest('[data-x]'), a = e.target.closest('a[data-i]');
    if (x) { const L2 = rdS(); L2.splice(+x.dataset.x, 1); wrS(L2); const el = $('#scr-saved'); $('#scr-pro') && $('#scr-pro').remove(); el.remove(); savedBar(); }
    if (a) { e.preventDefault(); const c = rdS()[+a.dataset.i]; if (!c) return; ['q', 'sec', 'min', 'sort', 'dir', 'trend'].forEach(k => { if (k in c) SCR[k] = c[k]; });
      if (location.hash === c.h || (!c.h && /^#\/screener\/?$/.test(location.hash))) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = c.h || '#/screener'; } };
}
function watchPro() { const w = $('#app > section.sec .wrap'); if (!w || $('#wl-pro')) return; /* below the table, not above it (Zev, December 27th, 2026) */ const tb = w.querySelector(':scope>.tbl-wrap'), nt = tb && tb.nextElementSibling; (nt && nt.matches('p') ? nt : tb || w).insertAdjacentHTML(tb ? 'afterend' : 'afterbegin', pro('Watchlist Alerts', 'Watchlist Alerts', 'Email alerts for every stock on your watchlist: score changes, analyst upgrades and downgrades, earnings dates, and price moves past the levels you set.', 'Turn On Alerts', 'wl-pro')); }

/* ===== 9. Pro banners for AI features ===== */
function callPro(t, where, pos) { if (!where || $('#ecall-' + t)) return; where.insertAdjacentHTML(pos || 'afterend', pro('Earnings Call Highlights', 'Earnings Call Highlights: ' + esc(t), `The latest ${esc(t)} earnings call in 5 bullets: guidance, management's tone, the number that mattered, what analysts pushed on, and what management avoided.`, 'Read the Highlights', 'ecall-' + t)); }

/* ===== 10. Pricing Plans page ===== */
const PL = [
  { k: 'free', n: 'Free', p: '$0', per: 'forever', tag: 'Everything you need to research a stock', c: '#0B1B3F', cta: 'Start Free', f: [
    'Tickerwise Score and Tickerwise Grades for every stock', 'Full stock pages: overview, technicals, earnings, financials, analysts, insiders, institutions', 'Market Heatmap, Markets hub and Market Health score',
    'Stock Screener with 3 saved screens', 'Compare up to 4 stocks side by side', 'Fair Value Estimate, Seasonality, Revenue by Segment', 'Superinvestors, Congress trades and ETF holders', '<b>Paper Trading</b> with $100,000 of virtual money and the public leaderboard', '<b>Social:</b> browse Lead Traders, superinvestors and Congress members', '<b>Insights:</b> all free articles (market wraps, analyst and insider roundups)',
    '<b>1-Page Snapshot</b> report for any stock', '<b>AI chat:</b> 5 questions a month to try it', 'One watchlist, saved in your browser'] },
  { k: 'pro', n: 'Pro', p: '$25', per: 'per month', yr: '$240 a year (save 20%)', tag: 'AI research, social trading and alerts', c: '#7C3AED', cta: 'Join the Pro Waitlist', hot: 1, f: [
    'Everything in Free', '<b>AI chat:</b> 100 questions a month. "Why NVDA over AMD?", "Explain every risk MU is exposed to"', '<b>5-Page Research Report</b> for any stock', 'AI <b>Bull vs Bear</b> and <b>Make the Case</b> matchups',
    '<b>Earnings Previews</b> before every report', '<b>Earnings Call Summaries</b> for the last 4 quarters (1 year back)', '<b>Editor\'s Call</b> and curated news on every stock',
    '<b>Social Trading:</b> follow Lead Traders and see their full portfolios, cost per share, gains and every trade, with instant trade alerts', '<b>All Premium Insights articles:</b> stock deep dives, theme reports, superinvestor and Congress roundups, plus author alerts', '<b>Alerts by email:</b> rating changes, score changes, watchlist and screen alerts', '<b>Smart Alerts:</b> combine up to 8 rules on a stock, your portfolio, your watchlist or the whole market (<a href="#/alerts">set one now</a>) <span class="pl-fn">Free For Now</span>', '<b>Agent Hunt:</b> an agent that checks every stock against all your rules (<a href="#/my-agents/hunt">open to everyone for now</a>)', '<b>Agent Debates:</b> AI investors argue over any stock, live (<a href="#/my-agents/team-debate">see the sample</a>)', 'Unlimited watchlists and saved screens, synced to your account'] },
  { k: 'premium', n: 'Premium', p: '$100', per: 'per month', yr: '$960 a year (save 20%)', tag: 'Deep research and portfolio tools', c: '#C9A000', cta: 'Join the Premium Waitlist', f: [
    'Everything in Pro', '<b>Social Trading Plus:</b> follow unlimited traders, AI summary of every trade, and how each trader\'s picks score on Tickerwise', '<b>Unlimited AI chat</b>, including questions about your own portfolio', '<b>20-Page Deep-Dive Report</b> for any stock', '<b>Earnings Call Summaries back to 2019</b> (about 25 quarters), with quarter-over-quarter tone tracking',
    '<b>Portfolio X-Ray:</b> link or upload your portfolio for scores, risk and concentration', '<b>Daily portfolio briefing</b> by email before the open', '<b>Tax Planner:</b> gains, losses and harvesting ideas',
    '<b>Options sentiment and expected move</b> for every stock', '<b>Deep Fair Value model:</b> DCF with bull, base and bear cases', 'Export Any Table (CSV), priority support'] }];
const RPT = [['1-Page Snapshot', 'Free', 'The verdict in one page: Tickerwise Score and what drives it, price vs fair value, analyst target, the three biggest strengths and the three biggest risks, and the next earnings date.'],
  ['5-Page Research Report', 'Pro', 'Everything in the Snapshot, plus: the business and where revenue comes from, growth and margins over 3 years, valuation vs peers and history, the earnings track record, analyst views, insider and fund activity, and a bull and bear case.'],
  ['20-Page Deep Dive', 'Premium', 'Everything in the 5-page report, plus: a full risk map (customers, suppliers, China and tariffs, debt, dilution, competition, regulation), segment-by-segment analysis, management and capital allocation, a DCF with bull, base and bear cases, a peer comparison table, the last 8 earnings calls in summary, and what would change the thesis.']];
const CMP = [['Stock scores and full stock pages', 1, 1, 1], ['Market Heatmap and Markets hub', 1, 1, 1], ['Fair Value Estimate (historical multiples)', 1, 1, 1], ['Seasonality, Segments, Superinvestors, Congress, ETF holders', 1, 1, 1],
  ['AI chat (compare stocks, explain risks, ask anything)', '5 a month', '100 a month', 'Unlimited + your portfolio'], ['Stock research reports', '1-page Snapshot', '5-page Report', '20-page Deep Dive'],
  ['Earnings call summaries', 0, 'Last 4 quarters', 'Back to 2019 (~25 quarters)'], ['Saved screens', '3', 'Unlimited', 'Unlimited'], ['Watchlists', '1 (this browser)', 'Unlimited, synced', 'Unlimited, synced'], ['Compare stocks', 'Up to 4', 'Up to 4 + AI matchup', 'Up to 4 + AI matchup'],
  ['Paper Trading and leaderboard', 1, 1, 1], ['Social: browse traders, superinvestors, Congress', 1, 1, 1], ['Social Trading: follow traders, full portfolios, trade alerts', 0, 'Up to 25 traders', 'Unlimited + AI trade notes'], ['Insights articles', 'Free articles', 'All, incl. Premium', 'All, incl. Premium'], ['Bull vs Bear and Earnings Preview', 0, 1, 1], ['Editor\'s Call and curated news', 0, 1, 1], ['Smart Alerts: several rules on a stock, your portfolio, your watchlist or the market', 'Free for now', 1, 1], ['Email alerts', 0, 1, 1], ['Agent Hunt: alerts with stacked rules (free for everyone during the preview)', 'Free for now', 1, 1], ['Agent Team Debate and Bull Vs Bear', 'Sample', 'Live', 'Live'],
  ['Portfolio X-Ray and daily briefing', 0, 0, 1], ['Tax Planner', 0, 0, 1], ['Options sentiment and expected move', 0, 0, 1], ['Deep Fair Value model (DCF)', 0, 0, 1], ['Export Any Table (CSV)', 0, 0, 1]];
function plans() {
  const yes = v => v === 1 ? '<b class="pl-y">✓</b>' : v === 0 ? '<span class="pl-n">—</span>' : `<b>${esc(v)}</b>`;
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Plans &amp; Pricing</h1><p>Start free. Upgrade when you want AI research, alerts and portfolio tools.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap">
    <div class="pl-note"><b>Paid plans aren't live yet.</b> Everything on Tickerwise is free while we build Pro and Premium. Join a waitlist and we'll let you know when they open. Prices may change before launch.</div>
    <div class="pl-g">${PL.map(p => `<div class="pl ${p.hot ? 'hot' : ''}" style="--c:${p.c}">${p.hot ? '<span class="pl-hot">Most popular</span>' : ''}<h3>${p.n}</h3><p class="pl-tag">${p.tag}</p>
      <div class="pl-p"><b>${p.p}</b><span>${p.per}</span></div><p class="pl-yr">${p.yr || '&nbsp;'}</p>
      <button type="button" class="btn ${p.k === 'free' ? 'ghost' : 'primary'} pl-cta" ${p.k === 'free' ? 'data-login="up"' : `data-wait="${p.n}"`}>${p.cta}</button>
      <ul>${p.f.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
    ${card('Research Reports: What You Get', 'one stock, three depths', `<div class="pl-r">${RPT.map(r => `<div class="pl-rc"><div class="pl-rh"><b>${r[0]}</b><span class="badge ${r[1] === 'Free' ? 'b-up' : 'b-am'}">${r[1]}</span></div><p>${r[2]}</p></div>`).join('')}</div>`)}
    ${card('AI Chat: Ask Anything About A Stock', 'Pro and Premium', `<div class="pl-chat">${['Why would I buy NVDA over AMD right now?', 'Explain every risk MU is exposed to, from biggest to smallest.', 'What changed in ALAB\'s last earnings call versus the one before?', 'Which of my holdings is most exposed to China and tariffs?'].map(q => `<div class="pl-q">💬 ${q}</div>`).join('')}</div><p class="nx-src">Answers use the same data as the stock pages and say where each number comes from. Portfolio questions are Premium.</p>`)}
    ${card('Compare Plans', '', `<div class="tbl-wrap" style="max-height:none"><table class="tw pl-t"><thead><tr><th>Feature</th><th class="num">Free</th><th class="num">Pro</th><th class="num">Premium</th></tr></thead><tbody>${CMP.map(r => `<tr><td>${esc(r[0])}</td><td class="num">${yes(r[1])}</td><td class="num">${yes(r[2])}</td><td class="num">${yes(r[3])}</td></tr>`).join('')}</tbody></table></div>`)}
    <div class="pl-faq">${[['Is Tickerwise financial advice?', 'No. Tickerwise organizes data and AI analysis so you can make your own decisions. Nothing on the site is a recommendation to buy or sell.'],
      ['Where does the data come from?', 'Company filings at the SEC and other government sources, Wall Street analyst estimates, and public market data, refreshed every night. Our scores and grades are our own, and How We Score shows how they are worked out.'],
      ['Can I cancel anytime?', 'Yes. When paid plans launch they will be month to month, and you can cancel at any time.']].map(q => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div>
  </div></section>`;
  document.title = 'Plans & Pricing — Tickerwise'; if (!document.getElementById('pl-fn')) { const c = document.createElement('style'); c.id = 'pl-fn'; c.textContent = '.pl-fn{display:inline-block;background:#FDE68A;color:#78350F;border-radius:999px;padding:.15rem .6rem;font:800 .75rem Inter,sans-serif;white-space:nowrap}'; document.head.appendChild(c); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-wait]'); if (!b) return; const m = document.createElement('div'); m.className = 'pro-m';
  m.innerHTML = `<div class="pro-mb" role="dialog" aria-modal="true"><span class="pro-badge" style="margin:0">${LOCK} ${esc(b.dataset.wait.toUpperCase())}</span><h3>Tickerwise ${esc(b.dataset.wait)} is coming soon</h3><p>Paid plans aren't open yet, and no payment is taken. Everything on Tickerwise is free while we build them.</p><small>We'll announce the launch on the site. Prices may change before launch.</small><button type="button">Got it</button></div>`;
  m.onclick = ev => { if (ev.target === m || ev.target.tagName === 'BUTTON') m.remove(); }; document.body.appendChild(m); });
function navLink() { const n = $('#navlinks'); if (n && !$('a[data-r="plans"]', n)) n.insertAdjacentHTML('beforeend', '<a href="#/plans" data-r="plans" class="nav-plans">Plans</a>'); }

/* Theme Heatmap on Markets › Overview: same period bar as the Market Heatmap (Zev, Dec 4, 2026). Each tile = average change of the theme's stocks over the period. */
let thP = '1M';
const TH_D = { 1: 4, 7: 10, 30: 30, 91: 45, ytd: 60, 365: 80, y5: 200, y10: 500, y20: 1000, y30: 2000 };
const thCol = (v, p) => { if (!nz(v)) return '#F3F6FB'; const d = TH_D[p] || 30; return v >= 0 ? `rgba(0,193,118,${Math.min(0.55, 0.08 + v / d)})` : `rgba(240,50,79,${Math.min(0.5, 0.08 + -v / d)})`; };
function themeHeat() {
  const H = [...document.querySelectorAll('#app .sec-h')].find(h => /Theme Heatmap/.test(h.textContent)); if (!H) return; let box = H.nextElementSibling; if (box && box.classList.contains('th-bar')) box = box.nextElementSibling; if (!box || !box.classList.contains('heat')) return;
  if (!document.querySelector('#app .th-bar')) box.insertAdjacentHTML('beforebegin', '<div class="hm-top th-bar" style="margin:0 0 12px"></div>');
  const bar = document.querySelector('#app .th-bar'), p = HP.find(x => x[0] === thP)[1];
  bar.innerHTML = `<div class="seg">${HP.map(x => `<button type="button" class="${x[0] === thP ? 'on' : ''}" data-thp="${x[0]}">${x[0]}</button>`).join('')}</div>`;
  bar.querySelectorAll('[data-thp]').forEach(b => b.onclick = () => { thP = b.dataset.thp; themeHeat(); });
  const M = {}; S.forEach(st => { (M[st.th] = M[st.th] || []).push(st); });
  const T = Object.entries(M).filter(([, L]) => L.length >= 2).map(([th, L]) => { const v = L.map(st => chg(st.t, p)).filter(nz); return { th, n: L.length, k: v.length, r: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }; })
    .sort((a, b) => (nz(b.r) ? b.r : -1e9) - (nz(a.r) ? a.r : -1e9));
  box.innerHTML = T.map(t => `<a href="#/theme/${encodeURIComponent(t.th)}" class="hv" data-tip="${esc(t.th + '|~' + t.n + ' stocks · click to open|!Avg ' + thP + ' change: ' + (nz(t.r) ? sg(t.r) : '—') + (t.k < t.n ? ' (' + t.k + ' of ' + t.n + ' stocks have ' + thP + ' history)' : ''))}" data-c="${cls(t.r)}" style="background:${thCol(t.r, p)}"><b>${esc(t.th)}</b><span>${t.n} stocks</span><div class="pv ${cls(t.r)}">${nz(t.r) ? sg(t.r) : '—'}</div></a>`).join('');
  const sub = H.querySelector('p'); if (sub) sub.textContent = 'Average ' + ({ '1D': '1-day', '1W': '1-week', '1M': '1-month', '3M': '3-month', YTD: 'year-to-date', '1Y': '1-year', '5Y': '5-year', '10Y': '10-year', '20Y': '20-year', '30Y': '30-year' })[thP] + ' change of the stocks in each theme' + (/^(5|10|20|30)Y$/.test(thP) ? ' (only stocks that have traded that long count)' : '') + '.';
}

/* ===== router hook (after app.js – app4.js) ===== */
function post() {
  const h = location.hash.replace(/^#\/?/, '').split('#')[0], p = h.split('/'), r = p[0] || 'home';
  try {
    navLink(); $$('#navlinks a').forEach(a => { if (a.dataset.r === 'plans') a.classList.toggle('on', r === 'plans'); });
    if (r === 'plans') { plans(); window.scrollTo(0, 0); return; }
    if (r === 'markets') patchMarketsHeat(p[1]);
    if (r === 'markets' && !p[1]) { themeHeat(); setTimeout(themeHeat, 900); }
    if (r === 'home' || r === '') patchHomeHeat();
    if (r === 'screener' && p[1] !== 'earnings') savedBar();
    if (r === 'watchlist') watchPro();
    if (r === 'stock') { const t = decodeURIComponent(p[1] || '').toUpperCase(), s = BY[t], tab = p[2] || 'overview', m = $('.main'); if (!s || !m) return;
      const add = (html, id) => { if (html && !document.getElementById(id)) m.insertAdjacentHTML('beforeend', html); };
      if (tab === 'overview') { const q = $$('.card h3', m).find(h => /Valuation &amp; Cash Flow by Quarter|Valuation & Cash Flow by Quarter/.test(h.innerHTML)), fv = fairValue(s);
        if (fv && !document.getElementById('fv-' + t)) { if (q) q.closest('.card').insertAdjacentHTML('afterend', fv); else m.insertAdjacentHTML('beforeend', fv); }
        const qr = $$('.card h3', m).find(h => /Quarterly Results/.test(h.textContent)); if (qr) callPro(t, qr.closest('.card')); }
      if (tab === 'technicals') add(seasonality(s), 'sea-' + t);
      if (tab === 'financials') add(segments(s), 'seg-' + t);
      if (tab === 'earnings') { const f = $('.card', m); if (f) callPro(t, f, 'beforebegin'); }
      if (tab === 'analysts') { const th = targetHist(s); if (th && !document.getElementById('th-' + t)) { const f = $('.card', m); if (f) f.insertAdjacentHTML('afterend', th); else m.insertAdjacentHTML('beforeend', th); } thBind(t); }
      if (tab === 'institutions') { add(superInv(s), 'si-' + t); add(etfs(s), 'etf-' + t); }
      if (tab === 'insiders') add(congress(s), 'cg-' + t);
    }
  } catch (e) { if (window.console) console.error(e); }
}
window.addEventListener('hashchange', post);
post();
})();
