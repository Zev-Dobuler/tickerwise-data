# Hand-written One-Page Reports ("<Company> In 5 Minutes")

Free on the stocks in `kit/featured.json` (`all`), rewritten every night; every other stock shows the report locked (Upgraded Plan). The site reads `report/<T>.json`. `report/NVDA.json` is the example of the level and the format.

Steps for one stock:
1. `DEBATE_T=<T> python3 kit/debate_brief.py > /tmp/brief_<T>.txt`. This is the fact sheet (the same one the debate uses): price, returns, valuation, growth, margins, quality, earnings, owners, and a peer. Also read `fin/seg.json` → `T.<T>` (sales by business and big customers, from the latest 10-Q or 10-K).
2. Look up the stock's news from the last 60 days with web search (2 or 3 searches): results, guidance, deals, lawsuits, management changes, ratings, regulation. Use only what an article you read actually says, with its date. Prefer the company's own filings and press releases, and big newsrooms.
3. Write `/tmp/report_<T>.json`, then `python3 kit/report_check.py /tmp/report_<T>.json --save`. Fix whatever it lists, up to 4 tries. If it never says GOOD, save nothing.

## Rules (Zev)
1. Plain English for a normal person: short sentences, no jargon without a one-line explanation. Title Case for `head`, question answers (`q[i][2]`) and link texts.
2. Every number must come from the fact sheet, `fin/seg.json`, or an article you cite in `src`. Never guess a number. If the facts don't say, say "our numbers don't say".
3. Placeholders that are filled with today's numbers on the page: `{px}` price, `{pe}` the stock's P/E, `{pe:TICKER}` another stock's P/E, `{off}` % below the 1-year high, `{tgt}` average analyst target. Use them instead of writing those numbers, so the page never shows an old price.
4. Dates read "December 23rd, 2026", always with the year. Never "today", "yesterday", "this year", "last month", "recently".
5. No advice ("buy", "sell", "you should"), no price predictions of our own, no TipRanks, Zacks or Smart Score, nothing about Zev, anyone's portfolio or holdings.
6. Be honest: the lights (`g` good, `m` mixed, `r` worrying) follow the facts, not a wish. Most stocks get a mix. `other` is the best argument against your own overall view.

## Format (`report/NVDA.json`)
- `t` ticker, `read` today's date (YYYY-MM-DD), `px` the last close in the fact sheet.
- `head` 3 to 9 words, `sum` 25 to 75 words.
- `q`: exactly 7 × [question, light, answer (2 to 7 words), why (18 to 70 words), tab, link text]. Use these seven questions, in this order: Is It A Good Business? (tab `financials/revenue`), Is It Growing? (`earnings`), Could It Run Out Of Money? (`cash`), Is The Price Fair? (`overview/valuation`), Can You Trust The People In Charge? (`risk`), Is The Price Going Up? (`technicals`), What Are The Professionals Doing? (`overview/owners`). For a bank or insurer, "Could It Run Out Of Money?" is about capital and losses, not cash burn.
- `other`: ["The Best Argument Against Us", 25 to 90 words].
- `when`: 3 to 8 × [YYYY-MM-DD, what happened (4 to 22 words), light], oldest first, none after `read`.
- `up` / `down`: 2 to 4 lines each (4 to 25 words): what would make us like it more / less.
- `next`: dated coming events [YYYY-MM-DD, text], on or after `read` (the next earnings date is in the fact sheet).
- `src`: 1 to 8 × [title, https link] of what you actually used.

## No outside names (Zev, December 31st, 2026: no outside data site is ever named)
- Never name, quote as a source or link any stock-data, stock-research, stock-rating or investing-newsletter website, and never the sites our numbers come from. Sources may be the company itself (press releases, filings, the call), sec.gov and general news outlets. kit/scrub.py removes anything that slips through, but write it right the first time.
