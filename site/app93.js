/* Tickerwise app93: clean moves between a stock's tabs, every stock (Zev, December 28th, 2026: "it seems like something's jumping for a 1/10 of a second").
   Measured before: one click redrew the page in up to 16 visible steps over 0.1 to 0.95 seconds, because app.js draws first and some 20 modules rearrange it afterwards.
   Now: 1) the clicked tab turns dark at once; 2) the old page stays on screen (View Transition) until the new one has stopped moving; 3) pages that live in the Overview document (address overview/...) switch without a redraw;
   4) Overview is kept when leaving it and put back on return, unless anything saved in the browser changed; 5) cards app74 hasn't sorted yet stay invisible. */
(function () {
'use strict';
const app = document.getElementById('app'); if (!app) return;
const $$ = (s, r) => [...(r || document).querySelectorAll(s)], RX = /^#\/stock\/([^/?#]+)(?:\/([^/?#]+))?(?:\/([^/?#]+))?\/?$/, wait = ms => new Promise(r => setTimeout(r, ms));
const parse = h => { const m = RX.exec(h || ''); return m ? { t: decodeURIComponent(m[1]).toUpperCase(), a: m[2] || 'overview', v: m[3] || '', ov: !m[2] || m[2] === 'overview' } : null; };
const RM = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches;
{ const c = document.createElement('style'); c.textContent = `.sp-body>.main.dkm>:not([style*="--dk"]):not([data-ovo=w]):not(.dk-side),.sp-body>.main.dkm>[data-ovo=w]>:not([style*="--dk"]):not([data-ovo=w]):not(.dk-side){position:absolute!important;visibility:hidden!important;left:0;right:0;pointer-events:none}.sp-body>.main.dkm{position:relative}
html.tw-vt::view-transition-group(*),html.tw-vt::view-transition-old(*),html.tw-vt::view-transition-new(*){animation-duration:.12s}html.tw-sw .sp-body,html.tw-sw .dk-sub{visibility:hidden}`; document.head.appendChild(c); }
const sig = () => { const h = app.querySelector('.sp-head'), m = app.querySelector('.sp-body>.main'); return (h ? h.offsetHeight : 'x') + '|' + (app.querySelector('.dk-tabs a.on') ? 1 : 0) + '|' + (m ? $$(':scope>*,:scope>[data-ovo=w]>*,:scope>.dk-side>*', m).filter(c => c.offsetHeight).map(c => { const r = c.getBoundingClientRect(); return r.top < innerHeight * 1.2 ? (c.id || c.className) + Math.round(r.top) + ',' + Math.round(r.height) : ''; }).join(';') : 'none'); };
async function settled(w, fresh) { const t0 = performance.now(), el = () => performance.now() - t0, min = fresh && w.ov ? 420 : 130, quiet = fresh ? 175 : 130, max = fresh && w.ov ? 1300 : 900; let s = '', at = t0; for (;;) { await wait(22); const n = sig(); if (n !== s) { s = n; at = performance.now(); } const e = el(); if (e > max) return; if (e < min || performance.now() - at < quiet || s.endsWith('none') || /\|$/.test(s)) continue; if (fresh && w.ov && !w.v && !document.getElementById('r2-wch') && e < 1000) continue; if (w.a === 'earnings' && e < 1000 && (((((window.TWX || {}).BY || {})[w.t] || {}).earn || {}).h || []).length >= 3 && !app.querySelector('[data-bx=dom]')) continue; if (w.a === 'technicals' && e < 900 && (!document.getElementById('t36-sr') || (window.TW90 && window.TW90(w.t) && !document.getElementById('n90-t')))) continue; return; } }
/* what the Overview shows can depend on anything saved in the browser (watchlist, portfolio, votes, alerts): any change drops the kept copy */
const state = () => { let s = ''; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== 'tw-recent') s += k + (localStorage.getItem(k) || '').length + ':' + (/watch|port|vote|alert/i.test(k) ? localStorage.getItem(k) : ''); } } catch (e) {} return s + innerWidth; };
const redo = () => $$('.dk-tabs,.dk-sub', app).forEach(e => e.remove()); /* app74 draws the buttons again, so the right one is marked */
let keep = null; const poke = () => { const c = document.createComment(''); app.appendChild(c); c.remove(); };
function mark(w) { const a = $$('.dk-tabs a', app), url = '#/stock/' + encodeURIComponent(w.t); if (!a.length) return; const hit = a.find(x => x.dataset.go === '1'); if (!hit) return; a.forEach(x => { x.classList.toggle('on', x === hit); delete x.dataset.go; }); void url; }
function swap(from, to, href) { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  const kept = keep && keep.t === to.t && keep.s === state() && Date.now() - keep.at < 9e5;
  if (from.ov && to.ov) { history.pushState(null, '', href); scrollTo(0, 0); redo(); poke(); return false; }
  if (to.ov && kept) { app.replaceChildren(...keep.n); keep = null; history.pushState(null, '', href); scrollTo(0, 0); redo(); poke(); return false; }
  if (from.ov && app.querySelector('#r2-wch')) { keep = { t: from.t, s: state(), at: Date.now(), n: [...app.childNodes] }; app.replaceChildren(); }
  location.hash = href; scrollTo(0, 0); return true; }
let busy = 0, next = null;
async function move(from, to, href, a) { if (busy) { next = [to, href, a]; return; } busy = 1; if (a && a.closest('.dk-tabs')) { a.dataset.go = '1'; mark(to); } const root = document.documentElement;
  const run = async () => { let fresh = true; try { fresh = swap(from, to, href); } catch (e) { keep = null; location.hash = href; } await settled(to, fresh); };
  try { if (document.startViewTransition && !document.hidden && !RM()) { root.classList.add('tw-vt'); const vt = document.startViewTransition(run); vt.ready.catch(() => {}); vt.finished.catch(() => {}); await vt.updateCallbackDone; setTimeout(() => root.classList.remove('tw-vt'), 260); } else { root.classList.add('tw-sw'); try { await run(); } finally { root.classList.remove('tw-sw'); } } } catch (e) { root.classList.remove('tw-vt', 'tw-sw'); }
  busy = 0; if (next) { const n = next; next = null; const f = parse(location.hash); if (f && n[1] !== location.hash) move(f, n[0], n[1], n[2]); } }
document.addEventListener('click', e => { if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const a = e.target.closest && e.target.closest('a[href^="#/stock/"]'); if (!a || a.target === '_blank') return; const href = a.getAttribute('href'), to = parse(href), from = parse(location.hash); if (!to || !from || to.t !== from.t || !app.querySelector('.sp-body')) return; e.preventDefault(); if (href === location.hash) return; move(from, to, href, a); });
window.addEventListener('hashchange', () => { const w = parse(location.hash); if (!w || (keep && keep.t !== w.t)) keep = null; });
})();
