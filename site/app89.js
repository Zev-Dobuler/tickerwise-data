/* PHONE FIXES, site-wide (Zev, December 28th, 2026: "Did you do a full mobile friendly test on the entire site? Do one now."). Phones only (up to 760px); nothing here touches computers.
   1. Wide charts were squeezed to a third of their size, so their labels were 3 to 7 px. tall() makes them taller and keeps the labels at 10 px or more.
   2. Long tables: the crash reasons get their own row, the returns table is turned on its side.
   3. Small things found by the test: cut labels, overlaps, small check boxes and links.
   Test: kit/mobtest.js (see HANDOVER). */
(function () {
if (window.TW89) return; window.TW89 = 1;
const app = document.getElementById('app'), mq = window.matchMedia('(max-width:760px)'); if (!app) return;
const css = document.createElement('style'); css.id = 'tw-ph89'; css.textContent = `
.ph89{display:none}
@media(max-width:760px){
svg.tall89{overflow:visible!important}
svg.tall89 :is(path,line,polyline,polygon,rect){vector-effect:non-scaling-stroke}
svg.tall89 circle{transform-box:fill-box;transform-origin:center;transform:scale(var(--p89a),var(--p89b))!important}
svg.tall89 text:not([transform]){transform-box:fill-box;transform-origin:left bottom;transform:scale(var(--ta),var(--tb))!important}
svg.th-svg.tall89 text,svg.tall89 text[font-weight="700"]{paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round;vector-effect:non-scaling-stroke}
svg.tall89 text[text-anchor=end]{transform-origin:right bottom}svg.tall89 text[text-anchor=middle]{transform-origin:center bottom}
svg.tall89 .no89{visibility:hidden}
.chart>svg{overflow:visible}.hm-svg>svg{overflow:hidden}
/* crashes: the reason under the numbers, not in a 40 px column */
.p5-t.why89,.p5-t.why89 tbody{display:block}.p5-t.why89 thead{display:none}
.p5-t.why89 tr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));border-bottom:1px solid #E2E8F0;padding:10px 4px 12px}
.p5-t.why89 td{border:0!important;padding:3px 5px!important;text-align:left!important;font-size:12.5px}.p5-t.why89 td[data-l]:before{content:attr(data-l);display:block;font:600 10.5px Inter,sans-serif;color:#64748B}
.p5-t.why89 .p5-why{grid-column:1/-1;font-size:12.5px;margin-top:4px}
.p5-t td{word-break:normal!important}.p5-t td:not(.p5-why):not(:first-child){overflow-wrap:normal}.p5-pill{white-space:nowrap}
.p5-t.off89{display:none}.p5-t.ph89 th{font-size:10px;white-space:nowrap}.p5-t.ph89 td{padding:5px 1px!important;font-size:10px;white-space:nowrap}.p5-t.ph89 .p5-pill{padding:3px 3px;font-size:9.5px}
.t37-t.t37-ph td b{font-size:9.5px;letter-spacing:-.4px}.t37-t.t37-ph td small{font-size:8.5px;letter-spacing:-.3px}.t37-t.t37-ph td.l b{font-size:10.5px}.t37-t.t37-ph th{font-size:9.5px}
.ch-podd .t{white-space:normal!important;font-size:10px!important;line-height:1.15;overflow:visible!important}
.ch-hd .t,.ch-ch h4{white-space:normal!important}
.th-k{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.bar2>span{white-space:normal!important;line-height:1.2}
.cmp-r .lb{font-size:11.5px;letter-spacing:-.2px}
.mw-k b{white-space:normal;font-size:18px}
.es-4 .stat b{font-size:14px;overflow-wrap:normal;word-break:normal;hyphens:none}
.tq-tip{white-space:normal;font-size:10px;line-height:1.35;max-width:82%}
.bx[data-bx=arena] .bx-l,.bx[data-bx=pod] .bx-l{display:none}
.bx[data-bx=shelf] .bx-c{height:380px!important}.bx[data-bx=shelf]{margin-bottom:14px}.bx-set+.btn,.bx+.btn{margin-top:14px}
.bx[data-bx=cube] .bx-c{height:350px!important}
.tq-bn[data-tq=plans] .tq-tip{display:none}.tq-bn[data-tq=social] .tq-tip,.tq-bn[data-tq=net] .tq-tip{top:auto;bottom:calc(100% + 6px);max-width:56%}
#r3-pl{margin-bottom:16px}
.mx-rot{display:block;min-width:0;height:1.5em;overflow:hidden}
.iv-t th,.iv-t td{padding-left:4px!important;padding-right:4px!important}.iv-t th{letter-spacing:0;font-size:9px}.iv-t :is(th,td):first-child{display:none}.iv-t col.iv-c0{display:none}.iv-t td{font-size:12px}
table.ert td .badge{font-size:9.5px;padding:3px 7px}table.ert :is(td,th){padding-left:5px!important;padding-right:5px!important}table.ert td:first-child{max-width:132px;overflow:hidden}table.ert td:first-child :is(b,span,small,div){max-width:100%;overflow:hidden;text-overflow:ellipsis}
#spx-pe .pe-plot,#spx-pe .pe-x,#spx-pe .pe-grp{display:none!important}#spx-pe .ph89{display:block;margin:16px 0 4px}
#spx-pe .ph89 h5{margin:14px 0 6px;font:700 11.5px Inter,sans-serif;color:var(--c)}
#spx-pe .ph89 div{display:grid;grid-template-columns:68px minmax(0,1fr) 36px 42px;gap:7px;align-items:center;margin:6px 0;font:600 10.5px Inter,sans-serif;color:#334155}
#spx-pe .ph89 div i{display:block;height:16px;border-radius:5px;background:var(--c)}#spx-pe .ph89 div b{color:#0B1B3F;text-align:right}#spx-pe .ph89 div em{font-style:normal;font-weight:700;text-align:right}
.tw-crumb a{display:inline-block;padding:5px 0}.tw-crumb i{color:#94A3B8}
#app input[type=checkbox],#app input[type=radio]{min-width:20px;min-height:20px}
#app details>summary{min-height:26px}
.fi-tm a .hid89{display:none}
}`; document.head.appendChild(css);

/* 1. taller charts */
const SVG = '.p5-chw>svg,.chart>svg,.db-c>svg,.tm-cw>svg,.mo-race>svg';
function tall(s) {
  const v = s.viewBox && s.viewBox.baseVal; if (!v || v.width < 540 || v.width / v.height < 1.7 || s.closest('.hm-svg,.bt-s')) return;
  const cw = s.getBoundingClientRect().width; if (cw < 150 || s.dataset.w89 === String(Math.round(cw))) return; const sx = cw / v.width, tx = [...s.querySelectorAll('text:not([transform])')]; if (!tx.length) return;
  const mf = Math.min(...tx.map(t => parseFloat(getComputedStyle(t).fontSize) || 11)); if (mf * sx >= 9.3) return;
  const H = Math.max(150, Math.min(230, v.height * sx * 1.95)), sy = H / v.height, t = 10 / mf; s.dataset.w89 = Math.round(cw);
  s.setAttribute('preserveAspectRatio', 'none'); s.style.setProperty('height', H + 'px', 'important'); [['--p89a', .8 / sx], ['--p89b', .8 / sy], ['--ta', t / sx], ['--tb', t / sy]].forEach(z => s.style.setProperty(z[0], z[1].toFixed(4))); s.classList.add('tall89');
  /* keep every label inside the card and hide the ones that would sit on another label */
  const R = s.getBoundingClientRect(), done = []; tx.forEach(e => { e.classList.remove('no89'); e.style.translate = ''; });
  tx.map(e => [e, parseInt(getComputedStyle(e).fontWeight, 10) >= 700 ? 0 : 1]).sort((a, b) => a[1] - b[1]).forEach(([e]) => {
    if (!e.textContent.trim()) return; let b = e.getBoundingClientRect(), dx = 0, dy = 0; if (!b.width) return; if (b.right > R.right + 13) dx = R.right + 13 - b.right; if (b.left + dx < R.left - 14) dx = R.left - 14 - b.left;
    const hit = y => done.some(q => Math.min(q.r, b.right + dx) - Math.max(q.l, b.left + dx) > 0 && Math.min(q.b, b.bottom + y) - Math.max(q.t, b.top + y) > 1.5);
    if (hit(0)) { const y = [13, -13, 20, -20].find(k => parseInt(getComputedStyle(e).fontWeight, 10) >= 700 && !hit(k)); if (y == null) { e.classList.add('no89'); return; } dy = y; }
    if (dx || dy) e.style.translate = `${(dx / sx).toFixed(1)}px ${(dy / sy).toFixed(1)}px`; done.push({ l: b.left + dx, r: b.right + dx, t: b.top + dy, b: b.bottom + dy }); });
}
/* 2. tables */
const vis = e => getComputedStyle(e).display !== 'none';
function tables() {
  app.querySelectorAll('.p5-t:not([data-p89])').forEach(t => { t.dataset.p89 = 1; const H = [...t.querySelectorAll('thead th')], rows = [...t.querySelectorAll('tbody tr')];
    if (t.querySelector('td.p5-why')) { const n = H.filter(vis).length - 1; rows.forEach(r => [...r.children].forEach((d, i) => { if (i && !d.classList.contains('p5-why') && H[i]) d.dataset.l = H[i].textContent.replace(/[▲▼]/g, '').trim(); })); t.style.setProperty('--n', Math.max(2, n)); t.classList.add('why89'); return; }
    if (H.length > 6 && rows.length && rows.length <= 5 && /^Period/.test(H[0].textContent)) { const all = rows.splice(0); rows.push(...all.filter(r => r.querySelector('.p5-pill'))); const T = document.createElement('table'); T.className = 'p5-t ph89'; T.dataset.p89 = 1; T.style.display = 'table';
      T.innerHTML = `<thead><tr><th>${H[0].innerHTML}</th>${rows.map(r => `<th>${r.children[0].textContent}</th>`).join('')}</tr></thead><tbody>${H.slice(1).map((h, i) => `<tr><td><b>${h.innerHTML}</b></td>${rows.map(r => `<td>${r.children[i + 1] ? r.children[i + 1].innerHTML : ''}</td>`).join('')}</tr>`).join('')}</tbody>`; t.after(T); t.classList.add('off89'); } });
}
/* 3. portfolio map: no half words in small boxes */
function boxes() { app.querySelectorAll('.fi-tm a:not([data-p89])').forEach(a => { if (!a.clientWidth) return; a.dataset.p89 = 1; const b = a.querySelector('b'), s = a.querySelector('span'), r = a.getBoundingClientRect(); if (!b) return;
  if (r.width < 34 || r.height < 24) { b.classList.add('hid89'); if (s) s.classList.add('hid89'); return; } a.style.padding = '4px 5px'; b.style.fontSize = r.width < 60 ? '10px' : '12px'; if (b.scrollWidth > a.clientWidth - 6) b.style.fontSize = '8px'; if (b.scrollWidth > a.clientWidth - 6) b.classList.add('hid89'); if (s) { s.style.fontSize = '9px'; if (r.width < 58 || a.scrollHeight > a.clientHeight + 1) s.classList.add('hid89'); } }); }
let w = 0; const go = () => { w = 0; if (!mq.matches) return; try { app.querySelectorAll(SVG).forEach(tall); tables(); boxes(); } catch (e) { console.error('app89', e); } };
const ask = ms => { if (!w) w = setTimeout(go, ms); };
new MutationObserver(ms => { if (!mq.matches) return; if (ms.every(m => { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return t && t.closest && t.closest('.mo-race,.mo-tape,.mk-st,.p5-hv,.p5-tt,.tm-tip,.th-tip,#mx-rot'); })) return; ask(90); }).observe(app, { childList: true, subtree: true });
document.addEventListener('click', () => setTimeout(() => ask(0), 250), { passive: true }); window.addEventListener('resize', () => ask(250)); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { app.querySelectorAll('.tall89').forEach(s => { delete s.dataset.w89; }); ask(0); }); ask(0);
})();
