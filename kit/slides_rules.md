# Their Slides, Explained: how to write it
Zev approved this on December 29th, 2026 for the 106 companies whose slides are at the SEC ("yes" in kit/slides_sec.json) and the biggest companies that only show them on their own website ("own"); "maybe" = look first, often tables or a letter. Not for any other company until he says so. Example: kit/words/slides/2026q4_1.txt.

**Only after the call page exists.** `python3 kit/calls.py todo 5` prints who is next. Claim with l:TICKER.
**yes / maybe:** kit/slides.js in a www.sec.gov tab (CL = {T: [cik, call date]}; TSM = 1046179, ASML = 937966, SPOT = 1639920, NU = 1691493, AU = 1973832), pages with get_page_text, `python3 kit/calls.py sltext <folder>`: text of every slide in /tmp/calls/<T>_sl.txt, and the line T|date|slides|link to copy. The numbers inside charts can be missing from the text: for a slide you want to explain, look at the picture in the browser.
**own:** find the company's page for this quarter's results (WebSearch), open it in the CLOUD browser (mcp__remote-browser; the browser on Zev's computer asks him before every new website), snapshot with find "slide" or "presentation" (a full snapshot is huge), open the deck, take jpeg screenshots of the pages (Office files open in a viewer with a Next Slide button). Type the numbers you read into /tmp/calls/<T>_sl.txt so that the check works. Never use a copy of the slides from another website. Never sign up or get around a robot check.
**No slides this quarter** (many only have a letter or a press release): `python3 kit/calls.py noslides T`. The section then stays hidden.

**Format:** `@T|date|number of slides|link`, then 4 to 6 lines `L|name of the slide|text`. Each text starts with "Slide 6." and says in 2 or 3 short sentences what it shows, the one number that matters, and what to watch. Choose the slides that tell the story: forecast, the biggest business, profit, cash, something to worry about. Same plain words as in kit/calls_rules.md, no long dashes. Our own words only; never copy a slide or its picture to the site.
Then `python3 kit/calls.py slides kit/words/slides/<file>`, publish, look at one page.

**Notes from the run of December 31st, 2026 (no cloud browser in that session):** WebSearch limited to the company's own site finds the deck link, and the page reader returns the text of a PDF but no pictures and often no page breaks. Slide numbers can then be off by one: check them against the call (MA, GE and RTX say "turning to slide 6"). Decks found but not written, because the slide numbers or the number of slides were not certain or the file could not be opened; they need a browser that shows the pages:
- GOOGL https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-slides.pdf
- PLTR https://investors.palantir.com/files/Palantir%20-%20Q3%202026%20Business%20Update.pdf
- JNJ https://s203.q4cdn.com/636242992/files/content_files/JNJ-Earnings-Presentation-Q3-2026-Final.pdf
- PANW https://investors.paloaltonetworks.com/static-files/633a3ac1-9b2a-4ab6-b12e-ae2ad9e74006
- XOM https://investor.exxonmobil.com/earnings (link "Presentation"), MRK https://www.merck.com/investor-relations/financial-information/ (3Q26 Merck Earnings Presentation), INTC https://www.intc.com/news-events/ir-calendar/detail/20261029-q3-2026-intel-corporation-earnings-conference-call (Earnings Presentation)
- Not checked to the end: AAPL, SPCX. No earnings slides on their own pages: KO, AVGO (only a general company overview), ABBV.
