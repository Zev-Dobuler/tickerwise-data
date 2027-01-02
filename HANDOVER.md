# Tickerwise — Handover And Rebuild Guide

Last updated: December 3, 2026. Owner: Zev Dobuler.

This document lets a brand-new Claude chat pick up Tickerwise exactly where it was left. If the original chat or project is ever lost, start a new chat, attach or paste this file, and say: **"Read the Tickerwise Handover and continue."**

The private portfolio parts (holdings, the nightly report prompt) are not in this file, because this repository is public. They live in the separate "Schwab Report Handover".

---


## Article archive (December 30th, 2026)

Daily Insights articles are written in the browser from the night's data, and their address carries the data date (#/insights/a/earnings-2026-12-29), so each night's new edition used to replace the old one and old links showed "Article not found". Now every edition is saved: the nightly run (kit/nx.js step 1z) runs kit/arts.js on the live site BEFORE pushing new data, kit/arts.py writes arts/<id>.json and arts/index.json, and run.sh commits arts/. The article page (site/app8.js) opens arts/<id>.json for any dated address that is no longer in today's list, labelled "Archived edition". If an edition was never saved (anything before December 29th, 2026), the page says so and links to the latest edition of the same article.

## History cleaned (December 30th, 2026)

Zev asked for the old Zacks and TipRanks numbers to be taken out of the public history. The history was rewritten on December 30th, 2026: code (`kit/`, `site/`) and the `.md` docs keep their full history; every old version of the data files was removed, and today's data sits in one commit on top ("Data snapshot, December 30th, 2026"). The four test branches (chart-test, concepts, desk, wl-test) were cleaned the same way and lost their copies of pub.json.gz, zs.json, bb.json and priv.bin.
- **Any clone made before that date is stale.** Delete it and clone again. Never `git push --force` from an old clone, and never merge an old clone into main: that would bring the old data back.
- Scheduled tasks clone fresh on every run, so they are unaffected.
- Nightly guards against new leaks: kit/own.py drops any Bull vs Bear bullet naming Zacks, TipRanks or Smart Score (public data and bb.json), rewords "Zacks consensus" / "TipRanks consensus", and moves the owner-only scores into own.bin. Fund names (NX) and news publisher credits (WH) may still say Zacks or TipRanks; that is normal.
- GitHub can still serve an old commit to someone who already has its exact link until GitHub clears its cache; GitHub Support can purge it on request.

## 1. What Tickerwise Is

- A stock research website. The idea is "the greatest platform for any stock investor": one place instead of many paid subscriptions, user friendly, educational. ("Ticker" + "wise".)
- Today it is a private preview: Zev plus possibly his siblings. **Siblings must never see Zev's portfolio.**
- Plans: Free, Pro (~$25/month) and Premium (~$100/month). Paper Trading is free. Social Trading and Premium articles are in Pro. Anything that needs a backend or AI shows an "Upgraded Plan" lock instead of being hidden (`window.twPaid`).

## 2. Where Everything Lives

| Piece | Where | Notes |
|---|---|---|
| Live site | https://headless-zbqantyityr-zev798-1406.wix-site-host.com | Wix Headless |
| Wix site | siteId / metaSiteId `b6de04ad-cf74-4ee9-98da-b29f1349e46e` | Dashboard: https://manage.wix.com/dashboard/b6de04ad-cf74-4ee9-98da-b29f1349e46e |
| Code + nightly data | GitHub `Zev-Dobuler/tickerwise-data` (public) | This repo |
| Wix-hosted base files | Uploaded to Wix (last index.html upload December 29th, 2026: the description says 800 companies and 26 funds, change it when the count changes; copy in archive/index-html/index-live.html): `index.html`, `styles.css`, `app.js`, `app2.js`, `app3.js`, `app4.js`, `tw-load.js`, `robots.txt`, `sitemap.xml` | Not in this repo (see Section 9) |
| Source data | The Schwab report dashboard (a Claude artifact) | Its nightly run feeds Tickerwise |
| Project docs (claude.ai project "Stocks") | `claude/tickerwise-retired-sections.md`, `claude/tickerwise-wishlist.md`, `claude/tickerwise-handover.md` (this file) | Retired sections and the feature wish list |

## 3. How The Site Loads

1. Wix serves `index.html`, which holds the static header (`#tw-nav2`, 6 menu items) plus `styles.css` and `app.js`–`app4.js` (the base app: router, stock pages, screener, login).
2. `tw-load.js` asks GitHub for the **latest commit** of this repo, then loads:
   - `pub.json.gz`: public data, the same for everyone.
   - `priv.bin`: portfolio data, encrypted. It opens only with the owner's key (see Section 6).
   - `site/bundle.js`: every add-on module, minified.
3. Because the loader uses the latest commit, a `git push` goes live in about 1 minute. GitHub's API cache can lag, so wait and reload with `?v=<something new>`.

**Phone logo screen (Zev, Dec 25, 2026).** On phones (width up to 760px) `index.html` shows the Tickerwise logo on white first, while the page loads behind it, like TipRanks. The code is `#tw-sp`: a style in the head plus the first element and script in the body; copies are in `archive/splash/`. It lifts when the add-on bundle has drawn the page, the height is steady and the first-screen pictures are in (at least 1 s; pictures are waited for up to 4 s; at most 10 s). If scripts fail completely, CSS removes it after 14 s. It only shows on a full page load, not when moving between pages. Any new `index.html` upload must keep it.

## 4. Repository Map

- `site/app5.js` … `site/app30.js`: the add-on modules. `kit/bundle.sh` minifies them in order into `site/bundle.js`.

  | File | What it holds |
  |---|---|
  | app5 | Shared helpers; the `TW_OFF` retire switch; plans; date format ("July 5th") |
  | app6 | Paper Trading + Leaderboard |
  | app7 | Social Trading |
  | app8 | Insights articles |
  | app9 | Home page, motion, navigation |
  | app10 | Community tab on each stock |
  | app11 | Pro trading layer |
  | app12 | Famous Investors (13F) |
  | app13 | Tools hub, X-Ray, alerts, glossary |
  | app14 | Member accounts (Wix OAuth, MemberSync) |
  | app15 | Leagues, groups, options sim, widgets |
  | app16 | Locked "Ask AI" prompts |
  | app17 | Stock-page research extras, Pick 5, Academy |
  | app18, app21, app24 | Motion banners (app24 also has the Compare Arena "Head to Head" banner with the winner stamp) |
  | app19 | Hubs, bell, target history, segments, seasonality, peers |
  | app20 | Games, quizzes, members |
  | app22 | Thesis Tracker, bots, Chart Desk, Timeline |
  | app23 | Price vs Targets, Risk Scan |
  | app25 | Compare Scorecard |
  | app26 | S&P 500 forward P/E |
  | app27 | Home Market Movers + Latest News |
  | app28 | All Stocks Screener |
  | app29 | Draft Leagues |
  | app30 | Overlays: tool hubs, section order and merges (`ovOrder`, `OVM`), the price chart with timeline pins, the desktop header (array `M`), the phone menu (array `PH`, same groups), premium locks and pop-up sizes |

- `kit/`: the nightly data build.

  | Script(s) | Job |
  |---|---|
  | `prep.py` | Reads the report's datasets |
  | `bundles.py` | Splits the data into public and private bundles |
  | `bp.py` | Prices |
  | `b1.py`, `pk.py`, `bx.py`, `bm.py` | Stocks, risk, extras, markets |
  | `qs.py`, `qh.py` | Quality stats and quarterly history |
  | `nx.py` | Feature pulls |
  | `wh.py` | What's Happening |
  | `top.py` | Latest News |
  | `ix.py` | Index universe |
  | `snap.py` | Score history |
  | `seal.py` | Encrypts the private bundle |
  | `run.sh` | Runs everything and pushes |

  Browser scripts run in Zev's Chrome:
  - `zs.js`: Zacks Style Scores.
  - `qs.js`, `qgm.js`: stockanalysis.com.
  - `nx.js`: MarketBeat, Quiver, etfdb, Yahoo, Dataroma, stockanalysis.
  - `ix.js`: index lists.
- Data files at the repo root: `pub.json.gz`, `priv.bin`, `px.json` (prices), `qs.json`, `qh.json`, `nx.json`, `zs.json`, `scores_hist.json` (and `bb.json` / `wh.json` when the nightly run writes them).

## 5. How To Change The Site

**Add-on module change** (most changes):
1. Clone or pull the repo to `/home/claude/tickerwise-data` (in a new session: `add_repo` owner `Zev-Dobuler`, repo `tickerwise-data`, access `push`).
2. Edit `site/appN.js`, then check the syntax: `node -e "new Function(require('fs').readFileSync('site/appN.js','utf8'))"`.
3. Bundle: `cd site && bash ../kit/bundle.sh`. This needs terser: `npm i --prefix /home/claude/tools terser`. The script expects it at `/home/claude/tools/node_modules/.bin/terser`.
4. Commit:
   - `git add -A site && git commit -m "..."`
   - End the message with the attribution lines the session asks for.
5. Push: `git pull -q --rebase && git push`.
6. Wait about 1 minute, then check the live site at desktop **and** phone width (390px). Nothing may scroll sideways.

**Wix base file change** (`index.html`, `styles.css`, `app.js`–`app4.js`, `tw-load.js`):
- Upload with the Wix connector's `UploadHeadlessWebsiteFiles`.
- **Every upload replaces the whole file: always send the COMPLETE file, never a placeholder.** A placeholder once took the site down for 2 minutes.
- When the header menu changes, update BOTH `app30.js` (array `M`, plus `PH` for phones) and the static markup in `index.html`.

**Removing a section:** switch it off, don't delete it. Add its key to `TW_OFF` (app5) or to the hide list in app30. Log it in the project doc `claude/tickerwise-retired-sections.md` so it can be offered again later.

## 6. Data And Privacy

- Every night, the Schwab report's scheduled run ("Holdings full refresh", 11:20 PM Israel time, Monday–Friday) rebuilds Tickerwise.
  - It runs `kit/prep.py --datasets … --files … --sheet … --themes …` and then `bash kit/run.sh`.
  - run.sh builds, encrypts, commits and pushes.
- **The weekday news task** ("Tickerwise midday news", about 2 PM Israel time) refreshes the home page Latest News. It runs `kit/top.py` and `kit/patch_pub.py`.
- **Encryption:** portfolio data is sealed to the owner's public key (`owner_pub.json`; ECDH P-256 + AES-256-GCM).
  - The matching private key lives only in Zev's browser (`localStorage` item `tw_key`). Zev should keep his own copy of it in a password manager; Claude never handles it.
  - Without that key, Tickerwise still works, but the logged-in portfolio view does not.
- **Never** commit portfolio data in plain text: no holdings, values or weights. Only `priv.bin` (encrypted) carries them.

## 7. Standing Rules (Zev's)

- Show the live URL after every website update.
- Title Case for headings, buttons and labels. Keep replies concise, and push back when warranted.
- Report and website numbers must match 100%. Both use the same definitions.
- Wish-list parity: wish-list stocks get every metric that holdings get.
- NO Excel anywhere. All data comes from the report's online sources.
- Mobile must never scroll sideways.
- Never mention TalkMarkets or Zev's friend by name on the site.
- News only from sources Tickerwise may legally use. Headlines are written in our own words, with a link to the source. Never copied headlines, article text or publisher photos.
- Next-earnings dates read like "July 5th" (no year), everywhere.
- All pop-ups use the same size site-wide (`.tw-tip` family: 16px text, 17px title).
- Every skill output shows "Units: N (≈NK tokens)" under the Date Run line.
- Emails from Claude go only to Zev's Gmail.

## 8. Current State (Dec 3, 2026)

- **Header:** logo | search | Markets ▾, Screener, Paper Trading, Compare, Research ▾, Trading ▾ | ⭐ watchlist, 🔔, account | Upgrade. Dropdowns open on hover with a mouse, and on tap on touch screens.
- **Phone menu:**
  - Home, Screener, Paper Trading, Compare
  - Markets: Market Overview, Themes, Insights, Earnings Calendar
  - Research: Investors, Portfolio Check, All Tools
  - Trading: Social Trading, Contests, Community
  - Account: Watchlist, Plans
- **Compare "Head to Head" banner:** a winner stamp ("★ Metrics Winner ★ — NVDA wins 18 of 25"). A note below it says the wins are not a recommendation.
- **Watchlist limits** (Dec 3, 2026, app14):
  - Without an account: 3 stocks, saved in that browser only.
  - Free account: 100 stocks, saved in the member's Wix "MemberSync" record, so they survive cleared cookies and sync across devices.
  - Pro/Premium: unlimited (`window.TW_PLAN`, once paid plans exist).
  - A blocked add opens a sign-up or upgrade pop-up.
  - Sync: the most recent change wins. The guest list is merged into the account on first login.
- **My Portfolio** (`#/myportfolio`, app31; built Dec 3, 2026; 💼 next to the ⭐ in the header; phone menu > Account):
  - Real trades: buy and sell, date, shares, price, fees. Sells use FIFO lots.
  - Shows unrealized and realized gains, long-term vs short-term, day change, Tickerwise Score, analyst upside, next earnings (yellow within 14 days) and a Needs Attention list.
  - Portfolio vs the S&P 500, matching the same dollars on the same days.
  - Sector and theme allocation, with warnings.
  - Paste import: Schwab, Fidelity and Robinhood transactions or positions, or simple lines.
  - Dividends are entered by hand (there is no dividend feed).
  - Private by default, with a "% only" share option.
  - Buttons fill in X-Ray, Risk Scan and Crash Test; those pages also get a "Use My Portfolio" button.
  - Storage: `tw_port`, synced through MemberSync, newest change wins.
  - Limits: 3 stocks without an account, 100 free, unlimited plus several portfolios on Pro/Premium.
  - `#/portfolio` is still the owner's encrypted view (app3), which is separate.
- **My Portfolio insights** (app32, Dec 3, 2026):
  - Scorecard: Tickerwise Score, Zacks Rank + Style Scores and TipRanks Smart Score (labelled PREVIEW; set `SHOW_PAID = false` in app32 before public launch), Concentration Risk Score (0–100) and investor style.
  - Six factor speedometers, an Earnings Scorecard and Smart Money (famous investors, institutions, insiders, Congress, short interest).
  - Analysts, 12-factor risk exposure, and volatility, drawdown, beta and correlation.
  - Pies: sectors vs the S&P 500 mix (GICS map in app32), countries (HQ map in app32) and company size.
  - Valuation vs the S&P 500, seasonality, earnings in the next 30 days and the "invest most like" famous investor.
  - The S&P 500 chart has 1M/3M/YTD/1Y/All ranges and a Value / Return % toggle.
- **New research pages** (app33, Dec 3, 2026; tiles at the top of Tools): `#/rotation-graph` (Relative Rotation Graph: sectors, themes, My Portfolio, Watchlist vs the S&P 500), `#/earnings-season` (beat rates, surprises, reactions, by sector), `#/smart-money` (famous investors 40% + insiders 25% + institutions 20% + Congress 15%), `#/analyst-moves` (last 30 days of rating actions), `#/calculators` (8 calculators).
- **My Portfolio tools** (app34): Portfolio Doctor, What-If, Rebalancer and Tax-Loss Harvester, in one tabbed card under Your Holdings.
- **Paper Trading and Social Trading require a free account** (app14 `GATED`); visitors see a sign-up page.
- **Market pages from the Schwab report** (app35, Dec 3, 2026), in the Markets menu, on Tools and as quick links on the Markets page:
  - `#/fed-watch`: Fed meeting odds, rate path, inflation, short rates, the Fed rate since 2015, and What Bettors Expect (no midterm or Congress-control markets).
  - `#/crashes`: every 5%+ drop since 1950 with why and the recovery, plus the VIX Spike Playbook.
  - `#/off-the-high`: indexes vs their records, returns by period, and Market Temperature "what happened next" (oh.mt from mt.json).
  - Data: `kit/mk2.py` builds `mk2.json` (public, market-wide only) from the report's fedodds, bets, crashes, offhigh, since2000 and fear datasets, every night inside run.sh. app35 fetches it from GitHub.
  - Not added: Options Sentiment (holdings only, so it would reveal the portfolio) and Midterm History (removed).
