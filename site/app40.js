/* Tickerwise app40 (Dec 7, 2026): Screener header pop-ups (Zev: "a pop-up for every header that gives an explanation of what it means and how it's
   calculated, on both Earnings Setups and All Stocks"), and the explanation of the picked ready-made screen highlighted in yellow.
   Works on the rendered tables: #s2 (All Stocks, app28) and #es-t (Earnings Setups), by each header's data-k. */
(function () {
if (window.TWP40) return; window.TWP40 = 1;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* All Stocks (#s2) — key: [what it is, how it's worked out] */
const A = {
  t: ['The company, its ticker and name.', 'Click it to open the stock page.'],
  price: ['The last closing price.', 'Updated every night after the market closes.'],
  d1: ['How much the stock moved on the last trading day.', 'Last close ÷ the close the day before − 1.'],
  mcap: ['Market cap: what the whole company is worth on the stock market.', 'Share price × all shares outstanding.'],
  th: ['The Tickerwise theme the stock belongs to, such as AI Infrastructure or Quantum.', 'Our own grouping by what the company actually does.'],
  sec: ['The broad industry the stock sits in.', 'Our grouping of the 168 stocks we cover.'],
  ws: ['The Tickerwise Score, 1 to 10: our overall rating.', 'The average of five equally weighted pillars, each 0–100: Momentum, Earnings, Growth, Profitability and Financial Health, scaled to 1–10. 8+ is strong.'],
  zev: ['The Zev Score, 0 to 100: a weighted scorecard of the stock\'s key numbers.', 'Each measure is graded by its color band (best 100, then 75, 50, 25, 0) and weighted: valuation, growth, earnings record, analysts and profitability.'],
  bz: ['Buy-Zone Score, 0 to 5: how many "on sale" signals the stock is flashing.', 'One point each for: 30%+ below its 52-week high, below its 200-day average, RSI 30 or under, analyst upside 30%+, and PEG of 1 or less. 3+ (green) = in the buy zone.'],
  zk: ['Zacks Rank, 1 (Strong Buy) to 5 (Strong Sell).', 'Zacks\' own rating, driven mostly by changes in analysts\' earnings estimates.'],
  smart: ['TipRanks Smart Score, 1 to 10.', 'TipRanks\' own rating from analyst ratings, insider trades, hedge funds, news sentiment, technicals and fundamentals.'],
  vgm: ['Zacks Style Score (VGM), A to F.', 'Zacks\' combined grade of Value, Growth and Momentum.'],
  zv: ['Zacks Value grade, A to F.', 'How cheap the stock is next to its peers on P/E, P/S, cash flow and similar measures.'],
  zg: ['Zacks Growth grade, A to F.', 'How strong its sales, earnings and cash-flow growth is next to its peers.'],
  zm: ['Zacks Momentum grade, A to F.', 'How strong its recent price and estimate trends are.'],
  m: ['Momentum pillar, 0 to 100.', 'Price vs its 50-day average (30%), vs its 200-day average (40%) and its recent return (30%).'],
  e: ['Earnings pillar, 0 to 100.', 'Its record of beating EPS estimates (last 4 and 8 reports), plus points for accelerating revenue and improving margins.'],
  g: ['Growth pillar, 0 to 100.', 'From revenue growth vs the same quarter a year earlier: 0% growth = 35, +25% = 55, +81% or more = 100.'],
  p: ['Profitability pillar, 0 to 100.', 'The average of its operating, net and free-cash-flow margins: 0% margin = 50, higher margins score higher.'],
  b: ['Financial Health pillar, 0 to 100.', 'The average of three things: how long its cash lasts and whether your slice is shrinking, how easily it can pay its debts, and how much of the company is goodwill. If the cash is low, the grade stays low.'],
  r3m: ['Price change over the last 3 months.', 'Price only; dividends not included.'], r6m: ['Price change over the last 6 months.', 'Price only; dividends not included.'],
  rytd: ['Price change since the last close of last year.', 'Price only; dividends not included.'], r1y: ['Price change over the last 12 months.', 'Price only; dividends not included.'],
  off: ['How far the price is below its highest close of the last 52 weeks.', 'Last close ÷ 52-week high − 1. 0% means it is at the high.'],
  v50: ['Price versus its 50-day moving average (the short-term trend).', 'Last close ÷ average close of the last 50 trading days − 1. Above 0 = above the trend.'],
  v200: ['Price versus its 200-day moving average (the long-term trend).', 'Last close ÷ average close of the last 200 trading days − 1. Above 0 = in a long-term uptrend.'],
  rsi: ['RSI (14): how overbought or oversold the stock is, 0 to 100.', 'Size of recent up days vs down days over 14 days. Under 30 (blue) = oversold, over 70 (red) = overbought.'],
  beta: ['Beta: how much the stock swings compared with the market.', '1 = moves like the S&P 500; 2 = about twice as much; under 1 = calmer.'],
  pe: ['P/E: price compared with the last 12 months of earnings.', 'Share price ÷ earnings per share over the last 4 quarters. n/m = losses.'],
  fpe: ['Forward P/E: price compared with expected earnings for the next 12 months.', 'Share price ÷ analysts\' consensus EPS for the next 12 months. Lower = cheaper.'],
  fpe2: ['Forward P/E 2Y: the same, one year further out (months 13 to 24).', 'Share price ÷ consensus EPS for the following 12 months, blending fiscal years by the months they cover. Blank if fewer than 3 analysts.'],
  peg: ['PEG: P/E adjusted for growth.', 'P/E ÷ expected yearly EPS growth. Under 1 (green) = cheap for its growth; over 2.5 (red) = expensive.'],
  ps: ['P/S: price compared with the last 12 months of sales.', 'Market cap ÷ revenue over the last 4 quarters.'],
  fps: ['Forward P/S: price compared with expected sales for the next 12 months.', 'Market cap ÷ analysts\' revenue estimate for the next 12 months.'],
  pec: ['P/E Compression: how much the P/E shrinks if earnings grow as expected.', 'From the expected P/E growth: a negative number means the stock gets cheaper as earnings catch up.'],
  psc: ['P/S Compression: how much the P/S shrinks if sales grow as expected.', 'From expected sales growth: a negative number means the stock gets cheaper as sales catch up.'],
  pb: ['Price/Book: price compared with the company\'s net assets.', 'Market cap ÷ book value (assets − liabilities).'],
  rg1: ['Revenue growth over the last year.', 'Revenue over the last 4 quarters vs the 4 quarters before.'],
  rg: ['Revenue growth in the latest quarter.', 'Latest quarter\'s revenue vs the same quarter a year earlier.'],
  rfc: ['Expected revenue growth over the next year.', 'Analysts\' consensus revenue for the next 12 months vs the last 12.'],
  rf2: ['Expected yearly revenue growth over the next 2 years.', 'Compound annual growth from this year\'s revenue to the consensus 2 years out.'],
  r3: ['Revenue growth per year over the last 3 years.', 'Compound annual growth rate (CAGR) of yearly revenue.'],
  acc: ['Whether revenue growth is speeding up.', 'Yes when the latest quarter\'s growth beats the average of the two before it.'],
  gm: ['Gross margin: the share of sales left after the direct cost of making them.', '(Revenue − cost of goods) ÷ revenue.'],
  om: ['Operating margin: the share of sales left after running the business.', 'Operating income ÷ revenue.'],
  nm: ['Net margin: the share of sales kept as profit.', 'Net income ÷ revenue.'],
  fcf: ['Free cash flow margin: cash left after investment, per dollar of sales.', '(Operating cash flow − capital spending) ÷ revenue.'],
  roe: ['Return on equity: profit made on shareholders\' money.', 'Net income ÷ shareholders\' equity.'],
  roic: ['Return on invested capital: profit made on all the money invested in the business.', 'After-tax operating profit ÷ (debt + equity). 15%+ is excellent.'],
  emp: ['Number of employees.', 'From the company\'s latest filing.'],
  de: ['Debt/Equity: how much the company borrows compared with its own capital.', 'Total debt ÷ shareholders\' equity. Over 2 (red) = heavily borrowed.'],
  fsc: ['Piotroski F-Score, 0 to 9: a health check of 9 yes/no tests.', 'Points for profits, cash flow, falling debt, better margins and no new shares. 7+ = strong; 0–3 = weak.'],
  z: ['Altman Z-Score: a measure of bankruptcy risk.', 'Combines profits, sales, assets, debt and market value. Over 3 (green) = safe; under 1.8 (red) = distress.'],
  dil: ['Change in share count over the last year.', 'Rising (red) = new shares dilute owners; falling (green) = buybacks.'],
  es: ['Earnings Signal, 0 to 100: how well set up the stock is for its next report.', 'Weighs EPS estimate revisions, guidance, revenue and earnings trends, beat record, profitability and price trend. Details on the Earnings Setups page.'],
  epsg: ['Expected yearly EPS growth over the next 3 to 5 years.', 'Analysts\' long-term consensus growth rate.'],
  e3: ['EPS growth per year over the last 3 years.', 'Compound annual growth rate of yearly earnings per share.'],
  rvp: ['How much analysts changed their EPS estimates in the last 90 days.', '(This year\'s estimate now − 90 days ago) ÷ 90 days ago. Rising estimates often lead the price.'],
  l8: ['How often the company beat the EPS estimate in its last 8 reports.', 'Reports where EPS came in above the consensus forecast ÷ reports with a forecast.'],
  stk: ['Beat streak: reports in a row that beat the EPS estimate.', 'Counted back from the latest report until the first miss.'],
  brec: ['Beat record across EPS and revenue over the last 8 reports.', 'Every EPS check and revenue check counted together: beats ÷ total checks.'],
  l8r: ['How often revenue beat the estimate in the last 8 reports.', 'Reports where revenue came in above the consensus ÷ reports with a forecast.'],
  gd: ['What management said about the future at the last report.', 'Raised / Above consensus (green), Maintained / In line, or Lowered / Below (red).'],
  nx: ['Date of the next earnings report.', 'Highlighted in yellow when it is 14 days away or less.'],
  rday: ['Average stock move on the day after each of the last 8 reports.', 'Close after the report vs close before it, averaged.'],
  pre7: ['Average move in the 7 days before each of the last 8 reports.', 'Shows whether the stock tends to run up into earnings.'],
  rsize: ['Average size of the reaction-day move, up or down.', 'Average of the absolute moves after the last 8 reports: how much it usually jumps.'],
  r30: ['Average move in the 30 days after each of the last 8 reports.', 'Shows whether the reaction tends to keep going or fade.'],
  cons: ['Wall Street\'s overall rating.', 'The consensus of analysts covering the stock, from Strong Buy to Strong Sell.'],
  up: ['How far the average analyst price target is above today\'s price.', 'Average price target ÷ last close − 1.'],
  tgt: ['The average 12-month price target of the analysts covering the stock.', 'Simple average of the latest targets.'],
  na: ['How many analysts cover the stock.', 'More analysts = a more reliable consensus.'],
  fam: ['How many famous investors own the stock.', 'From their latest public 13F filings with the SEC.'],
  ins: ['Net insider trades: buys minus sells by company insiders.', 'From SEC Form 4 filings over recent months. Positive (green) = more buying.'],
  cg: ['Net trades by members of Congress: buys minus sells.', 'From public congressional trade disclosures.'],
  sh: ['Short interest: the share of tradable shares sold short.', 'Shares sold short ÷ float. Over 10% (red) = many investors betting against it.'],
  dtc: ['Days to cover: how long short sellers would need to buy back.', 'Shares sold short ÷ average daily volume.']
};
/* Earnings Setups (#es-t) */
const E = {
  ticker: ['The company. Click it to open its Earnings tab.', ''],
  score: ['Earnings Signal, 0 to 100: how well set up the stock is going into its next report.', 'Weighs EPS estimate revisions, guidance, revenue and earnings growth trends, beat record, profitability and price trend. Higher = better set up.'],
  best: ['# Best Signals: how many of the 16 earnings measures are at their best level.', 'Counts the yellow cells among the 16 earnings measures (the stock-reaction columns are not counted).'],
  revs: ['EPS estimate revisions over the last 90 days.', 'This year\'s Zacks consensus EPS now vs 90 days ago. +1% or more = Rising; −1% or less = Falling; otherwise Flat.'],
  guid: ['What management said about the future at the last report.', 'Raised / Above consensus is best; Lowered / Below consensus is worst.'],
  rt: ['Revenue growth trend.', 'Year-over-year revenue growth in the latest quarter vs the average of the two before: +3 points or more = Accelerating, −3 or less = Decelerating, else Steady.'],
  et: ['Earnings growth trend.', 'The same test on EPS growth, plus Turned Profitable, Loss Narrowing or Loss Widening. * = growth off a very low base.'],
  comb: ['Combined beat rate over the last 8 reports.', 'Every EPS check and every revenue check counted together: beats ÷ total checks.'],
  l8: ['How often EPS beat the estimate in the last 8 reports.', 'Reports with EPS above the consensus ÷ reports with a forecast.'],
  rev8: ['How often revenue beat the estimate in the last 8 reports.', 'Reports with revenue above the consensus ÷ reports with a forecast.'],
  bothp: ['How often it beat on both EPS and revenue in the last 8 reports.', 'Reports that beat both ÷ reports with both forecasts.'],
  streak: ['Beat streak: reports in a row that beat the EPS estimate.', 'Counted back from the latest report until the first miss.'],
  div: ['The last report: did revenue and EPS both beat?', 'Beat Both, Missed Both, Rev Beat / EPS Miss, or EPS Beat / Rev Miss.'],
  lastprof: ['Was the company profitable last quarter?', 'Yes if EPS was above 0; Verge if it is within about 4 quarters of breaking even; otherwise No.'],
  mt: ['Margin trajectory over the last 3 quarters.', 'Net margin rising each quarter by 1 point or more in total = Improving; falling the same way = Deteriorating; swings of 10+ points = Volatile; else Stable.'],
  ieps: ['Expected EPS growth for the next quarter.', 'Analysts\' estimate for next quarter vs the same quarter last year.'],
  irev: ['Expected revenue growth for the next quarter.', 'Analysts\' revenue estimate for next quarter vs the same quarter last year.'],
  pt: ['Price trend going into the report.', 'Above the 50- and 200-day averages = Uptrend; below both = Downtrend; in between = Mixed (pullback or rebound).'],
  mv7: ['Average move in the 7 days before each of the last 8 reports.', 'Shows whether the stock tends to run up into earnings.'],
  mvr: ['Average move on the day after each of the last 8 reports.', 'Close after the report vs close before it, averaged.'],
  mva: ['Average size of the reaction-day move, up or down.', 'Average of the absolute moves (±) after the last 8 reports: how much it usually jumps.'],
  mv30: ['Average move in the 30 days after each of the last 8 reports.', 'Shows whether the reaction tends to keep going or fade.'],
  mvup: ['How many of the last 8 reports were followed by a rise.', 'Reaction days that closed up ÷ reports.']
};
const css = document.createElement('style'); css.textContent = `
.tw-htip{position:fixed;z-index:9999;width:max-content;max-width:min(320px,calc(100vw - 16px));background:#0B1B3F;color:#fff;border-radius:10px;padding:9px 12px;font:500 12.5px/1.5 Inter,sans-serif;box-shadow:0 8px 22px rgba(11,27,63,.28);pointer-events:none;display:none;text-transform:none;letter-spacing:0;text-align:left;white-space:normal}
.tw-htip b:not(.twpc){display:block;font:800 13px Inter,sans-serif;margin-bottom:3px;color:#FCD34D}.tw-htip i{display:block;font-style:normal;color:#CBD5E1;margin-top:4px}
#s2 thead th[data-k],#es-t thead th[data-k]{cursor:pointer}
@media(max-width:760px){#app select{max-width:100%}}
/* the explanation of whichever ready-made screen is picked, highlighted in yellow (Zev, Dec 7, 2026) */
#es-desc p.es-desc,#s2 .s2-ex{background:#FFF6CC!important;border:2px solid #F5C400!important;border-radius:10px!important;color:#3B2F00!important}
#es-desc p.es-desc b,#s2 .s2-ex b{color:#8A5A00!important}
`; document.head.appendChild(css);
const tip = document.createElement('div'); tip.className = 'tw-htip'; document.body.appendChild(tip);
let cur = null;
/* app30's box stays away from headers explained here, so two boxes never open together */
window.twHtip = th => { const tb = th.closest('#s2, #es-t'); return !!(tb && th.dataset.k && th.closest('thead') && (tb.id === 'es-t' ? E : A)[th.dataset.k]); };
function show(th, x, y) {
  const tb = th.closest('#s2, #es-t'), D = tb && (tb.id === 'es-t' ? E : A), d = D && D[th.dataset.k]; if (!d) return hide();
  const name = th.textContent.replace(/[▲▼↕]/g, '').trim();
  tip.innerHTML = `<b>${esc(name)}</b>${esc(d[0])}${d[1] ? `<i>${esc(d[1])}</i>` : ''}`; tip.style.display = 'block'; cur = th;
  /* always above the header and above the whole table, never on the numbers (Zev, December 27th, 2026): same rule as .ch-tip in app30 */
  tip.style.left = '0px'; tip.style.maxWidth = '';
  const r = th.getBoundingClientRect(), hd = th.closest('thead') || th.parentElement, top = Math.min(r.top, hd.getBoundingClientRect().top), vw = document.documentElement.clientWidth;
  if (top - tip.offsetHeight - 8 < 4) tip.style.maxWidth = 'min(1100px,calc(100vw - 16px))';
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(vw - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(4, Math.min(top - h - 8, r.bottom - h)) + 'px';
}
function hide() { tip.style.display = 'none'; cur = null; }
document.addEventListener('mouseover', e => { const th = e.target.closest && e.target.closest('#s2 thead th[data-k], #es-t thead th[data-k]'); if (th) { if (th !== cur) show(th); } else if (cur) hide(); }, { passive: true });
document.addEventListener('touchstart', e => { const th = e.target.closest && e.target.closest('#s2 thead th[data-k], #es-t thead th[data-k]'); if (th) { show(th); clearTimeout(window.__twht); window.__twht = setTimeout(hide, 4000); } else hide(); }, { passive: true });
window.addEventListener('scroll', () => { if (cur) hide(); }, { passive: true, capture: true });
window.addEventListener('hashchange', hide);
})();
