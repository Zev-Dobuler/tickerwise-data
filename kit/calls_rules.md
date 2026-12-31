# Earnings calls in plain words: how to write one
Zev reads this himself and his readers are normal people, not experts. Read latest/NVDA.json and one block in kit/words/calls/ before you write.

**Steps for a list of tickers (about 12 at a time)**
1. finance.yahoo.com tab (the built-in browser; Claude in Chrome if it is away): paste kit/calls.js inline (GitHub is blocked there) after `window.CK2=[...]`. Wait for window.cdn = 1, look at CSUM(). CP = cpages(), then show(CP[i]) + get_page_text for each page, about 12 pages in one browser batch, so the harness saves one file.
2. `python3 kit/calls.py text <folder of saved results>`, then `python3 kit/calls.py digest T1 T2 T3`. Read every digest to the end.
3. Write a words file, one block per company, `python3 kit/calls.py build <file>`, copy it to kit/words/calls/<year>q<quarter>_<n>.txt, publish.
4. A ticker without a transcript in CSUM: `python3 kit/calls.py none T` (backlog) or try again the next 3 mornings (new report).
Transcripts are working material: /tmp only, NEVER in this public repo. On the site only our own words; at most a few quoted words.

**Format** (one block; no | inside a text; no long dashes)
```
@NKE
R|g/m/r|Title|text        5 to 6: the results. Numbers first: sales, what sells, what doesn't, profit, cash
C|Title|text              4 to 6: what the bosses said. The last one is "What Analysts Worried About"
D|firm|question|answer|why it matters     0 to 4: only real dodges
S|One straight answer: …  0 or 1
W|promise from last time|what happened|g/m/r|label     only if we KNOW the old promise: our own "next" list in latest/<T>_plus.json of the last quarter (read it BEFORE you build), or it was said in the call
N|promise                 1 to 5: what they promise now, with numbers
G|what|before|now|g/m/r   2 to 4: before and now, both from the call or from our numbers
E|What did not change: …  0 or 1
OK|number|how I got it    only when the number check stops a number that is right by simple arithmetic
```
**A dodge is a claim about real people.** Read the whole answer in /tmp/calls/<T>.txt first (the digest shortens long ones). It is a dodge only if a clear question got no number, no yes or no, or another subject. "We don't share that" counts, and say that they said so. When in doubt, leave it out. No dodges in a call = no D lines, that is fine. Never guess motives.

**Words:** short sentences, Title Case for titles, no jargon: "kept 40¢ of every $1 after making the products" and not gross margin; "computers and buildings" and not capex; "signed orders" and not RPO; explain a product name in a few words the first time. Fiscal quarters: say "this quarter" or real months. $ amounts like $11B or $820M. Facts from outside the call or our own numbers stay out. No advice to buy or sell, no predictions of ours.

**Which quarter:** "before" in G is last quarter or a year ago; say so when it is not clear.

Slides: see kit/slides_rules.md.

## No outside names (Zev, December 31st, 2026: no outside data site is ever named)
- Never name, quote as a source or link any stock-data, stock-research, stock-rating or investing-newsletter website, and never the sites our numbers come from. Sources may be the company itself (press releases, filings, the call), sec.gov and general news outlets. kit/scrub.py removes anything that slips through, but write it right the first time.
