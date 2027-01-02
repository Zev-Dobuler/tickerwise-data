# Source for worries.json (Market Worries page, app41). Edit here, then: python3 kit/worries_src.py
# Every worry is written in Tickerwise's own words; facts carry their sources. Reviewed weekly.
import json, os
W = [
dict(id='ai-buildout', name='AI Data-Center Build-Out And Its Funding', sev=5, att=5, soon=2, trend='worse',
 since='2025-10', sinceTxt='Autumn 2025, when the cost of insuring Oracle’s debt started to jump',
 next='2026-12-15', nextTxt='December 15th, 2026: Anthropic share unlock; late January 2027: 2027 spending plans from Microsoft, Alphabet, Amazon and Meta',
 short='The trillions being spent on AI data centers have carried the economy and the market. The money to keep building is getting harder and dearer to raise.',
 quick='For two years, AI spending on chips, data centers and power has been one of the biggest drivers of U.S. growth and of stock gains. The worry now is the money: rising rates, tighter credit and pushback on new data centers are slowing parts of the build-out, especially at the smaller "neocloud" companies that rent out AI computing.',
 pro=['The build-out is still enormous. J.P. Morgan expects the five biggest spenders (Alphabet, Amazon, Meta, Microsoft and Oracle) to raise cash spending 58% to about $1.27 trillion in 2027, around half of their revenue, and sees about $7 trillion of data-center spending from 2027 to 2031. Even with over $1 trillion of operating cash flow, it estimates a $595 billion funding gap for those five in 2027–2028, with about $4.1 trillion of the five-year total expected to come from debt.',
  'The strain shows first in a pecking order of capital. The mega-caps borrow at investment-grade rates and get served first. Neoclouds such as CoreWeave, Nebius, Nscale and IREN spend far more than they earn and lean on asset-backed loans, so every rise in rates and credit spreads hits them hardest. On December 7th, 2026, Bloomberg Intelligence cut its 2027–2030 neocloud spending forecast by about 40%, to $754.8 billion, citing financing, permits and construction. Nvidia now asks neoclouds to have funding and sites ready before its purchase commitments start.',
  'Projects are pausing. In December 2026, Nscale paused its West Virginia campus over financing costs, putting a large Anthropic commitment in question, and Rowan Digital paused a 300-megawatt Texas project while the state audits grid connections. Elon Musk said on December 10th, 2026 that an AI debt crisis is "already here" for builders without investment-grade ratings.',
  'Why it matters for the whole market: chips, memory, networking, power equipment, utilities and construction have all been priced for years of rising orders. A slower build-out would cut their earnings growth, and because a few AI names are a large share of the S&P 500, the index feels it directly.'],
 nums=[['2027 spending, top 5 (J.P. Morgan)', '$1.27 trillion'], ['Funding gap 2027–2028', '$595 billion'], ['Neocloud forecast cut (BI)', '−40% to $754.8 billion']],
 out=[dict(t='Big Tech keeps spending while the small builders consolidate', odds='Likely', fx='mixed', d='Microsoft, Alphabet, Amazon and Meta use their own cash flow and investment-grade bonds to keep 2027 budgets close to the ~$1.27 trillion J.P. Morgan expects, and take over capacity from neoclouds that can’t fund their projects. Gartner expects 80% of neoclouds to stop operating independently by 2030. Winners: the mega-caps, Nvidia and the top suppliers, which keep their orders. Losers: indebted neoclouds and their lenders. What to watch: the 2027 capex numbers in late-January 2027 earnings and any neocloud asset sales.'),
      dict(t='The funding squeeze spreads to the big buyers', odds='Possible', fx='-', d='If more projects pause like Nscale’s and Rowan Digital’s, and Big Tech trims 2027 plans instead of raising them, chip, memory, networking and power-equipment orders get cut in the first-quarter guidance. That would hit the stocks priced for years of growth hardest (Nvidia, Micron, Broadcom, Vertiv, Eaton), and the S&P 500 directly through its AI weight. The early signs would be lower capex guides, Nvidia tightening supply terms further and more neocloud debt trading at distressed prices.'),
      dict(t='Rates ease and the money flows again', odds='Less likely before mid-2027', fx='+', d='Builders need cheaper money. If inflation cools enough for the Fed to stop after one more hike and markets start pricing 2027 cuts, borrowing costs fall and paused projects restart. That would bring a broad rebound across the AI chain, strongest in the most beaten-down neocloud and power names. Today’s pricing makes this a second-half-2027 story at the earliest.')],
 tl=[['October 2025', 'Oracle’s debt-insurance costs start to climb as it borrows for AI'], ['December 2025', 'Oracle raises its yearly capex plan to $50 billion; the cost of insuring its debt hits its highest since 2009'], ['October 6th, 2026', 'S&P 500 record close'], ['November 20th, 2026', 'S&P 500 more than 10% below its record as AI stocks sell off; Nasdaq gives back its 2026 gain'], ['November 29th, 2026', 'J.P. Morgan: Big Tech capex to jump 58% in 2027 with a $595 billion funding gap'], ['December 7th, 2026', 'Bloomberg Intelligence cuts its neocloud spending forecast 40%'], ['December 9th, 2026', 'The Fed hikes again, raising the cost of every AI loan'], ['December 10th, 2026', 'Nscale and Rowan Digital pause U.S. projects; Nvidia falls about 5%'], ['Ahead: December 15th, 2026', 'Anthropic share unlock (about 303 million shares)'], ['Ahead: January 27th, 2027', 'Fed decision; betting markets see about a 75% chance of another hike'], ['Ahead: late Jan – early February 2027', 'Microsoft, Alphabet, Amazon and Meta give their 2027 spending plans'], ['Ahead: late February 2027', 'Nvidia earnings: the clearest read on 2027 chip orders']],
 g=['^IXIC', '^TNX', '^VIX'], tk=['NVDA', 'AMD', 'AVGO', 'MU', 'ORCL', 'CRWV', 'NBIS', 'IREN', 'VRT', 'ETN'],
 links=[['Themes: AI', '#/themes'], ['Industry Champions', '#/champions']],
 src=[['J.P. Morgan on 2027 AI capex (Yahoo Finance, November 29th, 2026)', 'https://finance.yahoo.com/technology/ai/articles/why-jpmorgan-says-2027-big-195029907.html'], ['Bloomberg Intelligence neocloud cut (DCD, December 7th, 2026)', 'https://www.datacenterdynamics.com/en/news/bloomberg-intelligence-revises-neocloud-spending-forecasts-down-by-40/'], ['December 10th, 2026 sell-off and paused projects (Yahoo Finance)', 'https://finance.yahoo.com/markets/live/stock-market-today-cpi-report-weighs-on-dow-nasdaq-sinks-with-jensen-huangs-congressional-hearing-in-focus-161819073.html']]),

dict(id='dc-politics', name='Data-Center Politics, Permits And Power', sev=4, att=4, soon=1, trend='worse',
 since='2026-11', sinceTxt='The November 3rd, 2026 elections, after a year of local fights over data centers',
 next='2027-01-03', nextTxt='January 2027: new Congress and new governors take office; state legislative sessions begin',
 short='Voters pushed back on data centers in November 2026. Expect more state and local limits, slower permits and higher power costs, not a ban.',
 quick='Data centers became a ballot issue in 2026 over electricity bills, water and land. Democrats won control of Congress starting in January 2027 and several governor races where candidates promised tougher rules, and dozens of local measures restricting data centers passed. Most analysts expect projects to be delayed, moved or made more expensive rather than stopped.',
 pro=['The real change is at the state and local level. A tracker by Redbud Consulting counted 37 restrictive data-center ballot measures passed, with only one favorable measure approved. J.P. Morgan notes that nearly half of the committed U.S. data-center pipeline sits in states whose newly elected governors have called for moratoriums or stricter rules. Virginia, the largest data-center market, has already blocked new facilities.',
  'At the federal level little changes quickly: new laws still need the President’s signature through January 2029. Separately, the President threatened a "tremendous tax" on U.S. companies that build data centers abroad, which cuts the other way.',
  'Power is the physical limit. Grid connection queues in the two biggest power markets, PJM (the mid-Atlantic) and ERCOT (Texas), are long, and rising electricity prices are what turned voters against new projects. Expect companies to move toward states that want them, such as West Virginia, and to build more of their own power.',
  'Market read: the day after the election, the big cloud companies held up, while power and cooling suppliers such as Eaton and Vertiv and the chip stocks fell. Renewable-energy names rallied.'],
 nums=[['Restrictive local measures passed', '37 (Redbud tracker)'], ['Pipeline in states with skeptical governors', '~half (J.P. Morgan)'], ['New Congress starts', 'January 2027']],
 out=[dict(t='Projects move to friendlier states and cost more', odds='Likely', fx='mixed', d='Most analysts expect delays and relocation, not a stop. Builders head for states that want the jobs and tax base, such as West Virginia, and build their own gas or nuclear power on site. That raises costs and pushes timelines out by months. Winners: on-site power and turbine makers (GE Vernova), grid equipment and independent power producers. Losers: builders’ margins and anyone who needs fast capacity in Virginia, Ohio or Georgia.'),
      dict(t='Moratoriums spread to more big states in 2027 sessions', odds='Possible', fx='-', d='New governors in Ohio, Georgia and other states could pause approvals or force data centers to pay more of grid costs. Fewer new sites in 2027–2028 would cut orders for cooling and power equipment (Vertiv, Eaton) and slow neocloud growth, adding to the funding worry. Watch the first state budget and utility bills in January–March 2027.'),
      dict(t='Power-price deals calm the backlash', odds='Possible', fx='+', d='If data centers agree to pay for new power plants and grid upgrades themselves, or bring their own supply, voters’ main complaint (higher electricity bills) fades and permits speed up again. That would be good for the whole build-out and for utilities that sign long contracts with Big Tech.')],
 tl=[['Summer 2026', 'Data centers become a campaign issue over power bills, water and land'], ['October 2026', 'Restrictive measures appear on ballots across the country'], ['November 3rd, 2026', 'Midterms: Democrats win Congress and several governor races; 37 restrictive local measures pass'], ['November 4th, 2026', 'Power and cooling suppliers and chip stocks fall; renewables rally'], ['Ahead: January 3rd, 2027', 'New Congress sworn in (federal laws still need the President’s signature)'], ['Ahead: January 2027', 'New governors take office; state legislative sessions open'], ['Ahead: spring 2027', 'State decisions on moratoriums, permits and who pays for grid upgrades']],
 g=['^IXIC'], tk=['VRT', 'ETN', 'GEV', 'CEG', 'VST', 'CRWV', 'NBIS'],
 links=[['Themes', '#/themes']],
 src=[['Midterms redraw the data-center map (MarketWatch via Morningstar)', 'https://www.morningstar.com/news/marketwatch/20261104170/the-midterm-election-results-are-redrawing-the-map-for-ai-data-centers'], ['Why data centers became a top midterm issue (Brookings)', 'https://www.brookings.edu/articles/why-data-centers-are-a-top-issue-in-the-2026-midterms/'], ['J.P. Morgan on power and politics (Yahoo Finance)', 'https://finance.yahoo.com/technology/ai/articles/why-jpmorgan-says-2027-big-195029907.html']]),

dict(id='fed-hikes', name='Fed Rate Hikes And Sticky Inflation', sev=5, att=5, soon=1, trend='worse',
 since='2026-09', sinceTxt='Autumn 2026, as inflation stayed well above the Fed’s 2% goal and markets priced hikes instead of cuts',
 next='2027-01-27', nextTxt='Mid-January 2027: December 2026 inflation report; January 27th, 2027: next Fed decision',
 short='The Fed raised rates on December 9th, 2026 and signals about two more hikes in 2027. Higher rates squeeze borrowers and pull money out of stocks.',
 quick='Inflation has not come down enough: consumer prices are up 3.7% from a year ago (2.9% without food and energy). On December 9th, 2026 the Fed, under Chair Warsh, raised its key rate a quarter point to 4.00–4.25%, and its projections point to about 4.6% by the end of 2027. Higher rates raise borrowing costs everywhere and make bonds a stronger rival to stocks.',
 pro=['The December 2026 hike was unanimous, and the Fed’s median projection moved up for every year: 4.6% for 2027 (from 4.1%), 4.1% for 2028 and a longer-run rate of 3.4%. Traders added bets on another hike as soon as January 2027.',
  'The inflation picture is mixed but sticky. November 2026 consumer prices fell 0.1% for the month, yet the yearly rate stayed at 3.7%, and the Fed’s preferred core measure was about 3.3% in October 2026. The Fed is choosing to fight inflation even as hiring stalls (see Jobs And Consumer Slowdown).',
  'Two-year Treasury yields near 4.75% already price more hikes, and the gap between 2-year and 10-year yields has shrunk to the narrowest since late 2024, a classic late-cycle sign. Rate-sensitive groups such as small caps, banks with weak deposits, real estate and unprofitable growth stocks react most.',
  'This worry feeds the others: it raises the cost of AI financing, pressures private-credit borrowers and strengthens the dollar.'],
 nums=[['Fed funds target', '4.00–4.25%'], ['Fed median for end of 2027', '4.6%'], ['Inflation (CPI, year over year)', '3.7% (core 2.9%)']],
 out=[dict(t='Two more hikes, then a long pause (what the market expects)', odds='Likely', fx='-', d='Betting markets (December 11th, 2026) give about a 75% chance of another quarter-point hike on January 27th, 2027 and about 60% for one more on March 17th, 2027, then a long pause near 4.5–4.75%; cuts are barely priced before 2028. That matches the Fed’s own projection of about 4.6% by the end of 2027. Borrowing costs keep rising into the spring, which keeps pressure on expensive growth stocks, small caps and indebted companies, but a known end point would let markets stop guessing. What to watch: December 2026 inflation in mid-January 2027 and the January 27th, 2027 statement.'),
      dict(t='Inflation cools and the Fed stops after one more hike', odds='Possible', fx='+', d='If December 2026 and January 2027 inflation come in soft and jobs keep shrinking, the Fed could hike once in January 2027 and signal it is done, a quarter point below its own forecast. Bond yields would fall, the dollar would ease, and the hardest-hit groups would bounce most: small caps, homebuilders, AI builders and private-credit managers.'),
      dict(t='Stagflation scare: hikes while jobs fall', odds='Possible', fx='-', d='The worst mix for stocks: the Fed keeps hiking toward 4.75–5% because inflation won’t budge, while payrolls keep shrinking. Earnings estimates for 2027 would come down at the same time as valuations, a double hit. Defensive sectors (health care, staples, utilities) and short-term Treasuries would hold up best.')],
 tl=[['Autumn 2026', 'Inflation stays near 3.5–4% and markets switch from pricing cuts to pricing hikes'], ['November 20th, 2026', 'Futures put the odds of a December 2026 hike at about 95%'], ['December 9th, 2026', 'Fed hikes a quarter point to 4.00–4.25%, unanimously; projects about 4.6% for end-2027'], ['December 10th, 2026', 'November 2026 CPI: 3.7% a year (core 2.9%); Dow falls more than 1,500 points'], ['Ahead: December 17th, 2026', 'European Central Bank expected to hike too'], ['Ahead: mid-January 2027', 'December 2026 inflation report'], ['Ahead: January 27th, 2027', 'Fed decision: about a 75% chance of a hike to 4.25–4.50%'], ['Ahead: March 17th, 2027', 'Fed decision: about a 60% chance of one more, with new projections'], ['Ahead: Apr–December 2027', 'Markets expect a pause near 4.5–4.75%; small odds of cuts late in the year']],
 g=['^TNX', '^VIX', '^RUT'], tk=['IWM', 'KRE', 'XLRE'],
 links=[['Fed Watch', '#/fed-watch']],
 src=[['December 2026 Fed decision (investingLive)', 'https://investinglive.com/central-banks/federal-reserve-rate-decision'], ['Odds for every Fed meeting (Tickerwise Fed Watch)', '#/fed-watch'], ['November 2026 CPI and market reaction (Yahoo Finance)', 'https://finance.yahoo.com/markets/live/stock-market-today-cpi-report-weighs-on-dow-nasdaq-sinks-with-jensen-huangs-congressional-hearing-in-focus-161819073.html'], ['The 10-year’s climb is mostly a Fed bet (Trefis)', 'https://www.trefis.com/stock/spx/articles/630834/the-10-years-climb-to-5-is-mostly-a-fed-bet/2026-12-03']]),

dict(id='yields-debt', name='Bond Yields Near 5% And Government Debt', sev=4, att=3, soon=2, trend='steady',
 since='2026-08', sinceTxt='Summer 2026, when long-term Treasury yields pushed toward 5% and auctions got expensive',
 next='2027-02-03', nextTxt='Early February 2027: Treasury’s quarterly borrowing plan',
 short='The 10-year Treasury yield is near 5% and the deficit is about $2.1 trillion a year. High yields compete with stocks and raise every loan rate.',
 quick='The 10-year Treasury yield touched about 5.1% in early December 2026, up almost a full point since the end of 2025. Most of the rise reflects bets on more Fed hikes, but investors also want extra pay to hold long bonds while the government borrows about $2.1 trillion a year.',
 pro=['A 5% "risk-free" yield is a high bar for stocks: it lowers what investors will pay for future earnings, especially for growth companies whose profits are far off.',
  'The extra yield investors demand for holding long bonds (the term premium) rose to about 1.1 points at the end of September 2026, from about 0.6 at the end of 2025, before easing. Heavy borrowing keeps that risk alive: in August 2026, Treasury paid the most for 30-year money in about 25 years.',
  'Mortgage, car and corporate loan rates follow the 10-year, so high yields slow housing and capital spending, and add to the AI-funding and private-credit worries.'],
 nums=[['10-year yield, early Dec', '~5.1%'], ['Federal deficit, 12 months to Oct', '~$2.1 trillion'], ['Term premium, end of Sept', '~1.1 points']],
 out=[dict(t='Yields stay near 5% while the Fed finishes hiking', odds='Likely', fx='-', d='With two more hikes priced, the 2-year yield (about 4.75%) has little room to fall, and the 10-year stays around 4.8–5.1%. At that level a risk-free bond pays about as much as the S&P 500’s earnings yield, so stocks can rise only as fast as earnings grow. Expensive growth stocks and housing stay capped.'),
      dict(t='Yields drift toward 4.5% as growth slows', odds='Possible', fx='+', d='If payrolls keep shrinking and inflation cools, investors buy bonds ahead of an eventual pause and the 10-year falls back toward 4.5%. That lowers mortgage and corporate borrowing costs and lifts growth stocks, small caps, homebuilders and real estate. A falling yield on a weak jobs day would be the early sign.'),
      dict(t='A bond-market tantrum above 5.5%', odds='Less likely', fx='-', d='A weak Treasury auction, a bigger deficit or doubts about the Fed’s independence could push long-term yields up fast as investors demand more pay to hold long bonds. Stocks and bonds would fall together, as in 2022. Watch 30-year auction results and the February 2027 borrowing plan.')],
 tl=[['End of 2025', '10-year yield near 4.2%; term premium about 0.6 points'], ['August 14th, 2026', 'Costliest 30-year Treasury sale in about 25 years'], ['End of September 2026', 'Term premium peaks near 1.1 points'], ['October 2026', 'Deficit for the past 12 months reaches about $2.1 trillion'], ['December 2nd, 2026', '10-year closes near 5.1%, up almost a point since the end of 2025'], ['December 9th, 2026', 'Fed hike; 2-year near 4.75% prices more hikes'], ['Ahead: January 27th and March 17th, 2027', 'Fed decisions that set where short yields go'], ['Ahead: early February 2027', 'Treasury’s quarterly borrowing plan: how much long-term debt it will sell']],
 g=['^TNX'], tk=['TLT', 'XLRE', 'XHB'],
 links=[['Off The High', '#/off-the-high']],
 src=[['The 10-year’s climb to 5% (Trefis)', 'https://www.trefis.com/stock/spx/articles/630834/the-10-years-climb-to-5-is-mostly-a-fed-bet/2026-12-03'], ['Costliest 30-year sale since 2001 (Fortune)', 'https://fortune.com/2026/08/14/us-bond-sale-25-year-high/']]),

dict(id='private-credit', name='Private Credit Stress', sev=4, att=4, soon=1, trend='worse',
 since='2026-03', sinceTxt='Early 2026, when withdrawal requests at big private-credit funds jumped',
 next='2027-01-15', nextTxt='January 2027: next quarterly withdrawal windows at the big private-credit funds',
 short='Investors are trying to pull money out of private-credit funds faster than the funds allow, just as higher rates squeeze the companies that borrowed from them.',
 quick='Private credit is the roughly $1.8 trillion market of loans made by funds instead of banks, and much of AI and software growth was financed there. In 2026, investors asked for their money back far beyond the usual limits, and some funds capped withdrawals. Rising rates make the underlying loans harder to repay.',
 pro=['In the third quarter, investors asked to withdraw 39% of Blue Owl’s technology lending fund, 16.8% of its main credit fund, 14.7% of Apollo’s fund, 13.1% of Ares’ fund and 10% of Blackstone’s. Funds that allow about 5% a quarter had to limit payouts.',
  'The worry is twofold: loans to software companies that AI may disrupt, and loans to AI builders whose projects are now pausing. Most of these loans have floating rates, so every Fed hike raises the borrowers’ interest bills.',
  'Banks lend to these funds, so stress can travel. Bank stocks have been weak, and the gap between junk-bond and Treasury yields has widened to its widest of the current cycle in recent weeks.'],
 nums=[['Direct-lending market', '~$1.8 trillion'], ['Q3 withdrawal requests, Blue Owl tech fund', '39%'], ['Typical quarterly limit', '~5%']],
 out=[dict(t='A slow leak: withdrawal limits hold and defaults rise slowly', odds='Likely', fx='mixed', d='Funds keep paying out about 5% a quarter, investors wait in line, and loan losses creep up as borrowers pay higher floating rates after each Fed hike. Fund managers’ stocks (Blue Owl, Blackstone, Apollo, Ares, KKR) stay under pressure, but there is no forced selling of loans and no wider crisis. Watch the size of the next quarter’s withdrawal requests.'),
      dict(t='Defaults jump and banks pull back', odds='Possible', fx='-', d='If several software or AI borrowers fail at once, funds must mark loans down, more investors rush for the exit, and banks that lend to these funds cut their credit lines. Mid-size companies would find money scarce, which hurts hiring and growth. Banks, fund managers and indebted AI builders would fall, and junk-bond spreads would widen further.'),
      dict(t='Rate relief calms the market', odds='Less likely before mid-2027', fx='+', d='Most private loans pay a floating rate, so a Fed pause followed by cuts would quickly lower borrowers’ interest bills and slow the withdrawals. Managers’ stocks would rebound first. Current pricing puts this late in 2027 at the earliest.')],
 tl=[['March 2026', 'Withdrawals surge at big private-credit funds; managers start limiting payouts'], ['First half of 2026', 'Requests run well past the usual ~5% quarterly limits'], ['Q3 2026', 'Blue Owl again caps two funds; requests hit 39% at its tech fund'], ['December 9th, 2026', 'Another Fed hike raises borrowers’ floating-rate interest bills'], ['December 10th, 2026', 'Bank stocks slump in the sell-off'], ['Ahead: January 27th, 2027', 'Fed decision: a likely further hike adds to borrowers’ costs'], ['Ahead: Q1 2027', 'Next quarterly withdrawal windows and year-end loan marks']],
 g=['^TNX', '^RUT'], tk=['OWL', 'BX', 'APO', 'ARES', 'KKR', 'KRE'],
 links=[['Market Crashes', '#/crashes']],
 src=[['Blue Owl again caps two funds (Financial Advisor / Bloomberg)', 'https://www.fa-mag.com/news/blue-owl-again-caps-two-bdcs-after-withdrawal-requests-88687.html'], ['Private credit funds test liquidity limits (S&P Global)', 'https://www.spglobal.com/market-intelligence/en/news-insights/articles/2026/11/private-credit-funds-test-liquidity-limits-as-redemptions-surge-s-p-webinar-108416033']]),

dict(id='oracle-credit', name='AI Borrowers’ Credit Ratings (Oracle)', sev=3, att=4, soon=3, trend='worse',
 since='2025-10', sinceTxt='Autumn 2025, when Oracle’s borrowing for AI took off',
 next='2027-03-15', nextTxt='Each Oracle earnings report and any rating-agency review',
 short='Oracle has borrowed heavily to build AI data centers. If its credit rating falls to junk, many bond funds would have to sell, and AI borrowing gets dearer for everyone.',
 quick='Oracle sits one step above junk at S&P (BBB-) and is on negative outlook at Moody’s. It has about $118 billion of long-term debt plus $39 billion of lease obligations, and analysts expect negative free cash flow of $36–42 billion in its 2027 fiscal year. Insuring its debt now costs more than the extra yield on the average junk bond.',
 pro=['Much of Oracle’s spending supports a roughly $300 billion computing deal with OpenAI, so its credit is a bet on one customer’s ability to pay.',
  'A cut to junk would force funds that may only hold investment-grade bonds to sell, which would raise Oracle’s borrowing costs and reset what investors charge every AI borrower below the top tier.',
  'Watch its quarterly cash burn, any new bond deals, and the rating agencies.'],
 nums=[['S&P rating', 'BBB− (lowest investment grade)'], ['Long-term debt + leases', '~$157 billion'], ['Expected FY2027 free cash flow', '−$36 to −$42 billion']],
 out=[dict(t='A slow grind at BBB−', odds='Likely', fx='mixed', d='Oracle keeps its rating by slowing some spending, using partner and lease financing and pointing to its contract backlog. Its borrowing costs stay high and the stock keeps trading on OpenAI news and each quarter’s cash burn. No forced selling, but no relief either.'),
      dict(t='Cut to junk', odds='Possible', fx='-', d='If cash burn stays near $36–42 billion a year and OpenAI’s payments look shaky, S&P or Moody’s could cut Oracle below investment grade. Funds that may only own investment-grade bonds would have to sell, pushing Oracle’s borrowing costs up sharply, and lenders would charge more to every AI borrower below the top tier. Bad for Oracle, neoclouds and AI lenders.'),
      dict(t='Rescued by partners or asset sales', odds='Possible', fx='+', d='Selling stakes in data centers, bringing in partners to share costs, or a cash injection tied to OpenAI would ease the debt load. Oracle’s bonds and stock would rally and the wider AI credit market would breathe out.')],
 tl=[['October 2025', 'Debt-insurance costs start rising as Oracle borrows for AI'], ['December 2025', 'Capex plan raised to $50 billion; stock falls about 11% in a day'], ['July 9th, 2026', 'S&P cuts Oracle to BBB−, the lowest investment-grade rung'], ['September 2026', 'Moody’s affirms Baa2 with a negative outlook'], ['October 19th, 2026', 'Five-year default insurance near 300 basis points'], ['December 10th, 2026', 'Insuring Oracle’s debt costs more than the average junk-bond yield'], ['Ahead: next earnings', 'Results for the quarter that ended November 30th, 2026: watch cash burn and new debt'], ['Ahead: any time', 'Rating-agency reviews']],
 g=['^TNX'], tk=['ORCL', 'MSFT', 'NVDA'],
 links=[],
 src=[['Oracle’s default insurance hits high-yield levels (Wealth Professional)', 'https://www.wealthprofessional.ca/investments/equity-markets/oracles-default-insurance-hits-high-yield-levels-as-ai-debt-mounts/393817'], ['Oracle credit risk in the December 10th, 2026 sell-off (Yahoo Finance)', 'https://finance.yahoo.com/markets/live/stock-market-today-cpi-report-weighs-on-dow-nasdaq-sinks-with-jensen-huangs-congressional-hearing-in-focus-161819073.html']]),

dict(id='nvidia', name='Nvidia’s Leadership, Accounting And Export Probes', sev=4, att=5, soon=2, trend='worse',
 since='2026-11', sinceTxt='November 2026, when CEO Jensen Huang briefly resigned',
 next='2027-02-25', nextTxt='Filing of Nvidia’s delayed quarterly report; late February 2027: next earnings',
 short='The market’s most important AI company is dealing with a CEO scandal, a delayed financial report, an SEC accounting probe and questions about chip shipments to China.',
 quick='Jensen Huang resigned as Nvidia’s CEO in November 2026 after a code-of-conduct violation and was reinstated less than two weeks later. Nvidia has since delayed a quarterly filing, said its internal oversight broke down, is reviewing shipments of controlled chips in Taiwan, and faces a reported SEC probe of its accounting. Huang has testified to Congress three times.',
 pro=['Why it matters beyond one stock: Nvidia is one of the largest weights in the S&P 500 and the Nasdaq, and its orders drive suppliers from TSMC to memory makers.',
  'The delayed 10-Q now lists losing Huang as CEO as a risk factor. Nvidia says it may revise past financial reports. Any restatement or export-control penalty would hit confidence in the whole AI chain.',
  'Congress’ focus is on whether controlled AI chips reached China. Tighter export rules would also weigh on ASML, TSMC and other chip-equipment makers.'],
 nums=[['Congressional appearances', '3'], ['Delayed filing', 'Quarterly report (10-Q)'], ['Stock drop, December 10th, 2026', 'about 5% at one point']],
 out=[dict(t='The filing lands with only small fixes', odds='Possible', fx='+', d='If Nvidia files its delayed quarterly report with minor changes and the board closes its investigation, the biggest overhang on the AI trade lifts. Expect a relief rally in Nvidia and its suppliers (TSMC, Micron, Broadcom), helped by strong late-February 2027 earnings if orders hold up.'),
      dict(t='Restatement, fines or export penalties', odds='Possible', fx='-', d='A restatement of past results, an SEC case, or penalties over controlled chips reaching China would hurt trust in AI earnings broadly and could bring tighter export rules for the whole industry. Nvidia would fall, and chip-equipment makers that sell to China (ASML, Applied Materials, Lam) would follow.'),
      dict(t='Leadership change', odds='Less likely', fx='-', d='The board already reinstated Huang once. If it replaces him after all, expect a sharp short-term drop, since the company lists losing him as a risk. The long-term effect depends on the successor and on whether customers keep ordering.')],
 tl=[['Early 2026', 'Taiwan prosecutors charge people, including an Nvidia employee, over chips smuggled to China'], ['November 2026', 'Huang resigns after a code-of-conduct violation, then is reinstated less than two weeks later'], ['November 20th, 2026', 'Chip stocks fall 12–14% in the AI sell-off'], ['December 3rd, 2026', 'Huang testifies to the Senate Banking Committee'], ['December 4th, 2026', 'Nvidia delays its quarterly filing and reviews Taiwan shipments of controlled chips'], ['December 10th, 2026', 'Closed-door House Intelligence hearing; stock down about 5% at one point'], ['Ahead: date not set', 'The delayed quarterly report, and the board’s and the SEC’s findings'], ['Ahead: late February 2027', 'Next earnings report and 2027 outlook']],
 g=['^IXIC'], tk=['NVDA', 'TSM', 'SMCI', 'ASML', 'AMD'],
 links=[],
 src=[['Nvidia reveals management failures (AP via ADN)', 'https://www.adn.com/nation-world/2026/12/04/nvidia-reveals-management-failures-as-it-investigates-ceo-jensen-huang-shipments-in-taiwan/'], ['December 10th, 2026 hearing and filing (Yahoo Finance)', 'https://finance.yahoo.com/markets/live/stock-market-today-cpi-report-weighs-on-dow-nasdaq-sinks-with-jensen-huangs-congressional-hearing-in-focus-161819073.html']]),

dict(id='jobs', name='Jobs And Consumer Slowdown', sev=3, att=3, soon=1, trend='worse',
 since='2026-10', sinceTxt='Autumn 2026, as monthly job gains faded toward zero',
 next='2027-01-08', nextTxt='Early January 2027: December 2026 jobs report',
 short='The economy lost 6,000 jobs in November 2026 and earlier months were revised down. The Fed is raising rates into a cooling job market.',
 quick='November 2026 payrolls fell by 6,000 against expectations of an 86,000 gain, and September and October 2026 were revised down by 78,000 combined. Unemployment dipped to 4.0%, but only because people left the labor force. Wage growth is a modest 3.0% a year.',
 pro=['A shrinking job market hurts spending, which is about two-thirds of the economy. Retail, transport and delivery jobs fell in November 2026.',
  'The awkward mix is a cooling job market with sticky inflation: that is what makes "stagflation" a live word and limits how much the Fed can help.',
  'Watch weekly jobless claims and holiday sales. Two more weak reports would likely shift the Fed debate toward pausing.'],
 nums=[['November 2026 payrolls', '−6,000'], ['Unemployment rate', '4.0%'], ['Wage growth, year over year', '3.0%']],
 out=[dict(t='A slow slide that makes the Fed stop sooner', odds='Likely', fx='mixed', d='Monthly job changes hover around zero and unemployment drifts up from 4.0%. Retailers, restaurants and travel see weaker sales, but softer wages and falling bond yields push the Fed toward pausing after January 2027. Growth stocks and small caps can benefit from lower yields even as consumer stocks lag.'),
      dict(t='Hiring steadies', odds='Possible', fx='+', d='If the December 2026 report (early January 2027) shows gains back near the 2026 average of about 67,000 a month, recession fears fade and cyclical stocks (retail, travel, industrials) recover. The catch: the Fed would feel free to keep hiking in March 2027.'),
      dict(t='Recession', odds='Less likely', fx='-', d='Job losses deepen into the spring as high rates, the AI-spending slowdown and weaker consumers feed on each other. Earnings estimates for 2027 come down broadly; defensive sectors and Treasuries outperform, and the Fed would likely reverse to cuts later in 2027.')],
 tl=[['2026', 'Monthly job gains average about 67,000, well below 2024–2025'], ['September 2026', 'September 2026 revised down to just +3,000 jobs'], ['December 4th, 2026', 'November 2026 report: −6,000 jobs; earlier months cut by 78,000; unemployment 4.0%'], ['December 9th, 2026', 'The Fed hikes anyway, choosing to fight inflation first'], ['Ahead: December 2026', 'Holiday sales and weekly jobless claims'], ['Ahead: early January 2027', 'December 2026 jobs report'], ['Ahead: January 27th, 2027', 'Fed decision: weak jobs data is the main reason it could skip the expected hike']],
 g=['^RUT', '^TNX'], tk=['XRT', 'XLY', 'AMZN', 'WMT'],
 links=[['Calendar', '#/markets/calendar']],
 src=[['November 2026 jobs report (Stock Analysis)', 'https://stockanalysis.com/news/us-jobs-report-november-2026/']]),

dict(id='dollar', name='The Strong Dollar', sev=2, att=2, soon=2, trend='worse',
 since='2026-06', sinceTxt='2026, as U.S. rate hikes pulled money into dollars',
 next='2027-01-27', nextTxt='Each Fed and European Central Bank decision',
 short='The dollar is up more than 7% in 2026, to its highest since March 2025. That shrinks the overseas profits of big U.S. companies.',
 quick='A stronger dollar means every euro or yen a U.S. company earns abroad is worth fewer dollars. About 40% of S&P 500 sales come from outside the U.S., so a rising dollar trims reported earnings, and it pressures commodities and emerging markets.',
 pro=['The dollar rises with U.S. rate hikes because higher yields attract foreign money.',
  'Big multinationals in tech, consumer brands and industrials feel it most; domestic small caps much less.',
  'If other central banks tighten too (the European Central Bank meets on December 17th, 2026), the dollar could ease.'],
 nums=[['Dollar index, 2026', 'up more than 7%'], ['Level', 'highest since March 2025'], ['S&P 500 sales from abroad', 'about 40%']],
 out=[dict(t='The dollar peaks as the Fed nears the end of its hiking cycle', odds='Possible', fx='+', d='Betting markets (December 11th, 2026) give about a 75% chance of another quarter-point hike on January 27th, 2027 and about 60% for one more on March 17th, 2027, then a long pause near 4.5–4.75%; cuts are barely priced before 2028. Currency traders usually sell the dollar once the last hike is in sight, especially if Europe keeps hiking: the European Central Bank is expected to raise rates on December 17th, 2026 and possibly again by March 2027. A turn lower would lift the overseas earnings of big multinationals (Apple, Microsoft, Coca-Cola, Procter & Gamble, Caterpillar) and help gold and emerging markets.'),
      dict(t='The dollar keeps climbing', odds='Possible', fx='-', d='If U.S. inflation stays sticky and the Fed hikes in both January and March 2027 while other central banks stop, the gap in rates widens and the dollar keeps rising. Multinationals would cut their 2027 guidance in January–February 2027 earnings for currency alone, and commodity prices and emerging-market stocks would stay under pressure.'),
      dict(t='A flight to safety pushes it higher', odds='Less likely', fx='-', d='In a sharp global sell-off investors buy dollars and Treasuries for safety. That would add a currency hit on top of falling stock prices for U.S. exporters.')],
 tl=[['March 2025', 'The dollar’s previous high'], ['Autumn 2026', 'Markets start pricing Fed hikes instead of cuts; the dollar climbs'], ['December 9th, 2026', 'Fed hikes to 4.00–4.25% and signals about two more in 2027'], ['December 10th, 2026', 'Dollar index at its highest since March 2025, up more than 7% in 2026'], ['Ahead: December 17th, 2026', 'European Central Bank expected to hike (deposit rate to 2.75%)'], ['Ahead: January 27th, 2027', 'Fed: about a 75% chance of a hike, which would support the dollar'], ['Ahead: late Jan – February 2027', 'Multinationals report how much the dollar cut their sales'], ['Ahead: March 17th, 2027', 'Fed: about a 60% chance of one more hike; a pause after it would likely mark the dollar’s turn']],
 g=[], tk=['AAPL', 'MSFT', 'KO', 'PG', 'CAT'],
 links=[],
 src=[['European Central Bank expected to hike December 17th, 2026 (FXStreet / Reuters poll)', 'https://www.fxstreet.com/news/economists-unanimously-expect-ecb-rate-hike-next-week-reuters-poll-202612091403'], ['Odds for every Fed meeting (Tickerwise Fed Watch)', '#/fed-watch'], ['Dollar at its highest since March 2025 (Yahoo Finance)', 'https://finance.yahoo.com/markets/live/stock-market-today-cpi-report-weighs-on-dow-nasdaq-sinks-with-jensen-huangs-congressional-hearing-in-focus-161819073.html']]),

dict(id='tariffs', name='Tariffs And Chip Trade Rules', sev=2, att=2, soon=6, trend='steady',
 since='2025-04', sinceTxt='April 2025, when broad tariffs were announced',
 next='2027-06-23', nextTxt='June 23rd, 2027: U.S. tariffs on Chinese chips are set to start',
 short='The Supreme Court struck down the emergency tariffs in February 2026, but other tariffs replaced many of them, and new chip tariffs and export limits are coming.',
 quick='In February 2026 the Supreme Court ruled that the emergency-powers law could not be used for tariffs. The administration moved to other laws (Sections 122, 232 and 301), so many tariffs remain. Refunds of more than $175 billion are owed but slow. Next up: tariffs on Chinese semiconductors from June 23rd, 2027, and possibly tighter export limits on chip equipment.',
 pro=['Tariffs work like a tax on imports, so they add to inflation and squeeze the margins of companies that can’t pass costs on.',
  'For tech, the bigger question is chips: Section 232 investigations into semiconductors are open, and fears of tighter export rules on China hit ASML on December 11th, 2026.',
  'A threatened tax on U.S. companies building data centers abroad would add another cost to the AI build-out.'],
 nums=[['IEEPA tariffs collected before the ruling', '$175+ billion'], ['Chinese chip tariffs start', 'June 23rd, 2027'], ['Supreme Court ruling', 'February 20th, 2026']],
 out=[dict(t='Tariffs stay but stop growing', odds='Likely', fx='mixed', d='The rebuilt tariffs (steel, aluminum, autos, lumber and others under Section 232, plus Section 301 on China) stay in place and new country deals trim a few rates. Markets have mostly priced this in; the cost shows up as slightly higher inflation and thinner margins for importers and retailers, not as a shock.'),
      dict(t='New chip tariffs and tighter export limits', odds='Possible', fx='-', d='Tariffs on Chinese semiconductors are set to start on June 23rd, 2027, open Section 232 probes could add tariffs on chips and equipment, and the Nvidia case has raised pressure for tighter export rules on China. Chip-equipment makers that sell heavily to China (ASML, Applied Materials, Lam Research) and companies that build devices there (Apple) would take the hit.'),
      dict(t='Refunds paid out to importers', odds='Possible', fx='+', d='More than $175 billion was collected under the emergency tariffs the Supreme Court threw out. If refunds are paid in 2027, importers and retailers get a one-time cash boost to profits.')],
 tl=[['April 2025', 'Broad tariffs announced under emergency powers'], ['November 2025', 'U.S.–China arrangement trims some China tariffs; chip tariffs deferred to 2027'], ['February 20th, 2026', 'Supreme Court rules the emergency-powers law can’t be used for tariffs'], ['February 2026', 'A temporary tariff under Section 122 (10%, then 15%, for up to 150 days) bridges to new tariffs'], ['2026', 'Tariffs rebuilt under Sections 232 and 301; refund process starts slowly'], ['November 20th, 2026', 'President threatens a "tremendous tax" on companies building data centers abroad'], ['December 11th, 2026', 'ASML falls on fears of tighter chip export rules'], ['Ahead: June 23rd, 2027', 'Tariffs on Chinese semiconductors set to start (rate announced at least 30 days before)']],
 g=[], tk=['ASML', 'AMAT', 'LRCX', 'AAPL', 'TSM'],
 links=[],
 src=[['After the Supreme Court ruling, what next for tariffs (CFR)', 'https://www.cfr.org/articles/after-the-supreme-court-ruling-what-is-next-for-trumps-tariffs'], ['Supreme Court holds IEEPA does not authorize tariffs (DLA Piper)', 'https://www.dlapiper.com/en-de/insights/publications/2026/02/us-supreme-court-holds-ieepa-does-not-authorize-tariffs']]),

dict(id='ai-supply', name='A Flood Of New AI Shares', sev=2, att=3, soon=0, trend='steady',
 since='2026-11', sinceTxt='November 2026, with Anthropic’s stock-market debut',
 next='2026-12-15', nextTxt='December 15th, 2026: about 303 million Anthropic shares can be sold',
 short='Giant AI listings and share unlocks soak up investors’ money that would otherwise go into existing AI stocks.',
 quick='Anthropic went public in November 2026 and fell about 9% on its second day. On December 15th, 2026, about 303 million more shares, roughly 21% of the shares that trade, become free to sell. Other mega-listings, such as SpaceX, also compete for the same AI money.',
 pro=['When early holders can sell, prices often dip around the unlock date as supply jumps.',
  'Fund managers who buy the new names often sell older AI holdings to make room, which spreads the pressure.',
  'This is a short-term worry: once the unlocks pass, the supply effect fades.'],
 nums=[['Anthropic shares unlocking December 15th, 2026', '~303 million'], ['Share of tradable shares', '~21%']],
 out=[dict(t='The unlock is absorbed calmly', odds='Possible', fx='+', d='If early holders sell gradually, Anthropic dips around December 15th, 2026 and then steadies. Removing the overhang before year-end would help AI stocks into January 2027 earnings season.'),
      dict(t='Heavy selling around the unlock', odds='Possible', fx='-', d='About 21% of the tradable shares could hit the market at once in a weak tape. Funds that bought the listing may also sell older AI holdings to rebalance, adding to pressure on Nvidia, Microsoft and the other AI leaders for a few weeks.'),
      dict(t='More mega-listings in 2027', odds='Possible', fx='-', d='Further large AI listings and lock-up expiries in 2027 would keep absorbing the money that otherwise flows into existing AI stocks.')],
 tl=[['2026', 'SpaceX is now publicly traded, another giant competing for investors’ money'], ['November 2026', 'Anthropic goes public and falls about 9% on its second day'], ['November 20th, 2026', 'AI sell-off; the Nasdaq gives back its 2026 gain'], ['Ahead: December 15th, 2026', 'About 303 million Anthropic shares (~21% of tradable shares) can be sold'], ['Ahead: 2027', 'Further lock-up expiries and possible AI listings']],
 g=['^IXIC'], tk=['NVDA', 'MSFT', 'AMZN', 'GOOGL'],
 links=[],
 src=[['S&P 500 correction and Anthropic’s debut (Fortune)', 'https://fortune.com/2026/11/20/sp-500-correction-panic-selling-ai-selloff-nasdaq-2026-gains-bnp-paribas/'], ['Anthropic unlock (Yahoo Finance)', 'https://finance.yahoo.com/markets/live/stock-market-today-cpi-report-weighs-on-dow-nasdaq-sinks-with-jensen-huangs-congressional-hearing-in-focus-161819073.html']]),
]

