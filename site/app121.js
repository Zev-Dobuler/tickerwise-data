/* Tickerwise app121: DEEP CHECK FIXES (December 30th, 2026). Small layout repairs found when every page was opened on a phone and a computer. */
(function () {
if (window.TW121) return; window.TW121 = 1;
const st = document.createElement('style');
st.textContent = `
@media(max-width:640px){
 /* Time Machine: the money and percent figures were cut to "$5,…" in two narrow boxes: one box a row now */
 #app .tm-k{grid-template-columns:1fr!important}#app .tm-2 b{overflow:visible!important;text-overflow:clip!important;white-space:nowrap}
 /* Agent Hunt near misses: the 'needs at least' words ran out of the card */
 #app .ag-m li b{white-space:normal;text-align:right}
 /* Market Temperature: "Freezing" and "80–100°" were clipped */
 #app .mt-scale{gap:3px}#app .mt-scale>div{padding:8px 2px 9px;text-align:center}#app .mt-scale>div{padding:8px 0 9px!important}#app .mt-scale b{font-size:.75rem;letter-spacing:-.55px}#app .mt-scale span{font-size:.72rem;letter-spacing:-.4px;white-space:nowrap}
 /* Valuation tiles: the notes under the numbers were larger than the numbers and left tall empty boxes */
 #app .tw-tile small{font-size:.8rem!important;line-height:1.35!important}#app .tw-tile>b{font-size:1.125rem!important}
 /* Grades line: "Industry #49 of 51" ran 15 px past the box */
 #app .tg-st{gap:6px;font-size:.875rem!important;letter-spacing:-.2px}#app .tg-st>span{white-space:nowrap;font-size:inherit!important}
 #app .tg-swhy{font-size:.8rem!important;line-height:1.35!important;margin-top:4px!important}
 /* Large text (the A button) on phones: rows that must fit side by side keep the normal size, everything else grows */
 #app.r5-z1 :is(.t37-ph,.ph-s .p,.tg-sg,.tg-st,.scr-views,.ph-act){zoom:.91}#app.r5-z2 :is(.t37-ph,.ph-s .p,.tg-sg,.tg-st,.scr-views,.ph-act){zoom:.82}
 #app:is(.r5-z1,.r5-z2) .sp-px small{white-space:normal}#app:is(.r5-z1,.r5-z2) .sp-id h1{white-space:normal}
 /* Compare: "Smart Money" was cut to "Smart Mo…" */
 #app .cmp-r{grid-template-columns:128px minmax(0,1fr)!important}
}
 /* Key numbers strip on computers with large text: labels touched the borders */
@media(min-width:641px){#app:is(.r5-z1,.r5-z2) .kn74 *{letter-spacing:-.02em}}
`;
document.head.appendChild(st);
/* The search box read "Search any stock or the" on phones and small laptops */
const ph = () => { const q = document.getElementById('navq'); if (q && q.placeholder !== 'Search stock or theme') { q.placeholder = 'Search stock or theme'; if (window.innerWidth <= 640) { q.style.fontSize = '16px'; q.style.letterSpacing = '-.2px'; } } };
ph(); setTimeout(ph, 1500); setTimeout(ph, 4000); window.addEventListener('hashchange', () => setTimeout(ph, 300));
/* Any search box whose hint doesn't fit loses its "e.g. ..." part instead of being cut mid-word */
const cv = document.createElement('canvas').getContext('2d');
const hints = () => document.querySelectorAll('#app input[placeholder]').forEach(e => { if (e.dataset.h121 || !e.clientWidth || !/e\.g\./.test(e.placeholder)) return; const c = getComputedStyle(e); cv.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily;
  if (cv.measureText(e.placeholder).width <= e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) return; e.dataset.h121 = 1; const v = e.placeholder.replace(/[\s,.…(:]*e\.g\..*$/, ''); if (v.length > 3) e.placeholder = v; });
let ht = 0; new MutationObserver(() => { if (ht) return; ht = setTimeout(() => { ht = 0; hints(); }, 350); }).observe(document.body, { childList: true, subtree: true }); hints();
/* Large text on phones: when something on the page no longer fits the screen, step the size down a little until it does */
const app = document.getElementById('app'); let zt = 0, zh = '';
const fit = () => { if (!app) return; const z = app.classList.contains('r5-z2') ? 1.22 : app.classList.contains('r5-z1') ? 1.1 : 0; const k = location.hash + z;
  if (k !== zh) { zh = k; app.style.zoom = ''; } if (!z || window.innerWidth > 640) return;
  const over = () => [...app.querySelectorAll('.wrap')].some(w => w.clientWidth && w.scrollWidth > w.clientWidth + 2);
  for (const q of [1.16, 1.1, 1.05, 1]) { if (!over()) break; const now = +app.style.zoom || z; if (q < now) app.style.zoom = q; } };
new MutationObserver(() => { clearTimeout(zt); zt = setTimeout(fit, 500); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); window.addEventListener('hashchange', () => setTimeout(fit, 700));
})();