- **Reminder: dividends.** Tickerwise has no dividend data feed. My Portfolio takes dividends by hand until a dividend feed is added (it is on the wish list).
- **Still open** (ask Zev):
  - Member sign-up test on the live site.
  - Submit sitemap.xml to Google Search Console.
  - Publishers' photos vs own-words headlines.
  - A 1:30 AM safety-net task (yes/no).
  - Tools removals and merges.
  - Golden / death cross markers on the price chart (yes/no).
  - Move the "NVDA 8/10 · AMD 7/10" pill off the bars on phones.
- **Known gap:** the nightly run doesn't yet produce Bull vs Bear (`bb.json`) or What's Happening (`wh.json`).

## 9. Backups

- **This repo:** the full code and data history.
- **Wix:** the base files. They stay on Wix even if a chat or project is deleted. For an offline copy, open each file URL on the live site (e.g. `/app.js`) and save it.
- **Zev's daily "Claude Project Backup" task:** saves projects, chats, memory, skills, artifacts and scheduled tasks to his PC ("Claude Back Up" on the Desktop) and to Google Drive.
- **The handover documents:** this file, plus the "Schwab Report Handover", in the claude.ai project "Stocks" and in Zev's Gmail.

## Dec 3, 2026 additions (nightly coverage)
- **Google stock pages (/stocks/*.html):** Wix hosts small shells (built by `kit/seo_shell.js` via ExecuteWixAPI) that load `/stocks/s.js` + `/stocks/s.css`; s.js fetches `seo/<ticker>.json` from this repo (raw GitHub, hourly cache-buster). `kit/seo.py` (run by run.sh every night) rebuilds `seo/*.json` from pub.json.gz, so the pages always show last night's numbers. New stocks land in `seo/pending.json`; the nightly task uploads their shells (prompt step 7b e2). Wix's own `pages-sitemap.xml` lists the pages. Still **noindex** until go-live: then re-send shells for ALL tickers with ROBOTS "index, follow" and the real domain in SITE (seo.py + seo_shell.js). Wix server code cannot fetch GitHub or usrfiles URLs (403), which is why the pages fill client-side.
- **Famous Investors (app12):** build kit now in the repo: `kit/si13f.js` (Dataroma pull in Chrome) → `kit/build_si.py` (uses `kit/si_meta.py` + `kit/app12_src.js`) → `site/app12.js`. Scheduled task "Famous Investors 13F refresh" (trig_01GfEeSmaaW7NpLV493Lv3KA) runs daily Feb/May/Aug/Nov 1–28 at 12:41 Israel, exits early once all 30 managers are on the new quarter, and on that final run also refreshes the S&P 500 sector weights (app32 SPX) and the CTRY map.
- **Nightly additions to "Holdings full refresh":** NEWS, CALL, index universe (ix.js) every run; S&P 500 forward P/E (SPE) Fridays; mk2.json (market pages) and seo/ via run.sh.

## Dec 3, 2026 (late): long-range Markets history
- LC_R in app2.js (Wix) now has 20Y–100Y in 10-year steps; a range shows only when the series is that long. lcBox uses Math.abs on timestamps so pre-1970 series get range buttons.
- mkhist.json (static, repo root): pre-2000 FRED months (DFF 1954, DGS2 1976, DGS10 1962, T10Y3M 1982, UNRATE 1948, Sahm 1959, VIX 1990), the Market Health Score back-filled to 1990 with the same Core-5 rules (before 2000-11 the S&P-vs-200-day input is missing, so 4 of 5 decide), household stock allocation from 1945. app2.js merges it once into TW.MK (mkHist). kit/bm.py also prepends kit/hist_pre2000.json, so nightly builds carry it too (the merge is idempotent).
- lt.json: 5/10/20/30-year price changes (Yahoo monthly) for MK.glob/fx/cmd/vol rows (extra columns in chgTable), the Breadth "Sector & Style Returns" table, the heatmap 5Y/10Y/20Y/30Y tabs (app5.js), and the long-run RSP/IWM vs SPY chart. Nightly: kit/lt.js (step b5 of the nightly prompt) → lt_raw.json → run.sh → lt.json.
- Limits: CAPE/P/E and GPR data start in 2000, CPI/LEI/claims/WALCL in 2000–2003, Market Temperature from June 2013, AAII 26 weeks, so those charts stop at 20Y or less.

## Dec 24, 2026: My Agents (#/my-agents, main menu link)
- In the header, My Agents is a dropdown (array `M` in app30) with one link per tab, in the same order as the tabs; the phone menu section is built from the same list. **A new tab needs a line in both TWMA.T (app64) and `M` (app30).**
- Hub for every agent feature, one tab each: Overview (app66), Team Debate and Bull Vs Bear (app64), Agent Hunt (app65). Add a tab in TWMA.T (app64). Old addresses forward.
- Banners on My Agents are 30% less tall on computers (Zev, December 25th, 2026): scenes 195px plus the caption (`VB()` in app67 picks the view), debate panels 189px (app64). New scenes must keep everything between y 48 and 270.
- **Bots** (app67, loaded before app64): one original robot per agent (`TWBOT.bot`) and page scenes (`TWBOT.scene`). A new agent needs a color in C and, if wanted, a hat, face or prop.
- **Agent debates** (`#/my-agents/team-debate`, `#/my-agents/bull-vs-bear`, app64). Since December 24th, 2026 everyone gets one AMD debate that Claude rewrites after each trading day: `debate.json`, made by the scheduled task "Tickerwise nightly AMD debate" with `kit/debate_rules.md`, `debate_brief.py` and `debate_check.py` (refuses numbers that aren't in our data, quotes that weren't said, stale dates; on failure the old debate stays). The team is fixed (Value, Momentum, Growth, Short Seller, Risk Manager); changing it or typing a question opens the Upgraded Plan pop-up. The debate written inside app64 is only the back-up. It starts empty; Start The Debate plays it like a live one (2 seconds of "is thinking", the turn, then reading time), and answers to sample questions play the same way. Only the five agents are shown; Swap Agents is locked. Rule (Zev): every turn answers the previous agent's point first, then makes its own case. Zev's private live debate room is a Claude page (artifact 6792974e-1cb2-47fb-ba36-89ba4557b4a9); its banner on the site was removed on December 24th, 2026 (Zev). The page carries a Beta label: "See how it works with AMD. The full list of stocks is available with the Upgraded Plan."
  - The sample's numbers are fixed at December 23rd, 2026. The live page reads `facts.json`, built by `python3 kit/debate_facts.py OUT.json` from public data. It is refreshed only when that file is republished to the Claude page.
- **Bodyguard** (`#/my-agents/bodyguard`, app68): the member's reasons for owning a stock, re-checked against each nightly update. Same fields and reader as Agent Hunt. Saved in `tw_guards` (+ `tw_guards_at`, newest change wins). The "Or Say It In Your Own Words" box was removed on December 24th, 2026 (Zev: no free text until the site is live and uses AI); its reader `words()` is still in app68. The Overview tab opens with "Your Team" (app66 `roster`): every guard, hunter and backed League agent; the account menu (app14) links to it with a count. News goes to the bell. A link sits under My Thesis on stock pages. The stock picker has tabs (My Portfolio, Paper Trading, My Watchlist; array `LISTS`) with every stock in each, guarded ones marked, and the 10 most traded companies by dollars (20 sessions, no funds) always below.
- **Morning Report** (`#/my-agents/morning`, app68 `build()`): one page from all agents on My Portfolio + watchlist + guarded stocks. Shows a labelled sample when the member has no stocks. The email button opens the paid-plan pop-up (needs a backend).
- **Agent League**: merged into the Strategy Lab on December 25th, 2026 (Zev). Old code and its picks since December 23rd, 2026 are in `archive/agent-league/`; `#/my-agents/league` forwards to `#/strategies`.
- **Earnings Crew** (`#/my-agents/earnings?t=AMD`, app70) and **Second Opinion** (`#/my-agents/second-opinion?t=NVDA&q=10`, app70): rules on nightly numbers, no AI call. The "So, What Will It Be?" choice, paper buy and past-decisions list were removed on December 24th, 2026 (Zev: not needed); old choices stay in `tw_second`. P/E wording always says "forward earnings"; drops say "from its high" with both dates, never "in the past year". The Paper Trading order form has a "Get A Second Opinion" button.
- **Fine Print Agent** (`#/my-agents/fine-print?t=NVDA`, app71, December 25th, 2026): what changed in a company's risk section, Then/Now in our own words with a link that jumps to the exact sentence on SEC.gov. Ten stocks (`fineprint.json`), the rest is the Upgraded Plan. Method, rules and the comparison code: `kit/fineprint.js`; refreshed by nightly step (0d) in `kit/nx.js`. A filing from the last 14 days also shows in the Morning Report.
- Shared helpers for these tabs: `window.TWMZ` (app68). A new tab = one row in TWMA.T (app64) + its own route check; bundle order 67 64 65 68 69 70 71 66.
- **Earnings Scorecard** (Earnings Crew, app70 `card`): the main Earnings Setups signals as colored boxes above the Before/After agents.
- **Bank revenue rule** (December 24th, 2026): for JPM, BAC, GS, MS, SCHW, IBKR and SOFI the reported revenue history is before interest costs and the estimates are after, so never compare them. First block of app5 sets `s.earn.gross` and blanks the mixed numbers; `kit/bankrev.py` (used by b1.py and bundles.py) does it in the nightly job. A missing sales estimate (`h.re == null`) is never a beat.
- **Agent Hunt** (since December 24th, 2026 no free-text box: step 1 = ready-made hunt cards or Build My Own, step 2 = rules, step 3 = put to work; agentic alerts; `#/my-agents/hunt`, app65; also linked from the Alerts page). Stacked rules checked against every covered stock when Tickerwise opens; plain-English reader with no AI call; values can't pass what a measure can be (`o` in F = drop-down scale such as beats 0–8, scores 1–10; `lo`/`hi` = limits on typed numbers; same controls in the Bodyguard); "30% from its all-time high" (also "less than 30% from") means DOWN 30% or more, so a $100 high alerts at $70 or lower; only "within", "near" or "less than 30% below" mean close to the high; new matches go to the bell. Saved in `tw_agents` (+ `tw_agents_at`), synced for members, newest change wins. Open to everyone for now, listed on Plans under Pro. `SHOW_PAID = false` in app65 hides TipRanks and Zacks before launch. No email yet (needs a backend).

## Accuracy Rules (December 25th, 2026, the 8 errors from the site scan)

- `kit/fixup.py` runs every night after `fpe2.py` and before `seo.py`. It sets next earnings dates from `erdates.json` (Yahoo Finance, pulled by `pullER()` in `kit/nx.js` step 0f), blanks any date that has passed, lists estimated dates in `NX.ER.est`, works out beta, hides Forward P/E 2Y where its earnings are a different kind, and stores the S&P 500 index move in `NX.SPX`.
- Beta = 5 years of monthly returns against the S&P 500. Blank under 3 years of prices. The old one was 1 year against the Nasdaq 100.
- Forward P/E 2Y is hidden when Zacks' own next-12-month P/E is more than 20% away from the site's Forward P/E (flag `mix`).
- Prices are stored to at least whole cents (`kit/bp.py`).
- `erOf(s)` in app5 = next earnings date with "(est.)" when it is an estimate. Use it instead of `erFmt(s.earn.next)` in new code. `s.earn.due` = a date that passed without new numbers yet.
- Risk Radar: a risk without a written note gets words that match its number (app5).
- Activity Feed and Predictions: only real beat/miss calls on a covered stock are saved and shown (app20).
- `kit/cents.py` (run.sh, before dow/ts) puts back exact closes from `hi.json`, because the nightly Yahoo price file still rounds to 4 digits.
- Earnings dates never show once passed, by three safeguards: the nightly Yahoo pull (0f), `fixup.py` blanks passed dates and stops if one remains, and app5 hides a passed date in the visitor's browser even if the nightly run failed.

## Stock Page On Phones (December 25th, 2026)

- `site/app72.js`, 760px and narrower only; the computer layout is untouched. Order: price, score (tap "See Why" for the five reasons), sliding section buttons, five key numbers, chart, then the cards.
- Nothing was removed: "More Numbers" opens the old stats, long cards show the first 360px with "Show All", and the cards in `FOLD` start closed. Famous Investors is a link to its tab.
- The phone chart is drawn from `TW.PX`; 1D shows regular hours and ends on the official close. The base site adds 4px to all phone text, so sizes in the CSS are 4px smaller than they look.
- Nvidia, 375x812: 27,756 px down to about 7,200; P/E 8,673 to 385; chart 2,830 to 610.
- Returns: fixed December 25th, 2026, see "Returns And Price History".

## Returns And Price History (December 25th, 2026)
- `kit/rets.py` is the only place that calculates returns, vs Nasdaq 100, beta, correlation and volatility, for the site and the report. Rules are in its header.
- What was wrong: wish-list returns ended two sessions early, holdings' returns started one session early, and November 23rd and 24th, 2026 were missing for about 115 stocks (bp.py fills a missing day with the day before). All 504 daily closes of all 168 stocks were replaced with Yahoo's exact closes.
- Every night: `pullCL()` (kit/nx.js, step 0g) saves the exact closes of the last 30 sessions, `rets.py pre` repairs px.json and corrects the data files before the score is built, `rets.py post` writes pub.json.gz. It also handles stock splits and warns about a missing day.
- The report shows the same numbers through its dataset `rets` (x.js reads it over analytics, wish and wishx). The nightly run must upload `data/rets.json` after run.sh.
- `qqq.json` = daily closes of the Nasdaq 100 fund (QQQ).

## Seasonality and Crashes & Recoveries filters (December 26th, 2026)
Technicals tab, every stock. Seasonality has a period dropdown (app5.js, data sea.json: every month's return) and equal bars for the stock and the S&P 500. Crashes & Recoveries has a period and a drop-size dropdown (app19.js, data dd.json: every drop of 5% or more over 12 years; the days since the last pull are added in the browser). Both files are pulled weekly (kit/nx.js pullSEA and pullDD) and written by kit/nx.py. Pages load them only on the Technicals tab.

## Score Record, the proof page (December 26th, 2026)
`#/score-record` (site/app75.js, data rec.json, kit/rec.py inside run.sh). A stock counts toward a score only on the days it has it, from the close that published it to the next one. Official from January 1st, 2027 (December 31st, 2026 closes); November 20th to December 31st, 2026 shown apart as early weeks. Never edit a past day. In the menu under Research, Find Ideas; linked from the score box and the method page.

## Nvidia first (Zev, December 26th, 2026)
Zev is giving many changes for the Nvidia page. Make them on Nvidia only, behind `window.TWNV(t)` (app19.js). When he approves Nvidia, make TWNV return true, and HAS in app74.js too, so every stock gets them; then check a bank, a fund and a loss-making company.
1. Financials: the bottom card, Revenue By Segment (bar, table and two lines), is gone; Where The Revenue Comes From stays.
2. Earnings is one page without a second row of tabs. Quarter By Quarter is gone: Quarterly Results repeats Financials, Full Statements; Post-Earnings Reactions (and Latest Earnings Call, for stocks that have one) moved to the bottom of Earnings (app74 `earn()`). The old address goes to Earnings.
3. Earnings Preview sits under Post-Earnings Reactions and opens in place (app74 `preview()`, parts from app19 `pvParts()`), with beat-or-miss calls inside it from 3 weeks before the report. The #/preview pages stay for the Earnings Previews list.
4. Short Interest: Squeeze Check sits between Short Interest and Short Interest Across Our Coverage. On every tab The Full Report banner is at the bottom, right above Ask AI.
5. Superinvestors (Institutions tab) is merged into Famous Investors (app12 `famousTab()`): Dataroma's top holders that are not among our 30, the count of owners and their average buy price. Both sources must be on the same quarter: refresh app12's 13F data (D) when NX.SI moves to a new one.

## Computer stock page, new order: trial on NVDA only (December 26th, 2026)
`site/app74.js`, 761px and wider. HAS() at the top decides which stocks get it (now only NVDA; return true = every stock). Nothing is deleted: 16 section buttons became 10 tabs with a second row, and Overview cards that moved are shown at `#/stock/NVDA/overview/<valuation|peers|headlines|view>`. VIEW in the file says which card shows where; an unlisted card falls to the bottom of the Overview. Phones keep app72.

## Valuation inputs: P/E and everything like it (December 26th, 2026)
P/E, P/S, forward multiples, both Compressions, EPS Growth, PEG, Market Cap and Rev Forward 1Y CAGR had been using earnings, estimates and share counts read once, on November 18th, 2026. Now `kit/yv.js` (nx.js step 0i) reads them from Yahoo for every stock on every run and `kit/yv.py` puts them on the site (`pre`, `post` in run.sh) and into the report (dataset `yv`, read by x.js). A P/E whose quarter is older than the latest report is left blank. "yv ERROR" in the run.sh output means: pull again.

## Strategy Lab (#/strategies, app73; Zev, December 25th, 2026)
- In the Trading menu, second after Paper Trading (Zev, December 25th, 2026; it was in Research for an hour). Not in the Research menu (both would light up), but it is a tab under Find Ideas on every Research page (app61).
- 23 rule-based strategies, $100,000 of paper money each, all bought at the December 31st, 2026 close. The page calls this a **January 1st, 2027** start (Zev; the market is closed that day). In strat.json the first day stays December 31st. They pick from every US-listed stock worth $10 billion or more (about 890 companies), not from our 168.
- The banner rewrites itself (`RACE()`, `story()` in app73): a daily countdown until December 31st, "The Race Started January 1st, 2027" from January 1st on the visitor's own date, then the trading day, leader, last place and S&P 500 after every nightly update. Nothing to edit by hand.
- Every night: `kit/strat.js` (paste `kit/strat.min.js`) pulls the whole market on a Yahoo tab, applies the rules and returns picks and prices; `kit/strat.py run` (in run.sh) does the accounting and writes `strat.json`. Steps: kit/nx.js header, (0h). After editing strat.js, rebuild strat.min.js with terser.
- Picks are chosen at one close and bought at the NEXT close. Weekly strategies decide after the first session of a week, monthly ones after the first session of a month, Fear Buyer any day. Missed nights catch up by themselves; a decision due on a missed night is taken on the next good one.
- **Never edit or delete history in strat.json, never change a rule after the start, never drop a loser.** A new idea = a new strategy (rule in strat.js, key in strat.py, row in app73's `A`) with its own start; strat.py doesn't support a later start yet, so add that first.
- **No Tickerwise Score in it for now** (Zev: we only score 168 stocks). When every stock has a score, remind him: pre-launch checklist, item 26.
- Follow = `tw_strat` {key: {d: day}} (+ `tw_strat_at`, newest change wins), free account needed. The follower's value is worked out from the strategy's own curve.
- Rehearsed with a made-up year (missed nights, a stock split, blank prices, a thin pull). The first real start is the run of December 31st, 2026, using the picks saved on December 30th.

### Nvidia returns, one place (December 26th, 2026)
Zev's yes: on NVDA (computer layout only) the Returns box is hidden in Technicals, and the Performance bars moved into the NVDA column of Relative Strength Vs The Market (app74 returns() and noReturns()). Phones and other stocks unchanged. app74 ords() fixes "21th" on every stock.

### Crashes & Recoveries daily (December 26th, 2026)
Zev wants it daily. `kit/ddup.py` (run.sh) adds each new close to dd.json every night from prices already read, S&P 500 included; the full 12-year pull stays weekly as a check and after splits.

### Insider signal wording (December 26th, 2026)
app74 insNote(), every stock and phones: the signal box explains that only informative buys and sells count and why the others are left out. It replaces the plain note above the card (.ins-only in app2.js on the Wix page, hidden).

### Nvidia layout on phones too (December 26th, 2026)
Zev's standing rule: every change also on the phone. app74 phone() gives NVDA phones the same ten tabs (5 by 2), second row and moved cards; app72 still draws the phone header, chart and folding, and leaves moved-card tabs unfolded. HAS() now decides both. Zev wants to be asked about all stocks in every reply until he says yes; he is going through the tabs first.

## Market bar on every page (December 26th, 2026)
`site/app76.js`. Computers: nine markets with day charts; phones: S&P 500, Dow Jones, Nasdaq. Data strip.json (nightly). It hides the dark status line, the moving tickers and the My Portfolio / My Watchlist strip, and moves "168 stocks scored" under the home search box. Zev may ask to go back: set `ON = false` in app76.js. Version before it: commit 2b3fcb3. Same day, app27.js: the TICKERWISE SCORE label never covers other words (hits(), place(), fit()).

## Account sync: portfolio looked empty after a login (December 26th, 2026)
Wix refused reads ("WDE0014 requests per minute exceeded"). The old app14 pull() treated that as "nothing saved" and push() created a new, nearly empty MemberSync record; the phone then loaded that one. No trades were lost (Schwab portfolio, 33 trades, in the older records). app14 now: refused read = stop and retry, no writing before a good read, best record wins, an empty device never replaces a filled account. Test: /tmp/synctest.js style stub (six cases). Cleaned up December 27th, 2026 with Zev's yes: 76 duplicates removed, his main record kept. Backup of all 77 is in the admin-only Wix collection MemberSyncBackupDec27; ask Zev before deleting it.

Market bar look (Zev, December 26th, 2026): navy like the home page, status line on top, graph on its own row, clear lines between markets. The white compact version is commit 8fa9a88. Zev picked the white strip for every page (December 26th, 2026; class `b5` in app76.js). He may ask to see the other versions again: design https://claude.ai/artifact/TwmPwwS4obx1TFDA1ZN1Xu shows them all. Code copies in `archive/market-bar/`: `app76-original-dark-bar.js` (commit 3c68389), `app76-fade-onebackground-whiteline-panel.js` (`?bar=1` to `4`, commit 8aff7e4), `app76-fade-whiteline-whitestrip.js` (`?bar=1`, `3`, `5`, commit e5b86f7). To bring one back, copy it over `site/app76.js`, bundle and push.

## Charts answer to a finger (December 26th, 2026)
Zev's rule: every chart, table and graph shows its numbers where you touch, with a moving line, on phones too. `site/app77.js` does it for all charts: a new chart only needs `data-tip` columns or a normal mousemove handler. tall() redraws small column charts taller on phones.

## Nvidia returns table (December 26th, 2026)
Relative Strength Vs The Market (app74 `returns()`): one table with 1 month to 5 years, "Beat by" / "Trailed by" words instead of pink cells. The four Returns Vs The S&P 500 boxes are gone on the Nvidia layout only (other stocks keep them until the layout is rolled out; before: commit 512a9ff). Nasdaq 100 history = qw.json (weekly closes from November 22nd, 2021, one-time Yahoo pull; rets.py moves days there as they leave the daily window) + qqq.json.

## Wish-list data in parts (December 26th, 2026)
The report's `wishx` dataset (every wish-list stock's card data, ~30 KB per ticker) passed the artifact tools' 4,194,304-byte read limit on Dec 25 (4.5 MB), so no later session could read it back. It is now stored in parts: `kit/wxparts.py split wishx.json OUT` cuts the alphabetized tickers into as many parts as needed (each ≤ 2.5 MB, about equal size; 2 parts today, about 7–8 with the S&P 500 added). Part 1 keeps the id `wishx` and carries a table-of-contents row `{k:'parts', ids:[…]}`; the others are `wishx2`, `wishx3`, … The report page joins them (`__wxParts` at the top of `files/x.js`), and `kit/prep.py` joins them into `data/wishx.json` before anything else reads it, so no other kit script changed. Never publish wishx as one file again; split it before uploading and point `datasets/<part id>` at each part.

## Chart pop-ups on phones (December 26th, 2026)
Rule: on a touch, every chart's pop-up sits fully above the chart (below only when there is no room). app77 `lift()` does it for .tw-tip and `own()` for charts with their own pop-up; a new chart with its own pop-up must add its class to OWN. The Last 12 Months chart (app36 techChartSVG) is drawn at phone size on phones.

## Seasonality (December 26th, 2026)
Numbers on both bars (stock and S&P 500), stepped apart when they would touch. Phones: drawn 950 px wide with a draggable slider: app77 `slider()` adds one under ANY chart wider than the phone.

## Financials and Earnings charts (December 26th, 2026)
- `site/app78.js` redraws the base site's Quarterly Revenue chart: growth, net margin and revenue bands, a number on every dot and bar. Its `FILL` list holds Q3 2026 net margin and growth for 59 stocks whose feed (`fincharts`, field npm) had no net income yet, read from stockanalysis.com's quarterly income statement. It is used only where the feed is empty; add the next quarter the same way if npm is still missing.
- `site/app77.js` `pair()`: Actual Vs Estimate shows Revenue and EPS together. Report History keeps its buttons.
- NX.SEG numbers are 12-month totals, not quarters. `mixChk()` in app5 warns when the source's parts differ from the company's own 12-month revenue by 5% or more (Nvidia by region, Intel by segment).

## S&P 500 forward P/E every trading day (December 26th, 2026)
Zev: "I would like this updated on a daily basis." FactSet publishes the forward P/E weekly. `kit/spe_daily.py` (run by run.sh right after nx.py) keeps FactSet's own value in nx.json SPE as `fv` / `fd` and sets `v` / `d` = FactSet's P/E x (latest S&P 500 close / S&P 500 close on FactSet's date), using tonight's dow_raw.json and the repo's dow.json. No new pull. A new weekly FactSet read (spe_raw.json) replaces SPE and resets the anchor. The chart (site/app26.js) shows the close date as "Today" and explains the method in its source line; every other page that reads SPE.v gets the daily value too.

## SEC switch (SEC first; Zev, December 26th, 2026)
Zev: "lean on SEC EDGAR data as much as possible because that's free ... whatever we can get from there, I'd rather get from them as opposed to Yahoo or TipRanks or anywhere else." SEC EDGAR (sec.gov, data.sec.gov) is free, official and allowed on the public site (credit "Source: SEC EDGAR filings"; never the SEC seal or logos; never "SEC"/"EDGAR" in a business name or domain; at most 10 requests a second). EPS estimates: Zacks consensus via Nasdaq.com (Zev, same day). Fiscal.ai stays only for revenue estimates past the next 2 quarters and for foreign filers.
The scheduled runs keep each item on its current source until it is marked LIVE here, so the report and Tickerwise never mix sources for one number. Mark an item LIVE only after its build is checked side by side on every stock.

| Item | Now from | Moves to | Status |
|---|---|---|---|
| Raised Capital, share sales (424B, 8-K 2.03/3.02) | SEC | SEC | LIVE |
| Fine Print (10-K / 10-Q) | SEC | SEC | LIVE |
| Quarterly results: revenue, net income, operating income, free cash flow (fincharts, wishx fc A rows) | SEC | SEC XBRL companyfacts via kit/sec.js + kit/sec.py + kit/secwx.py | LIVE (Dec 27, 2026: 335 stocks; kept on the old source: foreign filers ANT BZUN CCJ DPRO ESLT NIO SHOP XPEV MNDY NBIS; SEC companyfacts stale (latest quarter over 150 days old, SEC API lag) AEP C CEG D DLR DUK ETR EXC NEE PLD SO SRE WMB (PEG PCG too, not built yet); VMRK has no 10-Q yet) |
| Balance sheet, goodwill, intangibles, deal cash, write-downs (goodwill dataset) | SEC | SEC XBRL | LIVE (Dec 27: 209 rows updated, 124 new; BMNR and NFLX kept as built by hand) |
| Operating / FCF / net / gross margins, employees (fs, zx) | SEC + Yahoo | SEC XBRL last 4 quarters (+ Yahoo employees) | LIVE (a margin the filings lack, e.g. insurers' FCF, keeps its Fiscal.ai value and fs.src says so) |
| Growth and margin card boxes from TipRanks earnings history | TipRanks | SEC actuals + estimates | proposed |
| Shares outstanding, dilution, cash runway (fiscal dataset, capital) | SEC (shares) | SEC XBRL (dei cover-page shares, diluted shares) | LIVE for shares and dilution (282 stocks); cash runway still Fiscal.ai / Yahoo |
| Insider trades (informative only) | TipRanks | SEC Form 4 (open-market P/S codes; 10b5-1 flag) | proposed |
| Famous Investors 13F holdings | Dataroma | SEC 13F-HR | proposed |
| Quarterly EPS estimates (fc E rows) | Zacks via Nasdaq.com | Zacks via Nasdaq.com (ni = EPS x latest SEC diluted shares; revenue estimate: Fiscal.ai where present, else Yahoo current and next quarter) | LIVE (Dec 27: 380 stocks; BRK-B has none; quarters over 4x the median of the others and over $1 are dropped as data slips, e.g. BSX Jun 2027) |
| 5-year closes, intraday (fprices) | Fiscal.ai | Yahoo | building |
Side-by-side check, Dec 26, 2026 (171 stocks, 3,288 quarterly numbers): 89.6% identical before mapping fixes; see the Stocks project doc claude/data-source-decisions.md.

### Check, December 27th, 2026 (kit/sec_check.py, every stock with stored Fiscal.ai numbers)
294 stocks, 7,057 numbers: 89.4% within 1%. 128 stocks match on every number; every other stock has a written reason below.
| Dataset:field | Within 1% |
|---|---|
| fincharts rev / ni / op / fcf / gm | 91.4% / 84.3% / 97.7% / 92.5% / 98.6% |
| wishx fc rev / ni | 86.7% / 93.6% |
| fs op / net / fcf / gross (Fiscal.ai last-12-month statistics, period-aligned) | 76.9% / 72.4% / 71.9% / 81.2% |
| goodwill gw / ia / ta / eq | 96.3% / 92.4% / 99.5% / 88.8% |
Reasons (deliberate choices or verified filings):
- Banks and brokers (JPM BAC GS MS SCHW IBKR SOFI, RKT): revenue after interest costs, what the estimates use.
- Net income = NetIncomeLoss (attributable to the company); Fiscal.ai sometimes shows income including minority interests or continuing operations (BA, ONDS: differences we have not traced line by line).
- FCF = operating cash flow - capital spending exactly as filed; Fiscal.ai's FCF adds/excludes items (AVAV, AMPX, AMD Jun 2025, ACHR).
- Wish-list fc rows before the switch were TipRanks revenue / net income, which use company-adjusted or differently-dated quarters (COST 12/16-week quarters, MET total revenue, LUNR, COIN, IREN).
- fs: Fiscal.ai's statistics are trailing-12-month as of their own read date and definitions (adjusted operating income for some); SEC uses the last 4 filed quarters.
- Goodwill/intangibles: Fiscal.ai merges some intangibles (RKT servicing rights, ISRG, WELL, TTWO, SOFI, SMR) or uses total equity incl. minority interests (MCK, LNG, PM, MPC, SPGI, MMM, BLK, BMNR); JPM goodwill as filed $52.7B.
- Verified against the filings: KO's Q3 2026 revenue equals Q2 ($13,380M both, 10-Q); LHX Q4 (Jan 2026) = full year minus 3 quarters (10-K tags the year with Q4 dates); APLD May 2025 / May 2026 quarters missing (no annual facts in the filings); INFQ Mar 2026 revenue $9.91M per the Aug 18, 2026 filing (Fiscal.ai $9.0M); RCAT changed its fiscal year, so the filing's recast Jul-Sep 2024 quarter differs from Fiscal.ai's old one.
- Stale or foreign: see the table above.

### Kit (December 26th-27th, 2026)
- `kit/sec.js` on a www.sec.gov tab: `window.STK = [tickers]; pullSEC()` (raw facts stay in window.__RAW), `buildSEC()` -> window.__B, then `exportSEC(list)` in 44,000-character chunks read with get_page_text (the whole __OUT is 2.7 MB) -> `kit/secx.py sec <export> sec_raw.json`. `pullNQ()` on a www.nasdaq.com tab -> nq_raw.json (Zacks quarterly EPS consensus); Yahoo employees and next-2-quarter revenue estimates -> ye_raw.json.
- `kit/sec.py` -> /home/claude/tw2/data/sec.json (a copy is committed as `sec.json` in this repo, read Dec 27, 2026, 381 companies): per ticker the last 13 quarters (label = quarter-end month), Zacks EPS estimate quarters, last-4-quarter margins, balance sheet, goodwill trend, deal cash, write-downs, share counts; `stale` = latest quarter over 150 days old.
- `kit/sec_check.py DIR` compares sec.json with stored numbers; `kit/secwx.py DIR` writes sec.json into fincharts, wishx (joined), goodwill, fiscal, capital, erscore. Build batches: after writing a new stock's wishx t/ta rows, pull it with sec.js and run secwx.py `--only` for it.
- Rules (header of kit/sec.js): direct 3-month facts, year-to-date differences as of the same filing, Q4 = year - 3 quarters; quarter-ends within 10 days merge; facts 50x off another filing of the same period are dropped (ANET); full year tagged as a quarter rebuilt only at fiscal-year end (LHX; QBTS kept); revenue never negative; the largest current revenue tag wins (MET); utilities' RegulatedAndUnregulatedOperatingRevenue (XEL); banks use revenue after interest costs; net income = NetIncomeLoss; SYY uses CIK 96021.
- Report page (Dec 27): card notes name the source per row (m.js SRCN / FSN), the quarterly chart caption reads "Quarterly Results (SEC EDGAR Filings) And EPS Estimates (Zacks)" for SEC rows (index.html), Data & Methodology lists SEC EDGAR.

## Full Financial Statements (December 26th, 2026)
`site/app57.js` draws them for the tickers in `FIN_T` (AMD, NVDA), from `fin/<TICKER>.json`. `kit/fin.js` builds that file for any US filer on a www.sec.gov tab: `pullFIN('NVDA', 'NVIDIA', splits, fix)`. Splits restate old shares and EPS. `fix` holds numbers a filing shows only under the company's own label (Nvidia's capital spending before fiscal 2022, read from the 10-Ks). Check after a build: quarters add up to the year, revenue - cost = gross profit, net income / shares = EPS, cash + investments + receivables + inventory fit in current assets.
Quarters are named by the calendar (the quarter that holds most of the days). Refresh a stock's file after each new 10-Q or 10-K: this is NOT in the nightly run yet; add it when every stock has the page.
Nvidia first (behind TWNV): the income chart has revenue growth, gross margin and net profit margin as lines above the bars, a number on every dot (Zev, December 26th, 2026). `pr` in the data file = revenue of the periods before the first column, for its growth.
On Nvidia the Financials tab has five pages: Full Statements (`financials`), Revenue & Margins (`financials/revenue`), Long-Term Quality, Cash & Dilution, Goodwill & Deals. app74 `finView()` splits them; without a statements file both first pages show everything.
The key numbers row (P/E, target, next earnings ... More Numbers) shows on every Nvidia tab on computers.
Latest Earnings Call (app8 `callBox`): shown only when the headline names the company. Yahoo tags stocks that are only mentioned.

## Nightly cadence from Monday, December 28th, 2026 (Zev, December 26th, 2026)
598 stocks: the S&P 500 plus our non-S&P names. Holdings get everything written daily. Everyone else: numbers only Monday to Thursday, all writing on Friday (spread over the weekend), plus same-night writing for a non-holding that reported earnings, moved 5% or more, or had an analyst rating change. Friday only for everyone: Stock Risk, Raised Capital, Goodwill & Acquisitions, Bull vs Bear, What's Happening, revenue segments, seasonality, crashes and recoveries, long-term returns, Congress trades, ETFs, MarketBeat target history, Zacks Style Scores and Industry Rank, ownership and institutions, ETF net assets.

## My Portfolio and My Watchlist on computers (app79.js + app80.js, December 27th, 2026)
Same theme as the phone version (Zev: "go with the same theme for desktop"). Over 760px app79 sets class `mqd` on #app: header in one row, one dark card with every number (the white number row is hidden), six section buttons, then the cards in two columns, nothing folded. `HALF` lists the cards that take half the width; `pair()` gives a card without a partner the full row. The watchlist opens in Table view. The empty portfolio keeps the old page. `DESK = false` in app79 brings both old computer pages back.
Nvidia repeats removed the same day (approved): short ETFs That Own It on the Overview (full list in Owners > Institutions), and the quarterly chart and Valuation Multiples in Revenue & Margins (`GONE` in app74).

## My Portfolio on phones (app79.js, December 27th, 2026)
Zev asked for the same treatment as Nvidia: results on top, less scrolling, nothing removed. 760px and narrower. `ON = false` at the top of app79.js brings the old long page back.
Top: dark card with value, today, unrealized gain, upside, risk; More Numbers opens the 8 boxes; Settings / Switch opens the portfolio picker, New and Rename. Six buttons: Summary, Holdings, Analysis, Risk, Tools, Trades. `MAP` says which card goes where and which start folded (their closed header shows the first number). A new card not in MAP lands at the bottom of Trades. The page's own DOM order is not touched, only CSS order and classes.

## My Watchlist on phones (app80.js + app79.js, December 27th, 2026)
Same format as My Portfolio on phones, 760px and narrower. app80 `prep()` builds the cards once per drawing and `window.TWWLP` gives app79 the top card and MAP; app79 does tabs, folding and Show All. Buttons: Summary, Stocks, Analysis, Risk, Alerts, Edit. Analysis and Risk are app32's portfolio cards through `window.TWMPW(tickers)` (every stock counted equally; WLW swaps the wording, so a new sentence in app32 that says "your money" needs a line there). Nothing old was removed: the summary numbers are under More Numbers, the wide table is the Table view, alerts are in Alerts, column help is in Edit. `ON = false` in app80 brings the old page back.
Watchlist Edit: changes save at once; the page reloads once on leaving Edit, because app.js holds its own copy of the list from page load. Do not swap that reload for a redraw.

## Stronger top links (December 27th, 2026)
Zev felt the menu links stopped popping once the strip turned white. He picked option 3 of 4: links navy, bold, 15px from 1560px wide, 14 to 14.5px at 1240 to 1559, unchanged size below (bigger pushes the Upgrade button off the row), soft shadow under the header, strip numbers 14px gray. Computers only (981px and wider). Rejected for now: a blue line only; option 3 plus a blue line and a light blue strip (#2F6BFF 2px line, strip #F3F6FC). Before: `archive/market-bar/app76-whitestrip-before-stronger-links.js`.

## Saved login in the search box (December 27th, 2026)
Chrome filled Zev's email into the stock search for a second on every refresh. Cause: the old preview sign-up form in Wix's `index.html` still had an email and a password box, so the browser took `#navq` for the user name. app58 only cleaned up after loading. Now both boxes are gone from `index.html` (the form shell stays: app.js needs `#mform`, `#fname`, `#msubmit`, `#demonote`). Never put a password box back in `index.html`. The full live file is kept in `archive/index-html/index-live.html` (without the `wix-site-script` line, which Wix adds itself; strip it before any upload); update that copy with every upload.

## Number boxes centered everywhere (app81.js, December 27th, 2026)
Zev wants the title and the number centered in every number box on the site; the small line under it is centered too. `SEL` in app81 lists the row classes. A new kind of number box must be added there. Left out on purpose: stock cards, heat map tiles, lists, tables, boxes with charts or several rows.

## Blue brand strip above the menu (December 27th, 2026)
Zev's idea, approved for every page except home: the home page's blue as a thin strip (6px, phones 5px) painted inside the top of the header. `BRAND` and `body.tw-brand` in app76.js. Home stays without it because it is already blue.

## Customize Columns: drag and drop (December 27th, 2026)
The up and down arrows were replaced by a six-dot handle (app31 `dragList()`), used by My Portfolio and My Watchlist, which share the one window (`colModal()`). Mouse, finger and arrow keys work; the window scrolls by itself near the edges. Any new reorder list should use the same function.

## Tables locked at 10 rows (app82.js, December 27th, 2026)
My Portfolio > Holdings and My Watchlist > Stocks: Compact, Table and All Columns show 10 stocks at a time (first 12, changed the same day) and scroll inside, with the header and the first column frozen. On short screens the table stops at the screen height so the sideways bar stays in view. `ROWS` = 10, `ON = false` undoes it.

## Broken words in the data (kit/clean.py, December 27th, 2026)
TipRanks sent "void 0" as the rating of TQQQ and NASA and the site showed it. `kit/clean.py` runs every night in run.sh and removes void 0, undefined, NaN and similar, so a dash shows. Funds show a dash, never 0, under Analysts.

## Column explanations open above the table (app30.js column help, December 27th, 2026)
One box for every `th` on the site, always above the header row, over its own column, never over numbers. A `title` on a `th` is moved into the same box automatically.

## Negative numbers are always red (app83.js, December 27th, 2026)
Every negative number in every table, card and sentence turns red by itself (light red on dark cards). White text on colored tiles and chart drawings are left alone. `ON = false` turns it off.

## P/E beside every Forward P/E (December 27th, 2026)
Rule from Zev: no table with a Forward P/E may miss P/E. `window.twPE` (app5) gives the value and text (n/m = losses, dash = fund). In: All Columns, the base table (watchlist Table, theme pages; app38), Compare breakdown (app25), Peer Table (app19), Interest Rate Sensitivity (app63), Valuation And Growth boxes (app32). A new column joins a saved column order next to its neighbor (`slot()` in app31).

- **Column explanations, two boxes (December 27th, 2026):** `.ch-tip` (app30, every table) and `.tw-htip` (app40, only `#s2` All Stocks screener and `#es-t` Earnings Setups). Both open above the table header, never on the numbers; `twHtip(th)` keeps them from opening together. Any new header pop-up must follow the same rule: test by looking for ANY new visible box on hover, not one class name.
  The mouse-following code in app30 (`place()`, for chart pop-ups) must skip these two boxes (`isTip`). Always test header pop-ups with REAL mouse movement (browser hover action), not simulated events: simulated ones missed this bug.
- **AI Stock Finder banner** (`#scr-aif`, app23): at the very bottom of both screener pages, under the table and the column notes (Zev, December 27th, 2026). The `b` rules of `.ch-tip`/`.tw-htip` must skip `.twpc` (colored percentages), or the box grows after it is placed.

- **Chart pop-ups above the chart (December 27th, 2026):** `place()` in app30 now calls `lift()`: the pop-up sits above the whole drawing; no room = below it; else the top corner away from the mouse. Heat maps over 560 px keep it by the mouse. `UP = false` = old way.
- **Cash On Hand & Runway** (`site/app84.js`): MUST count money raised after the quarter (`since` in the data file: IonQ got $1.99B on October 16th, 2026, two weeks after its quarter ended; shares.json lists recent sales, the 10-Q's Subsequent Events note has the net amount). `past` = share sales; the box shows only the last 24 months, newest first, at most 4 boxes plus the total (Zev, December 28th, 2026). Four key boxes under the tiles; "A Closer Look At The Cash" adds five more: where the cash went last quarter (needs `acq`; buy, div optional), burn speed, your slice (`so` = shares on the cover two years apart, else diluted shares), cost of $1 of sales (`rev`), what if it spends more. the raise box never predicts a date, it gives the latest likely point (12 months before the cash ends).  a runway with a plane (replaced the battery December 28th, 2026): months counted from TODAY, grey stretch = since the filing, solid = faster burn, striped = extra at the slower burn, one number when the two are within 3 months, road always 36 months; red under 12 months, orange 12 to 24, green above; profitable = plane in the air.  Nvidia only until Zev approves; money-losing preview at `/?cash=1#/stock/IONQ/cash`. Data from `fin/<T>.json`, preview from `fin/cash/IONQ.json`. Counts cash, not net income. For the rollout: add `lti` (LongTermInvestments, only when they are securities that can be sold) to kit/fin.js.
- **Goodwill & Deals in depth** (`site/app85.js`): Nvidia only until Zev approves; money-losing preview at `/?cash=1#/stock/IONQ/goodwill`. Deals are read by hand from the filings into `fin/deals/<T>.json`. The three old cards are hidden there.

### December 28th, 2026: last round on Nvidia (Nvidia first, plus the IonQ cash preview)
- `fin/extra.json` holds facts read by hand from filings: `stk` (shares in other companies, taken out of Nvidia's cash), `past`, `give` (guarantees), `plat`, `cust`, `sp` (spending per quarter). When a new 10-Q arrives for NVDA or IONQ, update every one of these the same night, with the new quarter end as key. `sp` comes from SEC tags: ShareBasedCompensation, AmortizationOfIntangibleAssets, BusinessCombinationAcquisitionRelatedCosts (Q4 = year minus nine months). A big purchase reported as its own segment goes in the 7th slot of its quarter.
- app84: raise zone chart (months of cash left at each raise, dotted average, today), Buying/Staff switches and trend in "What Does It Spend To Make $1 Of Sales?" (`spend()`), Dilution Risk card hidden.
- app86 (new): "How It Makes Its Money" (Revenue & Margins), "Is It A Good Business, Year After Year?" (Long-Term Quality), plain-words line and row tips (Full Statements).
- app17: Post-Earnings Reactions uses the day that belongs to the report, on every stock. app36: "Between Its Floor And Its Ceiling". app13: ties share the best rank (Nvidia first).
- `est.json` (new, December 28th, 2026): analysts' average sales estimates (Yahoo: this quarter, next quarter, next fiscal year), written by kit/yv.py from the new yv.js fields q0r/q0n/q1r/q1n on every run. Feeds the striped forecast bars in "Is Growth Speeding Up?" (app86). The third bar = next fiscal year minus its first quarter; it only shows when the running quarter is the last one of the fiscal year.
- Merged repeats, Nvidia first (Zev, December 28th, 2026): app87 joins Bull Case Vs Bear Case and the Bull Vs Bear Debate (vote kept); app17 `reactOne()` = one earnings reaction card (newest report added, beat or missed on every row); the Seasonality clock is off on Technicals (still in the Motion Gallery) and the Seasonality card starts with a plain-words line. `rxAll()` in app17 is the one method for earnings reactions; app68 uses it through window.TWRXM.
### December 28th, 2026: industries, two scores, six tabs
- **Industries:** `ind.json` = sector and industry of all 826 stocks (800 companies, 26 funds). kit/ind.py (run.sh) sets each stock's group and pub.NX.IND; "ind ERROR" = a new stock without an industry: run kit/ind.js and add it. "Diversified" no longer exists; new groups: Real Estate, Media & Telecom, Tech Hardware, ETFs & Funds.
- **Scores:** kit/s2.py -> s2.json: c = Cash & Dilution (60% cash, 40% share change), q = Long-Term Quality (years of sales growth, profit growth, profit, spare cash, and return on capital), rc/rq = place in the industry (sector when under 5). Raw numbers `s2raw.json` from SEC filings (kit/fin.js in a sec.gov tab, one compact row per company; see the note inside): refresh weekly on Friday and after each earnings report. No cash score for banks, insurers, lenders and asset managers.
- **h in s2.json is a TEST** of the new Financial Health grade (cash and dilution, debt, goodwill). It is NOT live: it changes the main score. Wait for Zev's yes, then use it as P.b in kit/b1.py and fix the text in site/app30.js and "How We Score".
- **app88** (Nvidia first): score bands, Growth and Profitability grades on Revenue & Margins, "Is It Cheap Or Expensive?", closest rivals (window.TWPEERS), analysts in plain words, insiders, short interest, "What Could Go Wrong?", "The Stories That Matter". Company risk notes: fin/extra.json `risk`; other companies fall back to our own note or the plain question.
- The quarter chart's "today" now uses the same Forward P/E and P/S as the rest of the site (kit/yv.py post).
- To do at the rollout: `peerList` in the Wix file app.js picks chart rivals by score inside the theme (Nvidia: MPWR, LSCC); make it use window.TWPEERS like the table under it.

- Financial Health test, recomputed December 28th, 2026 (s2.json `h`, NOT live): 726 stocks; main score same for 563, +1 for 97, -1 for 66; average health 74.7 -> 77.9. Waiting for Zev's yes.

## Phone test and fixes (December 28th, 2026)
- `kit/mobtest.js`: phone test. In a browser tab at 375x812 on the live site, `eval` the file, then `RUN([list of #/ addresses])`; results in `MR`, summary with `SUM()` (sideways scroll, cut text, overlaps, text under 9.5 px, small tap targets, errors). The tab only runs while it is being driven. Folded cards on stock overviews give false overlaps.
- `site/app89.js`: phone-only fixes (<= 760 px). `tall()` stretches wide charts and scales labels back with CSS variables --p89a/b, --ta/--tb. `tables()` puts the crash reasons under the numbers and turns the returns table on its side. `boxes()` hides labels that do not fit the portfolio map.
- The heatmap (app5) draws 640x1240 on phones. The home P/E chart (app26) has a phone list `.ph89`.
- Latest Rating Actions on Nvidia: 20 rows from TipRanks + MarketBeat (`ratings()` in app88), behind the Nvidia-first switch like the rest of app88.
- Known and not ours: the "Built on Wix" label covers part of the bottom bar until the site is on a paid Wix plan with a domain.

## December 28th, 2026: standard page for every stock, and the Nvidia trial pieces
- `window.TWNV(t)` is now true for every stock that isn't a fund: the Nvidia layout is the standard for all existing and new stocks. Financial pages read `fin/<T>.json` (kit/fin2.js, fin2_dec.py, fin2.py; never overwrite the hand-checked fin/NVDA.json and fin/AMD.json). Test offline: `node kit/fintest.js [TICKERS]` (must say 0 problems). A new stock needs its fin file, splits and scores; refresh after each 10-Q/10-K.
- New Financial Health grade: kit/health.py + kit/b1.py. `scores_hist.json.adj` lets app14 `hist()` hide the method change from score history.
- RULE (Zev): a change asked for on one stock stays on that stock until he approves it for everyone.
- **NVIDIA'S PIECES ARE ON FOR EVERY STOCK since December 28th, 2026** (Zev: "implement every single change we made in NVIDIA ... for every single stock"). Any "Nvidia only" note elsewhere in this file about TWFAN, HIST, STORY, TW90, TW91, TW92, dominoes or combo() is history. Each piece hides itself when its data file is missing.
  - `own/`, `div/`, `opt/`, `about/` = one small file a stock, built by `kit/roll.js` (browser pull, read its header: how to get big data out, Yahoo's limits, why never range=max for dividends) + `python3 kit/roll.py <repo> <saved results folder> <date>`. run.sh commits the folders. **Refresh: own + div every Friday for the whole list. Options for the whole list as often as the run allows (about 25 minutes, 4,000 requests); a page shows the time of its prices and drops dates that have passed.** Never pull only the holdings.
  - `about/`: our own two sentences live in `kit/about1.txt` and `about2.txt` (ticker|sentence|sentence). NEW STOCK: add a line there, pull own/div/opt for it, run roll.py. Check the texts once a month for companies that changed (mergers, sold businesses). NVDA's file is hand-written (no "auto" flag) and is never overwritten.
  - `site/app95.js` writes "In 5 Minutes" and "Latest Report" on the spot from tonight's numbers by fixed rules (nothing stored). A hand-written `report/<T>.json` wins. For a hand-written `latest/<T>.json` (call read, slides, paid part) also add the ticker to `TW92H` in app92.
  - STILL NVIDIA ONLY because each needs a read filing or call: The Big Picture story (`story/<T>.json`), the call in 2 minutes with slides and the paid part (`latest/`), What Is Driving The Growth (`x.plat`).
  - TEST, not approved: `site/app96.js`, the stock page's links on the left, NVDA only and only with `?side=1`, `2` or `3` (1 = every page in groups, 2 = main links that open, 3 = icon tiles standing up); below 1100 px it uses app94's slim row. Seen December 28th, 2026: Yahoo (12 links), TipRanks (15) and MarketBeat (13) have the stock links on the left and they stay while scrolling; Seeking Alpha (12), Fiscal.ai (13) and StockAnalysis (9) have them on top and use the left for the site's own menu. On a phone TipRanks and Yahoo use one swipe row.
  - TEST, not approved: `site/app94.js`, tabs that stay in view while scrolling, NVDA only and only with `?bar=1`, `2` or `3` before the #.
- NVIDIA-ONLY pieces, each with its own switch: `TWFAN` app5 (12-month target high/average/low), `STORY` app87 (The Big Picture, story/<T>.json), `HIST` app57 (balance sheet and cash history), `t === 'NVDA'` in app86 (What Is Driving The Growth, from `x.plat`), `TW90` app90 (everything below). To roll out: open the switch AND make the data file for every stock.
- app90: n90-r recently viewed (list `tw-recent`, kept on the visitor's device), n90-a What Does It Do (about/<T>.json; check monthly) + locked Hear The Earnings Call, n90-s ownership pie + option prices, n90-o Owners page (own/<T>.json), n90-x Options page (opt/<T>.json), n90-t chart in plain words, n90-e latest report, locked.
- app90 n90-d Dividends (Financials > Dividends; button in app74 TF): div/<T>.json from Yahoo v8 chart `events=div&range=max` (ex-dates, split-adjusted amounts) + pay dates from the company's announcements. Refresh weekly.
- kit/opt.js + nx.js step (0k) was the Nvidia-only option pull; kit/roll.js replaces it. Before the site is public: options need an OPRA agreement; ownership should come from SEC filings; call audio needs a licence.
- Locked pieces have no content behind them yet: build it before selling the Upgraded Plan.
- Privacy: never refresh a group of files that equals Zev's holdings. A date in this public repo would reveal them. Use a wider mixed list.
- app91 "<Company> In 5 Minutes" (TRIAL, `TW91`): report/<T>.json, address overview/report, door on Overview. KEEP IT, FREE for now (Zev, December 28th, 2026).
- app92 Latest Report (`TW92`, latest/<T>.json + latest/<T>_plus.json): the real content behind the Earnings box. Free and paid split approved by Zev. Rewrite after every report: read the new transcript AND the one before it (promises). Preview the locked part with ?see=all before the #. The paid file sits in this public repo: move it behind accounts before selling the plan.
- Analysts (`TWFAN`): the chart is named 12-Month Analyst Price Targets, shows Number Of Analysts, and app88 hides the old 12-Month Price Targets card when the forecast is drawn.
- app93 Clean tab changes, every stock: read its header before adding a module that rearranges a stock page. New Overview cards must be listed in app74 VIEW, or they land last. app90 `combo()` = Combined Beat Rate (every stock since December 28th, 2026).

### December 28th, 2026: statements for the 40 companies without SEC data
- `fin/<T>.json` with `yh: 1` (TSM, BABA, ASML and 37 more: foreign companies, new listings, SYY, FDXF) come from Yahoo Finance, turned into US dollars, 4 years and 5 quarters. Built by kit/finy.js (browser) + kit/finy.py. Shares are per US-listed share (ratio table `RAT` in finy.py; check: market cap / shares = the price).
- `site/app97.js` corrects the source lines on their pages ("from SEC filings" -> what is true). A new page that names a source must be checked on TSM too.
- Nightly: when one of these reports earnings, run finy.js for it (T40 = [those tickers]) and finy.py. A new stock with no SEC statements goes the same way.

### December 28th, 2026: The Big Picture and risk notes, first 50 stocks
- Words live in kit/words/s*.txt (format at the top of kit/words.py). `python3 kit/words.py <repo> <SEC extract folder>` writes story/<T>.json and fin/extra.json `risk` + `src`. Without the extract the two sec.gov links are missing, so always pass it.
- How it was done: kit/secx2.js (sec.gov tab: press release, 10-Q, 10-K of each company), kit/facts.py (our numbers + our news + the extract = one sheet per company), then written by hand from the sheet. Every number must be on the sheet or simple arithmetic from it.
- Done: 50 well-known companies + NVDA. Not done: about 720 (Zev decides after seeing the cost). After a company reports earnings, its story must be rewritten or its date will look old.


## Earnings calls for every stock (December 28th, 2026, Zev: "anytime anyone reports earnings, we have to pull it")
- Page: #/stock/<T>/overview/latest (site/app92.js). It uses latest/<T>.json + latest/<T>_plus.json when latest/list.json has the ticker and no newer report exists; otherwise app95 builds the page from our numbers, so nothing old is ever shown as new.
- How to write one: kit/calls_rules.md. Tools: kit/calls.js (browser), kit/calls.py (text, digest, build with number check, all, due, todo, none).
- Every morning after the US market day a scheduled task does: DUE = python3 kit/calls.py all, dues(9) in the browser, python3 kit/calls.py due "...", then writes the new ones. The nightly run can't do it: it starts at 11:20 PM Israel, when most calls have not been held yet.
- When a company reports, its story (kit/words, The Big Picture + 12 risk notes, see above) is refreshed in the same run, and finy for companies with yh:1.
- kit/words.py: always name the new words files (python3 kit/words.py <repo> <extract folder> <file>), or it rebuilds all and old links get lost.
- Backlog runs (all other companies) until January 4th, 2027, 2 AM Israel: python3 kit/calls.py todo 12 prints what is left, biggest companies first.
- Their Slides, Explained (December 29th, 2026): 106 companies file their slides with the SEC, 37 of the biggest are read on their own websites (kit/slides_sec.json, kit/slides_rules.md, kit/slides.js). The other 600 or so: ASK ZEV LATER, not approved.

## Every Page Made Easier, Portfolio Over Time, Clean Page Moves (December 29th, 2026)

- **`site/app98.js` In Plain Words**: one card on top of 24 pages (Markets, Heatmap, Sentiment, Breadth, Fed Watch, Crashes, Short Interest and so on): the question, today's answer in color, one picture, what it means. All numbers are read from the page itself, so nothing needs updating at night. `NOTE` adds one plain sentence under card titles that need it (Sahm Rule, McClellan, CAPE). New page: add a builder to `P[route]`.
- **`site/app99.js` shorter pages**: small page header on phones, long lists show 10 rows on phones and 25 on computers with "Show All N", long pages fold their cards after the first two, wide tables become small cards on phones, swipe rows, Compare opens one topic at a time, Glossary opens a word on tap. Nothing is removed. New long list: add its selector to `limits()`.
- **`site/app100.js` Your Portfolio Over Time** (My Portfolio, Analysis): 21 numbers as charts, My Portfolio next to the S&P 500, 1D to 5Y. Data: `ph.json`, written by **`kit/ph.py`** in run.sh. It holds all stocks we cover, never a portfolio; the visitor's browser multiplies it with the visitor's own shares.
  - Real history: P/E, growth and margins about 5 years, forward P/E 10 quarters, beats 8 reports, price targets since May 2026, scores since November 20th, 2026.
  - Saved every night since December 24th, 2026, because nobody publishes the past: Forward P/E 2Y, PEG, Earnings Signal, guidance, Rated Buy. Never fill older days in.
- **`site/app101.js` clean moves**: the old page stays until the new one stands still (View Transition). Inside a transition the browser does not run requestAnimationFrame, so modules that place cards must use setTimeout.
- **`tw-load.js` (on Wix)**: files of one commit are kept by the browser, so a second visit does not download 4 MB again; the four base scripts start loading at once. Copies in `archive/loader/`.
- **`kit/fin_fix.py`** (run.sh): repairs share counts filed in thousands or millions (McDonald's showed 1,000 shares and an EPS of $3 million).
- **`site/app26.js`**: the Valuation page showed forward P/E 20.1 on a direct visit, 17.2 everywhere else. Fixed.

## Fund scores (Zev, approved December 29th, 2026)
- A fund is graded by the companies inside it. `kit/etf.py` runs in run.sh between bundles.py and snap.py: Earnings, Growth, Profitability and Financial Health = weighted averages of the holdings, Momentum = the fund's own price. A whole number, like the companies (Zev, December 30th, 2026; it had one decimal for a day). Under 80% graded, or IAU, BITX, TQQQ: no score (`ws` null). Results in `pub.NX.EF`. Full method: project doc claude/etf-scores-preview.md.
- If the log says "etf FAILED", every fund shows a dash that night. Fix it and rerun; never put the old 5s back.
- Holdings: `etf_hold.json`, refreshed weekly (scheduled task "Tickerwise: weekly fund holdings") with `kit/etf_hold.js` in the browser and `kit/etf_hold.py`. Zacks has the full lists but runs up to a month behind, so the newest top 25 from stockanalysis.com go on top. "etf WARNING: holdings older than 45 days" = the weekly task is failing.
- Same letters, other company: PRU in GDX is Perseus Mining. etf_hold.py prints "CHECK names" when it meets a new one.
- Site: app102 (reason and graded share on fund pages, How We Score, turns empty scores into a dash). Any new code that prints `s.ws` must handle null. app14 `hist()` and app100 hide fund scores before December 29th, 2026 (other method); score moves under half a point are not reported as changes.
- Score Record: rec.py leaves funds out, so companies and funds stay apart. The early weeks before December 29th, 2026 keep them, as published.

## Fast loading, heatmap, screener (December 29th, 2026)
Zev: "make sure that we don't get this" (the Loading screen on refresh).
- **Loader** (`tw-load.js` + inline script in `index.html`, both on Wix; sources in `archive/loader/early.js`, `build.py`, live copies `archive/loader/tw-load-live.js` and `archive/index-html/index-live.html`). `pub.json.gz`, `site/bundle.js`, `app*.js` (and `priv.bin` only with the key) are kept in Cache Storage `tw-files-1`; fingerprints in localStorage `tw_files`. Checked under 10 minutes ago: start from the kept copy at once. Older: ask GitHub (max 0.7 s), wait max 3.5 s for new files, otherwise start with the kept copy and show "New numbers are ready · Show" (`#tw-new`). A damaged copy is fetched again once. Offline works. So a push can take up to 10 minutes to reach a browser that was just open; `?v=<anything new>` checks at once. **Fixed December 29th, 2026, 3:50 PM:** GitHub's API allows 60 questions an hour per internet connection; once they were used up (tests and tasks on Zev's computer), the old copy stayed for up to 12 hours, even with `?v=`. Now the loader compares with the normal GitHub copies (at most 5 minutes old): a `?v=` link waits for them, a normal visit starts at once and shows "New numbers are ready". NOT LIVE YET (December 29th, 2026, the upload to Wix failed): `archive/index-html/index-next.html`, built from the current `early.js`, makes a refresh ask first and wait up to 6 s for a new version. Upload it as index.html, test a refresh with an old copy, then rename it to index-live.html.
- **Portfolio vs S&P 500 chart** (`app31.js bench()`): RULE FOR EVERYONE: both lines start at the first amount of money, never at 0.
- **Your Portfolio Over Time** (`app100.js`): the 5 tabs sit in two rows on phones, no sliding.
- **Heatmap** (`app5.js`): a ticker in every box, the % only where it fits, a bigger map with every %, and tap shows the company and change first.
- **Screener** (`app28.js`): 40 rows first, 60 more while scrolling (was all 800 rows x 45 columns, a 1.4 s freeze on a computer). The base page's hidden old table is no longer filled. The Stock column now sorts by ticker.
- `ts.json` is downloaded once (`window.TWTSJ`), shared by app36 and app53.
- Publishing while another chat works on the repo: `kit/pub.sh "message"`.

## Stock chart: red and green, and the full chart (December 29th, 2026)
Zev: "shows red and green in the chart and shows the break even", and "do you have the ability to turn this into an actual chart?"
- **Every stock:** the chart is green above a dashed break-even line and red below it (1D: yesterday's close, other ranges: the first price). Phones `app72.js chart()`, computers `app30.js ptlDraw()`.
- **`site/app103.js`, the full chart, AMD ONLY until Zev approves it** (`PREVIEW` list). 1D to 5Y, share of the time in the red, settings gear (style, averages, bands, support, 52-week, target, volume, RSI, MACD, events, compare), candles, measuring, full screen. Choices in localStorage `tw_chart1`.
- **To roll out:** `ON` returns true, pull `ohlc/<T>.json` for every stock (about 28 KB each, 22 MB for 800, so plan one shard or fewer days first), then remove the old charts.
- Data: `kit/ohlc.js` + `kit/ohlc.py`, nightly step (0l) in `kit/nx.js`.

## Build My Portfolio (Zev, December 29th, 2026)
- `site/app104.js`: `#/build-my-portfolio` (six short parts, then the result), `#/build-my-portfolio/saved/<id>` (follows it) and `#/owner` (Owner's Desk, opens only with the owner's key). Links: Research › Tools on computers, the top of the phone menu, site search.
- **Which stocks may show up:** `kit/bmp.py` (run.sh, after s2.py) writes `bmp.json` every night. The rules are in its header and in RULES on the page: change both. Answers change order and sizes only.
- **The name:** Tickerwise share = the money still sitting exactly where the calculator put it. 100% = nothing changed. The biggest moves are in the name, e.g. "85% Tickerwise · More Drones (5% → 15%)". Each category also has a label (Calculator's Choice, Resized, Hand-Picked, Only 1 Of 5).
- **Saved:** `tw_built` + `tw_built_at` (synced in app14): the member's sizes `w` and the calculator's `o`, compared with the S&P 500 from the same day. 2 on a free account. Cash earns nothing; gold follows IAU.
- **The owner's log:** Wix collection `BuiltLog`. Every build and save is locked in the visitor's browser with owner_pub.json (same format as priv.bin); only the owner's key opens it. Anyone can add a line, nobody can read one. No names, ages, money or answers. Tests: set sessionStorage.tw_nolog = 1 first. Never handle the owner's key.
- Words: "example", "pretend money", never "we recommend". Keep both big warnings and the check box. A lawyer must read it before launch (pre-launch checklist, item 27).
- **Columns in a category:** COLS in app104 (Tickerwise Score, Value, Goodwill, Dividend, Forward P/E, Sales Growth, Your Share). Tap a title to sort inside that category, tap again to reverse, a third time for our own order. Missing numbers always go last. On phones the numbers sit under the stock name, in line with the titles.

**Your Portfolio Over Time, the gap (Zev, December 29th, 2026):** every chart shows Starting Gap and Ending Gap for the chosen period, and the touch box shows the gap on that day (`gap()` in app100). P/E, PEG and scores: % above or below the S&P 500. Numbers that are already a %: the difference in points. A new number in M gets it automatically. Arrows ↑ ↓ after higher / lower. The last box, on the right (Zev: "that's the bottom line"; `chgBox()`) is the one number for the whole period: P/E and PEG = how much cheaper or pricier than the S&P 500 you got (ratio of the two moves), % numbers = your change minus the index's in points, scores = like P/E.

**My Portfolio and My Watchlist match tab for tab (Zev, December 29th, 2026):** Summary, Holdings / Stocks, Analysis, Risk, Alerts, Tools, and Trades / Edit. RULE: a new card in one of these tabs goes into both pages (app79 MAP and app80 MAP). My Portfolio got Alerts (app80 `pfAlerts`: Upcoming Earnings and the locked email alerts). My Watchlist got Your Watchlist Over Time (app100 `TWPTW`, every stock counted equally every day), Earnings In The Next 14 Days, Allocation, and Tools (app34 `TWP34W`: Doctor and What-If with $1,000 in each stock; Check This Watchlist; Copy Your List). Portfolio only, because they need real trades: Rebalancer, Tax-Loss Harvester, Concentration Risk, Closed Positions, trades and dividends. Phones: 4 + 3 buttons.
- **My Built Portfolios** (`#/build-my-portfolio/saved`, Zev couldn't find his saved one, December 29th, 2026): third tab next to My Portfolio and My Watchlist (`TWPWT` in app31), in the account menu with the number saved, and in the phone menu. One tab per saved portfolio, plus Build Another.
- **Why Were These Exact Stocks Chosen?** (`WHY()` in app104, on the result and on every saved portfolio): a locked paid-plan button. The one-page summary is NOT built yet. The calculator already knows every reason (answers, rules, `fit()` parts, runners-up), so it can be written from fixed sentences; AI is only needed to make it read nicer. Avoid "chosen for you": it sounds like personal advice.

## 800 companies (December 29th, 2026)
Zev asked for exactly 800 companies. The 26 biggest we lacked were added, all foreign with US-listed shares: SKHY NVS AZN SHEL HSBC TM RY SAP MUFG BHP TTE TD NVO SAN SONY BUD UL HDB SMFG RIO UBS SNY IBN BBVA BTI MFG. With the 26 funds the site holds 826 (`TWX.S.length`). On the page say "800 companies and 26 funds", never "826 companies" (app28 and app76 count the funds themselves).
- **Statements:** kit/finy.js + kit/finy.py, `yh: 1`. `RAT` = ordinary shares per US share (SKHY .1, SHEL 2, HSBC 5, TM 10, BHP 2, HDB 3, SMFG 1.2, SNY .5, IBN 2, MFG .2). Never divide a home-share number by a US price without it. `kit/finy_fill.json` = quarters Yahoo lacks, from stockanalysis.com, only where both sites agree. Banks are in `BANKS` (sales after interest costs, no gross margin, no free cash flow).
- **Full results only twice a year: BHP, RIO, UL, BTI** (`half: 1` in fin/<T>.json, HALF in kit/yv.py). No quarterly income or cash flow anywhere: app86 `halfY()` uses the fiscal year, app85 and app57 follow it, app86 `halfW()` fixes the words. A half year is never split into quarters. A new one: add it to finy.py, yv.py HALF and app86 HALF.
- **kit/yv.py:** NOREV (11 foreign banks: sales estimates blank), NOEPS (SMFG, HDB: next year's EPS blank, wrong share basis). Companies reporting in another currency show a dash for P/E, Forward P/E and P/S.
- **TipRanks targets on the wrong share basis were left out:** RIO (Atrium $4.01), BHP (RBC $38.99), SNY (BofA $133.65, RBC $112.26). The nightly read can bring them back: averages without them were 94.25, 91.25 and 63.30.
- **Dividends** of TM MUFG SONY HDB SMFG MFG SKHY come from stockanalysis.com (Yahoo's list stopped in 2025).
- **Options read before the market opens** have a false 0% day change. It must be null (a dash).
- **Trap:** /home/claude/tw2/data keeps copies (whatsup, qstats, bullbear, zstyle, qhist, nx) that overwrite the repo files in run.sh. After adding stocks by hand, delete those copies first.
- **Trap:** the live site can show the old numbers for 5 to 10 minutes after a push (GitHub's copy, then the browser's). Open it with a new `?v=...` to check.
- Still missing for the 26: which ETFs hold them (etfdb.com showed a security page).
- **My Built Portfolios = My Portfolio's own page (December 29th, 2026).** Zev: "exactly like my portfolio, the same views". app104 `built(p)` turns the saved portfolio into a locked one in `window.TWBP` (everything bought on the first day; cash kept apart in `cash`; gold = IAU) and calls `TWMPAPI.page()`; app31 `BP()` uses it only while the hash is `#/build-my-portfolio/saved`, `lockPage()` draws the cards, `save()` never writes a locked one. `TWPFON()` = "a portfolio page is open" (My Portfolio or a built one): use it instead of testing the hash. Every card added to My Portfolio through `__mpAfter` shows up here by itself. Differences on purpose: no adding, importing, dividends or tax tool; two number boxes compare with the calculator and the S&P 500; the chart has a third line; the top and bottom warning, the paid summary, What You Changed and Delete stay; Trades has "Copy It To Paper Trading" for people who want to change something. The page before: archive/my-built/app104-before-same-tabs.js.

## Dividends, funds, New IPOs, Stay Invested and four ideas (Zev, December 29th, 2026)
- **app105** automatic dividends (`TWDV(P)` is asked by app31 `calc()`; `P.noAuto` turns it off per portfolio; rules in the file header), cards Dividend Income and What You Really Own, and Markets > Calendar > **New IPOs** (Zev's name for it, it was "New Companies" for an hour). Data: `divs.json` (kit/dv.py, from div/ for stocks and divf/ for the 26 funds, both weekly from kit/roll.js), `etf_hold.json`, `ipo.json` (kit/ipo.js pull, kit/ipo.py, our own words in kit/ipo_words.json).
- **app106** `#/stay-invested`: worked out in the browser from dow.json (`TW37.load`). Keep the honest lines (missing the worst days helps more, small falls are no bargain, single stocks may not come back).
- **app107** Broken Or On Sale? (sixth Portfolio Check tool `#/sale-check` for the visitor's own stocks, moved out of Alerts December 29th, 2026; page `#/broken-or-on-sale` for every stock), As One Company (Analysis), How Often Should You Look? (Risk), Fire Drill (`#/fire-drill`, card in Tools; plan in `tw_drill`, synced; shows on Summary when SPY is 10%+ below its one-year high). Data: `sale.json` and `co.json` (kit/sale.py). NOT on stock pages: Zev approves those one stock at a time.
- With 800 companies the sale test is weaker than the first one: 64% / 12% against 52% / 30% (it was 79% / 7% against 48% / 32% with fewer companies).
- Testing a branch: `sessionStorage.tw_ref = <40-character sha>` makes app105 and app107 read their data from that commit.
- The purple Upgraded Plan badge in card titles is styled in app105 (white text, level with the title).
- As One Company opens the funds up (Zev, December 29th, 2026): every holding of a fund with a list in etf_hold.json counts for its weight (`TWFUND` from app105). The top line always says how much of the portfolio is counted and what is left out: he compared the total with his portfolio value and they must add up.

## Portfolio Check moved to the visitor's own pages (app108.js, Zev, December 29th, 2026)
- **STANDING RULE (Zev, go on record): anything changed in My Portfolio is also changed in My Watchlist and in My Built Portfolios.** Cards added through `__mpAfter` cover Portfolio and Built; the watchlist needs `TWPTW` and its own MAP in app80.
- X-Ray, Risk Scan, Crash Test, Fire Drill and Correlation are one card in the Tools tab of all three pages (`TWCKCARD`). `TWCK()` = the list being checked (`sessionStorage.tw_ck`), read by app17, app19, app107 and the path on top (app58).
- The Research menu has one line, `#/portfolio-check`: opens the Tools tab of My Portfolio, else My Watchlist, else a built portfolio, else a page that sends people to Build My Portfolio.
- Research pages show only the row of tabs they are in (app61). Markets pages still show all three rows.
- **Six tools now** (December 29th, 2026): `#/sale-check` was added as the sixth.
- **Robots (`svg.bt`, app67):** the Wix loader styles its own loading box `.bt{padding:26px 0 60vh}`, which pushed every robot out of its box. `svg.bt{padding:0!important}` cancels it; don't remove.
- Strategy Lab is in both the Trading and the Research menu (his request).
- **Menu (Zev approved, December 29th, 2026):** Research has a fourth column, Check My Stocks, with the six tools by name (its own section in the phone menu). A press opens the tool filled in with the list on screen, else the last one checked, else My Portfolio, My Watchlist, a built one; with no stocks it opens `#/portfolio-check`. app61 skips this column. `#/broken-or-on-sale` is now called Stocks Down 30%; Broken Or On Sale? is the visitor's own `#/sale-check`.
- **Five tools again; Fire Drill moved into Crash Test (Zev, December 29th, 2026).** Card `#s7-d` (Practice This Crash) under the test on `#/crashtest`; `#/fire-drill` redirects there. The scenario buttons pick the crash (2020, 2022, 2008), else a surprise one. The plan (`tw_drill`: a, n, at, h = hidden until that day) shows on top of Summary when the list itself (`ownDrop`, from the trades, so deposits and withdrawals don't count) or the S&P 500 is 10%+ below its one-year high, with Hide For 30 Days. The third promise shows in `#/sale-check`.
- Broken Or On Sale? has the tabs All, Broken, In Between, Can't Tell, On Sale (empty ones hidden).
- **Missing buying dates (Zev, December 29th, 2026: "spell this out very clearly"):** app107 `noDates(P)` finds 3+ stocks (and half the portfolio) with one buying date at prices the stock did not trade at that day; `dateCard()` says on Summary what is right and what only starts that day, and lets people fill in real dates (`dk: 1` on the trade). `tw_nodate` = hidden, per portfolio.
- Technical Breakouts has a Death Crosses group next to Golden Crosses (app36, drawing in app98).

## Trading Patterns (app109.js, Zev, December 29th, 2026)
`#/trading-patterns`: 16 hand-drawn patterns (array `PT`), three filters, a five-question quiz, three rules. Education only, no stock data. Menu: Research › Tools; tile on All Tools. **Part 2 (stocks in a pattern now) is not built.** Zev, December 29th, 2026: test first, build it only with patterns that beat chance, else say so on the page. Test: `kit/patterns.js` (finder, recognizes all 16 drawings) + `kit/patterns_test.js` (run on a query1.finance.yahoo.com tab: `pullPT(tickers)`, `testPT()`), 800 stocks, 10 years, 50,777 patterns, entry at the close after the breakout, compared with all stocks on the same days. 21 pattern/direction pairs at 5, 21 and 63 days: largest t is 2.1 of 63 numbers, which is what chance gives. Right way a month later 49.8% against 49.5%. Planted 1.5% edge is found (t 4.4), so the test works. Breakouts up on 2.5x volume: +2.1% in a month, but not more often up (55.0% against 55.1%), median below the average stock, most of it from 18 cases, and heavy-volume days without a pattern do about the same: volume, not the pattern.

## Alerts tab: your own stocks (app110.js, Zev approved December 29th, 2026)
Chart Signals In Your Stocks (`ts.json`, only Triggered: ceiling, floor, one-year high/low, golden/death cross, 200-day average; tabs Warning Signs / Good Signs; one line per kind per stock) and Share Sales In Your Stocks (`shares.json`, six months; loans folded; size against market cap on the day). On My Portfolio, My Watchlist and My Built Portfolios. Data through `TW36` (app36: asym, mcOn, ready, data).
- **Agent Hunt under the screener's list, Second Opinion under the Compare table (Zev, December 29th, 2026).** Robots banner `TWBOT.banner` (app67). Screener filters go over as rules (`HK`, `HP`, `rules()` in app28 -> sessionStorage `tw_hunt` -> app65 `#ag-from`); filters Agent Hunt doesn't have are named. Email alerts are described as planned for the Upgraded Plan; nothing sends email yet.

## Smart alerts on one stock (app111.js, Zev approved December 29th, 2026)
Window behind the 🔔 Alert button next to Compare (**AMD only**: `ON` in app111; every stock once Zev approves), the same form on `#/alerts` for any stock (`#/alerts/SOFI` fills it in), and the "Get Alerts" box on every stock page, which used to promise emails that nothing sends, now opens it. Up to 8 rules, any or all, Agent Hunt's measures. Checked in the browser once per new night, fires when a rule becomes true, quiet for 10 days after. Kept in `tw_alerts` (type `rules`); deleted ones leave `{id, t, del: 1}` so sync can't bring them back. Open to everyone for now; plan idea he saw: Free = price, score, earnings and one smart alert with 2 rules; Pro = unlimited and email. The old "Alert me when" line in the Report Card is still there.


## Market Temperature (December 29th, 2026; replaces CNN Fear & Greed everywhere)
- **What**: Tickerwise's own 0°–100° mood index. Seven readings (participation above the 50-day, 52-week highs minus lows, S&P 500 vs its 200-day, VIX vs VIX3M flipped, HYG minus IEF 20-day, XLY+XLK minus XLP+XLU 20-day, SPHB minus SPLV 20-day), each a percentile against its own last 756 trading days, equal weight, 5-day average. Bands: Freezing 0–20 (buying opportunity), Cold 20–40 (oversold), Mild 40–60, Warm 60–80, Hot 80–100 (overbought).
- **Nightly**: run `kit/mt.js` on a finance.yahoo.com tab (`window.__SYMS` = the TW tickers from pub R; `pullMT()`; wait for `window.__done === window.__total`; delete `EP` from `window.__OUT` and save it as `/home/claude/tw2/data/mt_raw.json`, about 16K). run.sh runs `kit/mt.py` (checks it, writes `mt.json`), bm.py fills `MK.fg` with our reading in the old shape, mk2.py writes `oh.mt`, strat.py runs Fear Buyer at 20°/60°. No pull: mt.json keeps the last reading (mt.py refuses pulls older than 6 days).
- **Between runs**: `python3 kit/mt.py . --patch` patches pub.json.gz and mk2.json in place.
- **Site**: app112 = page `#/market-temperature`, swaps the three index cards on Markets > Sentiment, home pulse tile, subtitles, and renames any leftover "Fear & Greed" text (logged in `window.__mtLeft`). app21 Markets gauge, app17 status line, app35 Off The High, app22/app73 Fear Buyer, app98 In Plain Words, app30 menu, app61 tab name.
- **CNN archive**: `archive/cnn-fear-greed/` (old modules, kit files, last data, screenshots, how to put it back).


## Owner-only data (December 30th, 2026)
- Zacks Rank / Score / Style Scores / Industry Rank, TipRanks Smart Score and consensus rating (AN[t][3:8]), the Zev Score, CNN Fear & Greed and the AAII survey are for Zev only.
- **Nightly**: run.sh runs `kit/own.py` right before seal.py. It strips them from pub.json and seals them into `own.bin` (owner public key, same scheme as priv.bin). If own.py fails, run.sh stops before publishing. CNN comes from the report's macro.json `fg` (the report must keep pulling it); zs.json is no longer published.
- **Between runs**: `python3 kit/own.py --repo .` does the same on the repo's pub.json.gz.
- **Site**: app113 opens own.bin with the owner key and merges it back (TW.F, TW.ZS, TW.AN, TW.MK.cnn/aaii), adds an owner-only CNN card on Sentiment and Market Temperature, and for everyone else hides every Zacks/TipRanks/Zev Score/AAII box, column, button and card. app32 and app65 SHOW_PAID = owner key present. Asymmetric Bets uses a fixed 0.80 confidence for visitors.
- Bull vs Bear bullets that quote Smart Score, Zacks or TipRanks are dropped from the public text.

## Tickerwise Grades (December 30th, 2026; Zev approved the deck "The Tickerwise Score: Our Own Scores And Grades")
- `kit/grades.py` (nightly in run.sh, before own.py; `--repo .` between runs) writes `X[t].gr` = [Value, Growth, Momentum, Quality, Calm, Goodwill, Debt & Cash, note, industry rank, industries, theme, All-Round, {percentiles}] and `MK.grd`. The loader only copies X and MK, so nothing new goes top-level.
- Style grades: curve over all scored stocks (A 15 / B 25 / C 30 / D 20 / F 10, blend re-ranked). Goodwill: fixed lines on the Goodwill Score. Debt & Cash: years of 3-year average free cash flow to repay net debt (fin/<T>.json, SEC), runway months for cash burners, financials and F/GM not graded. Industry Rank: themes with 3+ companies, by average Tickerwise Score.
- Site: app114 = Tickerwise Scorecard under the Report Card on stock pages, #/how-we-score (menu: Research › Find Ideas), Fit Score (tw_style). app28 Screener group "Tickerwise Grades" + 5 ready-made screens; app65 Agent Hunt grade rules. Zacks screener columns renamed "Zacks … Grade" (owner only).
- Not yet: grade rows on Compare, Upcoming Earnings, Watchlist and My Portfolio columns (those pages just hide the Zacks/TipRanks items for visitors for now).

## December 30th, 2026 (morning): CNN archive sealed, phone menu headings, insider and share-sale alerts
- **CNN Fear & Greed archive**: the last data and the three screenshots now sit only in `archive/cnn-fear-greed/cnn-archive.bin`, sealed with the owner key like own.bin. The plain copies were deleted and also cut from the repo history (force-push of main).
- **Phone menu** (app30 `SH`): each open section shows the desktop column headings (`.nl-sh`). Screener: Screener / Ready-Made Screens. Trading: Practice / Follow & Compete.
- **Alerts tab card** (app110 `insCard`): "Insider Trades In Your Stocks", informative trades only, newest first, from TW.X[t].i[5] (latest trades per company) and i[9] (12-month totals). MAP lines in app79 / app80 put it in the Alerts tab.
- **Alerts on events** (app111): new rule kinds `ins` (Buys Or Sales / Buys Only / Sales Only) and `dil` (share sales, convertibles, ATM programs from shares.json). v = the date of the newest event already seen, and every newer one fires (there is no 10-day quiet).
  - Group alerts use t = `@port`, `@wl` or `@built`. Tickers live in a.T and in localStorage `tw_alert_groups`; app110 refreshes them (TWAL.group) every time the page opens. They are made from the "🔔 Alert Me When There's A New One" buttons on the Insider and Share Sales cards, or by typing "My Portfolio" / "My Watchlist" in the #/alerts stock box.
- **NVDA / AMD audit (December 30th, 2026)**:
  - The Alert button at the top of the stock page is on for every stock (app111 ON).
  - Phones: a ready-made screen picked in the menu moves to the front of the screen row (app30 sets window.TW_PREFIRST, app28 orders PRE).
  - Still only on test stocks:
    - the full chart (app103 PREVIEW = AMD; needs ohlc/<T>.json for every stock, nightly);
    - the free Team Debate is always AMD (debate.json);
    - NVDA's hand-read 10-Q extras in fin/extra.json: plat, cust, give, past, stk, debtNote; app86 "What Is Driving The Growth?" is gated to NVDA;
    - NVDA's hand-written One-Page Report text (report/NVDA.json; every other stock gets the rules-based text).
  - The ?side= and ?bar= layout tests (app94, app96) are address-only experiments, not features.

## December 30th, 2026 (late morning): full chart, revenue boxes, reports and debates for everyone
- **Full chart (app103)**: on for every stock. ohlc/<T>.json for all 826 stocks; nightly via kit/ohlc_all.js (pull 6 at a time, pack, copy out in 245,000-character pieces with javascript_tool, each piece saved to a file) → kit/ohlc_unpack.py → kit/ohlc.py. If the pull runs before the next session closes, the 1D part is hidden (B empty) instead of showing pre-market dots.
- **Revenue boxes (app86, Financials → Revenue)**: "Where Do Its Sales Come From?", "What Is Driving The Growth?" (or "Why Did Sales Shrink?") and "Does It Depend On A Few Big Customers?" for every stock, from fin/seg.json. That file is built from each company's latest 10-Q / 10-K / 20-F XBRL by kit/sec_seg.js (in a www.sec.gov tab) + kit/seg.py. Each box shows the report (for example "Q3 FY2027 10-Q, quarter ended …, filed …") and the read date. NVIDIA keeps its hand-read rows (fin/extra.json). Nightly: secNew() reads only new filings, so updates land within 24 hours of the 10-Q or 10-K. December 30th: 782 of 798 companies; misses are mostly banks and REITs with no plain revenue line.
  - Note: the tool bridge blanks 13- to 16-digit numbers as "[card number redacted]"; kit/seg.py input had 2 such values (Toyota, in yen), set to null.
- **Free list (kit/featured.json)**: 124 stocks, the 50 biggest companies plus 12 themes. Hand-written One-Page Reports (report/<T>.json, kit/report_rules.md, kit/report_check.py) and Team Debates (debates/<T>.json, DEBATE_T=<T> with kit/debate_brief.py and kit/debate_check.py) are free on these and rewritten nightly (nx.js step 0o). Every other stock shows both locked with an Upgrade pop-up (app91, app64 and app118's door on Overview). Never label why a stock is on the list.

## One-time run for every stock (December 30th, 2026)
- **Reports, debates, stories:** 800 of 826 stocks have report/<T>.json and debates/<T>.json (the 26 funds are left out); 769 have story/<T>.json. The 124 on kit/featured.json are rewritten every night; the rest were written once and say "Written <date>".
- **Locks:** app91, app64 and app118 open a report or debate wherever the file exists. debates/index.json (kit/debidx.py, run in kit/run.sh) tells the site which stocks have a debate. "Rewritten every night" shows only for the free list.
- **Earnings calls:** latest/ has 770 call pages (from 154). Transcripts were pulled in a finance.yahoo.com tab (kit/calls.js functions, export with cblob pieces) and saved by kit/calls_blob.py into /tmp/calls. latest/none.json lists stocks with no usable transcript.
- **Revenue boxes:** kit/sec_seg.js adds bank, REIT and utility revenue lines plus a product split (prod). app86 shows "What Does It Sell?" (219 stocks) and a bank/REIT revenue box. kit/seg.py and app86 segOK drop a split when its total doesn't match our quarterly sales (±20%) or its parts don't add up (±15%). Source links go to the SEC filing index page.
- **Beta:** kit/fixup.py falls back to a 2-year weekly beta (labelled "Beta (2 Years)" in app5) when 5 years of prices are missing: 803 of 826 stocks.
- **Fact sheets:** kit/fact_checks.py and kit/debate_errata.json check owner %, highs, price moves, yields and report dates. kit/debate_brief.py picks peers by industry and group.
- **Two sessions write here:** use `python3 kit/calls.py claim c:T s:T` before working on calls or stories, and never `git stash -u` while writers run.

## Screener columns and numbers on bars (Zev approved, December 30th, 2026)
- **Ready-made screens (app28):** each of the 20 has its own columns in `WHY` ([columns, order]), shown first under "Why It's Here", then The Basics (price, 1 day, score). The pills add groups on top. Leaving the screen brings back the visitor's own columns and order (`BASE`, `swap()`). A new ready-made screen needs a line in `PRE`, `PEX` and `WHY`. The Tickerwise Score is always the first column. The orange band says the screen's rule ("Why they're here: ...", from `PRE`). The Show Columns buttons light up for every group with a visible column, with a count such as 2/9; a press adds the rest. Two rows of six on computers. First visit: Overview, Scores, Performance, Valuation (`STD` = the hidden ones); "Standard Columns" goes back to them. `tw_scr2_st` has `v: 2`; older saved choices are kept unless everything was on.
- **Stay Invested, One Year Hangs On 10 Days (app106 `year`):** a number on every bar and two dotted average lines (full years of the period picked). 20 years on phones = lying bars, one row a year; too narrow for numbers (since 1950, 40 years on phones) = clean bars and touch. Zev will decide after seeing it whether other charts get numbers too.
- Local test without the live site: Playwright + /usr/bin/google-chrome, load app28 or app37+app106 with a stub TWX.

## Alerts That Happened (app111, Zev, December 30th, 2026)
Last card on `#/alerts`: every alert that happened, newest first, kept until the visitor deletes it (one by one, or Delete All with a second press). Kept in `tw_alert_log`, synced for members (app14 merges it like `tw_alerts`); a deleted line stays as `{id, x: 1}` so it can't come back. `absorb()` copies new lines from each alert's own `log`/`fired`; deleting an alert keeps what it already told. A night with several insider trades or share sales gives one line each (`log[].E`). A line deleted here also leaves the bell. Cap: 500 lines.

## One alert box for everything (app111, Zev, December 30th, 2026)
- Bell panel (app19 `panel()`, Zev, January 2nd, 2027): row 1 = Notifications + Mark All Read; row 2 = ＋ New Alert and View All Alerts (opens `#/alerts`).
- The same box from the bell (＋ New Alert, app19), every stock page, `#/alerts` and the portfolio cards. Tabs: One Stock, My Portfolio (with My Built Portfolios when there are any), My Watchlist, Market (S&P 500, Nasdaq, Dow Jones inside). Up to 8 rules, any one or all together.
- Lists: each rule is checked on every stock in the list; it tells you when another stock joins (`night()`; `a.on` / `a.onA` = who already fits, `a.rg` = 10 quiet days per stock and rule). "All together" means the same stock; an insider trade or share sale counts for 30 days there.
- Indexes `@spx`, `@ndx` (Nasdaq Composite), `@dji`: price rules from dow.json (TW37), levels, VIX and 10-year yield from strip.json, forward P/E from `NX.SPE` (S&P 500), `MK.val.fpen` (Nasdaq 100) and `MK.val.wsj` (Dow), Market Temperature from `MK.fg`. Loaded only when needed (`TWAL.ready()`).
- `past1()` looks at every close since the last visit (indexes: all price rules; stocks: price and one-day move), so a drop that came and went is still reported, with its date. Other rules see only the newest night.
- Purple "Free For Now" band at the bottom of the box: smart alerts will be part of the Upgraded Plan. On the Plans page (app5) under Pro and in the table, marked Free For Now (Zev, December 30th, 2026).

## Alert Buttons Everywhere (December 30th, 2026)
- `window.TWPWT(k)` (app31) ends with a blue "🔔 Add Alert" button: `data-alopen` = `@port`, `@wl` or `@built`. Left of the portfolio dropdown on computers, its own full-width row on phones.
- `MKP` + `mkBtn()` (app111) put "🔔 Add Market Alert" in the head of the market pages. Each opens the Market tab on that page's measure (`data-alk`: ath, mt, fpe, vix, y10). To add a page, add its hash to `MKP`.
- The alert box has a fifth item, "Agent Hunt →": a link to `#/my-agents/hunt` (rules on every stock we cover), not a tab.
- AND | OR (`andor()`) sits between every two rules in the alert box and in all four tabs. It is one setting (`any`: 1 = OR, the start; 0 = AND). `say()` writes the alert as one sentence above Set This Alert.

## Stock Picker Like The Top Search (December 30th, 2026)
- Put `data-twpick` on any text input (app58, part 1b) and it gets the search-bar list: logo, ticker, name (computers), price, day move, score. All matches, tickers first, scrolls; an empty box shows Recently Viewed. A pick writes the ticker and fires `input` and `change`. Used in the alert box (`#al-t`) and on Agent Hunt, One Stock (`#ag-ot`). Every other stock box with a datalist of our tickers becomes the same picker on first focus (`old()`), plus `#tg-q` and the chart's Compare With box. Tickerdle keeps the plain list on purpose. The list is `position:fixed` on body (or the open dialog).
- Alert box, One Stock tab: quick buttons and rules show before a stock is chosen. `S.t` is then '' and a price rule keeps a percent in `pc`; `adopt(t)` fills in the stock's own numbers when it is picked.

## Agent Pages: Head In Two Columns (December 30th, 2026)
- `TWMA.head(h1, sub, tab, scene, extra)` (app64) draws the top of all nine My Agents pages: title, text and tabs on the left, the robot scene on the right (fixed views in `VW`). Under 1000 px it is one column with a 115 px banner. New scenes in app67: `morning`, `debate`, `duel`.
- Your Agents moved under the results. `#ag-jump` next to Which Stocks shows the count and jumps there.

- Bodyguard (app68 `picks()`): with no portfolio, paper trades or watchlist (`none`) the three empty tabs are hidden and the 10 popular stocks come first (December 30th, 2026).

- Chart events (app22 `CGN`): members of Congress read "Congressman Greg Steube (Republican)"; Congresswoman, Senator, or Representative when the first name is unknown. Alert measures are named "Tickerwise Score Moves Up Or Down" and "Tickerwise Score Reaches A Number".

## Debates Showed The Wrong Stock (fixed December 30th, 2026)
- `script()` in app64 kept the last debate under a key without the ticker, so any second stock showed the first one's debate. The key is now stock + panel + date. Test after touching it: open several stocks in a row in both tabs and compare the first turns, the verdict and the sample questions with debates/<T>.json.
- The 124-stock drop-down is now a stock box (`#dr-tk`, `data-twpick`): any of the 800 companies with a debate. Funds get "There Is No Debate On X Yet". The written date also shows above the debate once it starts (`#dr-wd`).
- My Agents tabs are a 3 x 3 grid on computers.

## Weekly debates for the other 676 companies (December 30th, 2026)
- Scheduled task "Tickerwise: weekly debates", every morning Israel time, after the nightly run. `kit/debweek.py list` picks who is due (new earnings first, then everything 7 days old, then the oldest up to 97); `kit/debweek.py done` remembers the newest quarter each debate knows in `debates/due.json`. Steps: last section of `kit/debate_rules.md`. The page says "Rewritten every week and after earnings" for them.

## Stock chart: Compare With on the front, on/off boxes (December 30th, 2026)
- app103: the gear and the full-screen button sit beside the range buttons on computers; under them "Compare With": S&P 500, or any stock with the search-style list (`data-twpick`). It left Chart Settings. Hidden on 1D and 5D, where comparing doesn't work.
- The row of numbers has a checkbox for the 50-day and 200-day averages, Volume and RSI (always there) and for any other line that was once on (`TG`, `KEPT`). Same settings as the gear, saved in `tw_chart1`.

## Wrong report dates (December 30th, 2026)
- TipRanks repeated another quarter's date for 9 stocks (BEKE, CPB, MOH, MOS, PFE, PNC, SCHW, SPG, UAL) and listed one report twice for AFL and BKR. The right dates, from the companies' own releases, are in `kit/erfix.json`; `kit/erfix.py pre` applies them to erscore.json / wishx.json as the first step of run.sh (dates, order, beat rates, price reactions). `erfix.py pub <repo>` does the same on pub.json.gz between runs.
- "erfix CHECK" in the run log = another stock has two reports on one date: look up the company's release and add a line to erfix.json.
- 19 more fixed the same evening (30 stocks in all): PSX, TFC and WY listed one report twice; BROS, CDE, CPNG, DIS, DLTR, GME (three), HSIC, KHC, KMX, LEVI, QXO, SKYD, SMR and SOUN had a quarter-end or wrong date; AMCR and FDX lacked the newest report. FDX is written out in full (8 reports as first published, freight business included until June 2026), because TipRanks mixes restated profits with old estimates and showed beats as misses. A tie with the rounded estimate keeps its old beat or miss (`ties()`). PSX Q4 2024: sources disagree on the estimate (-0.03, -0.22); -0.22 is used.
- `date` rows only match the same quarter and EPS, so a later correction by TipRanks is not overwritten.

## Stock chart, December 30th, 2026 evening
- Volume and RSI share one panel when both are on (`duo` in app103 `draw`); RSI is now on by default on phones too. One of them off = the other keeps its own panel.
- $ | % buttons left of the gear (`.tch-u`, `C.pct`) replace "Show % Instead Of Price" in Chart Settings. While comparing, only % works. On phones the big number has its own line and the small text sits beside the buttons.
- app117 (the old hidden "Compare With S&P 500" checkbox) is removed: file deleted and out of bundle.sh.
- Comparing: the top line and the row of numbers show both changes in % and the gap between them (stock minus the other, in % points; rest, hover and measure), no prices. `put()` now replaces everything when app83 has split a text into colored pieces (it used to leave old red numbers behind).

## No other company's scores or names on the site (December 30th, 2026, evening)
- Zev: "There should not be any mention of Zacks or TipRanks or anyone else on the website." Compare still showed the empty Zacks / Zev / Smart Score rows, because the race picture changes the page every frame and the clean-up timer (app113) and our grades (app114) were pushed back forever. Both now run at most every 0.3 seconds and ignore changes inside svg/canvas. NEVER use clearTimeout + setTimeout alone in a MutationObserver on a page that animates.
- Compare rows added: five style grades, Goodwill Check, Debt & Cash, All-Round Grade, Industry Rank, Long-Term Quality Score, Cash & Dilution Score (app114 `compare()`).
- `kit/names.py` (run.sh, before seo.py) takes the names Zacks, TipRanks and MarketBeat out of news, bullets, debates and reports; links stay. When writing texts: never name them, write "analysts" or give the fact alone.

## Compare Over Time, Full Comparison button, chart defaults (December 30th, 2026)
- `site/app119.js`: card at the bottom of `#/compare/...`. Tab Stock Chart = 2 to 4 stocks (and the S&P 500) in % from the same start, 1D to 5Y; 1D/5D bars come from `TWCH.bars(t, r)` (app103). Other tabs = the numbers of Your Portfolio Over Time per stock, through `TWPTONE` (app100, same `maker`, so both always agree). A new number in app100's `M` shows up here by itself. Beats = grid of the last 8 reports from `earn.h`; Raised Or Beat Guidance = yes/no; Rated Buy = the latest ratings we hold (`TW.AN[t][10]`), because the average rating is no longer in our data (so its history in ph.json stopped on December 24th, 2026).
- Stock chart (app103): 50-Day, 200-Day, Volume and RSI are the standard view for everyone. `C.v = 2` put them back once for people with older saved settings; after that each person's own choice stays.
- Comparing with a stock on the stock chart shows the Tickerwise Score under each name and a Full Comparison button to `#/compare/A,B` (not for the S&P 500 or without a comparison).
- The Agent Hunt tab in New Alert has the Agent Hunt robot.
- `site/app113.js` `names()`: removes TipRanks, Zacks, MarketBeat and Dataroma (famous investors now say "official 13F filings") from every sentence and tooltip on every page, for everyone, because the base files on Wix still write a few (for example "informative trade · TipRanks"). Links to articles stay.

## Rated Buy (December 30th, 2026)
The average analyst rating (`AN[t][7]`) is no longer in our data. `TWRATS(t)` (top of site/app25.js) = the newest rating of every firm in the last 12 months, from two sources, firm names matched by rules (about 13 to 30 firms a stock); `TWRAT(t)` counts them: [buy, hold, sell, all]. Compare > Analysts > Rated Buy lists every firm with its target, one column a stock. Used on Compare, in What Analysts Think (app32, My Portfolio and My Built Portfolios, weighted by money) and in Your Portfolio / Watchlist Over Time (app100, history from December 29th, 2026 in ph.json `S`, saved by kit/ph.py with the same count). The older yes/no values were removed, because they were another number.
- Numbers with too little history are hidden on Compare Over Time by `ripe(k)` / `NEED` in site/app119.js: Forward P/E 2Y, PEG and Earnings Signal until 60 days (about February 22nd, 2027), the grades Growth, Profitability, Balance Sheet, Earnings until 120 days (about March 23rd, 2027). They return by themselves. NEVER stop the nightly saving in kit/ph.py (S) and scores_hist.json. PEG can not be filled in backwards: Yahoo has 5 quarter-ends with another formula (AMD 13.67 there, 1.80 here).

## 10Y and All on the charts (December 30th, 2026)
- `max/<T>.txt` (809 stocks, 2.3 MB together, about 3 KB each): every price since the first trading day we could get (Yahoo, weekly; every 4th week before the last 11 years). Pulled ONCE; `kit/max.py` in run.sh adds the weeks that are about to fall out of px.json. "pull needed" in its output = a stock new on the site: `kit/max.js`. The format is explained in kit/max.py.
- app103 `older()` / `longer()` load it only on 5Y, 10Y and All, join it to our own prices and correct a split since then. About 560 stocks had only two years in px.json, so their 5Y button really showed two; fixed the same day.
- `max/_SPX.txt` = the S&P 500 index since 1927, used for comparing on 5Y/10Y/All (the fund SPY started in 1993).
- 10Y and All have no averages, volume or RSI (we keep two years of days). A younger stock says "Since March 2024". Compared with a younger stock, both start on its first day.
- Prices are corrected for splits, not for dividends or spin-offs (Altria falls 70% in 2008: Philip Morris International was split off).
- Congress trades say "official disclosures"; Quiver's name is gone (December 30th, 2026). Yahoo Finance, FactSet and stockanalysis.com stay until launch: pre-launch checklist item 34.

## One chart for every "Over Time" card (December 30th, 2026)
Zev: "very boxy, I don't like it ... lines with a circle for each quarter, percentages on the lines ... a dotted line with the average ... 10 years and all time ... any changes I make in one of these, I want made in all of them."
- **RULE: Compare Over Time (app119), Your Portfolio Over Time and Your Watchlist Over Time (app100) always change together**: same tabs, same periods, same chart, same boxes.
- `site/app120.js` = `TWLN`, the only chart they use. Periods, dates of the circles, averages: `TWPTONE` in app100 (`PER`, `dates`, `ripe`, `NEED`). 2Y and up = a circle per quarter, 1Y = per month, 1M to 3M = per week.
- `phq.json` (`kit/fq.py`, nightly, no download) = P/E, sales growth, profit growth, gross, net and free cash flow margin per quarter since 2009, plus the price, for every stock and the S&P 500. The past was read once from SEC EDGAR (`kit/fq.js`, `kit/fq_raw.txt`, `kit/fc_raw.txt`); new quarters come from fin/. A NEW stock needs one pull, else it starts with fin/. SEC quarters count only where the fiscal years agree with fin/; the rest is left out.
- No 10 years for: Forward P/E (from mid 2024), Upside To Targets (12 months), beats (2 years), scores (November 20th, 2026). No free source has them.
- Free cash flow: not for banks and insurers. Nvidia has one circle a year before 2023 (its filings used another label for machines and buildings).
- Analyst lists (Compare > Rated Buy, My Portfolio, My Watchlist): the date stands next to every price, every column sorts. Compare opens with the newest date of the FIRST stock on top (Zev, December 30th, 2026).


## Deep check, December 31st, 2026 (app121.js)
- **Test the whole site offline:** the Wix base files are now copied in `archive/wix-base/` (app.js, app2.js to app4.js, styles.css) beside `archive/index-html/index-live.html` and `archive/loader/tw-load-live.js`. Serve them with the repo files in a local browser and run `kit/mobtest.js` (`RUN([...addresses])`) at 375 and 1280 wide. Copy them again whenever a Wix base file changes.
- **Analyst counts (AN[t][3..7]):** they left the public data on December 30th, and every Analysts tab said "null Of null Say Buy". app25.js now counts them from our own list of each firm's latest rating (TWRATS), only when asked for. The owner's sealed values still overwrite them.
- **app121.js:** phone layout repairs, a shorter search hint, search hints that lose their "e.g." part when they don't fit, and large text (the A button) on phones: rows that must sit side by side keep the normal size, and the page steps its size down when something would not fit.
- Sizes in app121 are in rem on purpose: app5 adds 4 px to every px font on phones.
- **Market strip:** on December 30th Yahoo sent no 5-minute points for gold and oil, so their small charts were empty. pullStrip in kit/ix.js now falls back to hourly points for the last day.

## December 31st, 2026: Share Count (AMD and NVDA only, waiting for Zev's yes)
- `site/app122.js`: (1) a "Share Count: Is Your Slice Growing Or Shrinking?" panel at the end of the stock page's "Valuation & Cash Flow by Quarter" card; (2) a "Share Count" tab in Compare Over Time (app119), shown only when every compared stock is in `ON`. Bundle order: 120, 122, 119.
- Data: `fin/<T>.json` diluted shares. The file's Q4 is the full-year average, so Q4 = 4 x year minus the other three quarters.
- The explanation under the chart is written by `explain()` from the stock's own numbers: fewer / same / more shares, buybacks against staff stock, one big deal (`DEAL`, each checked in a filing), and "why the line starts in ..." for a stock whose count jumped more than 60% in a year (usually a new listing; the line starts after it).
- **Rollout, only after Zev approves:** make `on()` true for every stock with a fin file, check every jump over 60% for a real deal and add it to `DEAL`, use company names in `NM`, and add the same tab to Portfolio and Watchlist Over Time (the change-together rule).

## December 31st, 2026: The Bigger Picture and the insider columns (AMD and NVDA only, waiting for Zev's yes)
- `site/app123.js`, bundle order 120, 122, 123, 119. Which stocks = `ON` in app122. app120 now also keeps numbers off the names at the end of the lines (every Over Time chart).
- Compare Over Time, tab "The Bigger Picture": At The Same Size, What $1,000 Buys You, What Moved The Price?, Where Did The Cash Go?, Insider Trades (bars).
- Stock page: What Moved The Price? (Valuation, card `bp-move`, listed in app74 VIEW), Where Did The Cash Go? (Cash & Dilution, `bp-cash`, after `#cr84`), Insider Buying And Selling, Month By Month (Insiders, `bp-ins`, before Latest Informative Transactions).
- What Moved The Price: price = sales x margin x P/E / shares; each part gets its share of the change by its logarithm, so the parts add up. Losses at either end: sales and price-to-sales instead.
- Cash: a deals number that is missing in the file is never shown as zero; it stays inside Everything Else and the note says so.
- Insiders: TW.X[t].i[7] buys and i[8] sales, informative only, with the reason on the card. 298 of 800 stocks had an informative buy on December 30th, 2026.
- **Rollout, only after Zev approves:** same list as Share Count above, plus banks and insurers (cash flow means something else there: hide Where Did The Cash Go), companies with two reports a year, foreign-currency filers (What $1,000 Buys You), and stocks without `max/<T>.txt`.

## Tools page clean-up (January 2nd, 2027)
Zev took the cards that already have their own place off `#/tools`, because people got lost among them. Every removed card, with its icon, text, old section, date and where it is now, is in `window.TW_TOOLS_OFF` (site/app5.js). Put one back: delete its line, bundle, push. The seven dated December 30th, 2026 also forward to another page: delete their line in `MERGED` (app115) too. The "Open Lab" banner on Paper Trading (app19) comes back with the Portfolio Lab line.

## 1,100 stocks (Zev, January 2nd, 2027) - BUILD IN PROGRESS
Zev: every US-listed company worth $10 billion or more, plus the most traded, most popular names below that ("About 1,100: everything"). This replaces "exactly 800". Target: 1,074 companies + 26 funds = 1,100 (`TWX.S.length`).
- **The 274 new ones** are in the Google Sheet, Wish List tab, rows 795-1068 (53 popular names under $10B first, CIFR to SG; then 221 at $10B+, BP to ALSN, biggest first). All checked on January 2nd, 2027: real, trading on NYSE or Nasdaq, quoted in US dollars.
- **How they were picked:** $10B+ = the full size list minus what we had, minus second share classes (GOOG, BRK-A, PBR-A, HEI-A, BF-A, MOG-B, LEN-B, FOX, NWS, FWONA), when-issued lines, preferreds and trusts. Liberty Live = LLYVK (the more traded class). Under $10B = ranked by dollar volume, share volume and turnover, minimum $1B market value.
- **Foreign companies** (about 150 of the 274): statements through kit/finy.js + kit/finy.py (`yh: 1`), ADR ratios in `RAT`, twice-a-year reporters in HALF. Same rules as the 26 of December 29th, 2026.
- **One-letter and short tickers** (B, E, M, AG, AR, AS, BB, BN, CM, CP, CR, CX, DB, EC, GH, IX, KB, MP, MT, PS, SE, SG, SU, TS, TU, TX, VG, WF, WU, XP): match news and text by company name, never by the bare ticker.
- **Data done January 2nd, 2027:** all 273 are on the site and in the report (MP in the sheet was already built, so 273 are new: 1,073 companies + 26 funds = 1,099, not 1,100).
- **How a stock is added without a full run.sh:** `kit/addnew.py` (header) runs the nightly steps on the new stocks only and merges them; then the post steps; then `kit/addnew_keep.py` puts every number of the earlier stocks back as committed. The scripts that made the data for this batch (Yahoo, filings, texts) are kept in `kit/addnew_2027/`: build.sh is the order, BRIEF.md the writing rules, check.py the checker, site.js an offline browser test of the whole site (wix-base files + repo).
- **Still missing for the new ones:** analyst lists, insiders and the earnings scorecard of 25 (NXT RGEN AGI MLI PAYC GGG FMS INIO ALKS RRX GRAB SOLS EQX ENLT SUZ GMED AIT KRYS TX AR MDGL PSO ACM LLYVK ALSN; the account was blocked), which ETFs hold them (security page), target history for about 42 mostly foreign ones (not enough analysts), sales by segment where a company has no XBRL. Embraer's old prices were adjusted by hand for the November 2026 share change (Yahoo had not done it). JBS: Yahoo's share count is wrong, `SHFIX` in kit/yv.py.
- own.bin was not rebuilt: the owner's view has no scores for the 273 until the next nightly run.
- kit/debweek.py now always takes at least a seventh of all debates, so each is rewritten within 7 days. The home page description (Wix index.html) says 1,073 companies and 26 funds.

## Market Risks & Worries: three tabs (app124, January 2nd, 2027)
- One page, three tabs: The Worries `#/market-worries` (app41), What Do You Believe? `#/market-worries/believe` (app124), Oil, Gold & World `#/markets/geo`. One menu line: Markets > Market Today.
- `views.json` holds the ratings (-3 to 3 plus a reason number) for the seven sliders, in this order: rates, economy, AI, oil, China, tariffs, war. `ok` is the track record out of 10. Companies missing from `T` are not rated: add a line for every new company.
- Sources and the price test are in `kit/views/`. A group of ratings that fails the price test is dropped.
- "See Who Wins" buttons come from the `WHO` table in `kit/worries_src.py` (worry id + outcome title). When an outcome title changes in the weekly review, update `WHO` too. Then rebuild `worries.json`.
- `NO` in `kit/worries_src.py` keeps vendor and competitor links out of the sources. Do not remove it.