# ---------- Review of January 1st, 2027 (news through the December 31st, 2026 close) ----------
# Each entry updates a worry in place: 'latest' goes first in the long read, 'tl' lines are added before the "Ahead" lines,
# 'src' lines are added. Earlier text stays unless replaced here.
R = {
 'ai-buildout': dict(trend='worse', next='2027-01-27', nextTxt='Late January 2027: 2027 spending plans from Microsoft, Alphabet, Amazon and Meta; late February 2027: Nvidia earnings',
   latest='Latest (January 1st, 2027): the money question got sharper in December. Nscale paused its West Virginia campus while it worked to close financing, amid reports that it struggled to get a credit backstop from Nvidia, and Nvidia’s own delayed quarterly report warned that its neocloud customers face financing delays. A fund that tracks neocloud stocks lost nearly 8% in the days after the news. The big four still report their 2027 budgets in late January.',
   tl=[['December 9th–12th, 2026', 'Nscale pauses its West Virginia campus to close financing; neocloud stocks fall about 8%']],
   src=[['Nscale’s data center stall (Fortune, December 12th, 2026)', 'https://fortune.com/2026/12/12/nscale-data-center-stall-nvidia-financing-ai-boom-outlook/']]),
 'dc-politics': dict(trend='worse',
   latest='Latest (January 1st, 2027): New York signed its Responsible Data Center Development Act on December 23rd, 2026, keeping its pause on large new data centers through 2027 at a 36-megawatt threshold and ending tax breaks for big sites. Local pauses kept coming: Denton, Texas adopted a 90-day moratorium on December 1st and Petersburg, Alaska a nine-month one on December 14th. New state sessions open in January.',
   nums=[['New York’s pause on large data centers', 'through 2027 (36 MW and up)'], ['New local moratoriums in December', 'Texas, Georgia, Connecticut, Alaska and more'], ['State sessions open', 'January 2027']],
   tl=[['December 23rd, 2026', 'New York signs a law extending its pause on large data centers through 2027']],
   src=[['Hochul signs compromise data center moratorium (December 23rd, 2026)', 'https://tldrdailynews.com/news/nation/politics/hochul-signs-compromise-data-center-moratorium-setting-2027-deadline-wi5px7o3nl'], ['Petersburg adopts data center moratorium (KTOO, December 28th, 2026)', 'https://www.ktoo.org/2026/12/28/petersburg-borough-assembly-adopts-data-center-moratorium/']]),
 'fed-hikes': dict(trend='worse',
   latest='Latest (January 1st, 2027): markets now see about an 85% chance of another quarter-point hike on January 27th, 2027, Inflation is still well above the Fed’s 2% goal, and the minutes of the December meeting showed officials still worried about prices.',
   nums=[['Fed funds target', '4.00–4.25%'], ['Odds of a hike on January 27th, 2027', 'about 85%'], ['Fed decisions in 2026', 'hikes in September and December']],
   src=[['Markets see another Fed hike coming in January 2027 (Forbes, December 23rd, 2026)', 'https://www.forbes.com/sites/simonmoore/2026/12/23/markets-expect-fed-to-hike-again-on-jan-28/'], ['Fed officials signal readiness to hike, traders see 85% (January 1st, 2027)', 'https://time.news/fed-officials-signal-readiness-hike-rates-traders-project-85/']]),
 'yields-debt': dict(trend='worse', att=4,
   latest='Latest (January 1st, 2027): the 10-year Treasury yield jumped about 15 basis points on the last day of 2026 to 5.21%, its first year-end close above 5% since 2001, as oil surged on Iran news. It rose about 35 basis points from mid-December. The 30-year ended near 5.58%.',
   nums=[['10-year yield, December 31st, 2026', '5.21%'], ['Rise since mid-December', 'about 0.35 points'], ['30-year yield', 'about 5.58%']],
   tl=[['December 31st, 2026', 'The 10-year yield ends the year at 5.21%, the first year-end close above 5% since 2001']],
   src=[['10-year yield jumps to 5.2% to end 2026 (CNBC, December 31st, 2026)', 'https://www.cnbc.com/2026/12/31/treasury-yields-iran-war.html'], ['Long-term Treasury yields spike (Wolf Street, December 31st, 2026)', 'https://wolfstreet.com/2026/12/31/long-term-treasury-yields-spike-20-year-treasury-yield-to-5-62-10-year-to-5-21-it-started-two-weeks-ago/']]),
 'private-credit': dict(trend='steady',
   latest='Latest (January 1st, 2027): the rush to pull money out eased. At four big funds run by Apollo, Blackstone, HPS and Cliffwater, new withdrawal requests fell about 10% in the fourth quarter after a 63% drop in the third, and requests at Apollo’s biggest fund fell to 13.3% of its shares. But the loans themselves look weaker: restructured private loans more than doubled in the third quarter and expected recoveries slipped to about 51%.',
   nums=[['Direct-lending market', '~$1.8 trillion'], ['New withdrawal requests, Q4 (4 big funds)', 'down about 10%'], ['Expected recovery on restructured loans', 'about 51%']],
   src=[['Private credit roundup: redemptions ease, loan stress rises (Reuters, December 24th, 2026)', 'https://kfgo.com/2026/12/24/private-credit-roundup-as-2026-closes-redemptions-ease-and-loan-stress-rises/']]),
 'oracle-credit': dict(trend='steady', next='2027-03-15', nextTxt='Mid-March 2027: Oracle’s next earnings; any rating-agency review',
   latest='Latest (January 1st, 2027): Oracle reported on December 14th, 2026: revenue up 38% to $22.1 billion, but free cash flow of about minus $24.4 billion in the quarter as it built faster. It says it is now fully funded for its fiscal 2027 to 2030 building plan, not counting refinancing, and expects free cash flow to turn positive in the second half of fiscal 2028. Days earlier the cost of insuring its debt had passed what typical junk bonds pay. S&P still rates it BBB−, the lowest investment grade, and Moody’s keeps a negative outlook.',
   tl=[['December 14th, 2026', 'Oracle: revenue up 38%, quarter cash burn about $24 billion, 2027–2030 build-out fully funded']],
   src=[['Oracle Q2 fiscal 2027 results (Oracle, December 14th, 2026)', 'https://www.oracle.com/sg/news/announcement/q2fy27-earnings-release-2026-12-14/'], ['Oracle results release (PR Newswire via YCharts)', 'https://ycharts.com/news/story/PRN-SF19402-20261214']]),
 'nvidia': dict(trend='worse',
   latest='Latest (January 1st, 2027): Nvidia filed its delayed quarterly report, which lists investigations by the SEC, the Justice and Commerce departments and several states, and new shareholder lawsuits. Lawmakers have asked for more inquiries into how the chief executive returned, and a law that bans sales of its most advanced chips to China takes effect on January 1st, 2027.',
   nums=[['Investigations named in its filing', 'SEC, Justice, Commerce and states'], ['New law on China chip sales', 'from January 1st, 2027'], ['Next earnings', 'late February 2027']],
   tl=[['December 21st–22nd, 2026', 'Congress passes the chip export bill; chip stocks fall']],
   src=[['Nvidia quarterly report (SEC filing)', 'https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000101/nvda-20261025.htm'], ['Scrutiny of Huang’s return deepens (CNBC, December 11th, 2026)', 'https://www.cnbc.com/2026/12/11/nvidia-10-q-jensen-huang-reinstatement-trump-sec.html']]),
 'jobs': dict(trend='steady', next='2027-01-08', nextTxt='January 8th, 2027: December 2026 jobs report',
   latest='Latest (January 1st, 2027): the picture is slow hiring, not layoffs. Weekly jobless claims were just 181,000 in the week to December 19th, 2026 and consumer spending picked up in November, but fewer people say jobs are plentiful. The December jobs report on January 8th, 2027 is the last one before the Fed decides.',
   src=[['Weekly economic outlook (U.S. Bank, December 23rd, 2026)', 'https://www.usbank.com/content/dam/usbank/en/documents/pdfs/corporate-and-commercial-banking/econ-weekly-pdf-12-23-26.pdf'], ['December jobs report date (January 8th, 2027)', 'https://www.regardsofwallstreet.com/news/december-jobs-report-2026-january-8-date-forecast']]),
 'dollar': dict(trend='worse',
   latest='Latest (January 1st, 2027): the dollar index closed 2026 at about 107.45, its highest since February 2025 and up about 9% for the year, helped by the Fed’s hawkish minutes. That cuts the value of sales U.S. companies make abroad.',
   nums=[['Dollar index, December 31st, 2026', 'about 107.45'], ['Change in 2026', 'up about 9%'], ['S&P 500 sales from abroad', 'about 40%']],
   src=[['US Dollar Index close, December 31st, 2026', 'https://portfolio-terminal.com/markets/us-dollar-index'], ['Dollar hits 22-month high to close out 2026 (FinScans)', 'https://finscans.com/news/2026/12/31/us-dollar-index-hits-22-month-high-above-10720-to-close-out']]),
 'tariffs': dict(trend='worse', sev=3, next='2027-06-23', nextTxt='January 1st, 2027: the chip export law takes effect; June 23rd, 2027: U.S. tariffs on Chinese chips are set to start',
   latest='Latest (January 1st, 2027): the Export Controls Modernization Act of 2026 passed both chambers without opposition in December and becomes law on January 1st, 2027 without the President’s signature. It bans licenses for the most advanced AI chips, such as Nvidia’s Blackwell, to China and puts stricter licensing on others, such as the H200.',
   nums=[['Export law vote in the House', '331–0'], ['Takes effect', 'January 1st, 2027'], ['Chinese chip tariffs start', 'June 23rd, 2027']],
   tl=[['December 21st, 2026', 'The House passes the chip export bill 331–0 after the Senate'], ['January 1st, 2027', 'The bill becomes law without the President’s signature']],
   src=[['Congress unanimously passes bill to restrict AI chip sales to China (Law Commentary)', 'https://www.lawcommentary.com/articles/congress-unanimously-passes-bill-to-restrict-ai-chip-sales-to-china'], ['Congress passes bill that tightens chip export controls (Manufacturing Dive)', 'https://www.manufacturingdive.com/news/congress-passes-bill-tightens-chip-export-controls-china-nvidia/886565/']]),
 'ai-supply': dict(trend='steady', next='2027-01-05', nextTxt='January 5th, 2027: the next Anthropic release; January 19th and February 2nd, 2027: more releases',
   latest='Latest (January 1st, 2027): the December 15th, 2026 unlock of up to 303 million Anthropic shares passed without a crash: the stock dipped about 4% before it, then steadied, and it joined the Nasdaq-100 on December 21st. More releases come on January 5th, January 19th and February 2nd, 2027, and a much larger one after its first yearly results.',
   nums=[['Shares unlocked December 15th, 2026', 'up to 303 million'], ['Next releases', 'January 5th, January 19th, February 2nd, 2027'], ['After first yearly results', 'about 1.7 billion']],
   tl=[['December 15th, 2026', 'Up to 303 million Anthropic shares become sellable; the stock steadies'], ['December 21st, 2026', 'Anthropic joins the Nasdaq-100']],
   src=[['Anthropic lock-up schedule (Highwire)', 'https://www.highwire.news/insights/anthropic-lockup-schedule'], ['Anthropic lock-up expiration, December 15th (FinanceFeeds)', 'https://financefeeds.com/anthropic-lock-up-expiration-303-million-shares-december-15/']]),
}
for w in W:
    r = R.get(w['id'])
    if not r: continue
    r = dict(r); lat = r.pop('latest', None); tl = r.pop('tl', []); src = r.pop('src', [])
    w.update(r)
    if w['id'] == 'ai-supply':
        w['tl'] = [x for x in w['tl'] if not x[0].startswith('Ahead: December 15th')]
    if lat: w['pro'] = [lat] + [x for x in w['pro'] if not x.startswith('Latest (')]
    if tl:
        k = next((i for i, x in enumerate(w['tl']) if x[0].startswith('Ahead')), len(w['tl']))
        w['tl'] = w['tl'][:k] + tl + w['tl'][k:]
    w['src'] = src + [x for x in w['src'] if x not in src]

