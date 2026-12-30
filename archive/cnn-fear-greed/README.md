# CNN Fear & Greed: everything removed from Tickerwise (December 29th, 2026)

Zev's call: replace CNN's Fear & Greed Index everywhere on the site with Tickerwise's own **Market Temperature**
(kit/mt.js + kit/mt.py, page app112 at #/market-temperature), and keep everything that was removed so it can be put back.

## What is saved here
- `site/` the add-on modules exactly as they were before the switch: app7 (investor bio line), app17 (status line),
  app21 (Markets gauge and tank), app22 (Fear Buyer strategy, buy below 25 / sell above 60), app30 (menu link),
  app35 (Off The High "Fear & Greed: What Happened Next"), app61 (tab name), app73 (Strategy Lab texts),
  app76 (market bar link), app98 (Sentiment explainer), app99 (gauge CSS).
- `kit/` bm.py (built MK.fg from the report's CNN `fear` dataset), mk2.py (Off The High `oh.fg` + `oh.fear`), strat.py (Fear Buyer on CNN, 25/60), run.sh.
- `cnn-archive.bin` (sealed, opens only with the owner key, like own.bin; moved out of the public repo December 30th, 2026):
  `pub_MK_fg` the last CNN block published in pub.json.gz (reading 52, December 28th, 2026, weekly history from October 2024,
  the seven CNN components, put/call); `mk2_fg` the last Off The High CNN episodes (`oh.fg`) and the CNN `fear` block;
  `snapshots` the three screenshots (Sentiment page, Off The High, status line), base64 JPEGs.
  The plain copies were also removed from the repo history.

## Not touched
- The Wix base file app2.js still holds its CNN code (Sentiment cards, home Market Pulse tile). It now renders our
  numbers, because MK.fg carries the Market Temperature in the same shape, and app112 swaps the card texts.
- Zev's private Schwab report keeps its own CNN Fear & Greed tab (not the website).

## How to put CNN back
1. `cp archive/cnn-fear-greed/site/app{7,17,21,22,30,35,61,73,76,98}.js site/` and drop `112` from kit/bundle.sh, then `cd site && bash ../kit/bundle.sh`.
2. `cp archive/cnn-fear-greed/kit/{bm,mk2,strat}.py kit/` and remove the `mt.py` line from kit/run.sh.
3. Make sure the report's `fear` dataset (CNN graphdata) is still pulled nightly; the next nightly run rebuilds MK.fg and oh.fg from it.
4. Commit, push, check desktop and phone.
