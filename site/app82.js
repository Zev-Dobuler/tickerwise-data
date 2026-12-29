/* Tickerwise app82: holdings and watchlist tables show 10 stocks at a time (Zev, December 27th, 2026: first 12, then "change to 10", header and first column frozen).
   Works on every table view of My Portfolio (#mp-hold) and My Watchlist (#wq-st): Compact, Table, All Columns. The height is measured from the real rows, so it stays right if a row gets taller.
   On a screen too short for 10 rows the table stops at the screen, so its sideways scroll bar is always in view. ROWS changes the number; ON = false brings the full-length tables back. */
(function () {
const ON = true, ROWS = 10; if (!ON || window.TWLK) return; window.TWLK = 1;
const app = document.getElementById('app'); if (!app) return; const SEL = ['mp-cp', 'mp-tw', 'ft-w', 'tbl-wrap'].flatMap(c => ['#mp-hold .' + c, '#wq-st .' + c]).join(',');
const T = SEL.split(',').map(s => s + '.tw-lk').join(','), all = x => T.split(',').map(s => s + ' ' + x).join(',');
const css = document.createElement('style'); css.textContent = `
${T}{overflow:auto!important;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}
${all('table')}{border-collapse:separate!important;border-spacing:0}
${all('thead')}{position:sticky;top:0;z-index:5}
${all('thead th')}{position:static;background-color:#F8FAFC}
${all('thead tr:last-child th')}{box-shadow:0 1.5px 0 #CBD5E1}
${all('tr>:first-child')}{position:sticky!important;left:0;z-index:3;background-color:#fff;box-shadow:1.5px 0 0 #DCE4F2}
${all('thead tr>:first-child')}{z-index:6;background-color:#F8FAFC!important}
${all('thead tr:last-child>:first-child')}{box-shadow:1.5px 0 0 #DCE4F2,0 1.5px 0 #CBD5E1}
${all('tbody tr:hover>:first-child')}{background-color:#FAFCFF}
#app .lk-n{margin:8px 0 0;font:600 13px Inter,sans-serif;color:#64748B}
@media(min-width:761px){#wq-st .tbl-wrap.tw-lk tbody td{padding-top:6px!important;padding-bottom:6px!important}}
#wq-st .tbl-wrap.tw-lk thead th{padding-top:7px!important;padding-bottom:7px!important}#wq-st .tbl-wrap.tw-lk thead th:nth-child(20){min-width:132px!important;max-width:none!important}/* Beat Rate (Last 8 Qtrs) made the whole header five lines tall */#wq-st .tbl-wrap.tw-lk tbody td{white-space:nowrap}#wq-st .tbl-wrap.tw-lk .fchip{white-space:nowrap!important}
@media(max-width:760px){#app .lk-n{font-size:10px}${all('tr>:first-child')}{max-width:128px;overflow:hidden;text-overflow:ellipsis}${all('tbody tr>:first-child small')}{display:block;max-width:112px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}${all('tbody td')}{padding-top:4px!important;padding-bottom:4px!important}${all('thead th')}{padding-top:6px!important;padding-bottom:6px!important}#wq-st .tbl-wrap.tw-lk .logo{width:30px;height:30px;flex:none}#wq-st .tbl-wrap.tw-lk tbody td:first-child>div{gap:7px!important}#wq-st .tbl-wrap.tw-lk tbody td:first-child>div>div:last-child{min-width:0;overflow:hidden}#wq-st .tbl-wrap.tw-lk tbody td:first-child .muted{white-space:nowrap;font-size:8.5px!important;line-height:1.2}#wq-st .tbl-wrap.tw-lk tbody td:first-child b{display:block;line-height:1.2}#mp-hold .ft-w.tw-lk tbody td,#wq-st .ft-w.tw-lk tbody td{padding-top:2px!important;padding-bottom:2px!important}}`; document.head.appendChild(css);
const on = () => /^#\/(myportfolio|watchlist|build-my-portfolio\/saved)/.test(location.hash);
function fit(only) { if (!on()) return; app.querySelectorAll(SEL).forEach(w => { if (only && w.classList.contains('tw-lk')) return; const t = w.querySelector('table'); if (!t || !t.tBodies[0]) return; let n = w.nextElementSibling; if (!n || !n.classList.contains('lk-n')) n = null; const note = s => { if (!s) { if (n) n.remove(); return; } if (!n) { n = document.createElement('p'); n.className = 'lk-n'; w.after(n); } if (n.textContent !== s) n.textContent = s; };
    if (!w.offsetWidth) { note(''); return; } if (!w.classList.contains('tw-lk')) w.classList.add('tw-lk'); const R = [...t.tBodies[0].rows].filter(r => r.offsetHeight), L = R[Math.min(ROWS, R.length) - 1]; if (!L) return;
    const nav = document.querySelector('header.nav'), room = innerHeight - (nav ? nav.offsetHeight : 60) - (innerWidth <= 760 ? 90 : 16), bar = w.offsetHeight - w.clientHeight;
    const need = Math.round(L.getBoundingClientRect().bottom - R[0].getBoundingClientRect().top + (t.tHead ? t.tHead.offsetHeight : 0)) + bar, h = R.length > ROWS || need > room ? Math.max(260, Math.min(need, room)) + 'px' : 'none';
    if (w.style.getPropertyValue('max-height') !== h) w.style.setProperty('max-height', h, 'important'); note(h === 'none' ? '' : `${R.length} stocks. Scroll inside the table to see them all.`); }); }
let q = 0; const soon = () => { if (q) return; q = setTimeout(() => { q = 0; fit(); }, 60); };
new MutationObserver(() => { if (!on()) return; fit(true); soon(); }).observe(app, { childList: true, subtree: true }); app.addEventListener('click', () => setTimeout(fit, 30)); window.addEventListener('resize', soon); window.addEventListener('hashchange', soon); fit();
})();