W.append(dict(id='iran-oil', name='War With Iran And Oil Prices', sev=4, att=5, soon=0, trend='worse',
 since='2026-03', sinceTxt='Spring 2026, when fighting with Iran pushed oil above $100 a barrel',
 next='2027-01-04', nextTxt='Any day: a White House decision on new strikes on Iran',
 short='A long conflict with Iran and attacks on tankers near the Strait of Hormuz keep oil expensive. New U.S. strikes would push oil, inflation and interest rates higher.',
 quick='About a fifth of the world’s oil moves through the Strait of Hormuz. Each flare-up with Iran lifts oil, which feeds straight into inflation, and higher inflation means more Fed hikes and higher bond yields, the two things already weighing on stocks.',
 pro=['On December 31st, 2026, The New York Times reported that the White House was weighing a new round of major strikes on Iran. Brent crude jumped 7% to $90.33 a barrel, giving oil its biggest yearly gain in five years, and the President told Axios that no decision had been made. Efforts to end the 10-month conflict have stalled.',
  'The same day, Iranian state media said seven tankers caught fire after hitting mines in the Strait of Hormuz. The 10-year Treasury yield rose about 15 basis points to 5.21% and the S&P 500 fell 0.9%, ending 2026 with four losing days in a row.',
  'Oil is the channel to watch. Airlines, shippers and other big fuel users lose when oil rises; energy producers gain. For the wider market, the bigger danger is that pricier oil keeps inflation high and gives the Fed more reason to keep raising rates.'],
 nums=[['Brent crude, December 31st, 2026', '$90.33 (+7% that day)'], ['10-year yield, same day', '5.21%'], ['S&P 500 in 2026', 'up about 6.1%']],
 out=[dict(t='A tense stalemate keeps oil near $80 to $90', odds='Likely', fx='mixed', d='No big new strikes, but no deal either. Oil stays high enough to keep inflation sticky. Winners: energy producers. Losers: airlines and heavy fuel users. What to watch: tanker attacks and the weekly oil price.'),
      dict(t='New strikes send oil above $100', odds='Possible', fx='-', d='A new round of strikes or wider attacks on shipping pushes oil back above $100, as in March 2026. Inflation fears rise, bond yields climb and stocks fall, led by growth and fuel-heavy companies. What to watch: a White House decision and any closure of shipping lanes.'),
      dict(t='Talks restart and oil eases', odds='Possible', fx='+', d='Diplomacy resumes and oil drops back toward $70. That would cool inflation, help the Fed stop sooner and lift most stocks outside energy. What to watch: any announcement of talks.')],
 tl=[['March 23rd, 2026', 'Oil tops $100 as Iran attacks, then falls when strikes are put off after talks'], ['December 31st, 2026', 'Report that new U.S. strikes are being weighed; Brent jumps 7% to $90.33'], ['Ahead: any day', 'A White House decision on new strikes']],
 g=['^TNX', '^VIX'], tk=['XOM', 'CVX', 'OXY', 'DAL', 'UAL'], links=[['Market Crashes', '#/crashes']],
 src=[['Oil posts biggest annual gain in 5 years as Trump weighs renewed Iran strikes (CNBC, December 31st, 2026)', 'https://www.cnbc.com/2026/12/31/oil-price-trump-iran-war-2026.html'], ['Stocks end 2026 on 4-day losing streak (CNBC, December 31st, 2026)', 'https://www.cnbc.com/2026/12/30/stock-market-today-live-updates.html'], ['Before the bell, December 31st, 2026 (The Company Chronicle)', 'https://thecompanychronicle.com/story/before-the-bell-december-31-2026']]))

