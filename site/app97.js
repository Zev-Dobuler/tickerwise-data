/* Tickerwise app97: source lines for statement files that don't come from the SEC's data (fin/<T>.json with yh = 1, built by kit/finy.py: foreign companies and brand-new listings; Zev, December 28th, 2026).
   The pages in app57, 84, 85, 86 and 88 say "SEC filings"; here that is corrected after they are drawn, so the reader is never told a wrong source. Money is in US dollars. */
(function () {
if (window.TWSRC) return; const Y = {}, BASE = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/fin/'; window.TWSRC = Y;
const get = t => Y[t] || (Y[t] = fetch(BASE + t + '.json?h=' + Math.floor(Date.now() / 36e5)).then(r => r.ok ? r.json() : 0).then(d => d && d.yh ? d : 0).catch(() => 0));
const R = d => { const usd = d.cur && d.cur !== 'USD', how = usd ? `, turned from ${d.curn || d.cur} into US dollars at the exchange rate of that time` : ''; return [
  [/from SEC filings/g, usd ? 'in US dollars' : 'from company reports'], [/Source: SEC EDGAR, (.*?)'s 10-K \(annual\) and 10-Q \(quarterly\) filings, as reported \(GAAP\)\./g, `Source: $1's own reports, collected by Yahoo Finance${how}.`],
  [/newest complete numbers in the SEC's data/g, 'newest complete numbers we have'], [/is missing from the SEC's data/g, 'is missing in the data we get'], [/We add newer ones as soon as they are there\./g, 'We add newer ones as soon as we have them.'],
  [/come from the company's 10-K and 10-Q filings on sec\.gov/g, `come from the company's reports, collected by Yahoo Finance${how}`], [/From (.*?)'s filings on sec\.gov/g, `From $1's reports, collected by Yahoo Finance${how}`], [/, on sec\.gov\./g, ', collected by Yahoo Finance.'], [/ on sec\.gov/g, ' collected by Yahoo Finance'], [/From The Filings/g, 'From Its Reports'], [/Filing Of /g, 'Report Of ']]; };
let q = 0; async function go() { const m = /^#\/stock\/([^/?#]+)/.exec(location.hash); if (!m) return; const t = decodeURIComponent(m[1]).toUpperCase(), d = await get(t); if (!d || !location.hash.includes('/' + m[1])) return; const L = R(d), box = document.querySelector('#app .sp-body'); if (!box) return;
  const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), N = []; let n; while ((n = w.nextNode())) if (/SEC|sec\.gov|iling/.test(n.nodeValue)) N.push(n); N.forEach(x => { let v = x.nodeValue; L.forEach(z => { v = v.replace(z[0], z[1]); }); if (v !== x.nodeValue) x.nodeValue = v; });
  box.querySelectorAll('a[href*="sec.gov"][href*="CIK=null"]').forEach(a => { a.href = a.href.replace('CIK=null', 'CIK=' + encodeURIComponent(t)).replace(/type=10-[QK]/, d.cur !== 'USD' ? 'type=' : 'type=10-Q'); }); }
new MutationObserver(() => { if (!q) q = setTimeout(() => { q = 0; go(); }, 60); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true }); go();
})();
