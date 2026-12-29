/* Tickerwise app102: funds are graded by the companies inside them (Zev, approved December 29th, 2026). Numbers: kit/etf.py every night, holdings weekly (etf_hold.json). TW.NX.EF = {from, T: {fund: {g: graded %, d: holdings date, n: graded companies, w: why no score}}}.
   A fund without a score has ws = null and four empty pillars. The base pages on Wix print that as "null", so this module turns it into a dash or "No Score" before the page is painted. */
(function () {
const TW = window.TW || {}, EF = ((TW.NX || {}).EF || {}).T, X = window.TWX || {}, BY = X.BY || {}; if (!EF || window.TW102) return; window.TW102 = 1;
const app = document.getElementById('app'); if (!app) return;
const nice = d => { const [y, m, n] = d.split('-').map(Number), s = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'; return new Date(Date.UTC(y, m - 1, n)).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }) + ' ' + n + s + ', ' + y; };
const WHY = { gold: 'It holds gold, so there are no companies inside to grade.', bitcoin: 'It holds bitcoin contracts, so there are no companies inside to grade.', leverage: 'It triples the daily move of the Nasdaq 100, mostly with contracts, so a score would not be fair.', data: 'Some of its data is missing tonight.' };
const why = o => o.w === 'part' ? `We can grade only ${Math.round(o.g)}% of what it holds. A fund needs at least 80%.` : WHY[o.w] || WHY.data;
const css = document.createElement('style'); css.textContent = '.f102{margin:10px 0 0;font-size:13.5px;line-height:1.45;color:#475569}.ns102{color:#64748B!important}.sp-score.no102 .pbw-x .pbar:nth-child(n+2),.sp-score.no102 .ring circle:nth-child(2){display:none!important}i[style*="width:null"]{width:0!important}'; document.head.appendChild(css);
const now = () => { const m = /^#\/stock\/([^/?#]+)/.exec(location.hash); return m ? decodeURIComponent(m[1]).toUpperCase() : ''; };
const put = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };
/* 1. "null/10", "null / 10" and a bare "null" */
const RX = /\bnull(?=\s?\/\s?10)|^\s*null\s*$/;
function clean(root) { if (!root) return; const W = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; let n; while ((n = W.nextNode())) if (n.nodeValue.includes('null') && RX.test(n.nodeValue)) L.push(n);
  L.forEach(n => { const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return; n.nodeValue = n.nodeValue.replace(/\bnull\s?\/\s?10/g, 'No Score').replace(/^\s*null\s*$/, '—'); if (p.style && (p.style.color || p.style.background)) { p.style.color = '#64748B'; if (p.style.background) p.style.background = '#F1F5F9'; } }); }
/* 2. the score box on a fund's own page */
function box() { const t = now(), o = EF[t], s = BY[t], b = app.querySelector('.sp-score'); if (!o || !s || !b) return; const none = s.ws == null; if (none) { b.classList.add('no102'); put(b.querySelector('.rt'), 'No Score'); b.querySelector('.rt') && b.querySelector('.rt').classList.add('ns102'); const sp = b.querySelector('.ring .v span'); if (sp) put(sp, ''); }
  const E = b.querySelectorAll('.pbw-x .pbar'); if (!none) ['', 'Average of its companies', 'Average of its companies', 'Average of its companies', 'Average of its companies'].forEach((v, i) => { if (v && E[i]) put(E[i].querySelector('em'), v); });
  if (!b.querySelector('.f102')) { const p = document.createElement('p'); p.className = 'f102'; p.textContent = none ? why(o) : `Graded by the ${o.n} companies inside it that we score, ${o.g >= 99.5 ? 'nearly all' : Math.round(o.g) + '%'} of the fund. Bigger holdings count more. Momentum is the fund’s own price. Holdings as of ${nice(o.d)}.`; const h = b.querySelector('.pbw-how'); h ? h.before(p) : b.appendChild(p); } }
/* 3. the Report Card of a fund without a score says nothing true, so only its reason stays */
function card() { const t = now(), o = EF[t], s = BY[t], c = document.getElementById('tt-rc'); if (!o || !s || s.ws != null || !c || c.dataset.f102) return; c.dataset.f102 = 1; const g = c.querySelector('.tt-rc'); if (g) g.innerHTML = `<p style="margin:0;grid-column:1/-1"><b>${t} has no Tickerwise Score.</b> ${why(o)}</p>`; const h = c.querySelector('.card-h span'); if (h) h.textContent = ''; const q = c.querySelector('#tt-at option[value="score"]'); if (q) q.remove(); }
/* 4. How We Score */
function method() { if (!/^#\/method/.test(location.hash) || document.getElementById('m102')) return; const h = [...app.querySelectorAll('.prose h2')].find(x => /Reading the score/i.test(x.textContent)); if (!h) return;
  h.insertAdjacentHTML('beforebegin', '<h2 id="m102">How We Score Funds</h2><p>A fund is graded by the companies inside it. Earnings, growth, profitability and financial health are the averages of its companies, and bigger holdings count more. Momentum is the fund’s own price. We need to grade at least 80% of what a fund holds, or it gets no score. Funds that hold gold or bitcoin, or that multiply the market’s moves, get no score either. We check the holdings every week and recalculate the scores every night.</p>'); }
function run(roots) { (roots || [app]).forEach(clean); box(); card(); method(); }
/* runs before the next paint, so "null" is never seen */
new MutationObserver(M => { const R = new Set(); M.forEach(m => { if (m.type === 'characterData') { if (m.target.parentElement) R.add(m.target.parentElement); } else m.addedNodes.forEach(n => { if (n.nodeType === 1) R.add(n); else if (n.nodeType === 3 && n.parentElement) R.add(n.parentElement); }); }); if (R.size) run([...R]); }).observe(document.body, { childList: true, subtree: true, characterData: true });
run([document.body]);
})();
