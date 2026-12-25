/* Tickerwise app72: the stock page on phones (Zev, December 25th, 2026: "Rebuild the stock page for phones. Our P/E is 11 screens down").
   760px and narrower only; the computer layout is untouched. Font sizes here are 4px smaller than they look: the base site adds 4px to all text on phones. Nothing is removed: the header is compact, the section buttons slide sideways, the score and the
   key numbers sit above the chart, and long Overview cards fold (tap to open). The base header is hidden with CSS, not deleted. */
(function () {
if (window.TWPH) return; window.TWPH = 1;
const X = window.TWX || {}, BY = X.BY || {}, TW = window.TW || {}, app = document.getElementById('app'), mq = window.matchMedia('(max-width:760px)'); if (!app) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], num = v => typeof v === 'number' && isFinite(v);
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
const css = document.createElement('style'); css.textContent = `.ph-s,.ph-k,.ph-more{display:none}@media(max-width:760px){
.sp-head>.wrap{padding-top:12px!important}.sp-head .crumbs,.sp-head .tw-crumb,.sp-head .sp-tags,.sp-head .tw-halert,.sp-head .hd-pro{display:none!important}
#app .sp-body .card.sp-alert{display:block!important}
.sp-head .sp-head-in{display:block!important;position:relative;padding-top:0!important;padding-bottom:0!important;margin:0!important}
.sp-head .sp-id{display:flex!important;align-items:flex-start!important;gap:12px!important;margin:0!important}.sp-head .sp-id>.logo{width:44px!important;height:44px!important;flex:none;margin-top:2px}.sp-head .sp-id>div:last-child{min-width:0;flex:1}
.sp-head .sp-id h1{font-size:22px!important;line-height:1.2!important;margin:0 92px 0 0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sp-head .sp-id h1 small{display:inline!important;font-size:11px!important}
.sp-head .sp-px{display:flex!important;flex-wrap:wrap;align-items:baseline;gap:0 10px!important;margin:4px 0 0!important}.sp-head .sp-px b{font-size:24px!important;line-height:1.2}.sp-head .sp-px span{font-size:13px!important}.sp-head .sp-px small{flex-basis:100%;font-size:10px!important;white-space:nowrap;letter-spacing:-.01em;margin:1px 0 0!important}
.sp-head .ph-act{position:absolute;right:0;top:0;margin:0!important;gap:8px!important;flex-wrap:nowrap!important}.sp-head .ph-act .star{width:40px;height:40px;padding:0 0 0 11px!important;overflow:hidden;white-space:nowrap;letter-spacing:12px;font-size:17px!important;line-height:38px!important;display:block!important;text-align:left}
.sp-head .sp-score{display:none!important}.ph-ov.ph-open .sp-score{display:flex!important;margin-top:10px!important}.sp-head .kpis.k1{display:none!important}.ph-ov.ph-all .kpis.k1{display:grid!important}
.ph-ov .ph-s{display:block;width:100%;margin:10px 0 0;padding:9px 12px 8px;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;background:var(--card,#fff);color:inherit;text-align:left;font:600 13px Inter,sans-serif;cursor:pointer}
.ph-s .l{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}.ph-s .n{font:800 24px/1 'Space Grotesk',Inter,sans-serif}.ph-s .n small{font-size:11px;color:#64748B;font-weight:700}.ph-s .l b{flex:1;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ph-s .l i{font-style:normal;font-weight:700;color:#2F6BFF;font-size:10.5px;white-space:nowrap}
.ph-s .p{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.ph-s .p span{font-size:9.5px;letter-spacing:-.02em;color:#64748B;white-space:nowrap}.ph-s .p em{display:block;height:5px;border-radius:9px;background:#EEF2F8;margin-bottom:2px;overflow:hidden}.ph-s .p em u{display:block;height:100%;border-radius:9px}
.sp-head .tabs-box{margin:12px -16px 0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}.sp-head .tabs-lbl{display:none!important}
.sp-head .tabs-box .tabs{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:8px!important;padding:0 16px 4px!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}.sp-head .tabs-box .tabs::-webkit-scrollbar{display:none}
.sp-head .tabs-box .tabs a{flex:none!important;width:auto!important;min-height:40px!important;padding:8px 14px!important;font-size:11px!important;white-space:nowrap!important;border-radius:999px!important}
.ph-ov .ph-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 0}.ph-k>.w2{grid-column:span 2}.ph-k>*{min-width:0;padding:6px 9px;border:1.5px solid var(--line,#E2E8F0);border-radius:12px;background:var(--card,#fff);color:inherit;text-decoration:none}.ph-k span{display:block;font-size:9.5px;font-weight:600;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ph-k b{display:block;font:700 13.5px/1.3 'Space Grotesk',Inter,sans-serif;white-space:nowrap}.ph-k small{font-size:9.5px;font-weight:600}
.sp-head #fi-sb{display:none!important}.ph-row{display:none}.ph-ov .ph-row{display:flex;justify-content:space-between;gap:8px;margin:2px 0 0}.ph-row a{padding:7px 2px;font:700 10.5px Inter,sans-serif;color:#2F6BFF;text-decoration:none;white-space:nowrap}.ph-row .ph-more{display:block;padding:7px 2px;border:0;background:none;font:700 10.5px Inter,sans-serif;color:#2F6BFF;cursor:pointer;white-space:nowrap}
.sp-head{padding-bottom:0!important}.sp-head>.wrap{padding-bottom:8px!important}.sp-body{padding-top:10px!important}
#ptl .card-h>span,#ptl .ptl-mas,#ptl .ptl-body>p{display:none!important}#ptl .ptl-k{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;margin:8px 0 4px!important}#ptl .ptl-k>*{flex:none}#ptl .ptl-k::-webkit-scrollbar{display:none}
.ph-fold>.ph-hd{cursor:pointer;position:relative;padding-right:34px!important}.ph-fold>.ph-hd::after{content:'';position:absolute;right:6px;top:8px;width:9px;height:9px;border-right:2.5px solid #2F6BFF;border-bottom:2.5px solid #2F6BFF;transform:rotate(45deg)}.ph-fold:not(.ph-shut)>.ph-hd::after{transform:rotate(-135deg);top:13px}
.ph-shut{padding-top:14px!important;padding-bottom:14px!important}.ph-shut>*:not(.ph-hd){display:none!important}.ph-shut>.ph-hd{margin:0!important}.ph-shut>.ph-hd>span{display:none!important}
.ph-clip{position:relative!important;max-height:360px!important;overflow:hidden!important}.ph-btn{display:block;width:100%;margin:12px 0 0;padding:11px;border:1.5px solid #C7D6FF;border-radius:12px;background:#F2F6FF;font:700 11.5px Inter,sans-serif;color:#1E4FD8;cursor:pointer}
.ph-clip>.ph-btn{position:absolute;left:0;right:0;bottom:0;width:100%;margin:0;padding:44px 0 14px;border:0;border-radius:0;background:linear-gradient(to bottom,rgba(255,255,255,0),#fff 55%)}
}@media(min-width:761px){.ph-btn{display:none!important}}`; document.head.appendChild(css);

const FOLD = [/^Quarterly Results/, /^Valuation & Cash Flow/, /^Fair Value/, /^Zacks Style/, /^Performance/, /^Compare With Similar/, /^Tickerwise Research/, /^Community/, /^Latest Earnings Call/, /^Calendar-Year/, /Ask AI/, /^ETFs That Own/, /^Returns Vs/], ST = {};
const put = (el, h) => { if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } };
const pc = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) + '%', xx = v => v >= 100 ? Math.round(v).toLocaleString('en-US') + 'x' : v.toFixed(1) + 'x';
function head(t, s) {
  const hd = $('.sp-head .wrap', app), tb = $('.tabs-box', hd), sc = $('.sp-score', hd); if (!hd || !tb) return;
  const act = $$('.sp-head-in>div:first-child>div', hd).find(d => $('.star', d) && !d.classList.contains('sp-id')); if (act && !act.classList.contains('ph-act')) { act.classList.add('ph-act'); $$('.star', act).forEach(b => b.setAttribute('aria-label', b.textContent.trim().slice(1).trim())); }
  let a = $('.ph-s', hd); if (sc && !a) { a = document.createElement('button'); a.type = 'button'; a.className = 'ph-s'; tb.before(a); a.onclick = () => { ST.score = !ST.score; tick(); }; }
  if (sc && a) { const n = ($('.ring .v b', sc) || {}).textContent || '—', rt = $('.rt', sc), col = rt ? rt.style.color : '#0B1B3F', SH = { Momentum: 'Trend', Earnings: 'Earnings', Growth: 'Growth', Profitability: 'Profit', 'Financial Health': 'Health' };
    put(a, `<div class="l"><span class="n" style="color:${esc(col)}">${esc(n)}<small>/10</small></span><b>Score: ${esc(rt ? rt.textContent : '')}</b><i>${ST.score ? 'Close ▴' : 'See Why ▾'}</i></div><div class="p">${$$('.pbar', sc).map(p => `<span><em><u style="${esc(($('.t i', p) || { style: {} }).style.cssText || '')}"></u></em>${esc(SH[$('span', p).textContent.trim()] || $('span', p).textContent)}</span>`).join('')}</div>`); }
  let k = $('.ph-k', hd); if (!k) { k = document.createElement('div'); k.className = 'ph-k'; tb.after(k); const rw = document.createElement('div'); rw.className = 'ph-row'; rw.innerHTML = '<button type="button" class="ph-more"></button><a hidden></a>'; k.after(rw); $('.ph-more', rw).onclick = () => { ST.all = !ST.all; tick(); }; }
  const F = (TW.F || {})[t] || {}, f = n => (F[n] || [])[0], A = (TW.AN || {})[t], E = s.earn || {}, last = ((X.pxSeries ? X.pxSeries(t) : null) || []).slice(-1)[0], c = (l, v, sm, h) => `<${h ? `a href="#/stock/${esc(t)}/${h}"` : 'div'}><span>${l}</span><b>${v}${sm ? ` ${sm}` : ''}</b></${h ? 'a' : 'div'}>`;
  const g = v => `<small style="color:${v > 0 ? '#047857' : v < 0 ? '#B91C1C' : '#64748B'}">${pc(v)}</small>`, G = v => `<i style="font-style:normal;color:${v > 0 ? '#047857' : v < 0 ? '#B91C1C' : 'inherit'}">${pc(v)}</i>`, kp = re => { const x = $$('.k1 .kpi', hd).find(e => re.test(($('span', e) || {}).textContent)); return x ? $('b', x).textContent : null; };
  const C = [], pe = f('P/E'), fp = f('Forward P/E'), up = f('Analyst Price Target %'), rg = f('Y/Y Revenue Growth'), et = !(A || num(pe) || num(fp) || E.next);
  if (!et) { C.push(c('P/E', num(pe) && pe > 0 ? xx(pe) : num(pe) ? 'Loss' : '—'), c('Forward P/E', num(fp) && fp > 0 ? xx(fp) : num(fp) ? 'Loss' : '—'));
    const d = E.next && /^(\d{4})-(\d\d)-(\d\d)/.exec(E.next); const wide = c('Next Earnings', d ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d[2] - 1] + ' ' + +d[3] + (+d[3] % 100 >= 11 && +d[3] % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][+d[3] % 10] || 'th') : '—', E.est ? '<small style="color:#64748B">est.</small>' : '', 'earnings').replace('<a ', '<a class="w2" ');
    C.push(c('Avg Target', A && num(A[0]) ? '$' + (A[0] >= 1000 ? Math.round(A[0]).toLocaleString('en-US') : A[0] >= 100 ? A[0].toFixed(0) : A[0].toFixed(2)) : '—', A && num(up) ? g(up) : '', 'analysts'), wide); }
  const mc = kp(/^Market Cap/i); if (mc && mc !== '—') C.push(c('Market Cap', esc(mc))); if (num(rg)) C.push(c('Sales Growth', G(rg), '', 'financials'));
  [['Off The High', /^Off 52/i], ['30-Day Return', /^30-Day/i], ['1-Year Return', /^1-Year/i], ['Trend', /^Trend/i], ['90-Day Return', /^90-Day/i], ['RSI (14)', /^RSI/i]].forEach(([l, re]) => { if (C.length >= (et ? 6 : 8)) return; const v = kp(re); if (v && v !== '—') { const q = /^[+−-]/.test(v) ? (v[0] === '+' ? '#047857' : '#B91C1C') : ''; C.push(c(l, q ? `<i style="font-style:normal;color:${q}">${esc(v)}</i>` : esc(v))); } });
  while ((C.length + (et ? 0 : 1)) % 3) C.pop(); put(k, C.join('')); const m = $('.ph-more', hd); if (m) put(m, ST.all ? 'Fewer Numbers ▴' : 'More Numbers ▾');
  const fl = $('.ph-row a', hd), fi = $('#fi-sb .card-h a', hd), nf = fi && parseInt(fi.textContent); if (fl) { fl.hidden = !nf; if (nf) { fl.href = '#/stock/' + encodeURIComponent(t) + '/famous'; if (fl.textContent !== nf + ' Famous Owners →') fl.textContent = nf + ' Famous Owners →'; } }
}
function fold(main) {
  [...main.children].forEach(el => { if (el.id === 'ptl' || el.classList.contains('ovm') || getComputedStyle(el).display === 'contents') return; walk(el); });
  $$('[data-ovo=w]>.card', main).forEach(walk);
}
function walk(el) {
  if (el.id === 'ptl' || (el.style.display === 'none') || !el.firstElementChild) return;
  const hd = $(':scope>.card-h', el) || (el.id === 'ai-box' ? el.firstElementChild : null), ti = ((hd && ($('h3', hd) || hd)) || el).textContent.replace(/\s+/g, ' ').trim(), key = ti.slice(0, 28), f = hd && FOLD.some(r => r.test(ti));
  if (f) { if (!el.classList.contains('ph-fold')) { el.classList.add('ph-fold'); hd.classList.add('ph-hd'); hd.addEventListener('click', e => { if (!mq.matches || e.target.closest('a,button,select,input') || !el.classList.contains('ph-fold')) return; ST[key] = !ST[key]; el.classList.toggle('ph-shut', !ST[key]); window.dispatchEvent(new Event('resize')); }); } el.classList.toggle('ph-shut', !ST[key]); return; }
  if (el.classList.contains('ph-long') || el.scrollHeight > 520) { el.classList.add('ph-long'); let b = $(':scope>.ph-btn', el); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'ph-btn'; el.appendChild(b); b.onclick = () => { ST[key] = !ST[key]; const y = el.getBoundingClientRect().top; walk(el); if (!ST[key] && y < 0) el.scrollIntoView({ block: 'start' }); }; } else if (el.lastElementChild !== b) el.appendChild(b); put(b, ST[key] ? 'Show Less ▴' : 'Show All ▾'); el.classList.toggle('ph-clip', !ST[key]); }
}
let lastT = '';
function tick() {
  const m = /^#\/stock\/([^/?#]+)(?:\/([^/?#]+))?/.exec(location.hash), t = m && decodeURIComponent(m[1]).toUpperCase(), s = t && BY[t], sec = $('.sp-head', app); if (!s || !sec) return;
  const ov = !m[2] || m[2] === 'overview'; if (t !== lastT) { Object.keys(ST).forEach(k => delete ST[k]); lastT = t; }
  sec.classList.toggle('ph-ov', ov); sec.classList.toggle('ph-open', !!ST.score); sec.classList.toggle('ph-all', !!ST.all);
  if (!mq.matches) { $$('.ph-shut,.ph-clip', app).forEach(e => e.classList.remove('ph-shut', 'ph-clip')); return; }
  head(t, s); const on = $('.tabs-box .tabs a.on', sec), nav = on && on.parentElement; if (nav && nav.dataset.ph !== location.hash) { nav.dataset.ph = location.hash; nav.scrollLeft = Math.max(0, on.offsetLeft - nav.offsetLeft - 60); }
  const main = $('.sp-body>.main', app); if (main && ov) fold(main);
}
const safe = () => { try { tick(); } catch (e) { if (window.console) console.error('app72', e); } };
let q = 0; new MutationObserver(() => { if (q) return; q = 1; setTimeout(() => { q = 0; safe(); }, 120); }).observe(app, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { setTimeout(safe, 80); setTimeout(safe, 700); }); (mq.addEventListener ? mq.addEventListener('change', safe) : 0); safe();
})();
