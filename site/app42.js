/* Tickerwise app42 (Dec 12, 2026): AI Prompts (#/ai-prompts), in the Markets menu. Upgraded Plan only.
   Zev: pick a stock in the search bar on top, pick a category tab, click a ready-made prompt and the AI runs it on that stock.
   Built now as a locked showcase: the prompts are all visible, running one shows the Upgraded Plan lock (no AI backend yet).
   {T} in a prompt = the chosen ticker. */
(function () {
if (window.TWP42) return; window.TWP42 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const ROUTES = ['ai-prompts'];
const CAT = [
  ['earnings', '📊', 'Earnings', [
    'Summarize {T}’s latest earnings report in plain English.',
    'Did {T} beat or miss on revenue and earnings per share last quarter, and by how much?',
    'What did {T}’s management say about guidance for next quarter and the full year?',
    'How has {T}’s earnings per share grown over the last 5 years?',
    'What were the 3 biggest surprises in {T}’s last earnings call?',
    'How did {T}’s stock react to each of its last 8 earnings reports?',
    'What do analysts expect from {T}’s next earnings report?',
    'Which business segment drove {T}’s results last quarter?',
    'Are {T}’s earnings high quality, or helped by one-time items?',
    'How do {T}’s adjusted earnings compare with its GAAP earnings?',
    'What questions did analysts push hardest on during {T}’s last earnings call?',
    'Has {T} raised or cut its guidance over the last year?',
    'What should I watch for in {T}’s next earnings report?',
    'How often has {T} beaten earnings estimates over the last 3 years?',
    'Compare {T}’s last 4 quarters side by side: revenue, profit and margins.']],
  ['growth', '🚀', 'Revenue & Growth', [
    'How fast is {T}’s revenue growing, and is growth speeding up or slowing down?',
    'Where does {T}’s revenue come from, by product and by region?',
    'What are {T}’s biggest growth drivers over the next 3 years?',
    'How big is {T}’s total addressable market, and how much of it does it have?',
    'Which new products or markets could add the most revenue for {T}?',
    'How much of {T}’s revenue is recurring?',
    'Is {T} growing faster or slower than its industry?',
    'What would {T}’s revenue look like in 5 years at today’s growth rate?',
    'How dependent is {T} on its largest customers?',
    'How did {T}’s growth hold up in the last recession?',
    'What does {T}’s backlog or order book say about future revenue?',
    'How much is {T} spending on research and development, and is it paying off?',
    'Is {T}’s growth coming from price increases or more units sold?',
    'What acquisitions has {T} made, and did they add to growth?',
    'What could cause {T}’s growth to stall?']],
  ['margins', '💰', 'Profitability & Margins', [
    'How profitable is {T}, and how have its margins changed over 5 years?',
    'Explain {T}’s gross, operating and net margins in simple terms.',
    'How do {T}’s margins compare with its closest competitors?',
    'Is {T}’s free cash flow growing along with its profits?',
    'What is {T}’s return on invested capital, and is it improving?',
    'What costs are rising fastest at {T}?',
    'Does {T} have pricing power?',
    'How much stock-based compensation does {T} pay, and how does it affect profits?',
    'Can {T} expand its margins from here? What would it take?',
    'If {T} is not profitable yet, when could it turn a profit?',
    'How much cash does {T} burn each quarter?',
    'What is {T}’s operating leverage: how much profit does each extra dollar of revenue add?',
    'How do tariffs or input costs affect {T}’s margins?',
    'Which of {T}’s segments are the most and least profitable?',
    'What is the biggest threat to {T}’s profitability?']],
  ['valuation', '⚖️', 'Valuation', [
    'Is {T} cheap or expensive right now? Explain why.',
    'How does {T}’s P/E compare with its own history and its peers?',
    'What growth is already priced into {T}’s stock?',
    'Build a simple bull, base and bear price target for {T}.',
    'What is {T}’s forward P/E and PEG ratio, and what do they mean?',
    'How does {T}’s price-to-sales compare with similar companies?',
    'Run a simple discounted cash flow estimate for {T}.',
    'What would {T} need to earn to justify today’s price?',
    'How far is {T} from its 52-week high and low, and why?',
    'What is {T}’s free cash flow yield?',
    'Which valuation measure fits {T} best, and why?',
    'If {T}’s multiple fell to its 5-year average, where would the stock be?',
    'What is the average analyst price target for {T}, and how wide is the range?',
    'Is {T} a value stock, a growth stock or something in between?',
    'What could make {T} re-rate higher or lower?']],
  ['leadership', '👔', 'Leadership & Management', [
    'Who runs {T}, and what is their track record?',
    'How long has {T}’s CEO been in charge, and what has changed since?',
    'Has {T}’s management delivered on the promises it made in past years?',
    'How is {T}’s CEO paid, and is it tied to shareholder results?',
    'Have there been any big leadership changes at {T} lately?',
    'Is there a succession plan for {T}’s CEO?',
    'How much {T} stock do the CEO and other executives own?',
    'How independent is {T}’s board of directors?',
    'What is {T}’s company culture like, based on public reviews and reporting?',
    'How does {T}’s management allocate capital: buybacks, dividends, deals or reinvestment?',
    'Has {T}’s management ever had to restate results or faced a scandal?',
    'Does {T} have a founder still involved, and does it matter?',
    'How does {T}’s management communicate with investors? Clear or vague?',
    'Who are the key executives besides the CEO at {T}?',
    'What would happen to {T} if its CEO left tomorrow?']],
  ['balance', '🏦', 'Balance Sheet & Debt', [
    'How strong is {T}’s balance sheet?',
    'How much cash and debt does {T} have?',
    'Can {T} pay its debts comfortably? Explain its interest coverage.',
    'When does {T}’s debt come due, and could refinancing be a problem?',
    'What is {T}’s credit rating, and has it changed?',
    'How would higher interest rates affect {T}?',
    'Does {T} need to raise money soon, and could that dilute shareholders?',
    'How many new shares has {T} issued over the last 3 years?',
    'What is {T}’s net debt to EBITDA, and is it safe?',
    'Does {T} have any off-balance-sheet risks or big lease obligations?',
    'How much goodwill is on {T}’s balance sheet, and could it be written down?',
    'How quickly does {T} turn inventory and collect from customers?',
    'Could {T} survive a 2-year downturn with the cash it has?',
    'How does {T}’s balance sheet compare with its competitors?',
    'What is {T}’s working capital trend telling us?']],
  ['moat', '🛡️', 'Competition & Moat', [
    'Who are {T}’s main competitors, and how does it compare?',
    'Does {T} have a lasting competitive advantage (a moat)? What is it?',
    'What is {T}’s market share, and is it growing or shrinking?',
    'Which competitor is the biggest threat to {T}?',
    'How easy would it be for a new company to take {T}’s customers?',
    'Does {T} benefit from network effects or switching costs?',
    'How important are patents and intellectual property to {T}?',
    'How does {T}’s brand strength compare with its peers?',
    'Compare {T} with its top 3 competitors on growth, margins and valuation.',
    'Could a big tech company enter {T}’s market and hurt it?',
    'How is AI changing {T}’s competitive position?',
    'What do customers say about {T}’s products compared with rivals?',
    'Is {T}’s industry consolidating, and is {T} a buyer or a target?',
    'How does {T}’s cost structure compare with competitors?',
    'What would it take to knock {T} off its position?']],
  ['risks', '⚠️', 'Company Risks', [
    'What are the 5 biggest risks to {T}’s stock right now?',
    'Summarize the risk factors in {T}’s latest annual report.',
    'Is {T} facing any lawsuits or government investigations?',
    'How exposed is {T} to China or other single countries?',
    'What regulation could hurt {T}?',
    'How concentrated are {T}’s suppliers, and what if one fails?',
    'What is the worst-case scenario for {T}, and how likely is it?',
    'Has {T} had any accounting red flags?',
    'How exposed is {T} to a slowdown in AI spending?',
    'What cybersecurity or data-privacy risks does {T} face?',
    'How sensitive is {T} to currency moves?',
    'What could cause {T} to cut its guidance?',
    'How much short interest does {T} have, and what are short sellers saying?',
    'What are the environmental or climate risks for {T}?',
    'What risk are most investors overlooking with {T}?']],
  ['macro', '🌍', 'Market & Macro Risks', [
    'How would a recession affect {T}?',
    'How does {T} usually perform when the Fed raises rates? And when it cuts?',
    'How sensitive is {T} to inflation?',
    'How did {T} do in past market crashes, and how fast did it recover?',
    'What is {T}’s beta, and what does it mean for my portfolio?',
    'How would tariffs and trade rules affect {T}?',
    'How exposed is {T} to the strong or weak dollar?',
    'How does {T} move with oil prices?',
    'How does {T} trade when the 10-year Treasury yield rises?',
    'Which of today’s market worries matter most for {T}?',
    'How does {T} usually do in an election year?',
    'Is {T} a defensive stock or a cyclical one?',
    'How correlated is {T} with the S&P 500 and the Nasdaq?',
    'How would a jump in the VIX fear index likely affect {T}?',
    'What economic data should a {T} shareholder watch most closely?']],
  ['analysts', '🎯', 'Analysts & Sentiment', [
    'What do Wall Street analysts think of {T} right now?',
    'How many analysts rate {T} a buy, hold or sell?',
    'Which analysts have upgraded or downgraded {T} recently, and why?',
    'Are analysts raising or cutting their estimates for {T}?',
    'What is the bull case analysts make for {T}?',
    'What is the bear case analysts make for {T}?',
    'How accurate have analysts been on {T} in the past?',
    'What is retail investor sentiment on {T}?',
    'Is {T} crowded with hedge funds?',
    'How has news coverage of {T} changed over the last month?',
    'What are options traders betting on for {T}?',
    'What is the gap between {T}’s price and the average analyst target?',
    'Which analyst is most bullish on {T}, and which is most bearish?',
    'How has sentiment on {T} shifted since its last earnings report?',
    'Is the market too optimistic or too pessimistic about {T}?']],
  ['technicals', '📈', 'Technicals & Price Action', [
    'Explain {T}’s chart in plain English: trend, support and resistance.',
    'Is {T} above or below its 50-day and 200-day moving averages, and what does that mean?',
    'What is {T}’s RSI telling us: overbought or oversold?',
    'Where are the key support and resistance levels for {T}?',
    'Is {T} in an uptrend, downtrend or trading sideways?',
    'How volatile is {T} compared with the market?',
    'Has {T} had a golden cross or death cross recently?',
    'How is {T}’s trading volume trending?',
    'How has {T} performed over 1 month, 6 months, 1 year and 5 years?',
    'How does {T}’s performance compare with its sector this year?',
    'What happened the last few times {T} fell 20% or more?',
    'Which months and days of the week have been best for {T}?',
    'How big is {T}’s typical move on earnings day?',
    'Is {T} showing relative strength or weakness against the S&P 500?',
    'What price levels would change the technical picture for {T}?']],
  ['returns', '💵', 'Dividends & Buybacks', [
    'Does {T} pay a dividend, and how safe is it?',
    'How fast has {T} grown its dividend?',
    'What is {T}’s payout ratio, and is there room to raise it?',
    'How much stock has {T} bought back over the last 3 years?',
    'Are {T}’s buybacks actually shrinking the share count?',
    'What is {T}’s total shareholder yield (dividends plus buybacks)?',
    'Would {T} cut its dividend in a recession?',
    'How does {T}’s dividend yield compare with its history and peers?',
    'Is {T} better at buying back stock or paying dividends?',
    'How much free cash flow does {T} return to shareholders?',
    'When is {T}’s next dividend date?',
    'Has {T} ever cut or suspended its dividend?',
    'If {T} doesn’t pay a dividend, could it start one?',
    'Did {T} buy back stock at good prices or at the top?',
    'How would {T}’s returns to shareholders change if growth slowed?']],
  ['insiders', '🕵️', 'Insiders & Ownership', [
    'Have {T}’s insiders been buying or selling stock?',
    'Who are {T}’s biggest shareholders?',
    'Are big institutions adding to or cutting {T}?',
    'Which famous investors own {T}?',
    'Have any members of Congress traded {T}?',
    'How much of {T} is owned by insiders?',
    'Are {T}’s insider sales planned (10b5-1) or one-off?',
    'Is {T} held by many ETFs, and does that matter?',
    'What did the latest 13F filings show about {T}?',
    'Has any activist investor taken a stake in {T}?',
    'How concentrated is {T}’s ownership?',
    'Did {T}’s insiders buy during the last big drop?',
    'What are the largest insider transactions at {T} this year?',
    'How has institutional ownership of {T} changed over 2 years?',
    'What does ownership tell us about confidence in {T}?']],
  ['thesis', '🧭', 'Bull vs Bear & Thesis', [
    'Give me the strongest bull case for {T} in 5 points.',
    'Give me the strongest bear case for {T} in 5 points.',
    'Write a one-page investment thesis for {T}.',
    'What has to go right for {T} to double in 5 years?',
    'What would make you sell {T}?',
    'Is {T} a good fit for a long-term, buy-and-hold investor?',
    'Explain {T}’s business to a 12-year-old.',
    'What are the 3 most important things to know about {T} right now?',
    'What upcoming events could move {T}’s stock the most?',
    'Compare {T} with the S&P 500 as an investment over the next 5 years.',
    'If I owned {T} 5 years ago, what would I have learned?',
    'What questions should I ask before buying {T}?',
    'How would {T} fit in a portfolio of mostly tech stocks?',
    'Rate {T} from 1 to 10 on growth, profitability, valuation and risk.',
    'What changed about {T}’s story in the last 6 months?']]];
/* Why ask here (Zev, Dec 12, 2026): anyone can paste these questions into a general chatbot, so the page says what our answers add. */
const WHY = [
  ['🎯', 'Numbers That Match The Page', 'Answers use the same prices, earnings and ratios you see on Tickerwise, so the AI never quotes an old quarter or a figure that contradicts the stock page.'],
  ['🧮', 'Our Own Scores And Signals', 'Answers can draw on what only Tickerwise calculates: technical signals, distance from the high, Market Worries, Fed-day history and more.'],
  ['💼', 'Your Portfolio And Watchlist', 'Ask how a risk hits your own holdings. A general chatbot doesn’t know what you own; Tickerwise does.'],
  ['⚡', 'One Question, All Your Stocks', 'Run a question on every stock on your watchlist at once and compare the answers side by side, instead of 15 separate chats.'],
  ['📊', 'Charts, Sources And Dates', 'Each answer comes with the matching chart or table, links to the right tab, and the date of the data behind it.']];
const COUNT = CAT.reduce((a, c) => a + c[3].length, 0);
let CUR = 'earnings', TK = '';
try { CUR = sessionStorage.getItem('aip-cat') || CUR; TK = sessionStorage.getItem('aip-tk') || ''; } catch (e) {}
const css = document.createElement('style'); css.textContent = `
.aip-lock{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:linear-gradient(120deg,#F3EEFF,#EAF0FF);border:1.5px solid #D9CCFF;border-radius:16px;padding:14px 18px}
.aip-lock b{font:800 16px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.aip-lock p{margin:2px 0 0;font-size:13.5px;color:#475569}.aip-lock>div{flex:1 1 260px;min-width:0}
.aip-lock a{background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff;font:800 14px Inter,sans-serif;padding:10px 16px;border-radius:12px;text-decoration:none;white-space:nowrap}
.aip-why{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px}.aip-why>div{background:#F8FAFC;border-radius:12px;padding:12px 14px;min-width:0}.aip-why i{font-style:normal;font-size:20px}.aip-why b{display:block;font:800 14.5px Inter,sans-serif;color:#0B1B3F;margin:4px 0 3px}.aip-why p{margin:0;font-size:13px;line-height:1.45;color:#475569}
.aip-pick{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.aip-pick label{font:700 14px Inter,sans-serif;color:#334155}
.aip-pick input{flex:0 1 280px;min-width:0;padding:11px 14px;border-radius:12px;border:1.5px solid var(--line,#E2E8F0);font:600 15px Inter,sans-serif;text-transform:uppercase}
.aip-pick input:focus{outline:none;border-color:#2F6BFF;box-shadow:0 0 0 3px #EAF0FF}.aip-sel{font-size:14px;color:#334155;min-width:0}.aip-sel b{color:#0B1B3F}
.aip-tabs{display:flex;flex-wrap:wrap;gap:8px}.aip-tabs button{all:unset;cursor:pointer;display:flex;gap:6px;align-items:center;padding:8px 13px;border-radius:999px;background:#fff;border:1.5px solid var(--line,#E2E8F0);font:700 13.5px Inter,sans-serif;color:#334155}
.aip-tabs button.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}.aip-tabs small{font-weight:600;opacity:.7}
.aip-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:10px}
.aip-q{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:flex-start;background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:13px 14px;min-width:0;transition:border-color .15s,box-shadow .15s}
.aip-q:hover{border-color:#B9A6FF;box-shadow:0 4px 14px rgba(124,58,237,.12)}.aip-q span{flex:1;min-width:0;font-size:14.5px;line-height:1.45;color:#1E293B;overflow-wrap:anywhere}.aip-q span b{color:#2F6BFF}
.aip-q i{flex:none;font-style:normal;font:700 12px Inter,sans-serif;color:#7C3AED;background:#F3EEFF;border-radius:999px;padding:4px 9px;white-space:nowrap}
.aip-own{display:flex;gap:10px;flex-wrap:wrap}.aip-own input{flex:1 1 260px;min-width:0;padding:11px 14px;border-radius:12px;border:1.5px solid var(--line,#E2E8F0);font:500 14.5px Inter,sans-serif;background:#F8FAFC}
.aip-own button{padding:11px 16px;border-radius:12px;border:0;background:#0B1B3F;color:#fff;font:800 14px Inter,sans-serif;cursor:pointer}
.aip-m{position:fixed;inset:0;background:rgba(11,27,63,.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
.aip-m>div{background:#fff;border-radius:18px;max-width:460px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(11,27,63,.3)}.aip-m h3{margin:8px 0 6px;font:800 20px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}
.aip-m p{margin:0 0 10px;font-size:14px;color:#334155;line-height:1.5}.aip-m blockquote{margin:0 0 14px;padding:10px 12px;background:#F8FAFC;border-left:3px solid #7C3AED;border-radius:8px;font-size:14px;color:#0B1B3F}
.aip-m .r{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.aip-m .r a,.aip-m .r button{padding:10px 16px;border-radius:12px;font:800 14px Inter,sans-serif;text-decoration:none;cursor:pointer;border:0}
.aip-m .r a{background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff}.aip-m .r button{background:#F1F5FB;color:#334155}
@media(max-width:640px){.aip-tabs{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch}.aip-tabs button{flex:none}.aip-pick input{flex:1 1 100%}}`;
document.head.appendChild(css);
const BY = () => X.BY || {};
const nameOf = t => (BY()[t] || {}).n || '';
const fill = (q, html) => q.replace(/\{T\}/g, TK ? (html ? `<b>${esc(TK)}</b>` : TK) : (html ? '<b>this stock</b>' : 'this stock')).replace(/^this stock/, 'This stock');
function render() {
  document.title = 'AI Prompts — Tickerwise';
  const c = CAT.find(x => x[0] === CUR) || CAT[0], opts = Object.keys(BY()).sort().map(t => `<option value="${esc(t)}">${esc(nameOf(t))}</option>`).join('');
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>AI Prompts <span class="tw-up">Upgraded Plan</span></h1><p>Pick a stock, pick a topic and click a question. Our AI answers it for that stock in seconds, using the same data you see across Tickerwise. ${CAT.length} topics, ${COUNT} ready-made questions.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:16px">
    <div class="aip-lock"><div><b>🔒 AI Prompts are part of the Upgraded Plan</b><p>Browse every question below for free. Running them on a stock, and asking your own, comes with the Upgraded Plan.</p></div><a href="#/plans">See Plans</a></div>
    <div class="card"><div class="card-h"><h3>Why Ask Here, Not In A General AI Chatbot?</h3><span>You can copy any question. Here is what you would miss.</span></div><div class="aip-why">${WHY.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div class="card"><div class="aip-pick"><label for="aip-t">1. Choose A Stock</label><input id="aip-t" list="aip-l" placeholder="Type a ticker, e.g. AMD" value="${esc(TK)}" autocomplete="off" maxlength="10"><datalist id="aip-l">${opts}</datalist><span class="aip-sel" id="aip-s">${TK ? `Questions below are about <b>${esc(TK)}</b>${nameOf(TK) ? ' · ' + esc(nameOf(TK)) : ''}` : 'Then pick a topic and click a question.'}</span></div></div>
    <div><p style="margin:0 0 8px;font:700 14px Inter,sans-serif;color:#334155">2. Pick A Topic</p><div class="aip-tabs" id="aip-c">${CAT.map(x => `<button type="button" data-c="${x[0]}" class="${x[0] === c[0] ? 'on' : ''}"><span>${x[1]}</span>${esc(x[2])} <small>${x[3].length}</small></button>`).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>${c[1]} ${esc(c[2])}</h3><span>3. Click a question to run it${TK ? ' on ' + esc(TK) : ''}</span></div><div class="aip-g">${c[3].map((q, i) => `<div role="button" tabindex="0" class="aip-q" data-i="${i}"><span>${fill(esc(q), 1)}</span><i>🔒 Run</i></div>`).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>✍️ Ask Your Own Question</h3><span>Upgraded Plan</span></div><form class="aip-own" id="aip-o"><input name="q" placeholder="${TK ? 'Ask anything about ' + esc(TK) + '…' : 'Ask anything about a stock…'}"><button type="submit">🔒 Ask AI</button></form></div>
    <p class="mw-note" style="font-size:12.5px;color:#64748B;margin:0">AI answers are for education and research, not investment advice. Answers will show their sources and the date of the data used.</p>
  </div></section>`;
  bind();
}
function lock(q) {
  const m = document.createElement('div'); m.className = 'aip-m';
  m.innerHTML = `<div role="dialog" aria-modal="true"><span class="tw-up">Upgraded Plan</span><h3>Unlock AI Prompts</h3>${q ? `<blockquote>${esc(q)}</blockquote>` : ''}<p>${TK ? '' : 'Tip: choose a stock first, so the question runs on it. '}AI answers to every question here${TK ? ' for ' + esc(TK) : ''}, plus your own questions, come with the Upgraded Plan.</p><div class="r"><button type="button">Not Now</button><a href="#/plans">See Plans</a></div></div>`;
  document.body.appendChild(m); const close = () => m.remove();
  m.onclick = e => { if (e.target === m) close(); }; m.querySelector('button').onclick = close; m.querySelector('a').onclick = close;
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
}
function bind() {
  const inp = $('#aip-t'), set = () => { const v = inp.value.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, ''); if (v === TK) return; TK = v; try { sessionStorage.setItem('aip-tk', TK); } catch (e) {} render(); const i2 = $('#aip-t'); if (i2) { i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); } };
  inp.onchange = set; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); set(); } };
  $$('#aip-c button').forEach(b => b.onclick = () => { CUR = b.dataset.c; try { sessionStorage.setItem('aip-cat', CUR); } catch (e) {} render(); });
  const tb = $('#aip-c'), on = $('#aip-c .on'); if (tb && on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft - tb.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2; /* phone: keep the chosen topic in view */
  const c = CAT.find(x => x[0] === CUR) || CAT[0];
  $$('.aip-q').forEach(b => { b.onclick = () => lock(fill(c[3][+b.dataset.i], 0)); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; }); /* div, not button: the site-wide Title Case pass skips it, so questions stay in sentence case */
  $('#aip-o').onsubmit = e => { e.preventDefault(); lock(e.target.q.value.trim()); };
}
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
