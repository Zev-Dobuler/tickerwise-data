/* ARTICLE ARCHIVE (December 30th, 2026). Daily Insights articles (Analyst Watch, Earnings Ahead, Insider Moves, Top Rated, Movers,
   Congress Roundup, Superinvestor Moves) are written in the visitor's browser from the night's data, and their address carries the data date
   (#/insights/a/earnings-2026-12-29). The next night's data writes a new edition with a new address, so the old address used to show
   "Article not found". The fix: each night, before the new data goes live, save the outgoing edition's dated articles into arts/ in the repo; the article page
   falls back to arts/<id>.json for any address that is no longer in today's library.
   Use: at the start of the nightly run, before new data is pushed, on a tab with the LIVE site loaded (?v=<anything>), paste this file, then read window.__ARTS with
   get_page_text (about 25K, one slice) and save it exactly as /home/claude/tw2/data/arts_raw.json. run.sh runs kit/arts.py. */
(() => { const L = (window.TWIN && window.TWIN.library ? window.TWIN.library() : []).filter(a => /-\d{4}-\d\d-\d\d$/.test(a.id));
  window.__ARTS = JSON.stringify({ asof: (window.TW || {}).asof, a: L }); document.body.innerHTML = '<main id="dump"></main>'; document.getElementById('dump').textContent = window.__ARTS; return L.length + ' articles'; })();