# ---------- Weekly review of January 1st, 2027, second pass (New Year's Day; U.S. markets closed, they reopen January 4th, 2027) ----------
# Only the Iran worry moved overnight; the others have no news since the December 31st, 2026 close and stay as above.
R2 = {
 'iran-oil': dict(trend='worse', next='2027-01-04', nextTxt='January 4th, 2027: first trading day of 2027 and the market’s first chance to react; any day: a White House decision on new strikes',
   latest='Latest (January 1st, 2027): unexplained explosions were reported overnight near Bandar Abbas, Qeshm Island and Isfahan. Both Iran and the U.S. military denied any strikes, and the local governor reported no damage. The President said "nothing imminent, but Iran is misbehaving," and Iran said two more tankers hit mines in the Strait of Hormuz. Brent ended 2026 up about 48%, its biggest yearly gain since 2021, while a U.S. naval blockade keeps Iran’s oil exports shut.',
   nums=[['Brent crude, December 31st, 2026', '$90.33 (+7% that day)'], ['Brent in 2026', 'up about 48%'], ['10-year yield, December 31st, 2026', '5.21%']],
   tl=[['January 1st, 2027', 'Unexplained blasts reported in southern and central Iran; both sides deny strikes; Iran reports two more tankers hit by mines'], ['Ahead: January 4th, 2027', 'U.S. markets reopen after the New Year holiday']],
   src=[['Mystery explosions rock Iran on New Year’s night (Euronews, January 1st, 2027)', 'https://www.euronews.com/2027/01/01/mystery-explosions-rock-iran-on-new-years-night-as-trump-accuses-tehran-of-misbehaving'], ['Brent posts biggest annual gain in five years (The National, January 1st, 2027)', 'https://www.thenationalnews.com/business/energy/2027/01/01/brent-posts-biggest-annual-gain-in-five-years-as-iran-looms-over-2027/']]),
}
for w in W:
    r = R2.get(w['id'])
    if not r: continue
    r = dict(r); lat = r.pop('latest', None); tl = r.pop('tl', []); src = r.pop('src', [])
    w.update(r)
    if lat: w['pro'] = [lat] + [x for x in w['pro'] if not x.startswith('Latest (')]
    if tl:
        k = next((i for i, x in enumerate(w['tl']) if x[0].startswith('Ahead')), len(w['tl']))
        w['tl'] = w['tl'][:k] + [x for x in tl if not x[0].startswith('Ahead')] + w['tl'][k:] + [x for x in tl if x[0].startswith('Ahead')]
    w['src'] = src + [x for x in w['src'] if x not in src]

