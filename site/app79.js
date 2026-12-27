/* Tickerwise app79: My Portfolio on phones (Zev, December 27th, 2026: "similar to what you did with NVIDIA ... more relevant information to the top ... more compact without removing information").
   760px and narrower; computers are untouched. Nothing is removed or moved in the page itself: cards get a section and an order, the rest is CSS. ON = false brings the old long page back.
   A card that is not in MAP shows at the bottom of Trades & Settings. Font sizes here are 4px smaller than they look (the site adds 4px on phones). */
(function () {
const ON = true; if (!ON || window.TWMQ) return; window.TWMQ = 1;
const app = document.getElementById('app'), mq = window.matchMedia('(max-width:760px)'); if (!app) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], tx = e => ((e || {}).textContent || '').replace(/\s+/g, ' ').trim();
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cls = (e, c, on) => { if (e.classList.contains(c) !== !!on) e.classList.toggle(c, !!on); };
/* section, label, color, icon */
const TABS = [['sum', 'Summary', '#2F6BFF', 'M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z'], ['hold', 'Holdings', '#059669', 'M4 6h16M4 12h16M4 18h10'], ['ana', 'Analysis', '#7C3AED', 'M4 20V10M10 20V4M16 20v-8M21 20H3'],
  ['risk', 'Risk', '#DC2626', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 8v5M12 16v.5'], ['tool', 'Tools', '#D97706', 'M14 7a4 4 0 0 1 5-4l-2.500 2.500 2 2L21 5a4 4 0 0 1-5 5L8 18l-3 1 1-3z'], ['trade', 'Trades', '#0891B2', 'M7 4v14M7 4L4 7M7 4l3 3M17 20V6M17 20l-3-3M17 20l3-3']];
/* title, section, order, 1 = folded until tapped */
const MAP = [[/^What Moved/, 'sum', 1], [/^Earnings In The Next/i, 'sum', 2], [/^Your Portfolio vs The S&P/i, 'sum', 3], [/^Portfolio Scorecard/, 'sum', 4],
  [/^Your Holdings/, 'hold', 1], [/^Distance From High/, 'hold', 2, 1], [/^Allocation/, 'hold', 3, 1], [/^Closed Positions/, 'hold', 4, 1],
  [/^Portfolio Factors/, 'ana', 1], [/^What Analysts/, 'ana', 2, 1], [/^Valuation And/i, 'ana', 3, 1], [/^Earnings Scorecard/, 'ana', 4, 1], [/^Smart Money/, 'ana', 5, 1], [/^Seasonality/, 'ana', 6, 1], [/^You Invest Most/, 'ana', 7, 1],
  [/^Risk Exposure/, 'risk', 1], [/^Volatility/, 'risk', 2, 1], [/^Your Sectors/, 'risk', 3, 1], [/^Countries/, 'risk', 4, 1],
  [/^Portfolio Tools/, 'tool', 1], [/^Check This/, 'tool', 2], [/^Share Without/, 'tool', 3],
  [/^Add A Trade/i, 'trade', 1], [/^Trade History/, 'trade', 2], [/^Dividends/, 'trade', 3, 1], [/^Import From/, 'trade', 4, 1], [/^How These/, 'trade', 5, 1]];
const css = document.createElement('style'); css.textContent = `.mq-h,.mq-t,.mq-s,.mq-all{display:none}@media(max-width:760px){
.mqp .page-h .wrap{padding-top:12px!important;padding-bottom:0!important}.mqp .page-h{padding:0!important;border:0!important}.mqp .page-h h1,.mqp .page-h p{display:none!important}
.mqp .pw-tabs{display:flex!important;flex-wrap:nowrap!important;gap:8px!important;margin:0!important}.mqp .pw-tabs>*{flex:1;justify-content:center;text-align:center;padding:7px 6px!important;font-size:11px!important;white-space:nowrap}
.mqp .page-h .mp-bar{display:none!important}.mqp .page-h.mq-set .mp-bar{display:flex!important;padding:10px 0 0}
.mqp .sec{padding-top:10px!important}.mqp .sec>.wrap{gap:12px!important}.mqp .sec .mp-2,.mqp .sec .mi-sec,.mqp #p34,.mqp .sec .mi-sec>div:not(.card){display:contents!important}
.mqp .mq-off,.mqp #mp-strip{display:none!important}
.mqp .mp-k.mq-kp{display:none;order:-8}.mqp .mp-k.mq-kp.mq-on{display:grid}.mqp .mp-k.mq-kp>div{padding:9px 11px}
.mq-h{display:block;order:-9;background:#0B1B3F;color:#fff;border-radius:18px;padding:14px 16px 12px}.mq-h .a{display:flex;justify-content:space-between;align-items:center;gap:10px;font:600 10px Inter,sans-serif;color:#B8C6EA}.mq-h .a span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-h .v{font:800 28px/1.15 'Space Grotesk',Inter,sans-serif;margin:3px 0 1px;overflow-wrap:anywhere}.mq-h .d{font:700 12px Inter,sans-serif}.mq-h .up{color:#4ADE80!important}.mq-h .dn{color:#FCA5A5!important}
.mq-h .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:11px;padding-top:10px;border-top:1px solid rgba(255,255,255,.16)}.mq-h .g span{display:block;font:600 9px Inter,sans-serif;color:#B8C6EA;white-space:nowrap}.mq-h .g b{display:block;font:700 13px/1.3 'Space Grotesk',Inter,sans-serif;white-space:nowrap}.mq-h .g small{display:block;font:600 8.500px Inter,sans-serif;color:#B8C6EA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mq-h .b{display:flex;gap:8px;margin-top:11px}.mq-h button{flex:1;min-height:38px;border:1px solid rgba(255,255,255,.28);border-radius:10px;background:rgba(255,255,255,.08);color:#fff;font:700 11px Inter,sans-serif;cursor:pointer}.mq-h .a button{flex:none;min-height:30px;padding:0 10px;font-size:9.500px}
.mq-t{display:grid;order:-7;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mq-t button{display:flex;align-items:center;gap:7px;min-height:44px;padding:6px 8px;border:1.5px solid #D5DEEE;border-radius:12px;background:#fff;color:#0B1B3F;font:700 11px 'Space Grotesk',Inter,sans-serif;cursor:pointer;min-width:0}.mq-t i{flex:none;width:24px;height:24px;border-radius:8px;display:grid;place-items:center}.mq-t svg{width:15px;height:15px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.mq-t button.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}
.mqp .sec .card{padding:14px!important}.mqp .mq-f>.card-h{cursor:pointer;position:relative;padding-right:28px!important}.mqp .mq-f>.card-h::after{content:'';position:absolute;right:4px;top:7px;width:9px;height:9px;border-right:2.5px solid #2F6BFF;border-bottom:2.5px solid #2F6BFF;transform:rotate(45deg)}.mqp .mq-f:not(.mq-x)>.card-h::after{transform:rotate(-135deg);top:12px}
.mqp .mq-x>*:not(.card-h):not(.mq-s){display:none!important}.mqp .mq-x>.card-h{margin:0!important}.mqp .mq-x>.card-h>span{display:none!important}.mqp .mq-x>.mq-s{display:block;margin:3px 0 0;font:500 10.500px/1.4 Inter,sans-serif;color:#64748B;cursor:pointer}.mq-s b{color:#0B1B3F;font-weight:800}
.mqp .mq-few a.mq-r{display:none!important}.mq-all{display:block;width:100%;min-height:44px;margin:10px 0 0;border:1.5px solid #C7D6FF;border-radius:12px;background:#F2F6FF;font:700 11.500px Inter,sans-serif;color:#1E4FD8;cursor:pointer}
}`; document.head.appendChild(css);
let tab = 'sum', full = false, more = false, busy = false; const open = {};
const title = c => tx($('h3', c));
const find = t => MAP.find(m => m[0].test(t));
/* the folded card's one-line answer: its first number, else its first line */
function line(c) { const k = $('.mp-k>div', c); if (k && $('b', k)) return `${esc(tx($('span', k)))} <b>${esc(tx($('b', k)))}</b>`; const hd = $('.df-hd b', c); if (hd) return esc(tx(hd)); const al = $('.mp-al>div', c); if (al) return `Biggest: <b>${esc(tx(al.children[0]))} ${esc(tx($('em', al)))}</b>`; const at = $('.mp-att>div', c); if (at) return esc(tx(at.children[1] || at)).slice(0, 80); return esc(tx($('.card-h>span', c))); }
function hero(w, kp) { const K = {}; [...kp.children].forEach(d => { K[tx($('span', d))] = [tx($('b', d)), tx($('small', d)), $('b', d).className, $('b', d).getAttribute('style') || '']; }); const g = n => K[n] || ['—', '', '', ''], sel = $('#mp-sel', app), nm = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : 'My Portfolio', un = g('Unrealized Gain'), td = g('Today'), rk = g('Portfolio Risk')[0].split(' · ');
  const h = `<div class="a"><span>${esc(nm)} · ${esc(g('Portfolio Value')[1])}</span><button type="button" data-mq="set">${sel && sel.options.length > 1 ? 'Switch ▾' : 'Settings'}</button></div><div class="v">${esc(g('Portfolio Value')[0])}</div><div class="d ${esc(td[2])}">${esc(td[0])} (${esc(td[1])}) today</div>
  <div class="g"><div><span>Total Return</span><b class="${esc(g('Total Return')[2])}">${esc(g('Total Return')[0])}</b><small>${esc(un[1].split(' on ')[0])} on open stocks</small></div><div><span>Analyst Upside</span><b class="${esc(g('Portfolio Upside')[2])}">${esc(g('Portfolio Upside')[0])}</b><small>to average targets</small></div><div><span>Risk</span><b>${esc(rk[0])}</b><small>${esc(rk[1] || '')}</small></div></div>
  <div class="b"><button type="button" data-mq="more">${more ? 'Fewer Numbers ▴' : 'More Numbers ▾'}</button><button type="button" data-mq="add">+ Add A Trade</button></div>`;
  let e = $('.mq-h', w); if (!e) { e = document.createElement('div'); e.className = 'mq-h'; w.prepend(e); } if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }
function tabs(w) { let e = $('.mq-t', w); if (!e) { e = document.createElement('div'); e.className = 'mq-t'; e.innerHTML = TABS.map(t => `<button type="button" data-mt="${t[0]}"><i style="background:${t[2]}"><svg viewBox="0 0 24 24"><path d="${t[3]}"/></svg></i>${t[1]}</button>`).join(''); w.prepend(e); } $$('button', e).forEach(b => { const on = b.dataset.mt === tab; cls(b, 'on', on); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', on); }); }
function holdings(c) { const r = $$('.mp-hc>a', c), big = r.length > 12; r.forEach((a, i) => cls(a, 'mq-r', i >= 10)); cls(c, 'mq-few', big && !full); let b = $('.mq-all', c); if (!big) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'mq-all'; b.dataset.mq = 'all'; $('.mp-hc', c).after(b); } const t = full ? 'Show Fewer ▴' : `Show All ${r.length} Holdings ▾`; if (b.textContent !== t) b.textContent = t; }
function run() {
  const on = /^#\/myportfolio/.test(location.hash) && $('#mp-hold', app); cls(app, 'mqp', on && mq.matches); if (!on || !mq.matches) return;
  const w = $('.sec>.wrap', app), kp = w && $(':scope>.mp-k', w); if (!kp) return; cls(kp, 'mq-kp', 1); cls(kp, 'mq-on', more); hero(w, kp); tabs(w);
  $$('.card', w).forEach(c => { if (c.parentElement.closest('.card')) return; const t = title(c), m = find(t) || [0, 'trade', 90]; cls(c, 'mq-off', m[1] !== tab); if (c.style.order !== String(m[2])) c.style.order = m[2];
    if (m[3]) { cls(c, 'mq-f', 1); const o = !!open[t]; cls(c, 'mq-x', !o); const h = $(':scope>.card-h', c); if (h && h.getAttribute('aria-expanded') !== String(o)) { h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', o); } let s = $(':scope>.mq-s', c); const l = line(c); if (!s) { s = document.createElement('p'); s.className = 'mq-s'; if (h) h.after(s); else c.prepend(s); } if (s.dataset.l !== l) { s.dataset.l = l; s.innerHTML = l; } } });
  const pv = $('.mp-priv', w); if (pv) { cls(pv, 'mq-off', tab !== 'trade'); pv.style.order = 95; } $$(':scope>*', w).forEach(e => { if (e.matches('#ai-box,.pro-t') && e.style.order !== '200') e.style.order = 200; });
  holdings($('#mp-hold', w));
}
const redraw = () => { run(); window.dispatchEvent(new Event('resize')); };
app.addEventListener('click', e => { if (!app.classList.contains('mqp')) return; const t = e.target.closest('[data-mt]'), b = e.target.closest('[data-mq]'), f = e.target.closest('.mq-f>.card-h,.mq-x>.mq-s');
  if (t) { tab = t.dataset.mt; redraw(); const y = $('.mq-t', app).getBoundingClientRect().top; if (y < 60) window.scrollBy(0, y - 76); }
  else if (b) { const k = b.dataset.mq; if (k === 'more') more = !more; else if (k === 'all') { full = !full; if (!full) setTimeout(() => $('#mp-hold', app).scrollIntoView({ block: 'start' }), 0); } else if (k === 'add') tab = 'trade'; else if (k === 'set') { const p = $('.page-h', app); p.classList.toggle('mq-set'); if (p.classList.contains('mq-set')) window.scrollTo(0, 0); } redraw(); if (k === 'add') { const y = $('.mq-t', app).getBoundingClientRect().top; window.scrollBy(0, y - 76); } }
  else if (f && !e.target.closest('button,a,select,input')) { const c = f.closest('.card'), n = title(c); open[n] = !open[n]; redraw(); } });
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.mqp .mq-f>.card-h')) { e.preventDefault(); e.target.click(); } });
const later = () => { if (busy) return; busy = true; requestAnimationFrame(() => { busy = false; try { run(); } catch (e) { if (window.console) console.error('My Portfolio on phones', e); } }); };
new MutationObserver(later).observe(app, { childList: true, subtree: true }); window.addEventListener('hashchange', later); mq.addEventListener('change', later); later();
})();
