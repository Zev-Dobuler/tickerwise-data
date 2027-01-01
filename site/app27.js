/* Tickerwise app27 (Nov 22, 2026): Home page Market Movers (S&P 500 / Nasdaq-100 / Dow 30 / All Three; Top 5 and Bottom 5),
   Latest News (headlines written in Tickerwise's own words, each linking to its source; never copied headlines, article text or photos),
   and the home page order. Data: TW.NX.IX (index universe, nightly) and TW.NX.TOP (news, nightly + 2:30 PM Israel time). */
(function () {
if (window.TWHOME) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { BY, esc } = X, TW = window.TW || {}, NX = TW.NX || {}, app = $('#app'); if (!app || !esc) return;
const IX = (NX.IX || {}).T, TOPN = NX.TOP, MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = s => { const p = (s || '').split('-'); return p.length === 3 ? MO[+p[1] - 1] + ' ' + +p[2] + ', ' + p[0] : s || ''; };
const IDX = [['sp', 'S&P 500', 1], ['ndx', 'Nasdaq-100', 2], ['dow', 'Dow 30', 4], ['all', 'All Three', 7]], PER = [['1D', 4], ['1W', 5], ['1M', 6], ['YTD', 8]];
let mvI = 'sp', mvP = '1D';
const pc = v => v == null ? '—' : (v > 0 ? '+' : '') + v.toFixed(Math.abs(v) < 10 ? 2 : 1) + '%';
const css = `
#tw-mn .mn-g{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:18px;align-items:stretch}
#tw-mn .mn-g.solo{grid-template-columns:minmax(0,1fr)}
#tw-mn .card{padding:20px 20px 16px;display:flex;flex-direction:column;min-width:0}
#tw-mn .mn-h{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-bottom:12px}
#tw-mn .mn-h h3{margin:0;font-size:20px}
#tw-mn .mn-tabs{display:flex;flex-wrap:wrap;gap:4px}
#tw-mn .mn-tabs button{border:0;background:none;font:700 13px 'Inter',sans-serif;color:#64748B;padding:6px 9px;border-radius:8px;cursor:pointer}
#tw-mn .mn-tabs button.on{color:#0F172A;background:#EEF2FF;box-shadow:inset 0 -2px 0 #2F6BFF}
#tw-mn .mn-tabs.per button{font-size:12px;padding:4px 8px}
#tw-mn .mn-cols{display:grid;grid-template-columns:1fr 1fr;gap:22px}
#tw-mn .mn-cols h4{margin:4px 0 8px;font:800 12px 'Inter',sans-serif;letter-spacing:.08em;color:#0F172A}
#tw-mn .mn-r{display:grid;grid-template-columns:52px minmax(0,1fr) 62px minmax(40px,.9fr);align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #F1F5F9;font-size:13.5px;text-decoration:none;color:inherit}
#tw-mn a.mn-r:hover{background:#F8FAFC}
#tw-mn .mn-r b{font-weight:800;color:#0F172A}
#tw-mn .mn-r .nm{color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tw-mn .mn-r .v{font-weight:700;text-align:right}
#tw-mn .mn-r .bar{height:14px;border-radius:3px}
#tw-mn .up{color:#059669}#tw-mn .dn{color:#DC2626}
#tw-mn .mn-src{font-size:11.5px;color:#64748B;margin:10px 0 0}
#tw-mn .nw-list{overflow-y:auto;max-height:318px;margin:0 -4px;padding:0 4px;flex:1}
#tw-mn .nw-i{padding:11px 0;border-bottom:1px solid #EEF2F7}
#tw-mn .nw-t{display:flex;align-items:center;gap:7px;font:800 11px 'Inter',sans-serif;letter-spacing:.06em;color:#64748B;text-transform:uppercase}
#tw-mn .nw-t::before{content:'';width:7px;height:7px;border-radius:50%;background:#F59E0B}
#tw-mn .nw-i a.hl{display:block;margin-top:4px;font:700 15px/1.35 'Inter',sans-serif;color:#0F172A;text-decoration:none}
#tw-mn .nw-i a.hl:hover{color:#2F6BFF}
#tw-mn .nw-m{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;font-size:12px;color:#64748B;align-items:center}
#tw-mn .nw-m a.tk{font-weight:700;font-size:11.5px;padding:2px 7px;border-radius:999px;background:#F1F5F9;color:#0F172A;text-decoration:none}
#tw-mn .nw-m span.tk{font-weight:700;font-size:11.5px;padding:2px 7px;border-radius:999px;background:#F1F5F9;color:#0F172A}
@media(max-width:900px){#tw-mn .mn-g{grid-template-columns:minmax(0,1fr)}#tw-mn .nw-list{max-height:none}#tw-mn .nw-i.more{display:none}#tw-mn .nw-list.open .nw-i.more{display:block}}
@media(max-width:640px){#tw-mn .mn-cols{grid-template-columns:minmax(0,1fr);gap:8px}#tw-mn .mn-r{grid-template-columns:48px minmax(0,1fr) 60px 46px;font-size:13px}#tw-mn .card{padding:16px 14px 12px}}
#tw-mn .nw-more{display:none;margin-top:10px}
@media(max-width:900px){#tw-mn .nw-more{display:inline-flex}}
#hm-journey a{position:relative;overflow:hidden;border:1px solid var(--jc)!important;box-shadow:0 8px 22px -16px var(--jc);transition:transform .2s,box-shadow .2s}
#hm-journey a::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--jc),var(--jc2))}
#hm-journey a:hover{transform:translateY(-3px);box-shadow:0 14px 30px -16px var(--jc)}
#hm-journey a .n{background:linear-gradient(135deg,var(--jc),var(--jc2));-webkit-background-clip:text;background-clip:text;color:transparent!important;opacity:1!important;font-weight:900}
#hm-journey a > span:last-child{color:var(--jc)!important}
#hm-journey a:nth-of-type(1){--jc:#2F6BFF;--jc2:#06B6D4}
#hm-journey a:nth-of-type(2){--jc:#F59E0B;--jc2:#EF4444}
#hm-journey a:nth-of-type(3){--jc:#7C3AED;--jc2:#EC4899}
#hm-journey a:nth-of-type(4){--jc:#10B981;--jc2:#84CC16}
#app > section.tq-sec{padding-bottom:16px}
#app > section.tq-sec + section.sec{padding-top:44px !important}
@media(max-width:640px){#app > section.tq-sec + section.sec{padding-top:32px !important}}`;
function movers() {
  if (!IX) return '';
  const bit = IDX.find(x => x[0] === mvI)[2], pi = PER.find(x => x[0] === mvP)[1];
  const L = Object.entries(IX).filter(([t, v]) => (v[3] & bit) && v[pi] != null).sort((a, b) => b[1][pi] - a[1][pi]);
  const top = L.slice(0, 5), bot = L.slice(-5).reverse(), mx = Math.max(...top.concat(bot).map(x => Math.abs(x[1][pi])), 0.01);
  const row = ([t, v]) => { const r = v[pi], cl = r >= 0 ? 'up' : 'dn', w = Math.max(4, Math.abs(r) / mx * 100), own = BY && BY[t];
    return `<${own ? `a href="#/stock/${esc(t)}"` : 'div'} class="mn-r"><b>${esc(t)}</b><span class="nm" title="${esc(v[0])}">${esc(v[0])}</span><span class="v ${cl}">${pc(r)}</span><span class="bar" style="width:${w.toFixed(0)}%;background:${r >= 0 ? '#059669' : '#DC2626'}"></span></${own ? 'a' : 'div'}>`; };
  return `<div class="card" id="tw-mv"><div class="mn-h"><h3>Market Movers</h3><div class="mn-tabs">${IDX.map(x => `<button type="button" class="${x[0] === mvI ? 'on' : ''}" data-i="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="mn-tabs per" style="margin-left:auto">${PER.map(x => `<button type="button" class="${x[0] === mvP ? 'on' : ''}" data-p="${x[0]}">${x[0]}</button>`).join('')}</div></div>
    <div class="mn-cols"><div><h4>TOP</h4>${top.map(row).join('')}</div><div><h4>BOTTOM</h4>${bot.map(row).join('')}</div></div>
    <p class="mn-src">${L.length} stocks · ${mvP === '1D' ? 'last session' : mvP === 'YTD' ? 'since Jan 1' : 'past ' + (mvP === '1W' ? 'week' : 'month')} · as of ${fd(NX.IX.read)} close. Stocks we cover open their page. <a href="#/markets/heatmap">See all on the heatmap →</a></p></div>`;
}
const when = ts => { const d = new Date(ts * 1000), h = (Date.now() - d) / 36e5; if (h < 1) return Math.max(1, Math.round(h * 60)) + ' min ago'; if (h < 24) return Math.round(h) + (Math.round(h) === 1 ? ' hour ago' : ' hours ago'); return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
function news() {
  if (!TOPN || !(TOPN.A || []).length) return '';
  const chip = t => { const v = IX && IX[t], own = BY && BY[t], r = v ? v[4] : null; return `<${own ? `a class="tk" href="#/stock/${esc(t)}"` : 'span class="tk"'}>${esc(t)}${r != null ? ` <span class="${r >= 0 ? 'up' : 'dn'}">${pc(r)}</span>` : ''}</${own ? 'a' : 'span'}>`; };
  return `<div class="card" id="tw-nw"><div class="mn-h"><h3>Latest News</h3><span class="muted" style="font-size:12px;margin-left:auto">Updated ${when(TOPN.at)}</span></div>
    <div class="nw-list">${TOPN.A.map((a, i) => `<div class="nw-i${i >= 8 ? ' more' : ''}"><div class="nw-t">${when(a[3])}</div>${/^https?:/.test(a[2] || '') ? `<a class="hl" href="${esc(a[2])}" target="_blank" rel="noopener nofollow">${esc(a[0])}</a>` : `<span class="hl">${esc(a[0])}</span>`}<div class="nw-m">${a[1] ? `<span>${esc(a[1])}${/^https?:/.test(a[2] || '') ? ' ↗' : ''}</span>` : ''}${(a[4] || []).map(chip).join('')}</div></div>`).join('')}</div>
    <button type="button" class="btn nw-more">Show all ${TOPN.A.length}</button>
    <p class="mn-src">Headlines are written by Tickerwise from the day's reporting; each links to the original source. Chips show the stock's last-session move.</p></div>`;
}
function draw(sec) { const m = movers(), n = news(); sec.innerHTML = `<div class="wrap"><div class="mn-g${m && n ? '' : ' solo'}">${m}${n}</div></div>`;
  $$('[data-i]', sec).forEach(b => b.onclick = () => { mvI = b.dataset.i; draw(sec); }); $$('[data-p]', sec).forEach(b => b.onclick = () => { mvP = b.dataset.p; draw(sec); });
  const mb = $('.nw-more', sec); if (mb) mb.onclick = () => { $('.nw-list', sec).classList.add('open'); mb.remove(); }; }
/* Home order (Zev, Nov 22, 2026: what makes Tickerwise unique goes first): scores → how they work → the journey → famous investors → social → paper trading, then today's market (pulse, movers + news, P/E, stock of the day), then momentum, themes, AI, insights, poll, plans. */
const ORDER = [['section.hero'], ['h2|Highest Tickerwise Scores'], ['h2|One score, five reasons'], ['#hm-journey'], ['#hm-inv'], ['#hm-social'], ['#hm-paper'], ['#x-pulse'], ['#tw-mn'], ['#spx-pe', 1], ['#r2-hsotd'], ['h2|Momentum Leaders'], ['.tq-sec'], ['h2|Explore by Theme'], ['#ai-box', 1], ['#hm-ins'], ['#r5-poll', 1], ['*'], ['#r3-had'], ['#hm-plans'], ['h2|Build your watchlist']];
function secOf(sel, up) { if (sel.startsWith('h2|')) { const h = $$('#app > section h2, #app > section h3').find(x => x.textContent.includes(sel.slice(3))); return h ? h.closest('#app > section') : null; } const e = $('#app ' + sel); return e ? (up ? e.closest('#app > section') : e) : null; }
function reorder() {
  const all = $$('#app > section'), placed = new Set(), seq = [];
  ORDER.forEach(([sel, up]) => { if (sel === '*') { seq.push('*'); return; } const s = secOf(sel, up); if (s && !placed.has(s)) { placed.add(s); seq.push(s); } });
  const rest = all.filter(s => !placed.has(s) && s.id !== 'hm-news'), out = []; seq.forEach(x => { if (x === '*') out.push(...rest); else out.push(x); });
  let prev = null; out.forEach(s => { if (prev ? prev.nextElementSibling !== s : app.firstElementChild !== s) { if (prev) prev.after(s); else app.prepend(s); } prev = s; });
  const yn = $('#hm-news'); if (yn && TOPN) yn.style.display = 'none';
}
function put() {
  const k = location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0] || 'home'; if (k !== 'home') return true;
  if (!$('#app section.hero')) return false;
  const hh = $('#app section.hero h1'), hl = $('#app section.hero p.lead');
  if (hh && !hh.dataset.tw) { hh.dataset.tw = 1; hh.innerHTML = 'Stop guessing.<br>Start <em>knowing</em>.'; }
  if (hl && !hl.dataset.twc) { const n = Object.keys((window.TWX || {}).BY || {}).length; if (n) hl.dataset.twc = 1; /* own flag: the base page already marks the lead data-tw */ /* honest count, not "every stock" (Zev, Dec 13, 2026) */
    hl.innerHTML = `<b style="color:#fff">Tickerwise</b> scores ${n ? n.toLocaleString('en-US') + ' ' : ''}leading US stocks and ETFs 1–10, the way the pros size up a stock. One score, five reasons, no noise.`; }
  if (!$('#tw-mn-css')) { const st = document.createElement('style'); st.id = 'tw-mn-css'; st.textContent = css; document.head.appendChild(st); }
  if (!$('#tw-mn') && (IX || TOPN)) { const sec = document.createElement('section'); sec.className = 'sec'; sec.id = 'tw-mn'; sec.style.paddingTop = '18px'; draw(sec); $('#app section.hero').after(sec); }
  const pt = $$('#x-pulse a, #x-pulse .it, #x-pulse div').find(e => e.children.length && /S&P 500 Forward P\/E/.test(e.textContent) && e.textContent.length < 90);
  if (pt && NX.SPE && NX.SPE.v) { const w = document.createTreeWalker(pt, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/^\s*\d+(\.\d)?x\s*$/.test(n.nodeValue)) { n.nodeValue = (+NX.SPE.v).toFixed(1) + 'x'; break; } }
  reorder(); return true;
}
/* Tools page: live tool count on top (counts the cards, so it updates itself as tools are added) and a count on each section chip. */
function toolsCount() {
  if (!/^#\/tools\/?$/.test(location.hash)) return true; const cards = $$('#app .tt-tool'); if (!cards.length) return false;
  const HOME = { '#/bots': 'analyze', '#/chartdesk': 'analyze', '#/insider-buys': 'analyze', '#/fund-buying': 'analyze', '#/etf-finder': 'analyze', '#/target-tracker': 'analyze', '#/ai-finder': 'analyze', '#/theses': 'track', '#/mynews': 'track', '#/risk-scan': 'track' }, SECS = ['analyze', 'learn', 'play', 'track', 'community'];
  cards.forEach(c => { if (SECS.some(k => c.closest('#r3-' + k))) return; const k = HOME[c.getAttribute('href')] || 'analyze', g = $('#r3-' + k + ' .tt-g'); if (g) g.appendChild(c); });
  $$('#app .tt-g').forEach(g => { if (!g.children.length && !SECS.some(k => g.closest('#r3-' + k))) { const w = g.parentElement; (w && w.parentElement && w.parentElement.id === 'r3-hub' ? w : g).remove(); } }); /* the emptied "More" section goes with its heading */
  SECS.forEach(k => { const sec = $('#r3-' + k); if (!sec) return; const m = new Set($$('.tt-tool', sec).map(c => c.getAttribute('href'))).size, hd = $('h2, h3', sec); if (hd) { const w = document.createTreeWalker(hd, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (/·\s*\d+/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/·\s*\d+/, '· ' + m); } });
  const n = new Set(cards.map(c => c.getAttribute('href'))).size, h1 = $('.page-h h1');
  if (h1 && !$('#tw-tcount')) h1.insertAdjacentHTML('beforeend', ` <span id="tw-tcount" style="display:inline-flex;align-items:center;vertical-align:middle;margin-left:10px;padding:5px 12px;border-radius:999px;background:#EEF2FF;color:#2F6BFF;font:800 15px 'Inter',sans-serif">${n} tools</span>`);
  else if ($('#tw-tcount')) $('#tw-tcount').textContent = n + ' tools';
  const p = $('.page-h p'); if (p && p.dataset.tw != n) { p.dataset.tw = n; p.textContent = n + ' everyday tools for serious investors, in 5 sections: Analyze, Learn, Play, Track and Community. Jump to a section below or search for a tool.'; }
  $$('#app a[data-j]').forEach(a => { const sec = $('#r3-' + a.dataset.j); if (!sec) return; const k = new Set($$('.tt-tool', sec).map(c => c.getAttribute('href'))).size; let b = $('b.tw-jn', a); if (!b) { b = document.createElement('b'); b.className = 'tw-jn'; b.style.cssText = 'margin-left:6px;font-size:11px;padding:1px 7px;border-radius:999px;background:#F1F5F9;color:#475569'; a.appendChild(b); } b.textContent = k; });
  return true;
}
/* Brand stamp on every score ring (Zev, Nov 22, 2026): the Tickerwise logo as a seal on the ring plus a "TICKERWISE SCORE" label, so the circle always reads as our score. */
const LOGO = s => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#0B1B3F"/><rect x="6.5" y="13" width="4.5" height="11" rx="1.2" fill="#FF4D6D"/><rect x="13.75" y="9" width="4.5" height="15" rx="1.2" fill="#FFB020"/><rect x="21" y="5" width="4.5" height="19" rx="1.2" fill="#00C176"/></svg>`;
/* center the label under the ring, then shift it so it never pokes out of its card */
/* true when the label touches any other words near the ring (Zev, December 26th, 2026: on the phone home page it ran over the company name) */
function hits(r, l) { const b = l.getBoundingClientRect(); if (!b.width) return false; let p = r.parentElement; for (let i = 0; i < 2 && p && p.parentElement && !/card|sp-score/.test(p.className); i++) p = p.parentElement; const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), g = document.createRange(); let n;
  while ((n = w.nextNode())) { if (r.contains(n) || !n.nodeValue.trim()) continue; g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width && q.left < b.right + 10 && q.right > b.left - 10 && q.top < b.bottom && q.bottom > b.top) return true; } return false; }
function place(r, l) { const c = (r.closest('.card, [class*="card"], .sp-score') || r.parentElement).getBoundingClientRect(); l.style.transform = 'translateX(-50%)'; const b = l.getBoundingClientRect(); if (!c.width || !b.width) return; let dx = 0; if (b.right > c.right - 8) dx = c.right - 8 - b.right; if (b.left + dx < c.left + 8) dx = c.left + 8 - b.left; l.style.transform = `translateX(calc(-50% + ${dx}px))`; }
function fit(r) { const l = $('.tw-lbl', r); if (!l) return; const pp = r.parentElement, cd = r.closest('.card, [class*="card"], .sp-score') || pp, key = () => { const x = r.getBoundingClientRect(), y = l.getBoundingClientRect(), z = cd.getBoundingClientRect(); return [innerWidth, pp.offsetWidth, z.width, x.left - z.left, y.width, y.left - x.left, pp.textContent.replace(/TICKERWISE\s*SCORE/g, '').length].map(v => Math.round(v)).join(); }; if (!r.offsetWidth || r.dataset.fk === key()) return; /* nothing moved: leave it, or the page redraws forever */
  l.style.fontSize = ''; l.style.transform = 'translateX(-50%)'; l.style.whiteSpace = 'nowrap'; l.style.width = ''; r.style.marginBottom = ''; l.innerHTML = 'TICKER<b>WISE</b> SCORE'; l.style.lineHeight = '';
  const rr = r.getBoundingClientRect(), nb = [...r.parentElement.children].find(e => e !== r && e.getBoundingClientRect().left >= rr.right - 2 && e.getBoundingClientRect().width), lb = l.getBoundingClientRect(); if (nb && lb.right > nb.getBoundingClientRect().left - 6) { l.innerHTML = 'TICKER<b>WISE</b><br>SCORE'; l.style.textAlign = 'center'; l.style.lineHeight = '1.25'; r.style.marginBottom = '40px'; } place(r, l);
  if (hits(r, l) && !/<br>/i.test(l.innerHTML)) { l.innerHTML = 'TICKER<b>WISE</b><br>SCORE'; l.style.textAlign = 'center'; l.style.lineHeight = '1.25'; r.style.marginBottom = '40px'; place(r, l); }
  for (const z of ['11px', '9.5px']) { if (!hits(r, l)) break; l.style.setProperty('font-size', z, 'important'); place(r, l); }
  r.dataset.fk = key(); }
/* the home page card: short pillar names on phones, the same ones the stock page uses, so none is cut off */
const PIL = { Momentum: 'Trend', Profitability: 'Profit', Financial: 'Health', 'Financial Health': 'Health' };
{ const c = document.createElement('style'); c.textContent = '@media(max-width:760px){.hc-pill span[data-s]{font-size:0!important;overflow:visible!important}.hc-pill span[data-s]::after{content:attr(data-s);font-size:8.5px;letter-spacing:-.02em}}'; document.head.appendChild(c); }
addEventListener('resize', () => $$('#app .ring.tw-st').forEach(fit)); [1000, 2500, 5000, 9000].forEach(ms => setTimeout(() => $$('#app .ring.tw-st').forEach(fit), ms)); addEventListener('hashchange', () => [600, 1500, 3500].forEach(ms => setTimeout(() => $$('#app .ring.tw-st').forEach(fit), ms))); /* the phone text enlarger runs after the first placement */
function stamp() {
  if (!$('#tw-stamp-css')) { const st = document.createElement('style'); st.id = 'tw-stamp-css'; st.textContent = `.ring.tw-st{position:relative;overflow:visible;margin-bottom:26px}.ring .tw-seal{position:absolute;right:-3px;bottom:-1px;line-height:0;border-radius:8px;box-shadow:0 0 0 2.5px #fff,0 3px 8px rgba(11,27,63,.25)}.ring .tw-lbl{position:absolute;left:50%;top:100%;margin-top:8px;white-space:nowrap;font:900 12.5px/1 'Inter',sans-serif;letter-spacing:.07em;color:#0B1B3F}.ring .tw-lbl b{color:#00A862;font-weight:800}`; document.head.appendChild(st); }
  $$('#app .ring:not(.tw-st)').forEach(r => { const w = r.offsetWidth; if (w < 60 || !/\/\s*10\b/.test(r.textContent)) return; /* only real scores out of 10: the market gauges (31% above their 200-day) are not our score */ r.classList.add('tw-st'); r.insertAdjacentHTML('beforeend', `<span class="tw-seal" title="Tickerwise Score">${LOGO(Math.round(w * 0.3))}</span><span class="tw-lbl">TICKER<b>WISE</b> SCORE</span>`); fit(r); });
  $$('#app .hc-pill span:not([data-s])').forEach(e => { const t = e.textContent.trim(); e.dataset.s = PIL[t] || t; });
  $$('#app .ring.tw-st').forEach(fit);
}
new MutationObserver(() => { clearTimeout(window.__twSt); window.__twSt = setTimeout(stamp, 120); }).observe(app, { childList: true, subtree: true });
let tm = 0; const kick = () => { clearTimeout(tm); let n = 0; const go = () => { put(); toolsCount(); stamp(); if (n++ < 12) tm = setTimeout(go, 700); }; tm = setTimeout(go, 400); };
window.addEventListener('hashchange', kick); kick();
/* Paid-plan pop-up for any feature that needs the backend (Zev, Nov 22, 2026: nothing should look broken; it should say it's in the paid plan).
   Use window.twPaid('Feature name', 'one line on what it does') or put data-paid="Feature name" on any button or link. */
window.twPaid = (what, sub) => {
  if (!$('#tw-pm-css')) { const st = document.createElement('style'); st.id = 'tw-pm-css'; st.textContent = `.tw-pm{position:fixed;inset:0;background:rgba(11,27,63,.55);display:grid;place-items:center;z-index:9999;padding:16px;animation:twpmf .15s ease}
.tw-pm .b{background:#fff;border-radius:20px;max-width:430px;width:100%;padding:26px 24px 22px;box-shadow:0 30px 80px -20px rgba(11,27,63,.5);text-align:center}
.tw-pm .lk{width:58px;height:58px;border-radius:18px;margin:0 auto 12px;display:grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#2F6BFF);color:#fff}
.tw-pm h3{margin:0 0 6px;font:700 21px 'Space Grotesk',sans-serif;color:#0B1B3F}.tw-pm p{margin:0 0 16px;color:#475569;font-size:14.5px;line-height:1.55}
.tw-pm .tw-up{margin-bottom:10px}.tw-pm a.go{display:block;padding:12px;border-radius:12px;background:linear-gradient(120deg,#4C1D95,#7C3AED);color:#fff;font:700 15px Inter,sans-serif;text-decoration:none;margin-bottom:8px}
.tw-pm button{border:0;background:none;color:#64748B;font:600 13.5px Inter,sans-serif;cursor:pointer;padding:6px}@keyframes twpmf{from{opacity:0}}`; document.head.appendChild(st); }
  $$('.tw-pm').forEach(x => x.remove());
  const m = document.createElement('div'); m.className = 'tw-pm';
  m.innerHTML = `<div class="b" role="dialog" aria-modal="true"><div class="lk"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div><span class="tw-up">Upgraded Plan</span>
    <h3>${esc(what || 'This feature')} is part of the paid plan</h3><p>${esc(sub || 'Upgrade to unlock it, along with AI analysis, alerts, saved screens and more.')}</p>
    <a class="go" href="#/plans">See plans and prices</a><button type="button">Maybe later</button></div>`;
  const close = () => m.remove(); m.onclick = e => { if (e.target === m || e.target.tagName === 'BUTTON' || e.target.classList.contains('go')) close(); };
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  document.body.appendChild(m);
};
document.addEventListener('click', e => { const p = e.target.closest('[data-pro] .pro-btn'); if (p) { e.preventDefault(); e.stopPropagation(); const box = p.closest('[data-pro]'), b = box.querySelector('.pro-tx b'); window.twPaid(box.dataset.what || (b ? b.childNodes[0].textContent.trim() : 'This feature'), (box.querySelector('.pro-tx > span') || {}).textContent); } }, true);
document.addEventListener('click', e => { const t = e.target.closest('[data-paid]'); if (!t) return; e.preventDefault(); e.stopPropagation(); window.twPaid(t.dataset.paid, t.dataset.paidSub); }, true);
window.TWHOME = { movers, news, reorder };
})();
