/* Tickerwise app55 (Dec 13, 2026): footer reorganised (Zev approved). Company had 11 links; now
   Research · Learn (+ Mobile App, Create Account) · Company (★ User Feedback, About, Contact, Careers) · Work With Us (Advertise, Affiliates) · Legal (Disclaimer, Terms, Privacy).
   Other modules add their footer links on their own; this moves the existing link elements (keeping their click handlers) into the right columns, and removes duplicates. */
(function () {
if (window.TWP55) return; window.TWP55 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const PLAN = [['Learn', ['#/method', '#/glossary', '#/watchlist', '#/mobile-app', 'acct']], ['Company', ['#/feedback', '#/about', '#/contact', '#/careers']], ['Work With Us', ['#/advertise', '#/affiliates']], ['Legal', ['#/disclaimer', '#/terms', '#/privacy']]];
const st = document.createElement('style'); st.textContent = `@media(min-width:901px){footer.foot .foot-in.tw-f5{grid-template-columns:minmax(0,1.5fr) repeat(5,minmax(0,1fr))!important;column-gap:22px}}footer.foot .foot-in.tw-f5>div{min-width:0}footer.foot a.tw-fb-gold{white-space:nowrap}`; document.head.appendChild(st);
const key = a => /create account/i.test(a.textContent) ? 'acct' : a.getAttribute('href');
function run() {
  const fi = $('footer.foot .foot-in'); if (!fi) return;
  const cols = [...fi.children].filter(c => c.querySelector('h4')), byH = h => cols.find(c => (c.querySelector('h4') || {}).textContent === h) || fi.querySelector(`[data-tw-col="${h}"]`);
  const all = $$('a', fi), seen = new Set(), want = new Map(); PLAN.forEach(([h, ks]) => ks.forEach(k => want.set(k, h)));
  let done = true; PLAN.forEach(([h, ks]) => { const c = byH(h); if (!c) { done = false; return; } const links = $$('a', c).map(key).filter(k => want.has(k)); if (links.join() !== ks.filter(k => all.some(a => key(a) === k)).join()) done = false; });
  if (done && fi.classList.contains('tw-f5')) return;
  /* make sure every column exists, in order after Research */
  let prev = byH('Research') || fi.lastElementChild;
  PLAN.forEach(([h]) => { let c = byH(h); if (!c) { c = document.createElement('div'); c.dataset.twCol = h; c.innerHTML = `<h4>${h}</h4>`; } if (prev.nextElementSibling !== c) prev.after(c); prev = c; });
  /* move links (first copy wins; extra copies removed) */
  $$('a', fi).forEach(a => { const k = key(a); if (!want.has(k)) return; if (seen.has(k)) { a.remove(); return; } seen.add(k); });
  PLAN.forEach(([h, ks]) => { const c = byH(h); ks.forEach(k => { const a = $$('a', fi).find(x => key(x) === k); if (a) c.appendChild(a); }); });
  fi.classList.add('tw-f5');
}
let tm = null; new MutationObserver(() => { if (!tm) tm = setTimeout(() => { tm = null; run(); }, 120); }).observe(document.body, { childList: true, subtree: true });
run(); setTimeout(run, 800); setTimeout(run, 2500);
})();