# ---------- "See Who Wins" buttons (Zev, January 2nd, 2027): the sliders each outcome moves on #/market-worries/believe (site/app124.js) ----------
# Sliders: rates, eco, ai, oil, china, tar, wr; from -3 (falling / weakening / slowing / cooling down a lot) to 3. Keyed by worry id + outcome title:
# when a weekly review rewrites or adds an outcome, add its line here, or that outcome simply has no button. Nothing fits = leave it out.
WHO = {
  ('ai-buildout', 'Big Tech keeps spending while the small builders consolidate'): 'ai:1',
  ('ai-buildout', 'The funding squeeze spreads to the big buyers'): 'ai:-3,eco:-1',
  ('ai-buildout', 'Rates ease and the money flows again'): 'ai:3,rates:-2',
  ('dc-politics', 'Projects move to friendlier states and cost more'): 'ai:-1',
  ('dc-politics', 'Moratoriums spread to more big states in 2027 sessions'): 'ai:-2',
  ('dc-politics', 'Power-price deals calm the backlash'): 'ai:2',
  ('fed-hikes', 'Two more hikes, then a long pause (what the market expects)'): 'rates:2',
  ('fed-hikes', 'Inflation cools and the Fed stops after one more hike'): 'rates:-2',
  ('fed-hikes', 'Stagflation scare: hikes while jobs fall'): 'rates:3,eco:-2',
  ('yields-debt', 'Yields stay near 5% while the Fed finishes hiking'): 'rates:1',
  ('yields-debt', 'Yields drift toward 4.5% as growth slows'): 'rates:-1,eco:-1',
  ('yields-debt', 'A bond-market tantrum above 5.5%'): 'rates:3',
  ('private-credit', 'A slow leak: withdrawal limits hold and defaults rise slowly'): 'eco:-1',
  ('private-credit', 'Defaults jump and banks pull back'): 'eco:-3,ai:-1',
  ('private-credit', 'Rate relief calms the market'): 'rates:-2',
  ('oracle-credit', 'A slow grind at BBB−'): 'ai:-1',
  ('oracle-credit', 'Cut to junk'): 'ai:-2',
  ('oracle-credit', 'Rescued by partners or asset sales'): 'ai:1',
  ('nvidia', 'The filing lands with only small fixes'): 'ai:1',
  ('nvidia', 'Restatement, fines or export penalties'): 'ai:-2,china:1',
  ('nvidia', 'Leadership change'): 'ai:-1',
  ('jobs', 'A slow slide that makes the Fed stop sooner'): 'eco:-1,rates:-1',
  ('jobs', 'Hiring steadies'): 'eco:1',
  ('jobs', 'Recession'): 'eco:-3,rates:-1',
  ('dollar', 'The dollar peaks as the Fed nears the end of its hiking cycle'): 'rates:-1',
  ('dollar', 'A flight to safety pushes it higher'): 'eco:-1,wr:1',
  ('tariffs', 'Tariffs stay but stop growing'): 'tar:1',
  ('tariffs', 'New chip tariffs and tighter export limits'): 'tar:3,china:2',
  ('tariffs', 'Refunds paid out to importers'): 'tar:-2',
  ('iran-oil', 'A tense stalemate keeps oil near $80 to $90'): 'oil:1,wr:1',
  ('iran-oil', 'New strikes send oil above $100'): 'oil:3,wr:3,rates:1',
  ('iran-oil', 'Talks restart and oil eases'): 'oil:-2,wr:-2',
}
for w in W:
    for o in w['out']:
        x = WHO.get((w['id'], o['t']))
        if x: o['who'] = x
        else: o.pop('who', None)
_miss = [(w['id'], o['t']) for w in W for o in w['out'] if 'who' not in o]
print('outcomes without a See Who Wins button:', _miss)

# Never name a data vendor or competitor on the site (Zev, December 31st, 2026): links to these are left out of the source lists
NO = ['finance.yahoo.com', 'morningstar.com', 'stockanalysis.com', 'trefis.com']
for w in W: w['src'] = [x for x in w['src'] if not any(n in x[1] for n in NO)]

out = dict(reviewed='2027-01-01', next_review='2027-01-08', W=W)
p = os.path.join(os.path.dirname(__file__), '..', 'worries.json')
json.dump(out, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(W), 'worries', os.path.getsize(p), 'bytes')
