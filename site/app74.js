/* Tickerwise app74: the stock page on computers, new order (Zev, December 26th, 2026: "Do it just for NVIDIA").
   TRIAL ON NVDA ONLY: see HAS below. To roll out to every stock make HAS return true; to go back make it return false.
   761px and wider only; the phone layout (app72) is untouched. Nothing is deleted: the same cards and pages, in a new order.
   Name and price, one row of tabs, key numbers, then chart beside score. The 16 section buttons became 9 tabs, some with a second row.
   Overview cards that moved into a tab are still drawn by the Overview; the address #/stock/NVDA/overview/<view> picks which ones show.
   A card nobody listed in VIEW falls to the bottom of the Overview, so a new card can never disappear. */
(function () {
if (window.TWDK) return; window.TWDK = 1;
const HAS = t => t === 'NVDA';
const X = window.TWX || {}, BY = X.BY || {}, TW = window.TW || {}, app = document.getElementById('app'), mq = window.matchMedia('(min-width:761px)'); if (!app) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], num = v => typeof v === 'number' && isFinite(v);
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
/* [tab, [[second-row name, address after the ticker], ...]] */
const TABS = [['Overview', [['Overview', '']]],
  ['Chart & Trend', [['Technicals', 'technicals'], ['Relative Strength', 'strength'], ['Returns', 'overview/returns']]],
  ['Earnings', [['Earnings Record', 'earnings'], ['Quarter By Quarter', 'overview/quarters']]],
  ['Financials', [['Revenue & Margins', 'financials'], ['Long-Term Quality', 'quality'], ['Cash & Dilution', 'cash'], ['Goodwill & Deals', 'goodwill']]],
  ['Valuation', [['Fair Value & Multiples', 'overview/valuation'], ['Compare With Similar Stocks', 'overview/peers']]],
  ['Analysts', [['Analysts', 'analysts']]],
  ['Owners', [['Famous Investors', 'famous'], ['Institutions', 'institutions'], ['Insiders', 'insiders'], ['Short Interest', 'short']]],
  ['Risk', [['Risk Radar', 'risk']]],
  ['News & Community', [['Headlines', 'overview/headlines'], ["Editor's Call", 'news'], ['Your View', 'overview/view'], ['Discussion', 'community']]]];
/* which Overview card shows where: [view ('' = Overview), pattern on "id|title", order] */
const VIEW = [['', /^r2-wch\|/, 1], ['', /^ptl\|/, 10], ['', /^ovm-moves\|/, 30], ['', /\|(What's Happening|Why Is It Moving)/i, 31], ['', /\|Bull Case/i, 40], ['', /^r2-deb\|/, 41], ['', /\|Tickerwise Take/i, 12], ['', /\|Report Card/i, 50], ['', /^r2-etf\|/, 61],
  ['returns', /^ovm-returns\|/, 1], ['returns', /\|Returns Vs/i, 2], ['returns', /\|Performance/i, 3],
  ['quarters', /\|Quarterly Results/i, 1], ['quarters', /^r2-rx\|/, 2], ['quarters', /^(in-call|ecall-)/, 3], ['quarters', /\|Earnings Preview/i, 4],
  ['valuation', /^fv-/, 1], ['valuation', /\|Valuation & Cash Flow/i, 2], ['valuation', /\|Scores & Fundamentals/i, 3], ['valuation', /\|Zacks Style/i, 4],
  ['peers', /^peer-/, 1], ['peers', /^r3-peer\|/, 2], ['headlines', /^in-news\|/, 1], ['headlines', /^in-stock\|/, 2], ['view', /^r5-th\|/, 1], ['view', /^cm-teaser\|/, 2],
  ['', /^r3-ad\|/, 92], ['', /^ai-box\|/, 93], ['', /^r3-noprint\|/, 94]];
const css = document.createElement('style'); css.textContent = `.dk-tabs,.dk-sub,.dk-k,.dk-side{display:none}@media(min-width:761px){
.dk .crumbs,.dk .tw-crumb{margin-bottom:8px!important}.dk .tw-halert,.dk .hd-pro{display:none!important}.dk .sp-head-in{display:block!important;position:relative;padding-top:0!important;padding-bottom:0!important}
.dk .sp-id{align-items:center!important;margin:0!important}.dk .sp-id>div:last-child{display:grid;grid-template-columns:auto 1fr;column-gap:18px;align-items:baseline}.dk .sp-id h1{grid-column:1/-1;margin:0!important;font-size:30px!important;line-height:1.15!important}.dk .sp-id .sp-px{margin:2px 0 0!important}.dk .sp-id .sp-tags{margin:0!important;align-self:center}
.dk .dk-act{position:absolute;right:0;top:0;margin:0!important}.dk>.wrap{padding-top:18px!important;padding-bottom:0!important}.dk{padding-bottom:0!important}
.dk .tabs-box{margin:16px 0 0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}.dk .tabs-lbl,.dk .tabs-box>nav.tabs,.dk #fi-sb,.dk .kpis.k1{display:none!important}.dk.dk-all.dk-ov .kpis.k1{display:grid!important;margin:10px 0 0!important}
.dk .dk-tabs{display:flex;border-bottom:2px solid var(--line,#E2E8F0);justify-content:space-between}.dk .dk-tabs a{padding:11px 12px 10px;margin-bottom:-2px;border-bottom:3px solid transparent;font:700 15.5px Inter,sans-serif;color:#475569;text-decoration:none;white-space:nowrap}.dk .dk-tabs a:hover{color:#0B1B3F;border-color:#C7D6FF}.dk .dk-tabs a.on{color:#2F6BFF;border-color:#2F6BFF}
.dk .dk-tabs a:focus-visible,.dk .dk-sub a:focus-visible,.dk-k button:focus-visible{outline:3px solid #93B4FF;outline-offset:2px;border-radius:8px}
.dk .dk-sub:not(:empty){display:flex;flex-wrap:wrap;gap:8px;padding:14px 0 0}.dk .dk-sub a{padding:7px 14px;border:1.5px solid var(--line,#E2E8F0);border-radius:999px;background:var(--card,#fff);font:700 14px Inter,sans-serif;color:#0B1B3F;text-decoration:none}.dk .dk-sub a:hover{border-color:#2F6BFF}.dk .dk-sub a.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}
.dk.dk-ov .dk-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.55fr) repeat(4,minmax(0,1fr));margin:14px 0 0;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;background:var(--card,#fff)}.dk-k>*{min-width:0;padding:9px 12px 8px;border-left:1.5px solid var(--line,#E2E8F0);color:inherit;text-decoration:none}.dk-k>:first-child{border-left:0}.dk-k a:hover b{color:#2F6BFF}.dk-k span{display:block;font:600 12.5px Inter,sans-serif;color:#64748B;white-space:nowrap}.dk-k b{display:block;font:700 18px/1.35 'Space Grotesk',Inter,sans-serif;white-space:nowrap}.dk-k small{font:700 12.5px Inter,sans-serif}.dk-k button{background:none;border-width:0 0 0 1.5px;border-style:solid;font:700 13px/1.3 Inter,sans-serif;color:#2F6BFF;cursor:pointer;border-radius:0 12px 12px 0}
.dk+.sp-body{padding-top:14px!important}.dkm .dk-off{display:none!important}.dkm [style*="--dk"]{order:var(--dk)!important}
.dkm.dkm-ov{display:grid!important;grid-template-columns:minmax(0,1fr) 372px;align-items:start}.dkm.dkm-ov>*,.dkm.dkm-ov>[data-ovo=w]>*,.dkm.dkm-ov>[data-ovo=w]>[data-ovo=w]>*{grid-column:1/-1;min-width:0}.dkm.dkm-ov>#ptl{grid-column:1!important;padding:14px 16px!important}
.dkm.dkm-ov>.dk-side{display:flex;flex-direction:column;gap:18px;grid-column:2!important;grid-row:auto/span 2;order:11!important;align-self:stretch}.dkm.dkm-ov>.dk-take{grid-column:1!important;align-self:stretch}.dk-side .sp-score{display:grid!important;grid-template-columns:104px minmax(0,1fr);gap:14px!important;width:auto!important;max-width:none!important;margin:0!important;padding:16px!important;align-items:start!important}.dk-side>.card{flex:1;order:0!important}
.dk-side .pbw,.dk-side .sp-score>div:last-child{width:auto!important;min-width:0!important}.dk-side .pbar{width:auto!important;grid-template-columns:104px minmax(0,1fr) 26px!important;column-gap:8px!important}#app .sp-body .dk-side>.card.sp-alert{display:block!important;flex:none}.dk-side #fi-sb>div:nth-child(2){flex-direction:column;flex-wrap:nowrap!important;gap:8px!important}.dk-side>.card{padding:16px!important}.dk-side .card-h{display:block!important;margin-bottom:10px!important}.dk-side .card-h span{font-size:12.5px!important}
.dkm.dkm-ov>#ptl{align-self:stretch}.dkm-ov #ptl>.card-h{display:none!important}.dkm-ov #ptl .ptl-bar{gap:5px!important}.dkm-ov #ptl .ptl-bar button,.dkm-ov #ptl .ptl-cb{padding:3px 8px!important;font-size:12px!important;gap:4px!important}.dkm-ov #ptl .ptl-cb input{width:13px;height:13px}
.dkm.dkm-ov #fi-sb{margin:0!important}}
@media(min-width:761px) and (max-width:1099px){.dkm.dkm-ov>#ptl,.dkm.dkm-ov>.dk-side,.dkm.dkm-ov>.dk-take{grid-column:1/-1!important;grid-row:auto}.dk .dk-tabs{overflow-x:auto;justify-content:flex-start;scrollbar-width:thin}.dk.dk-ov .dk-k{grid-template-columns:repeat(4,minmax(0,1fr))}.dk-k>:nth-child(5){border-left:0}.dk-k>:nth-child(n+5){border-top:1.5px solid var(--line,#E2E8F0)}.dk-k button{border-top-width:1.5px;border-radius:0 0 12px 0}}
@media(max-width:760px){.sp-body #fi-sb{display:none!important}}`; document.head.appendChild(css);

const put = (el, h) => { if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } }, cls = (el, c, on) => { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); };
const pc = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(0) + '%', xx = v => !num(v) ? '—' : v <= 0 ? 'Loss' : v >= 100 ? Math.round(v).toLocaleString('en-US') + 'x' : v.toFixed(1) + 'x', col = v => /^−|^-|^Down/.test(v) ? '#B91C1C' : /^\+|^Up/.test(v) ? '#047857' : 'inherit';
let all = false;
function where() { const m = /^#\/stock\/([^/?#]+)(?:\/([^/?#]+))?(?:\/([^/?#]+))?/.exec(location.hash); if (!m) return null; const t = decodeURIComponent(m[1]).toUpperCase(), a = m[2] || 'overview', v = a === 'overview' ? (m[3] || '') : ''; return { t, a, ov: a === 'overview', v: TABS.some(x => x[1].some(y => y[1] === 'overview/' + v)) ? v : '' }; }
function restore() { /* put the moved pieces back where the phone and the normal layout expect them */
  $$('.dk', app).forEach(hd => { hd.classList.remove('dk', 'dk-ov', 'dk-all'); }); const inn = $('.sp-head .sp-head-in', app), side = $('.dk-side', app), m = $('.sp-body>.main', app), fi = m && $('#fi-sb', m), tb = $('.sp-head nav.tabs', app);
  if (side) { const sc = $('.sp-score', side); if (sc && inn) inn.appendChild(sc); if (m) [...side.children].forEach(c => m.appendChild(c)); side.remove(); } if (fi && tb) tb.after(fi);
  if (m) { m.classList.remove('dkm', 'dkm-ov'); $$('.dk-off,.dk-take', m).forEach(e => e.classList.remove('dk-off', 'dk-take')); $$('[style*="--dk"]', m).forEach(e => e.style.removeProperty('--dk')); }
}
function head(w, s) {
  const hd = $('.sp-head', app), tb = $('.tabs-box', hd); if (!tb) return; cls(hd, 'dk', 1); const home = w.ov && !w.v; cls(hd, 'dk-ov', home); cls(hd, 'dk-all', all);
  const act = $$('.sp-head-in>div:first-child>div', hd).find(d => $('.star', d) && !d.classList.contains('sp-id')); if (act) cls(act, 'dk-act', 1);
  let nav = $('.dk-tabs', tb), sub = $('.dk-sub', tb); if (!nav) { nav = document.createElement('nav'); nav.className = 'dk-tabs'; nav.setAttribute('aria-label', w.t + ' sections'); sub = document.createElement('nav'); sub.className = 'dk-sub'; sub.setAttribute('aria-label', 'More in this section'); tb.append(nav, sub); }
  const cur = home ? '' : w.ov ? 'overview/' + w.v : w.a, g = TABS.find(x => x[1].some(y => y[1] === cur)), u = p => '#/stock/' + encodeURIComponent(w.t) + (p ? '/' + p : ''), on = b => b ? ' class="on" aria-current="page"' : '';
  put(nav, TABS.map(x => `<a href="${u(x[1][0][1])}"${on(x === g)}>${esc(x[0])}</a>`).join('')); put(sub, g && g[1].length > 1 ? g[1].map(y => `<a href="${u(y[1])}"${on(y[1] === cur)}>${esc(y[0])}</a>`).join('') : '');
  if (!home) return; let k = $('.dk-k', hd); if (!k) { k = document.createElement('div'); k.className = 'dk-k'; tb.after(k); k.addEventListener('click', e => { if (e.target.closest('button')) { all = !all; tick(); } }); }
  const F = (TW.F || {})[w.t] || {}, f = n => (F[n] || [])[0], A = (TW.AN || {})[w.t], up = f('Analyst Price Target %'), kp = re => { const x = $$('.k1 .kpi', hd).find(e => re.test(($('span', e) || {}).textContent)); return x && $('b', x) ? $('b', x).textContent.trim() : '—'; };
  const c = (l, v, sm, h) => `<${h ? `a href="${u(h)}"` : 'div'}><span>${l}</span><b>${v}${sm ? ` <small${sm[1] ? ` style="color:${sm[1]}"` : ''}>${sm[0]}</small>` : ''}</b></${h ? 'a' : 'div'}>`, cv = v => `<i style="font-style:normal;color:${col(v)}">${esc(v)}</i>`;
  put(k, c('P/E', xx(f('P/E')), 0, 'overview/valuation') + c('Forward P/E', xx(f('Forward P/E')), 0, 'overview/valuation') + c('Average Target', A && num(A[0]) ? '$' + Math.round(A[0]).toLocaleString('en-US') : '—', A && num(up) ? [pc(up), col(pc(up))] : 0, 'analysts') + c('Next Earnings', esc(kp(/^Next Earnings/i)), (s.earn || {}).est ? ['est.', '#64748B'] : 0, 'earnings') + c('Market Cap', esc(kp(/^Market Cap/i))) + c('Off 52-Week High', cv(kp(/^Off 52/i)), 0, 'technicals') + c('1-Year Return', cv(kp(/^1-Year/i)), 0, 'overview/returns') + `<button type="button" aria-expanded="${all}">${all ? 'Fewer Numbers ▴' : 'More Numbers ▾'}</button>`);
}
function body(w) {
  const m = $('.sp-body>.main', app), hd = $('.sp-head', app); if (!m) return; cls(m, 'dkm', w.ov); cls(m, 'dkm-ov', w.ov && !w.v); if (!w.ov) return;
    const flat = []; (function walk(el) { [...el.children].forEach(k => k.dataset.ovo === 'w' ? walk(k) : flat.push(k)); })(m); if (!$('#ptl', m)) return;
  let side = $('.dk-side', m); if (!side) { side = document.createElement('div'); side.className = 'dk-side'; m.prepend(side); } const sc = $('.sp-score', hd); if (sc) side.prepend(sc); const fi = $('.sp-head #fi-sb', app); if (fi) side.appendChild(fi); const al = $(':scope>.sp-alert', side); if (al && side.lastElementChild !== al) side.appendChild(al);
  let last = 95; flat.forEach(k => { if (k === side) { cls(k, 'dk-off', w.v); return; } const key = k.classList.contains('sp-alert') ? 'sp-alert' : k.id || String(k.className || '').split(' ')[0], ht = ((k.querySelector('.card-h h3') || k.querySelector('h3') || k.querySelector('.card-h') || k).textContent || '').replace(/\s+/g, ' ').trim();
    if (key === 'fi-sb' || key === 'sp-alert') { side.appendChild(k); return; } if (/^Tickerwise Take/i.test(ht)) cls(k, 'dk-take', 1);
    const r = VIEW.find(x => x[1].test(key + '|' + ht)), v = r ? r[0] : '', o = String(r ? r[2] : last); cls(k, 'dk-off', v !== w.v); if (k.style.getPropertyValue('--dk') !== o) k.style.setProperty('--dk', o); });
}
let was = '';
function tick() {
  const w = where(), s = w && BY[w.t], hd = $('.sp-head', app); if (!s || !hd || !HAS(w.t) || !mq.matches) { if ($('.dk,.dkm', app)) restore(); return; }
  head(w, s); body(w); const k = w.t + w.a + w.v; if (k !== was) { was = k; setTimeout(() => window.dispatchEvent(new Event('resize')), 60); }
}
const safe = () => { try { tick(); } catch (e) { if (window.console) console.error('app74', e); } };
let q = 0; new MutationObserver(() => { if (q) return; q = 1; setTimeout(() => { q = 0; safe(); }, 60); }).observe(app, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { setTimeout(safe, 0); setTimeout(safe, 500); }); if (mq.addEventListener) mq.addEventListener('change', safe); safe();
})();
