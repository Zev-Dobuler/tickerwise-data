/* Tickerwise app101: clean moves between all pages (Zev, December 29th, 2026: "for 1/10 of a second, I see some other page before it disappears").
   Measured before: one tap redrew the page in 4 to 18 visible steps, and Home was painted first on some pages, because the base router draws first and the other modules rearrange it.
   Now the old page stays on screen until the new one has stopped moving (View Transition, as app93 does inside a stock). Back, forward and links from code: the page area stays empty for that moment instead of showing the wrong page.
   Never waits longer than MAX. ON = false switches it off. */
(function () {
const ON = true; if (!ON || window.TW101) return; window.TW101 = 1;
const app = document.getElementById('app'), root = document.documentElement; if (!app) return; const MAX = 950, wait = ms => new Promise(r => setTimeout(r, ms));
const css = document.createElement('style'); css.textContent = `html.tw-h101 #app{visibility:hidden!important}a.go101{opacity:.55}`; document.head.appendChild(css);
const tick = h => { const m = /^#\/stock\/([^/?#]+)/.exec(h || ''); return m ? m[1].toUpperCase() : ''; };
const sig = () => { if (app.style.visibility === 'hidden') return 'x'; const L = app.querySelectorAll('#app>*,#app .wrap>*,.card,.sp-body>.main>*'), H = innerHeight * 1.15, o = []; for (let i = 0; i < L.length && i < 260; i++) { const r = L[i].getBoundingClientRect(); if (r.height && r.top < H && r.bottom > 0) o.push(Math.round(r.top) + ',' + Math.round(r.height)); } return o.join(';'); };
async function settled(big) { const t0 = performance.now(), quiet = big ? 190 : 140; let s = '', at = t0; for (;;) { await wait(20); const n = sig(), t = performance.now(); if (n !== s) { s = n; at = t; } if (t - t0 > (big ? 1300 : MAX)) return; if (t - t0 > (big ? 420 : 200) && t - at > quiet && s && s !== 'x') return; } }
let busy = 0, own = 0;
async function go(href, a) { busy = 1; own = 1; if (a) a.classList.add('go101'); const run = async () => { location.hash = href; scrollTo(0, 0); await settled(!!tick(href)); if (a) a.classList.remove('go101'); };
  try { if (document.startViewTransition && !document.hidden) { root.classList.add('tw-vt'); const v = document.startViewTransition(run); v.ready.catch(() => {}); v.finished.catch(() => {}); await v.updateCallbackDone; setTimeout(() => root.classList.remove('tw-vt'), 260); } else { root.classList.add('tw-h101'); await run(); } } catch (e) { if (location.hash !== href) location.hash = href; }
  root.classList.remove('tw-h101'); if (a) a.classList.remove('go101'); busy = 0; own = 0; }
document.addEventListener('click', e => { if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return; const href = a.getAttribute('href'); if (href === location.hash || busy) { if (busy) e.preventDefault(); return; } const t = tick(href); if (t && t === tick(location.hash) && app.querySelector('.sp-body')) return; /* app93 */ e.preventDefault(); go(href, a); });
/* back, forward and moves started by code */
let last = location.hash; window.addEventListener('hashchange', () => { const h = location.hash, was = last; last = h; if (own || busy || root.classList.contains('tw-vt') || root.classList.contains('tw-sw') || !/^#\//.test(h) || (tick(h) && tick(h) === tick(was))) return; const p = x => x.split(/[?]/)[0]; if (p(h) === p(was)) return; root.classList.add('tw-h101'); const t = setTimeout(() => root.classList.remove('tw-h101'), 700); settled(false).then(() => { clearTimeout(t); root.classList.remove('tw-h101'); }); }, true);
})();
