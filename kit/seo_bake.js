/* ExecuteWixAPI code (siteId b6de04ad-cf74-4ee9-98da-b29f1349e46e, hasMutations true, sourceDocUrls ["other"]) that writes the baked
   Google stock pages (/stocks/<t>.html + /stocks/index.html) with the score, pillars, key numbers and sector links in the HTML itself,
   so Google reads them without JavaScript. Pass seo/compact.json (written by kit/seo.py) as the `files` param:
   "=== FILE: compact.json ===\n<its text>". Wix's upload code can't read GitHub, which is why the data rides in as text.
   The Bull Case / Bear Case card is still filled in the browser by /stocks/s.js (it would triple the payload).
   Robots comes from compact.json (noindex until go-live; TW_INDEX=1 in seo.py flips it). Zev, Dec 14, 2026. */
async () => {
  const D = JSON.parse(files.find(f => /compact\.json$/.test(f.path)).content);
  const SITE = D.site, AS = D.asof;
  const E = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const PIL = ["Momentum", "Earnings", "Growth", "Profitability", "Financial Health"];
  const KL = ["1-month return", "1-year return", "Earnings beat rate", "Next earnings", "Forward P/E", "Net margin", "Revenue growth", "Analysts"];
  const LBL = s => s >= 9 ? "Excellent" : s >= 7 ? "Good" : s >= 5 ? "Average" : s >= 3 ? "Weak" : "Poor";
  const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B1B3F'/%3E%3Crect x='7' y='12' width='4' height='12' rx='1' fill='%23FF4D6D'/%3E%3Crect x='14' y='8' width='4' height='16' rx='1' fill='%2300C176'/%3E%3Crect x='21' y='5' width='4' height='19' rx='1' fill='%2300C176'/%3E%3C/svg%3E";
  const WIX = '<script id="wix-site-script" src="https://manage.wix.com/_api/headless-business-setup/v1/headless-business/site-script.js" data-client-id="5883ec70-a62e-4258-806c-af065b13f4c9" async></script>';
  const shell = (key, url, title, desc, body, ld) => '<!doctype html><html lang="en" data-t="' + key + '"><head><meta name="robots" content="' + D.robots + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + E(title) + '</title><meta name="description" content="' + E(desc) + '"><link rel="canonical" href="' + url + '"><meta property="og:title" content="' + E(title) + '"><meta property="og:description" content="' + E(desc) + '"><meta property="og:url" content="' + url + '"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"><link rel="icon" href="' + ICON + '"><link rel="stylesheet" href="/stocks/s.css"><script src="/stocks/s.js" defer></script>' + (ld ? '<script type="application/ld+json">' + ld + '</script>' : '') + WIX + '</head><body><header><a href="/">Ticker<span>wise</span></a></header><div class="w" id="tw">' + body + '</div><footer>Tickerwise is for education and research only and is not investment advice. Scores are computed from public company financials and market data and can be wrong or out of date. Data as of <span data-asof>' + E(AS) + '</span>.</footer></body></html>';
  const R = D.R.map(r => ({ t: r[0], n: r[1], sec: r[2], th: r[3], ws: r[4], pl: r[5], k: r[6], an: r[7] }));
  const bysec = {};
  R.forEach(s => { (bysec[s.sec] = bysec[s.sec] || []).push(s); });
  Object.values(bysec).forEach(v => v.sort((a, b) => (b.ws || 0) - (a.ws || 0) || (a.t < b.t ? -1 : 1)));
  const out = [];
  R.forEach(s => {
    const low = s.t.toLowerCase(), url = SITE + "/stocks/" + low + ".html";
    const have = PIL.map((l, i) => [l, s.pl[i]]).filter(x => x[1] != null), top = have.slice().sort((a, b) => b[1] - a[1]);
    const kv = i => (s.k.find(x => x[0] === i) || [])[1];
    const bits = [];
    if (s.ws != null) bits.push(s.n + " (" + s.t + ") scores " + s.ws + "/10 on Tickerwise" + (top.length ? ": " + top.slice(0, 2).map(x => x[0].toLowerCase() + " " + x[1]).join(", ") : "") + ".");
    if (kv(2)) bits.push("Beat estimates " + kv(2) + " of the last 8 quarters.");
    if (kv(7)) bits.push("Analysts: " + kv(7) + ".");
    bits.push("Free plain-English stock research.");
    const desc = bits.join(" ");
    const title = s.ws != null ? s.t + " Stock Score " + s.ws + "/10: " + s.n + " Analysis | Tickerwise" : s.t + ": " + s.n + " Analysis | Tickerwise";
    const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: title, description: desc, url: url, dateModified: D.iso, about: { "@type": "Corporation", name: s.n, tickerSymbol: s.t }, publisher: { "@type": "Organization", name: "Tickerwise", url: SITE + "/" } }).replace(/<\//g, "<\\/");
    let h = '<p class="m"><a href="/">Tickerwise</a> › <a href="/stocks/">Stocks</a> › ' + E(s.sec) + ' › ' + E(s.t) + '</p><h1>' + E(s.n) + ' (' + E(s.t) + ') Stock Score and Analysis</h1><p class="m">' + E(s.th) + ' · updated ' + E(AS) + '</p>';
    if (s.ws != null) {
      let txt = "The Tickerwise Score rates " + E(s.t) + " from 1 to 10 on five things that matter.";
      if (top.length > 1) txt += " Its strongest pillar is <b>" + top[0][0].toLowerCase() + "</b> (" + top[0][1] + "/100) and its weakest is <b>" + top[top.length - 1][0].toLowerCase() + "</b> (" + top[top.length - 1][1] + "/100).";
      h += '<div class="c"><span class="sc">' + s.ws + '/10 · ' + LBL(s.ws) + '</span><p>' + txt + '</p>' + have.map(x => '<div class="row"><span>' + x[0] + '</span><b>' + x[1] + '</b></div><div class="bar"><i style="width:' + Math.max(0, Math.min(100, x[1])) + '%"></i></div>').join("") + '</div>';
    }
    if (s.k.length) h += '<div class="c"><h2>Key Numbers</h2><div class="k">' + s.k.map(x => '<div><span>' + KL[x[0]] + '</span><b>' + E(x[1]) + '</b></div>').join("") + '</div>' + (s.an ? '<p class="m">' + s.an[0] + ' analysts, average price target $' + Number(s.an[1]).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '.</p>' : '') + '</div>';
    h += '<div class="c" style="text-align:center"><h2>See the Full ' + E(s.t) + ' Analysis</h2><p>Live charts, technicals, earnings history, famous investors who own it, risk radar, community and more.</p><a class="cta" href="/#/stock/' + E(s.t) + '">Open ' + E(s.t) + ' on Tickerwise →</a></div>';
    const more = bysec[s.sec].filter(o => o.t !== s.t).slice(0, 8);
    if (more.length) h += '<div class="c"><h2>More ' + E(s.sec) + ' Stocks</h2><div class="g">' + more.map(o => '<a href="/stocks/' + o.t.toLowerCase() + '.html">' + E(o.t) + (o.ws != null ? ' · ' + o.ws + '/10' : '') + '</a>').join("") + '</div></div>';
    out.push({ path: "stocks/" + low + ".html", content: shell(low, url, title, desc, h, ld) });
  });
  const secs = Object.keys(bysec).sort();
  const ib = '<h1>All ' + R.length + ' Stocks Scored by Tickerwise</h1><p>Every stock and ETF we cover, rated 1 to 10 on momentum, earnings, growth, profitability and financial health. Updated ' + E(AS) + '.</p>' + secs.map(sec => '<div class="c"><h2>' + E(sec) + '</h2><div class="g">' + bysec[sec].map(o => '<a href="/stocks/' + o.t.toLowerCase() + '.html">' + E(o.t) + (o.ws != null ? ' · ' + o.ws + '/10' : '') + '</a>').join("") + '</div></div>').join("") + '<p style="text-align:center"><a class="cta" href="/">Open Tickerwise →</a></p>';
  out.push({ path: "stocks/index.html", content: shell("index", SITE + "/stocks/", "All " + R.length + " Stock Scores | Tickerwise", "Tickerwise scores " + R.length + " stocks and ETFs from 1 to 10 on momentum, earnings, growth, profitability and financial health. Browse by sector.", ib, "") });
  if (typeof wix === "undefined" || !wix.headless) return { dry: true, pages: out };
  const res = await wix.headless.files.patch({ siteId: siteId, files: out });
  return { ok: true, sent: out.length, added: (res.added || []).length, replaced: (res.replaced || []).length, unchanged: (res.unchanged || []).length, skipped: (res.skipped || []).length, warning: res.warning || null };
}
