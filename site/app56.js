/* Tickerwise app56 (Dec 14, 2026): "Upsell diet" — fewer locked and upgrade prompts, and the ones kept sit lower on the page (Zev).
   Rules, measured against TipRanks, Seeking Alpha, Simply Wall St and Stock Analysis (1–2 paid prompts per page, never above the first data):
   - At most 2 upgrade prompts per page, never in the first screen above the main content.
   - Stock pages: the "Get The Full Report" PRO banner moves from the stock header to the middle of each tab; the Ask AI box goes to the bottom;
     the second PRO teasers (Earnings Call Highlights, Rating Change Alerts, Community teaser) are hidden.
   - Other pages that keep the Ask AI box (Markets overview, Compare, Watchlist, Famous Investors): it moves to the bottom of the page.
   - Theme pages: the Theme Breakdown PRO banner moves to the bottom.
   Restore all of it: delete this file from kit/bundle.sh's list (or set window.TW_UPSELL_OFF = 1). Logged in claude/tickerwise-retired-sections.md. */
(function () {
  if (window.TW_UPSELL_OFF) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const css = document.createElement('style'); css.id = 'tw-upsell-diet';
  css.textContent = `.sp-head-in .pro-t,.sp-head .pro-t{display:none!important}
#app .main .pro-t:not(.tw-fr):not([data-what="Full Report"]),#app .main .cm-teaser,.ai-chip{display:none!important}
#app .main > #ai-box{order:9999!important;margin-top:8px}
#app .main > .tw-fr{margin:4px 0;width:100%!important;max-width:none!important;align-self:stretch;box-sizing:border-box}`;
  document.head.appendChild(css);
  const app = document.getElementById('app');
  const vis = e => e && e.offsetParent !== null;
  const route = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  function stock() {
    const m = $('#app .main'); if (!m) return;
    const head = $('.sp-head-in .pro-t, .sp-head .pro-t');
    let fr = $(':scope > .tw-fr', m);
    if (!fr && head) { fr = head.cloneNode(true); fr.removeAttribute('id'); fr.classList.add('tw-fr'); m.appendChild(fr); }
    if (fr) { /* middle of the tab: just before the middle visible section, by flex order then page order */
      const kids = [...m.children].map((e, i) => ({ e, i, o: +getComputedStyle(e).order || 0 })).filter(x => x.e !== fr && x.e.id !== 'ai-box' && vis(x.e)).sort((a, b) => a.o - b.o || a.i - b.i);
      if (kids.length) { const mid = kids[Math.floor(kids.length / 2)]; if (fr.style.order !== String(mid.o)) fr.style.order = mid.o; if (fr.nextElementSibling !== mid.e) m.insertBefore(fr, mid.e); }
    }
  }
  function bottom(el) { /* move el to the end of the page's last visible content section */
    const ws = $$('#app section.sec > .wrap').filter(vis); const w = ws[ws.length - 1]; if (!w || !el) return;
    if (w.lastElementChild !== el) { el.style.marginTop = '22px'; w.appendChild(el); }
  }
  let t = 0;
  function run() {
    t = 0; const p = route(), k = p[0] || 'home';
    if (k === 'stock' && p[1]) return stock();
    if (k === 'home') return;
    const ai = $('#app #ai-box'); if (ai) bottom(ai);
    if (k === 'theme') { /* hide the original (the base app re-adds it if it goes missing) and show one copy at the bottom */
      const orig = $$('#app .pro-t:not(.tw-fr)'); orig.forEach((b, i) => { b.style.display = 'none'; if (i) b.remove(); });
      let c = $('#app .pro-t.tw-fr'); if (!c && orig[0]) { c = orig[0].cloneNode(true); c.removeAttribute('id'); c.classList.add('tw-fr'); c.style.display = ''; }
      if (c) bottom(c); }
  }
  new MutationObserver(() => { if (!t) t = setTimeout(run, 350); }).observe(app, { childList: true, subtree: true });
  window.addEventListener('hashchange', () => setTimeout(run, 400));
})();
