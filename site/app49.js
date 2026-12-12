/* Tickerwise app49 (Dec 12, 2026): Glossary (#/glossary, #/glossary/<term-id>), linked from the footer.
   Zev: a real glossary. Pick terms that appear in SEVERAL competitors' glossaries (not ones unique to one site), and write every
   explanation in our own words, nothing copied. Term list = terms found in at least 2 of the TipRanks, Motley Fool and MarketBeat
   glossaries (checked Dec 12, 2026), all standard market vocabulary. Every definition below is original Tickerwise writing.
   Each entry: [name, category, definition, example (optional), [link, label] (optional, a Tickerwise page)]. */
(function () {
if (window.TWP49) return; window.TWP49 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const ROUTES = ['glossary'];
const G = [
 ['After-Hours Trading', 'Trading', 'Buying and selling that happens after the regular session closes at 4:00 PM New York time, usually until 8:00 PM. Fewer people trade then, so prices can jump more and the gap between buy and sell prices is often wider.', 'A company reports earnings at 4:05 PM and its shares move 8% before the next morning.'],
 ['Alpha', 'Risk', 'How much better or worse an investment did than the benchmark it is measured against, after allowing for the risk it took. Positive alpha means the manager or stock added value beyond simply riding the market.', 'A fund returns 12% in a year when its benchmark returns 9%: roughly 3 points of alpha, before adjusting for risk.'],
 ['Analyst Rating', 'Analysts', 'A Wall Street analyst’s published opinion on a stock, usually Buy, Hold or Sell (some firms say Outperform, Neutral or Underperform). It reflects that analyst’s view over the next year or so, not a guarantee.', null, ['#/stock/AMD', 'See analyst views on a stock page']],
 ['Arbitrage', 'Trading', 'Profiting from a price difference for the same thing in two places at once, by buying where it is cheaper and selling where it is dearer. True arbitrage opportunities are rare and disappear quickly because traders rush to close them.'],
 ['Asset', 'Basics', 'Anything a person or company owns that has value: cash, stocks, buildings, equipment, patents. On a company’s balance sheet, assets are what the business has to work with.'],
 ['Asset Allocation', 'Basics', 'How you split your money between kinds of investments, such as stocks, bonds and cash. It usually matters more for your long-term results and swings than which single stocks you pick.', 'A 70/30 portfolio keeps about 70% in stocks and 30% in bonds.'],
 ['Balance Sheet', 'Financials', 'A snapshot of what a company owns (assets), what it owes (liabilities) and what is left for shareholders (equity) on a given date. Assets always equal liabilities plus equity.'],
 ['Basis Point', 'Rates', 'One hundredth of a percentage point (0.01%). It is used to describe small moves in interest rates and fees without confusion.', 'If the Fed raises rates from 4.25% to 4.50%, that is a 25 basis point hike.', ['#/fed-watch', 'Fed Watch']],
 ['Bear Market', 'Basics', 'A long, broad decline in which a major index falls 20% or more from its peak. Bear markets usually come with fear and bad economic news, and they have always ended eventually.', null, ['#/crashes', 'Every crash since 1950']],
 ['Beta', 'Risk', 'A measure of how much a stock tends to move compared with the overall market. A beta of 1 moves with the market, above 1 swings more, below 1 swings less.', 'A stock with a beta of 1.5 has tended to rise about 15% when the market rises 10%, and fall about 15% when it falls 10%.'],
 ['Bid-Ask Spread', 'Trading', 'The gap between the highest price a buyer will pay (the bid) and the lowest price a seller will accept (the ask). A narrow spread means a stock is easy to trade; a wide one means you lose more just by buying and selling.'],
 ['Black Swan', 'Risk', 'A rare, hard-to-predict event with a huge impact on markets, which people later explain as if it were obvious. Pandemics and sudden financial collapses are classic examples.'],
 ['Blockchain', 'Crypto', 'A shared digital record of transactions copied across many computers, where each new block of entries is linked to the last so past records are very hard to change. It is the technology behind most cryptocurrencies.'],
 ['Bollinger Bands', 'Technical', 'Two lines drawn above and below a moving average, set by how much the price has recently varied. Prices near the upper band are stretched high relative to recent history; near the lower band, stretched low.'],
 ['Bond', 'Rates', 'A loan you make to a government or company. In return it pays you interest on a schedule and repays the full amount on a set date. Bond prices fall when interest rates rise, and rise when rates fall.'],
 ['Book Value', 'Valuation', 'What would be left for shareholders if a company sold all its assets at their accounting value and paid off all its debts. Book value per share divides that by the number of shares.'],
 ['Bull Market', 'Basics', 'A long period of rising prices, often defined as a 20% climb from a recent low. Bull markets usually come with economic growth, rising profits and growing optimism.'],
 ['Buyback', 'Corporate', 'When a company uses its cash to buy its own shares on the market. Fewer shares remain, so each one owns a slightly bigger slice of the profits.', 'A company with 100 million shares buys back 5 million: each remaining share now owns about 5% more of the business.'],
 ['Buy-Side Analyst', 'Analysts', 'A researcher who works for a fund or money manager and studies investments for that firm’s own portfolios. Their work is usually private, unlike sell-side research.'],
 ['Call Option', 'Options', 'A contract that gives the buyer the right, but not the duty, to buy a stock at a set price before a set date. Buyers profit if the stock rises well above that price; the most they can lose is what they paid for the option.'],
 ['Candlestick Chart', 'Technical', 'A price chart where each period is drawn as a box with thin lines above and below. The box shows where the price opened and closed; its color shows whether it rose or fell; the lines show the high and low.'],
 ['Capital Gain', 'Basics', 'The profit you make when you sell an investment for more than you paid. It is only “realized” (and usually taxed) when you sell; until then it is a gain on paper.'],
 ['Certificate Of Deposit (CD)', 'Rates', 'A savings product from a bank that pays a fixed interest rate if you leave your money in for a set time, such as 1 year. Taking it out early usually costs a penalty.'],
 ['Circuit Breaker', 'Trading', 'An automatic pause in trading when the market or a single stock falls too far, too fast. It gives everyone a moment to catch their breath and stops panic from feeding on itself.'],
 ['Closed-End Fund', 'Funds', 'A fund that raises money once and then trades on an exchange like a stock. Because its share count is fixed, its price can sit above or below the value of what it owns.'],
 ['Compound Annual Growth Rate (CAGR)', 'Basics', 'The steady yearly growth rate that would turn a starting value into an ending value over several years. It smooths out the ups and downs so different investments can be compared fairly.', 'Growing from $100 to $200 over 5 years is a CAGR of about 14.9%.'],
 ['Consumer Price Index (CPI)', 'Economy', 'A government measure of how much a typical basket of everyday goods and services costs, tracked month by month. Its change over a year is the most quoted measure of inflation.', null, ['#/fed-watch', 'Inflation on Fed Watch']],
 ['Correction', 'Basics', 'A drop of 10% to 20% from a recent high. Corrections are common, happening about every couple of years, and most do not turn into bear markets.', null, ['#/off-the-high', 'How far the indexes are from their highs']],
 ['Cost Basis', 'Basics', 'What you originally paid for an investment, including fees. Your gain or loss when you sell is the sale price minus your cost basis.'],
 ['Cost Of Goods Sold (COGS)', 'Financials', 'The direct cost of making the products a company sells: materials, factory labor and shipping to stores. Revenue minus COGS gives gross profit.'],
 ['Cryptocurrency', 'Crypto', 'Digital money that runs on a blockchain rather than through a bank or government. Prices can be extremely volatile, and protections are thinner than for stocks.'],
 ['Current Ratio', 'Financials', 'Current assets divided by current liabilities: whether a company has enough short-term resources to pay the bills due within a year. Above 1 means more coming in than going out.'],
 ['Cyclical Stock', 'Basics', 'A company whose profits rise and fall with the economy, such as automakers, airlines and builders. They tend to do well in booms and struggle in recessions.'],
 ['Day Trading', 'Trading', 'Buying and selling within the same day, closing every position before the market closes. It is fast, stressful and, for most people who try it, unprofitable over time.'],
 ['Dead Cat Bounce', 'Technical', 'A short rebound after a steep fall that fades and gives way to more losses. The name is a dark joke: even a dead cat bounces if it falls far enough.'],
 ['Debt-To-Equity Ratio', 'Financials', 'Total debt divided by shareholders’ equity: how much a company leans on borrowing compared with its owners’ money. Higher means more risk if business slows or rates rise.'],
 ['Depreciation', 'Financials', 'Spreading the cost of a long-lasting asset, such as a machine or building, over the years it is used. It lowers reported profit each year even though no cash leaves the company at that moment.'],
 ['Derivative', 'Options', 'A contract whose value comes from something else, such as a stock, an index, a currency or a commodity. Options and futures are the most common examples.'],
 ['Diluted EPS', 'Earnings', 'Earnings per share calculated as if every option, warrant and convertible security had already turned into stock. It is the more conservative version of EPS.'],
 ['Discount Rate', 'Valuation', 'The yearly rate used to turn future money into today’s money when valuing an investment. A higher rate makes future cash worth less today. (The Fed also uses the term for what it charges banks.)'],
 ['Diversification', 'Basics', 'Spreading money across many different investments so one bad outcome can’t sink you. It is the closest thing investing has to a free lunch.'],
 ['Dividend', 'Dividends', 'A slice of profits a company pays to its shareholders, usually in cash every quarter. Not every company pays one; many growing companies reinvest instead.'],
 ['Dividend Payout Ratio', 'Dividends', 'The share of a company’s profit paid out as dividends. A very high ratio can mean the dividend has little room to grow, or could be cut if profits fall.'],
 ['Dividend Reinvestment Plan (DRIP)', 'Dividends', 'A setup that automatically uses your dividends to buy more shares instead of paying you cash. Over many years it can add a lot to your returns through compounding.'],
 ['Dividend Yield', 'Dividends', 'The yearly dividend divided by the share price, shown as a percentage. It tells you how much income a stock pays for each dollar you invest today.', 'A $100 stock paying $3 a year in dividends yields 3%.'],
 ['Dollar-Cost Averaging', 'Basics', 'Investing the same amount on a regular schedule, whatever the price. You automatically buy more shares when prices are low and fewer when they are high, and you skip the guesswork of timing.'],
 ['Dow Jones Industrial Average', 'Markets', 'An index of 30 large, well-known U.S. companies, first published in 1896. Unlike most indexes it is weighted by share price, not company size.', null, ['#/off-the-high', 'The Dow on Off The High']],
 ['Earnings Call', 'Earnings', 'A conference call, usually right after a company reports results, where executives walk through the numbers and answer analysts’ questions. The tone of the answers often moves the stock as much as the numbers.'],
 ['Earnings Per Share (EPS)', 'Earnings', 'A company’s profit divided by its number of shares: how much the business earned for each share you own. It is the “E” in the P/E ratio.', 'A company earns $1 billion with 500 million shares: EPS is $2.'],
 ['Earnings Season', 'Earnings', 'The few weeks after each quarter ends when most public companies report results. It is usually the busiest, most volatile stretch of the market calendar.', null, ['#/predict', 'Play the Earnings Prediction Game']],
 ['EBITDA', 'Financials', 'Earnings before interest, taxes, depreciation and amortization: a rough measure of profit from the core business before financing and accounting choices. Useful for comparison, but it ignores real costs like equipment.'],
 ['Enterprise Value', 'Valuation', 'What it would cost to buy a whole company: the value of its shares plus its debt, minus its cash. It gives a fuller price tag than market cap alone.'],
 ['ESG', 'Basics', 'Short for environmental, social and governance: a way of judging companies on things like pollution, how they treat people and how they are run, alongside their financials.'],
 ['Exchange-Traded Fund (ETF)', 'Funds', 'A basket of investments that trades on an exchange like a single stock. Many ETFs simply track an index, which keeps costs low and spreads risk across many holdings.'],
 ['Ex-Dividend Date', 'Dividends', 'The cut-off date for the next dividend. You must own the stock before this date to get the payment; buy on or after it and the seller keeps the dividend.'],
 ['Expense Ratio', 'Funds', 'The yearly fee a fund charges, shown as a percentage of your investment. A 0.10% expense ratio costs $10 a year on every $10,000.'],
 ['Federal Funds Rate', 'Rates', 'The interest rate banks charge each other for overnight loans, set as a target range by the Federal Reserve. It ripples out to mortgages, savings accounts, credit cards and stock prices.', null, ['#/fed-watch', 'Fed Watch']],
 ['Federal Reserve', 'Economy', 'The central bank of the United States. It sets short-term interest rates, supervises banks and tries to keep prices stable and employment high.', null, ['#/fed-watch', 'Fed Watch']],
 ['Fibonacci Retracement', 'Technical', 'A charting tool that marks levels (such as 38.2%, 50% and 61.8%) of a prior move where some traders expect a pullback to pause or reverse. It is popular, but there is no law that prices must respect it.'],
 ['Fixed Income', 'Rates', 'Investments that pay a set amount of interest on a schedule, mainly bonds. They are usually steadier than stocks and are used for income and stability.'],
 ['Float', 'Trading', 'The number of a company’s shares actually available for the public to trade, leaving out shares held by insiders and locked up by large owners. A small float can make a stock jumpy.'],
 ['Forward P/E', 'Valuation', 'Today’s share price divided by the earnings analysts expect over the next 12 months. It looks ahead, so it is only as good as the forecasts behind it.'],
 ['Free Cash Flow', 'Financials', 'The cash a company has left after running the business and paying for equipment and buildings. It is the money available for dividends, buybacks, paying down debt or acquisitions.'],
 ['Fundamental Analysis', 'Basics', 'Judging a stock by studying the business itself: revenue, profits, debt, management and competition. It asks what a company is worth, not just where its chart is heading.'],
 ['Futures Contract', 'Options', 'An agreement to buy or sell something, such as oil, wheat or an index, at a set price on a future date. Futures are used both to protect against price moves and to bet on them.'],
 ['Golden Cross', 'Technical', 'When a stock’s 50-day moving average climbs above its 200-day moving average, which many traders read as a sign of a strengthening trend. The opposite is called a death cross.', null, ['#/breakouts', 'Breakouts']],
 ['Gross Domestic Product (GDP)', 'Economy', 'The total value of everything a country produces in a period. Two quarters in a row of shrinking GDP is a common rule of thumb for a recession.'],
 ['Gross Margin', 'Financials', 'Gross profit as a share of revenue: how much of each sales dollar is left after the direct cost of making the product. High gross margins often point to pricing power.'],
 ['Growth Stock', 'Basics', 'A company expected to grow revenue and profits much faster than average. Investors usually pay a high price for that growth, so disappointments can hit hard.'],
 ['Guidance', 'Earnings', 'A company’s own forecast for its coming results, such as next quarter’s revenue. Changes to guidance often move a stock more than the results just reported.'],
 ['Head And Shoulders', 'Technical', 'A chart pattern of three peaks, the middle one highest, that some traders see as a warning that an uptrend is ending.'],
 ['Hedge Fund', 'Funds', 'A private investment fund for wealthy and institutional investors that can use a wide range of strategies, including short selling and borrowing. They usually charge much higher fees than ordinary funds.', null, ['#/investors', 'Famous investors']],
 ['Index', 'Markets', 'A list of stocks whose combined performance stands in for a market or a slice of it, such as the S&P 500 or the Nasdaq. Index funds simply copy the list.'],
 ['Index Fund', 'Funds', 'A mutual fund or ETF that holds every stock in an index, aiming to match the market rather than beat it. Low costs are its main advantage.'],
 ['Inflation', 'Economy', 'The general rise in prices over time, which means each dollar buys a little less. The Federal Reserve aims for about 2% a year.', null, ['#/fed-watch', 'Inflation vs the 2% target']],
 ['Initial Public Offering (IPO)', 'Corporate', 'The first time a private company sells shares to the public and lists on a stock exchange. IPO shares can be very volatile in their first months of trading.'],
 ['Insider Trading', 'Corporate', 'Trading by company executives, directors or big owners. Legal insider trades must be reported publicly; trading on secret, important information is illegal.', null, ['#/share-sales', 'Insider share sales']],
 ['Institutional Investor', 'Basics', 'A large organization that invests money for others, such as a pension fund, mutual fund, insurer or bank. Together they own most of the U.S. stock market.'],
 ['Intrinsic Value', 'Valuation', 'An estimate of what a business is really worth based on the cash it is expected to produce, separate from its current market price. Investors look for gaps between the two.'],
 ['Inverted Yield Curve', 'Rates', 'When short-term government bonds pay more than long-term ones, the reverse of normal. It has come before most U.S. recessions, though the timing varies a lot.', null, ['#/fed-watch', 'Yield curve on Fed Watch']],
 ['Junk Bond', 'Rates', 'A bond from a borrower with a low credit rating. It pays a higher interest rate to make up for a bigger chance of not being paid back. Also called high-yield.'],
 ['Large-Cap Stock', 'Basics', 'A company with a large market value, commonly $10 billion or more. Large caps tend to be more established and less volatile than smaller companies.'],
 ['Leveraged Buyout (LBO)', 'Corporate', 'Buying a company mostly with borrowed money, often by a private equity firm, with the target company’s own cash flow used to repay the debt.'],
 ['Limit Order', 'Trading', 'An order to buy or sell only at a price you choose or better. It protects you from a bad price, but it may never be filled if the market doesn’t reach your level.'],
 ['Liquidity', 'Trading', 'How easily something can be bought or sold quickly without moving its price much. Big, popular stocks are very liquid; tiny ones and some funds are not.'],
 ['Margin', 'Trading', 'Borrowing money from your broker to buy more investments than your own cash allows. It magnifies both gains and losses, and a falling market can force you to sell at the worst time.'],
 ['Market Capitalization', 'Valuation', 'A company’s total stock market value: share price times number of shares. It is the quickest way to compare company size.', 'A $50 stock with 2 billion shares has a market cap of $100 billion.'],
 ['Market Maker', 'Trading', 'A firm that stands ready to buy and sell a stock all day, posting both a bid and an ask. It earns the small difference and keeps trading smooth.'],
 ['Market Order', 'Trading', 'An order to buy or sell right away at the best price available. It almost always fills, but in a fast or thin market the price you get can differ from the last quote.'],
 ['Market Timing', 'Basics', 'Trying to jump in before prices rise and out before they fall. Few people manage it consistently, and missing a handful of the best days can sharply cut long-term returns.', null, ['#/best-days', 'Best and worst days']],
 ['Momentum', 'Technical', 'The tendency of stocks that have been rising to keep rising for a while, and fallers to keep falling. Momentum investors try to ride those trends.'],
 ['Moving Average', 'Technical', 'The average closing price over a set number of days, redrawn each day so it “moves.” The 50-day and 200-day averages are the most watched trend lines.'],
 ['Moving Average Convergence Divergence (MACD)', 'Technical', 'A momentum indicator built from the gap between two moving averages. Traders watch for it crossing its own signal line as a hint that momentum is turning.'],
 ['Mutual Fund', 'Funds', 'A pool of money from many investors, run by a professional manager. Unlike ETFs, mutual funds are bought and sold once a day at that day’s closing value.'],
 ['Nasdaq', 'Markets', 'A U.S. stock exchange known for technology companies, and the name of its main indexes. The Nasdaq Composite includes nearly every company listed there.'],
 ['Net Asset Value (NAV)', 'Funds', 'The value of everything a fund owns, minus what it owes, divided by its number of shares: the fund’s per-share worth.'],
 ['Net Income', 'Financials', 'A company’s profit after every cost, interest payment and tax: the bottom line of the income statement.'],
 ['Net Profit Margin', 'Financials', 'Net income as a share of revenue: how many cents of every sales dollar end up as profit.', 'A company with $10 billion in sales and $1.5 billion in net income has a 15% net margin.'],
 ['Operating Income', 'Financials', 'Profit from the company’s main business before interest and taxes: revenue minus the costs of making and selling the product and running the company.'],
 ['Outstanding Shares', 'Corporate', 'All of a company’s shares currently held by investors, including insiders. It is the number used to calculate market cap and EPS.'],
 ['Overbought And Oversold', 'Technical', 'Labels for a stock that has risen (overbought) or fallen (oversold) so far, so fast, that a pause or pullback may follow. Indicators like RSI are used to spot them.'],
 ['Penny Stock', 'Basics', 'A very cheap share, usually under $5, often of a tiny company. Penny stocks can be thinly traded, poorly disclosed and easy to manipulate.'],
 ['Portfolio', 'Basics', 'All the investments you own, taken together. Judging the whole portfolio, not just each stock alone, is how you manage risk.', null, ['#/myportfolio', 'My Portfolio']],
 ['Pre-Market Trading', 'Trading', 'Trading that happens before the regular session opens at 9:30 AM New York time. Like after-hours trading, it is thinner and can be more volatile.'],
 ['Preferred Stock', 'Basics', 'A type of share that usually pays a fixed dividend and gets paid before common shareholders, but typically has no vote and less room to grow in value.'],
 ['Price Target', 'Analysts', 'An analyst’s estimate of where a stock’s price will be, usually 12 months out. Targets are opinions and change often.'],
 ['Price-To-Book Ratio (P/B)', 'Valuation', 'Share price divided by book value per share. A low P/B can mean a bargain, or a business whose assets are worth less than the books say.'],
 ['Price-To-Earnings Ratio (P/E)', 'Valuation', 'Share price divided by earnings per share: how many dollars investors pay for each dollar of yearly profit. A higher P/E usually means investors expect faster growth.', 'A $60 stock with $3 of EPS trades at 20 times earnings.'],
 ['PEG Ratio', 'Valuation', 'The P/E ratio divided by the expected earnings growth rate. It adjusts for growth: around 1 is often seen as fair, well above 1 as pricey for the growth on offer.'],
 ['Price-To-Sales Ratio (P/S)', 'Valuation', 'Market cap divided by a year of revenue. It is handy for companies that don’t make a profit yet, because sales are harder to dress up than earnings.'],
 ['Put Option', 'Options', 'A contract that gives the buyer the right to sell a stock at a set price before a set date. It gains value when the stock falls, so investors use puts as insurance or as a bearish bet.'],
 ['Quantitative Easing', 'Economy', 'When a central bank buys large amounts of bonds to push long-term interest rates down and add money to the financial system. Quantitative tightening is the reverse.', null, ['#/fed-watch', 'Fed balance sheet']],
 ['Quick Ratio', 'Financials', 'Like the current ratio, but counting only the most liquid assets (cash, investments and money owed by customers). It shows whether a company could pay its short-term bills without selling inventory.'],
 ['Recession', 'Economy', 'A significant, widespread decline in economic activity lasting more than a few months. Jobs, spending and profits usually fall together.', null, ['#/market-worries', 'Market Worries']],
 ['Relative Strength Index (RSI)', 'Technical', 'A momentum gauge from 0 to 100 based on recent gains versus losses. Above 70 is often read as overbought, below 30 as oversold.'],
 ['Retail Investor', 'Basics', 'An individual investing their own money, as opposed to a professional fund or institution.'],
 ['Retained Earnings', 'Financials', 'The total profits a company has kept over its life instead of paying out as dividends, used to grow the business or pay down debt.'],
 ['Return On Assets (ROA)', 'Financials', 'Net income divided by total assets: how much profit a company squeezes out of everything it owns.'],
 ['Return On Equity (ROE)', 'Financials', 'Net income divided by shareholders’ equity: how much profit a company makes with the money its owners have put in and left in. Heavy debt can inflate it.'],
 ['Return On Investment (ROI)', 'Basics', 'The gain or loss on an investment compared with what you put in, shown as a percentage.', 'Put in $1,000, take out $1,250: a 25% ROI.'],
 ['Revenue', 'Financials', 'All the money a company brings in from selling its products and services before any costs are subtracted. Also called sales or the top line.'],
 ['Reverse Stock Split', 'Corporate', 'Combining shares into fewer, higher-priced ones, such as 1 new share for every 10 old ones. The company’s value doesn’t change; it is often done to keep a share price above an exchange’s minimum.'],
 ['Risk Tolerance', 'Basics', 'How much ups and downs you can stomach, financially and emotionally, without changing your plan. It should shape how much you put in stocks versus safer assets.'],
 ['Rule Of 72', 'Basics', 'A shortcut for doubling time: divide 72 by the yearly return to estimate how many years it takes money to double.', 'At 8% a year, money doubles in about 9 years (72 ÷ 8).'],
 ['S&P 500', 'Markets', 'An index of about 500 of the largest U.S. companies, weighted by size. It is the most widely used yardstick for the U.S. stock market.', null, ['#/off-the-high', 'The S&P 500 on Off The High']],
 ['Sector', 'Markets', 'A broad group of companies in similar businesses, such as technology, health care or energy. Stocks in the same sector often move together.', null, ['#/themes', 'Themes and sectors']],
 ['Sector Rotation', 'Markets', 'Investors shifting money from one group of industries to another as the economy or interest rates change, such as from tech into energy.'],
 ['Sell-Side Analyst', 'Analysts', 'An analyst at a bank or brokerage who publishes ratings, price targets and research on companies for clients and the public.'],
 ['Short Interest', 'Trading', 'The number of a company’s shares that have been sold short and not yet bought back, often shown as a share of the float. High short interest means many investors are betting on a fall.'],
 ['Short Selling', 'Trading', 'Borrowing shares and selling them, hoping to buy them back cheaper later and return them. Losses have no ceiling, because a stock can keep rising.'],
 ['Short Squeeze', 'Trading', 'A sharp rise that forces short sellers to buy shares to limit their losses, and their buying pushes the price up even further.'],
 ['SPAC', 'Corporate', 'A special purpose acquisition company: a shell company that lists on an exchange to raise money, then uses it to merge with a private company and bring it public.'],
 ['Stagflation', 'Economy', 'An unhappy mix of slow growth, high unemployment and high inflation at the same time. It is hard to fight, because the usual cures for one make the others worse.'],
 ['Standard Deviation', 'Risk', 'A statistic showing how widely returns swing around their average. The bigger it is, the bumpier the ride.'],
 ['Stochastic Oscillator', 'Technical', 'A momentum indicator comparing the latest close with the recent high-low range. Readings near the top of the range suggest strength; near the bottom, weakness.'],
 ['Stock', 'Basics', 'A share of ownership in a company. Owning stock gives you a claim on part of its profits and, usually, a vote on major decisions.'],
 ['Stock Split', 'Corporate', 'Dividing each share into more shares, such as 2-for-1, so the price per share falls while the total value stays the same. It often makes shares easier to buy in round amounts.'],
 ['Stop Order', 'Trading', 'An order that turns into a market order once a stock hits a price you set. A stop-loss is a stop order placed below today’s price to limit a loss.'],
 ['Support And Resistance', 'Technical', 'Price levels where a stock has repeatedly stopped falling (support) or stopped rising (resistance). Traders watch whether those levels hold or break.'],
 ['Ticker Symbol', 'Basics', 'The short code that identifies a stock on an exchange, such as AAPL for Apple or AMD for Advanced Micro Devices.'],
 ['Treasury Yield', 'Rates', 'The interest rate the U.S. government pays to borrow for a given length of time. The 10-year Treasury yield is a key benchmark for mortgages and stock valuations.', null, ['#/fed-watch', 'Rates on Fed Watch']],
 ['Value Stock', 'Basics', 'A stock that looks cheap compared with its earnings, assets or dividends. Value investors bet that the market is underrating it.'],
 ['VIX', 'Risk', 'An index that measures how much volatility options traders expect in the S&P 500 over the next 30 days. It jumps when fear rises, which is why it is called the fear gauge.', null, ['#/crashes', 'VIX Spike Playbook']],
 ['Volatility', 'Risk', 'How sharply and often a price moves up and down. High volatility means bigger swings in both directions.'],
 ['Volume', 'Trading', 'The number of shares traded in a period. Big moves on heavy volume are usually taken more seriously than moves on light volume.'],
 ['Yield', 'Rates', 'The income an investment pays, such as interest or dividends, shown as a yearly percentage of its price.']];
const CATS = ['All', ...[...new Set(G.map(g => g[1]))].sort()];
const id = n => n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
G.sort((a, b) => a[0].localeCompare(b[0]));
let Q = '', CAT = 'All';
const css = document.createElement('style'); css.textContent = `
.gl-top{position:sticky;top:64px;z-index:5;background:var(--bg,#F6F8FC);padding:10px 0;display:flex;flex-direction:column;gap:10px}
.gl-top input{width:100%;box-sizing:border-box;padding:13px 16px;border-radius:14px;border:1.5px solid var(--line,#E5EAF3);font:600 15.5px Inter,sans-serif;background:#fff}
.gl-top input:focus{outline:none;border-color:#2F6BFF;box-shadow:0 0 0 3px #EAF0FF}
.gl-az{display:flex;flex-wrap:wrap;gap:4px}.gl-az a,.gl-az span{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;font:800 13px Inter,sans-serif;text-decoration:none}.gl-az a{background:#fff;color:#0B1B3F;border:1px solid var(--line,#E5EAF3)}.gl-az span{color:#CBD5E1}
.gl-cats{display:flex;flex-wrap:wrap;gap:6px}.gl-cats button{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;background:#fff;border:1.5px solid var(--line,#E5EAF3);font:700 12.5px Inter,sans-serif;color:#334155}.gl-cats button.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}
.gl-L{font:800 26px 'Space Grotesk',Inter,sans-serif;color:#2F6BFF;margin:18px 0 8px;scroll-margin-top:200px}
.gl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:10px}
.gl-t{background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:14px;padding:14px 16px;min-width:0;scroll-margin-top:200px}.gl-t.hit{border-color:#F5C518;box-shadow:0 0 0 3px #FFF1B8}
.gl-t h3{margin:0 0 4px;font:800 16px Inter,sans-serif;color:#0B1B3F}.gl-t .c{display:inline-block;font:700 11px Inter,sans-serif;color:#64748B;background:#F1F5FB;border-radius:999px;padding:2px 8px;margin-bottom:6px}
.gl-t p{margin:0;font-size:14.5px;line-height:1.55;color:#1E293B}.gl-t .ex{margin-top:8px;font-size:13.5px;color:#475569;background:#F8FAFC;border-left:3px solid #2F6BFF;border-radius:6px;padding:7px 10px}.gl-t a.go{display:inline-block;margin-top:8px;font:700 13px Inter,sans-serif;color:#2F6BFF;text-decoration:none}
@media(max-width:640px){.gl-top{top:56px}.gl-az a,.gl-az span{width:24px;height:24px;font-size:12px}}`;
document.head.appendChild(css);
function list() {
  const q = Q.trim().toLowerCase(), L = G.filter(g => (CAT === 'All' || g[1] === CAT) && (!q || g[0].toLowerCase().includes(q) || g[2].toLowerCase().includes(q)));
  const by = {}; L.forEach(g => { const k = /^[0-9]/.test(g[0]) ? '#' : g[0][0].toUpperCase(); (by[k] = by[k] || []).push(g); });
  $('#gl-az').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => by[c] ? `<a href="#gl-${c}" data-l="${c}">${c}</a>` : `<span>${c}</span>`).join('');
  $('#gl-n').textContent = L.length === G.length ? `${G.length} terms` : `${L.length} of ${G.length} terms`;
  $('#gl-list').innerHTML = L.length ? Object.keys(by).sort().map(k => `<div class="gl-L" id="gl-${k}">${k}</div><div class="gl-g">${by[k].map(g => `<div class="gl-t" id="t-${id(g[0])}"><h3>${esc(g[0])}</h3><span class="c">${esc(g[1])}</span><p>${esc(g[2])}</p>${g[3] ? `<div class="ex"><b>Example:</b> ${esc(g[3])}</div>` : ''}${g[4] ? `<a class="go" href="${g[4][0]}">${esc(g[4][1])} on Tickerwise →</a>` : ''}</div>`).join('')}</div>`).join('') : `<div class="card"><p style="margin:0">No terms match “${esc(Q)}”. Try a shorter word.</p></div>`;
  $$('#gl-az a').forEach(a => a.onclick = e => { e.preventDefault(); const t = $('#gl-' + a.dataset.l); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}
function render() {
  if (location.hash.split('/')[2]) { Q = ''; CAT = 'All'; } /* a link to one term always shows it */
  document.title = 'Investing Glossary — Tickerwise';
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Investing Glossary</h1><p>The words you will meet on Tickerwise and across the market, explained in plain English, with examples and links to where you can see each one in action.</p></div></section>
  <section class="sec" style="padding-top:8px"><div class="wrap">
    <div class="gl-top"><input id="gl-q" type="search" placeholder="Search a term, like P/E, dividend or VIX" value="${esc(Q)}" autocomplete="off" aria-label="Search the glossary"><div class="gl-cats" id="gl-c">${CATS.map(c => `<button type="button" data-c="${esc(c)}" class="${c === CAT ? 'on' : ''}">${esc(c)}</button>`).join('')}</div><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><div class="gl-az" id="gl-az"></div><small class="muted" id="gl-n"></small></div></div>
    <div id="gl-list"></div>
    <p class="muted" style="margin:24px 0 0;font-size:13px">Definitions are written by Tickerwise for education and are simplified on purpose. They are not investment advice.</p>
  </div></section>`;
  list();
  $('#gl-q').oninput = e => { Q = e.target.value; list(); };
  $$('#gl-c button').forEach(b => b.onclick = () => { CAT = b.dataset.c; $$('#gl-c button').forEach(x => x.classList.toggle('on', x === b)); list(); });
  const t = location.hash.split('/')[2]; if (t) { const el = $('#t-' + t); if (el) { el.classList.add('hit'); setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); } }
}
function foot() { const f = $('footer.foot'); if (!f) return; $$('a[href="#/method#glossary"]', f).forEach(a => { a.href = '#/glossary'; }); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); if (!location.hash.split('/')[2]) window.scrollTo(0, 0); } });
if (on()) render();
X.glossary = G;
})();
