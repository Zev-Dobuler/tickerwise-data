/* Tickerwise app116: SHORTER PAGES, NOTHING REMOVED (Zev approved December 30th, 2026: "make them shorter without removing content").
   Long pages fold instead of scrolling forever; every word stays one tap away:
   - fold(): a long section shows its heading and a short preview with a "Show more" button (Home and Mobile App, on phones).
   - cap(): long tables show their first rows with "Show all N rows" (Smart Money, Analyst Moves, Insider Cluster Buys).
   - accordion(): glossary terms and legal sections show their headings; tap one to read it, or "Open all".
   Undo: delete a line from RULES. */
(function () {
if (window.TW116) return; window.TW116 = 1;
const PHONE = () => window.innerWidth <= 640;
const RULES = [
  { re: /^#\/?$/, phone: true, fold: { sel: '#app > section.sec, #app > section.tq-sec', keep: 2, px: 380 } },
  { re: /^#\/mobile-app\/?$/, phone: true, fold: { sel: '#app .mx > .mx-in > *', keep: 3, px: 360, min: 700 } },
  { re: /^#\/smart-money\/?$/, cap: 40 },
  { re: /^#\/analyst-moves\/?$/, cap: 25 },
  { re: /^#\/insider-buys\/?$/, cap: 8, capPhone: 4 },
  { re: /^#\/glossary\/?$/, acc: { item: '#app .gl-t', head: 'h3' } },
  { re: /^#\/(terms|privacy|disclaimer)\/?$/, acc: { item: '#app .dc-s', head: 'h2,h3' } }
];
const css = document.createElement('style'); css.id = 'tw116-css'; css.textContent = `
.tw-fold{max-height:var(--fh,380px)!important;overflow:hidden!important;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.tw-more{display:block;margin:8px auto 18px;padding:9px 18px;border:1.5px solid #CBD5E1;border-radius:999px;background:#fff;color:#0B1B3F;font:700 14px Inter,sans-serif;cursor:pointer}
.tw-more:hover{border-color:#6D28D9;color:#6D28D9}
tr.tw-cap{display:none!important}
.tw-acc>.tw-hd{cursor:pointer;position:relative;padding-right:26px}.tw-acc>.tw-hd::after{content:'▸';position:absolute;right:4px;top:0;color:#6D28D9;font-size:.9em}
.tw-acc.open>.tw-hd::after{content:'▾'}.tw-acc:not(.open)>:not(.tw-hd){display:none!important}
.tw-accbar{display:flex;gap:8px;margin:0 0 12px}
.gl-g:has(.tw-acc){grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}
.gl-g .gl-t.tw-acc:not(.open){padding:8px 10px!important;margin:0!important;min-height:0!important}
.gl-g .gl-t.tw-acc>h3.tw-hd{margin:0!important;font-size:15px!important;line-height:1.3!important}
.gl-g .gl-t.tw-acc.open{grid-column:1/-1}
@media(min-width:900px){.gl-g:has(.tw-acc){grid-template-columns:repeat(3,minmax(0,1fr))!important}}`;
document.head.appendChild(css);
function rule() { const h = location.hash || '#/'; return RULES.find(r => r.re.test(h)); }
function fold(f) {
  const els = [...document.querySelectorAll(f.sel)]; let n = 0;
  els.forEach(el => { if (el.dataset.tw116 || el.classList.contains('tw-more')) return; if (!el.offsetHeight) return; n++;
    if (n <= f.keep) { el.dataset.tw116 = 'keep'; return; }
    if (el.offsetHeight < (f.min || f.px + 220)) { el.dataset.tw116 = 'short'; return; }
    el.dataset.tw116 = 'fold'; el.classList.add('tw-fold'); el.style.setProperty('--fh', f.px + 'px');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tw-more'; b.textContent = 'Show more ▾';
    b.onclick = () => { const open = el.classList.toggle('tw-fold'); b.textContent = open ? 'Show more ▾' : 'Show less ▴'; if (open) el.scrollIntoView({ block: 'start' }); };
    el.after(b); });
}
function cap(n) {
  document.querySelectorAll('#app table').forEach(t => { if (t.dataset.tw116) return; const rows = [...(t.tBodies[0] || t).rows].filter(r => !r.closest('thead')); if (rows.length <= n + 3) return;
    t.dataset.tw116 = 'cap'; rows.slice(n).forEach(r => r.classList.add('tw-cap'));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tw-more'; const lab = () => `Show all ${rows.length.toLocaleString('en-US')} rows ▾`; b.textContent = lab();
    b.onclick = () => { const hid = t.querySelector('tr.tw-cap'); if (hid) { rows.forEach(r => r.classList.remove('tw-cap')); b.textContent = 'Show fewer ▴'; } else { rows.slice(n).forEach(r => r.classList.add('tw-cap')); b.textContent = lab(); t.scrollIntoView({ block: 'start' }); } };
    const box = t.closest('.tbl-wrap, .r5-sc, .tw-scroll') || t; box.after(b); });
}
function accordion(a) {
  const items = [...document.querySelectorAll(a.item)].filter(it => !it.dataset.tw116); if (!items.length) return;
  items.forEach((it, i) => { const h = it.querySelector(a.head); if (!h || h.parentElement !== it) return; it.dataset.tw116 = 'acc'; it.classList.add('tw-acc'); h.classList.add('tw-hd');
    h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', 'false');
    const tg = () => { const o = it.classList.toggle('open'); h.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    h.addEventListener('click', tg); h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } }); });
  const first = document.querySelector(a.item + '.tw-acc'); if (first && !document.getElementById('tw-accbar')) {
    const bar = document.createElement('div'); bar.id = 'tw-accbar'; bar.className = 'tw-accbar';
    bar.innerHTML = '<button type="button" class="tw-more" style="margin:0">Open all ▾</button><button type="button" class="tw-more" style="margin:0">Close all ▴</button>';
    const [op, cl] = bar.querySelectorAll('button'); op.onclick = () => document.querySelectorAll(a.item + '.tw-acc').forEach(x => x.classList.add('open')); cl.onclick = () => document.querySelectorAll(a.item + '.tw-acc').forEach(x => x.classList.remove('open'));
    const host = first.closest('.wrap') || first.parentElement; host.insertBefore(bar, host.firstChild); }
}
function run() { const r = rule(); if (!r) return; if (r.phone && !PHONE()) return;
  try { if (r.fold) fold(r.fold); if (r.cap) cap(PHONE() && r.capPhone ? r.capPhone : r.cap); if (r.acc) accordion(r.acc); } catch (e) {} }
let tt = 0; const go = () => { if (tt) return; tt = setTimeout(() => { tt = 0; run(); }, 400); };
new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); window.addEventListener('hashchange', go); go();
})();
