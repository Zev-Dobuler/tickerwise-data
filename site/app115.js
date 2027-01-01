/* Tickerwise app115: READABLE PHONE TEXT (Zev approved December 30th, 2026, brutal scan run 4 item 5).
   On screens up to 640 px wide, no text inside #app is smaller than 12 px. Chart labels inside <svg> are left alone
   (they scale with the chart). Runs after each redraw. */
(function () {
if (window.TW115) return; window.TW115 = 1;
const MIN = 12, done = new WeakSet();
function floor() {
  if (window.innerWidth > 640) return; const app = document.getElementById('app'); if (!app) return;
  const all = app.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) { const el = all[i]; if (el.style.fontSize === MIN + 'px') continue;
    if (el instanceof SVGElement || el.closest('svg')) continue;
    let has = false; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { has = true; break; } if (!has) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize); if (fs && fs < MIN) el.style.setProperty('font-size', MIN + 'px', 'important'); }
}
let tt = 0; const run = () => { if (tt) return; tt = setTimeout(() => { tt = 0; floor(); }, 300); }; /* throttle, not debounce: some pages redraw every few hundred ms */
new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); window.addEventListener('hashchange', run); window.addEventListener('resize', run); run();
})();
/* Tickerwise app115 part 2: FEWER, FULLER PAGES (Zev approved December 30th, 2026, brutal scan run 4 item 1).
   The near-empty pages and the second "How We Score" now open the page they were merged into. Old links keep working.
   Their entries leave the menus and the Tools page. Undo: delete the line from MERGED. */
(function () {
if (window.TW115b) return; window.TW115b = 1;
const MERGED = {
  'method': 'how-we-score',        // the second "How We Score"
  'app': 'mobile-app',             // Phone App -> Mobile App
  'members': 'community', 'groups': 'community',
  'mynews': 'watchlist', 'recap': 'watchlist',
  'theses': 'myportfolio', 'calls': 'myportfolio', 'portfolio-lab': 'myportfolio',
  'chartdesk': 'stock/SPY',
  'orders': 'paper', 'academy': 'learn',
  'sale-check': 'broken-or-on-sale',
  'ask': 'my-agents'
};
const key = h => (h || '').replace(/^.*?#\/?/, '').split(/[?#]/)[0].replace(/\/$/, '');
/* Old section links of the first How We Score page now have pages of their own (January 1st, 2027: the footer had lost
   Glossary, About Us and How We Score, because these links were removed as merged instead of being pointed at the new pages). */
const SECT = { 'method#glossary': 'glossary', 'method#about': 'about', 'method#disclaimer': 'disclaimer' };
const sect = h => SECT[(h || '').replace(/^.*?#\/?/, '').replace(/\?.*$/, '')] || null;
function fwd() { const s = sect(location.hash); if (s) { location.replace('#/' + s); return; } const k = key(location.hash), base = k.split('/')[0]; const to = MERGED[k] || (k === base ? null : null); if (to) location.replace('#/' + to); }
function tidy() { const app = document.body; app.querySelectorAll('a[href*="#/"]').forEach(a => { const s = sect(a.getAttribute('href')); if (s) { a.setAttribute('href', '#/' + s); return; } const k = key(a.getAttribute('href')); if (!MERGED[k]) return;
    const card = a.closest('.tt-tool'); if (card) { card.remove(); return; }
    /* the footer keeps the link, pointed at the merged page, unless the footer already links there */
    const ft = a.closest('footer'); if (ft) { if (ft.querySelector('a[href="#/' + MERGED[k] + '"]')) a.remove(); else a.setAttribute('href', '#/' + MERGED[k]); return; }
    if (a.closest('nav, header, aside, [class*="menu"], [class*="drawer"], [class*="mega"], [class*="nav"]')) { const li = a.closest('li'); (li && li.children.length === 1 ? li : a).remove(); return; }
    a.setAttribute('href', '#/' + MERGED[k]); }); }
window.addEventListener('hashchange', fwd, true); fwd();
let tt = 0; new MutationObserver(() => { if (!tt) tt = setTimeout(() => { tt = 0; tidy(); }, 200); }) /* throttle, not debounce: a page that redraws all the time never went quiet, so old cards and links stayed (January 2nd, 2027) */
  .observe(document.body, { childList: true, subtree: true }); tidy();
window.TWMERGED = MERGED;
})();
