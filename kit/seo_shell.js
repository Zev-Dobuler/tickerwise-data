/* ExecuteWixAPI code (siteId b6de04ad-cf74-4ee9-98da-b29f1349e46e, hasMutations true, sourceDocUrls ["other"]) that writes
   the Google stock-page shells to Wix. Before sending it, replace __NAMES__ with a JSON object {TICKER: "Company name"}
   for the tickers in seo/pending.json (names from seo/_names.json), __ASSETS__ with true only when s.js / s.css /
   index.html must be (re)written (first time, or after editing kit/seo_s.js or seo/s.css: then also paste those files'
   exact text in place of __SJS__ and __SCSS__ as JSON strings), and __ROBOTS__ with "noindex, nofollow" until go-live
   (then "index, follow", re-sent for ALL tickers). After it returns ok, copy seo/pending.json's tickers into
   seo/uploaded.json, commit and push. */
async () => {
  const SITE = "https://headless-zbqantyityr-zev798-1406.wix-site-host.com";
  const NAMES = __NAMES__;
  const ASSETS = __ASSETS__;
  const ROBOTS = "__ROBOTS__";
  const WIX = '<script id="wix-site-script" src="https://manage.wix.com/_api/headless-business-setup/v1/headless-business/site-script.js" data-client-id="5883ec70-a62e-4258-806c-af065b13f4c9" async></script>';
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B1B3F'/%3E%3Crect x='7' y='12' width='4' height='12' rx='1' fill='%23FF4D6D'/%3E%3Crect x='14' y='8' width='4' height='16' rx='1' fill='%2300C176'/%3E%3Crect x='21' y='5' width='4' height='19' rx='1' fill='%2300C176'/%3E%3C/svg%3E";
  const foot = '<footer>Tickerwise is for education and research only and is not investment advice. Scores are computed from public company financials and market data and can be wrong or out of date. Data as of <span data-asof>the last market close</span>.</footer>';
  const shell = (key, url, title, desc, inner) => '<!doctype html><html lang="en" data-t="' + key + '"><head><meta name="robots" content="' + ROBOTS + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="' + url + '"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '"><meta property="og:url" content="' + url + '"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"><link rel="icon" href="' + icon + '"><link rel="stylesheet" href="/stocks/s.css"><script src="/stocks/s.js" defer></script>' + WIX + '</head><body><header><a href="/">Ticker<span>wise</span></a></header><div class="w" id="tw">' + inner + '</div>' + foot + '</body></html>';
  const files = Object.entries(NAMES).map(([t, n]) => {
    const k = t.toLowerCase(), url = SITE + "/stocks/" + k + ".html";
    const title = t + " Stock Score and Analysis: " + n + " | Tickerwise";
    const desc = n + " (" + t + ") stock score from 1 to 10, key numbers, analyst consensus and bull and bear case. Free plain-English stock research on Tickerwise.";
    return { path: "stocks/" + k + ".html", content: shell(k, url, title, desc, '<h1>' + esc(n) + ' (' + esc(t) + ') Stock Score and Analysis</h1><p>Loading the latest score…</p><p><a class="cta" href="/#/stock/' + esc(t) + '">Open ' + esc(t) + ' on Tickerwise →</a></p>') };
  });
  if (ASSETS) {
    files.push({ path: "stocks/s.js", content: __SJS__ });
    files.push({ path: "stocks/s.css", content: __SCSS__ });
    files.push({ path: "stocks/index.html", content: shell("index", SITE + "/stocks/", "All Stock Scores | Tickerwise", "Tickerwise scores every stock and ETF it covers from 1 to 10 on momentum, earnings, growth, profitability and financial health. Browse by sector.", '<h1>All Stocks Scored by Tickerwise</h1><p>Loading…</p><p><a class="cta" href="/">Open Tickerwise →</a></p>') });
  }
  const res = await wix.headless.files.patch({ siteId: siteId, files: files });
  return { ok: true, sent: files.length, added: (res.added || []).length, replaced: (res.replaced || []).length, unchanged: (res.unchanged || []).length };
}
