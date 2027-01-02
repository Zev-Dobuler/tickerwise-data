/* Tickerwise app41 (Dec 11, 2026): Market Risks & Worries (#/market-worries, also #/market-woes), in the Markets menu.
   Zev: "every single thing that the market is currently worrying about", with when it became a real issue, when a solution could come,
   possible outcomes and whether they help stocks; a visual on top, then each worry collapsed, opening to The Problem / Outcomes / Timeline;
   a quick version plus a deeper one for professionals; and a mailing-list sign-up for daily updates.
   Content: worries.json at the repo root, built from kit/worries_src.py (our own words, sourced, reviewed weekly).
   Live gauges: strip.json (nightly). Sign-ups: Wix collection MailingList (anyone may insert, only admins read). */
(function () {
if (window.TWP41) return; window.TWP41 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, PP = window.TWPP || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const RAW = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/', API = 'https://www.wixapis.com';
const ROUTES = ['market-worries', 'market-woes'];
const fmtD = s => s ? (X.dfmt ? X.dfmt(String(s).slice(0, 10)) : String(s)) : '—'; /* "July 5th, 2026" (site date rule, Dec 12, 2026) */
const my = s => X.mfmt ? X.mfmt(s) : String(s);
const num = (v, d = 2) => v == null || !isFinite(v) ? '—' : (+v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = v => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), 2) + '%';
const SEV = ['', 'Low', 'Moderate', 'Elevated', 'High', 'Severe'], TR = { worse: ['Getting Worse', '#D72B45', '▲'], steady: ['Steady', '#B7791F', '▶'], easing: ['Easing', '#00995A', '▼'] };
const FX = { '+': ['Good for stocks', 'mw-up'], '-': ['Bad for stocks', 'mw-dn'], mixed: ['Mixed', 'mw-mx'] };
const css = document.createElement('style'); css.textContent = `
.mw-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.mw-k>div{background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:12px 14px;min-width:0}
.mw-k span{display:block;font-size:12px;color:#64748B;font-weight:600}.mw-k b{display:block;font-size:22px;color:#0B1B3F;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mw-k small{display:block;font-size:12px;color:#64748B}
.mw-hg{display:grid;grid-template-columns:96px repeat(5,minmax(0,1fr));gap:6px}.mw-hh{font:700 12.5px Inter,sans-serif;color:#475569;text-align:center;padding:4px 0}.mw-hr{font:700 13.5px Inter,sans-serif;color:#334155;display:flex;align-items:center}.mw-hx{border-radius:12px;min-height:74px;padding:7px;display:flex;flex-direction:column;gap:6px;min-width:0}.mw-hc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;background:#fff;border-radius:10px;padding:6px 8px;font:600 13px/1.25 Inter,sans-serif;color:#0B1B3F;box-shadow:0 1px 2px rgba(11,27,63,.08);min-width:0;width:100%}.mw-hc:hover{box-shadow:0 0 0 2px #F5C518}.mw-hc i{flex:0 0 24px;height:24px;border-radius:50%;color:#fff;font:800 12px/24px Inter,sans-serif;text-align:center;font-style:normal}.mw-hc span{min-width:0;overflow-wrap:anywhere}.mw-hp{display:none}.mw-hpr{border-radius:12px;padding:10px;margin-bottom:8px}.mw-hpr>b{display:block;font:800 13px Inter,sans-serif;color:#334155;margin-bottom:6px}.mw-hpi{margin-bottom:6px}.mw-hc small{display:block;font:600 11.5px Inter,sans-serif;color:#64748B;margin-top:2px}
@media (max-width:760px){.mw-hg{display:none}.mw-hp{display:block}}
.mw-map{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px;align-items:start}.mw-svg{width:100%;height:auto;display:block}
.mw-leg{display:flex;flex-direction:column;gap:4px;min-width:0}.mw-leg button{all:unset;cursor:pointer;display:flex;gap:8px;align-items:center;font-size:13.5px;padding:5px 8px;border-radius:8px;min-width:0}
.mw-leg button:hover{background:#F1F5FB}.mw-leg i{flex:0 0 22px;height:22px;border-radius:50%;color:#fff;font:700 12px/22px Inter,sans-serif;text-align:center;font-style:normal}.mw-leg span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mw-key{display:flex;flex-wrap:wrap;gap:12px;font-size:12.5px;color:#475569;margin-top:8px}.mw-key b{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}
.mw-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.mw-c{background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:16px;overflow:hidden;scroll-margin-top:90px}
.mw-h{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:12px;padding:16px 18px;width:100%;align-items:start}
.mw-n{width:34px;height:34px;border-radius:50%;color:#fff;font:700 15px/34px Inter,sans-serif;text-align:center}
.mw-h h3{margin:0;font-size:17px;color:#0B1B3F;line-height:1.3}.mw-h p{margin:4px 0 0;font-size:14px;color:#475569;line-height:1.45}
.mw-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.mw-ch span{font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;background:#F1F5FB;color:#334155;white-space:nowrap;max-width:100%;overflow-wrap:anywhere}@media(max-width:640px){.mw-ch span{white-space:normal}}
.mw-c.on{border:3px solid #F5C518;box-shadow:0 6px 22px rgba(245,197,24,.28)}.mw-c.on .mw-h{background:#FFF6CC}.mw-c.on .mw-h h3{color:#0B1B3F}
.mw-tg{font-size:22px;color:#64748B;transition:transform .2s;line-height:34px}.mw-c.on .mw-tg{transform:rotate(180deg)}
.mw-b{display:none;padding:0 18px 18px;border-top:1px solid #EEF2F7}.mw-c.on .mw-b{display:block}
.mw-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 12px}.mw-tabs button{all:unset;cursor:pointer;font-size:13.5px;font-weight:700;padding:7px 13px;border-radius:999px;background:#F1F5FB;color:#334155}.mw-tabs button.on{background:#0B1B3F;color:#fff}
.mw-p{font-size:14.5px;line-height:1.6;color:#1E293B;margin:0 0 10px}.mw-pro summary{cursor:pointer;font-weight:700;color:#2F6FDE;font-size:14px;margin:6px 0}
.mw-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:12px 0}.mw-nums div{background:#F7F9FC;border-radius:10px;padding:9px 11px;min-width:0}.mw-nums span{display:block;font-size:12px;color:#64748B}.mw-nums b{display:block;font-size:15px;color:#0B1B3F;overflow-wrap:anywhere}
.mw-o{display:grid;gap:8px}.mw-o>div{border:1.5px solid #EEF2F7;border-radius:12px;padding:11px 13px}.mw-o h4{margin:0 0 4px;font-size:14.5px;color:#0B1B3F}.mw-o p{margin:0;font-size:14px;color:#334155;line-height:1.5}
.mw-o .t{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.mw-o .t span{font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;background:#F1F5FB;color:#334155}
.mw-up{background:#E7F8EF!important;color:#00794A!important}.mw-dn{background:#FDE8EC!important;color:#B01E36!important}.mw-mx{background:#FFF4DC!important;color:#8A5A00!important}
.mw-tl{list-style:none;margin:0;padding:0 0 0 16px;border-left:2px solid #DCE5F5}.mw-tl li{position:relative;margin:0 0 10px;font-size:14px;color:#1E293B;line-height:1.45}.mw-tl li:before{content:'';position:absolute;left:-22px;top:5px;width:10px;height:10px;border-radius:50%;background:#2F6FDE}.mw-tl b{color:#0B1B3F}.mw-tl li.ah:before{background:#fff;border:2px solid #E6A100;width:8px;height:8px}.mw-cu{display:inline-block;font-size:11px;font-weight:800;color:#8A5A00;background:#FFF4DC;border-radius:999px;padding:1px 7px;margin-right:2px;vertical-align:1px}
.mw-g{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 6px}.mw-g a,.mw-g span{font-size:13px;padding:5px 10px;border-radius:9px;background:#F7F9FC;color:#0B1B3F;text-decoration:none;white-space:nowrap}.mw-g a{color:#1E4FD8;font-weight:600}
.mw-src{font-size:12.5px;color:#64748B;margin-top:10px;line-height:1.5}.mw-src a{color:#2F6FDE}
.mw-ml{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:16px;align-items:center;background:linear-gradient(135deg,#0B1B3F,#1E3A8A);color:#F5F8FF;border-radius:18px;padding:20px 22px}
.mw-ml h3{margin:0 0 6px;font-size:20px;color:#fff}.mw-ml p{margin:0;font-size:14px;color:#D6E2FF;line-height:1.5}
.mw-ml form{display:flex;flex-direction:column;gap:8px;min-width:0}.mw-ml .r{display:flex;gap:8px;flex-wrap:wrap}.mw-ml input[type=text],.mw-ml input[type=email]{flex:1 1 160px;min-width:0;padding:10px 12px;border-radius:10px;border:0;font:inherit;font-size:14px}
.mw-ml label{font-size:13px;color:#D6E2FF;display:flex;gap:6px;align-items:center}.mw-ml button{padding:10px 16px;border-radius:10px;border:0;background:#00E38C;color:#0B1B3F;font-weight:800;cursor:pointer;font-size:14px}.mw-ml .m{font-size:13px;min-height:18px}
.mw-note{font-size:12.5px;color:#64748B;line-height:1.5;margin:0}
@media (max-width:760px){.mw-map,.mw-ml{grid-template-columns:minmax(0,1fr)}.mw-leg span{white-space:normal}.mw-h{grid-template-columns:30px minmax(0,1fr) 18px;gap:10px;padding:14px}.mw-n{width:30px;height:30px;line-height:30px;font-size:13px}.mw-b{padding:0 14px 14px}}
`; document.head.appendChild(css);

let D = null, DL = null, ST = null, SORT = 'sev', OPEN = {}, TAB = {};
const load = () => DL || (DL = Promise.all([
  fetch(RAW + 'worries.json?h=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' }).then(r => r.json()),
  fetch(RAW + 'strip.json?h=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' }).then(r => r.json()).catch(() => null)
]).then(([w, s]) => { D = w ? expire(w) : w; ST = s; return D; }).catch(() => { DL = null; return null; }));
/* Expiry rule (Zev, Dec 12, 2026): once a date passes, "Coming up" items and "Watch next" dates for it come off the page
   until the weekly review rewrites them; the next key date moves to the next one still ahead. Uses TWX.passed (app30). */
function expire(d) { const P = (window.TWX || {}).passed, L = (window.TWX || {}).lastDate; if (!P) return d; const iso = n => new Date(n).toISOString().slice(0, 10), T = Date.now();
  (d.W || []).forEach(w => { w.tl = (w.tl || []).filter(x => !/^Ahead: /.test(x[0]) || !P(x[0]));
    if (w.next && P('', w.next)) { const seg = String(w.nextTxt || '').split(/;\s*/).filter(x => x && !P(x)), nd = seg.map(x => L(x.split(':')[0])).filter(x => x != null).sort((a, b) => a - b)[0];
      w.nextTxt = seg.join('; '); w.next = nd != null ? iso(nd) : ''; if (nd != null) { const dd = (nd - T) / 864e5; w.soon = dd <= 7 ? 0 : dd <= 31 ? 1 : dd <= 92 ? 2 : dd <= 183 ? 3 : dd <= 365 ? 4 : 5; } } });
  return d; }
const col = w => TR[w.trend] ? TR[w.trend][1] : '#64748B';
const strip = id => { const r = ST && (ST.S || []).find(x => x[0] === id); return r ? { n: r[1], v: r[2], p: r[3], ch: r[3] ? (r[2] / r[3] - 1) * 100 : null } : null; };
const gauge = id => { const g = strip(id); if (!g) return ''; const v = id === '^TNX' ? num(g.v, 2) + '%' : num(g.v, id === '^VIX' ? 2 : 0); return `<span title="As of ${esc(fmtD(ST.read))}">${esc(g.n)} <b>${v}</b> <small style="color:${g.ch > 0 ? (id === '^VIX' || id === '^TNX' ? '#B01E36' : '#00794A') : (id === '^VIX' || id === '^TNX' ? '#00794A' : '#B01E36')}">${pct(g.ch)}</small></span>`; };
const cov = t => !!(X.BY && X.BY[t]);

/* Worry Map as a heat grid (Zev approved option A, Dec 12, 2026; the bubble chart it replaced is in git before this commit).
   Rows = how much it could hurt stocks, columns = when the next key date comes; hotter square = bigger hit, sooner.
   On phones it stacks into one block per impact level. */
const HCOL = ['This Week', 'Within 1 Month', '1–3 Months', '3–6 Months', '6 Months+'];
const hcol = w => { if (w.next) { const d = (Date.parse(w.next + 'T00:00:00Z') - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5; return d <= 7 ? 0 : d <= 31 ? 1 : d <= 92 ? 2 : d <= 183 ? 3 : 4; } return Math.min(4, Math.max(0, (w.soon || 0) - 1)); };
const heat = (s, c) => { const h = Math.max(0, (s - 1) / 4 * (1 - c / 5)); return `hsl(${(8 + (1 - h) * 40).toFixed(0)},${(55 + h * 30).toFixed(0)}%,${(96 - h * 22).toFixed(0)}%)`; };
function map(L) {
  const lo = Math.min(2, ...L.map(w => w.sev)), rows = [5, 4, 3, 2, 1].filter(s => s >= lo);
  const chip = (w, when) => `<button type="button" class="mw-hc" data-go="${esc(w.id)}" title="${esc(w.name)}"><i style="background:${col(w)}">${w._n}</i><span>${esc(w.name)}${when ? `<small>Next key date: ${esc(when)}</small>` : ''}</span></button>`;
  const at = (s, c) => L.filter(w => w.sev === s && hcol(w) === c).sort((a, b) => a._n - b._n);
  const desk = `<div class="mw-hg"><div></div>${HCOL.map(c => `<div class="mw-hh">${c}</div>`).join('')}${rows.map(s => `<div class="mw-hr">${SEV[s]}</div>${HCOL.map((x, c) => `<div class="mw-hx" style="background:${heat(s, c)}">${at(s, c).map(chip).join('')}</div>`).join('')}`).join('')}</div>`;
  const phone = `<div class="mw-hp">${rows.map(s => { const R = L.filter(w => w.sev === s).sort((a, b) => hcol(a) - hcol(b) || a._n - b._n); return R.length ? `<div class="mw-hpr" style="background:${heat(s, 0)}"><b>${SEV[s]}</b>${R.map(w => `<div class="mw-hpi">${chip(w, HCOL[hcol(w)])}</div>`).join('')}</div>` : ''; }).join('')}</div>`;
  return desk + phone;
}
function card(w) {
  const on = !!OPEN[w.id], tab = TAB[w.id] || 'p', tr = TR[w.trend] || TR.steady;
  const tabs = [['p', 'The Problem'], ['o', 'Possible Outcomes'], ['t', 'Timeline']];
  const body = tab === 'p' ? `<p class="mw-p">${esc(w.quick)}</p><div class="mw-nums">${(w.nums || []).map(n => `<div><span>${esc(n[0])}</span><b>${esc(n[1])}</b></div>`).join('')}</div><details class="mw-pro"${OPEN[w.id + ':pro'] ? ' open' : ''}><summary>The full analysis, for professionals</summary>${(w.pro || []).map(p => `<p class="mw-p">${esc(p)}</p>`).join('')}</details>`
    : tab === 'o' ? `<div class="mw-o">${(w.out || []).map(o => { const f = FX[o.fx] || FX.mixed; return `<div><div class="t"><span>${esc(o.odds)}</span><span class="${f[1]}">${f[0]}</span></div><h4>${esc(o.t)}</h4><p>${esc(o.d)}</p>${o.who ? `<a class="bv-go" style="margin-top:10px" href="#/market-worries/believe/${esc(w.id)}-${w.out.indexOf(o) + 1}">See Who Wins</a>` : ''}</div>`; }).join('')}</div><p class="mw-note" style="margin-top:8px">Scenarios, not predictions. "Likely", "Possible" and "Less likely" are our rough read of the odds.</p>`
    : `<ul class="mw-tl">${(w.tl || []).map(x => { const a = /^Ahead: /.test(x[0]); return `<li${a ? ' class="ah"' : ''}>${a ? '<span class="mw-cu">Coming up</span> ' : ''}<b>${esc(x[0].replace(/^Ahead: /, ''))}</b>: ${esc(x[1])}</li>`; }).join('')}</ul>`;
  const g = (w.g || []).map(gauge).join(''), tk = (w.tk || []).map(t => cov(t) ? `<a href="#/stock/${esc(t)}">${esc(t)}</a>` : `<span>${esc(t)}</span>`).join(''), lk = (w.links || []).map(x => `<a href="${esc(x[1])}">${esc(x[0])} →</a>`).join('');
  return `<div class="mw-c${on ? ' on' : ''}" id="mw-${esc(w.id)}"><button type="button" class="mw-h" data-id="${esc(w.id)}" aria-expanded="${on}"><span class="mw-n" style="background:${tr[1]}">${w._n}</span><span style="min-width:0"><h3>${esc(w.name)}</h3><p>${esc(w.short)}</p>
    <span class="mw-ch"><span>Impact: ${SEV[w.sev]}</span><span style="color:${tr[1]}">${tr[2]} ${tr[0]}</span><span>A real issue since ${esc(my(w.since))}</span>${w.next ? `<span>Next: ${esc(fmtD(w.next))}</span>` : ''}</span></span><span class="mw-tg">⌄</span></button>
    <div class="mw-b"><p class="mw-note" style="margin-top:12px"><b>Since:</b> ${esc(w.sinceTxt)}. ${w.nextTxt ? `<b>Watch next:</b> ${esc(w.nextTxt)}.` : ''}</p>
    <div class="mw-tabs">${tabs.map(([k, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-id="${esc(w.id)}" data-t="${k}">${n}</button>`).join('')}</div>${body}
    ${g ? `<div class="mw-g"><b style="font-size:13px;align-self:center">Gauges (close ${esc(fmtD(ST && ST.read))}):</b>${g}</div>` : ''}${tk ? `<div class="mw-g"><b style="font-size:13px;align-self:center">Stocks most exposed:</b>${tk}</div>` : ''}${lk ? `<div class="mw-g">${lk}</div>` : ''}
    <p class="mw-src">Sources: ${(w.src || []).map(s => `<a href="${esc(s[1])}"${/^#/.test(s[1]) ? '' : ' target="_blank" rel="noopener"'}>${esc(s[0])}</a>`).join(' · ')}</p></div></div>`;
}
const signup = id => `<div class="mw-ml" id="${id}"><div><h3>Get the market’s worries in your inbox</h3><p>Join the Tickerwise list for a short daily market update and an alert when a worry gets better or worse. Free. Daily emails start soon; you can leave any time.</p></div>
  <form><div class="r"><input type="text" name="n" placeholder="First name (optional)" autocomplete="given-name"><input type="email" name="e" placeholder="Email address" required autocomplete="email"></div>
  <div class="r"><label><input type="checkbox" name="d" checked> Daily market update</label><label><input type="checkbox" name="w" checked> Market Risks & Worries changes</label></div>
  <div class="r" style="align-items:center"><button type="submit">Join The List</button><span class="m"></span></div></form></div>`;
function sorted() { const L = D.W.slice().sort((a, b) => b.sev - a.sev || b.att - a.att || a.soon - b.soon).map((w, i) => Object.assign(w, { _n: i + 1 })); const imp = (a, b) => b.sev - a.sev || b.att - a.att; if (TR[SORT]) return L.filter(w => w.trend === SORT).sort(imp); return L.slice().sort(SORT === 'soon' ? (a, b) => a.soon - b.soon || b.sev - a.sev : imp); }
const BEL = () => location.hash.replace(/^#\/?/, '').split(/[/?#]/)[1] === 'believe'; /* the sliders, app124 */
let WANT = '';
function render() {
  if (BEL()) return;
  if (!ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0])) return;
  document.title = 'Market Risks & Worries — Tickerwise';
  const head = `<section class="page-h"><div class="wrap"><h1>Market Risks & Worries</h1><p>What could go wrong, and who wins. Read what worries the market, then slide to what you believe and see the stocks.</p></div></section>`, TB = window.TWBV || { tabs: () => '', fine: '' };
  if (!D) { app.innerHTML = head + `<section class="sec"><div class="wrap"><div class="card"><p style="margin:0">Loading the worries…</p></div></div></section>`; load().then(w => { if (w) render(); else app.innerHTML = head + `<section class="sec"><div class="wrap"><div class="card"><p style="margin:0">This page is not available right now. Please try again later.</p></div></div></section>`; }); return; }
  const L = sorted(), A = D.W.slice().sort((a, b) => a._n - b._n), nx = A.filter(w => w.next >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.next < b.next ? -1 : 1)[0], worse = A.filter(w => w.trend === 'worse').length, soon = A.filter(w => hcol(w) <= 1).length /* the same dates as the map (January 2nd, 2027: it said 6 while the map showed 8) */;
  app.innerHTML = head + `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">
    <div>${TB.tabs(0)}<p style="margin:16px 0 0;font-size:1rem"><b>Last Updated: ${esc(fmtD(D.reviewed))}</b> · Next Update: ${esc(fmtD(D.next_review))}</p></div>
    <div class="mw-k"><div><span>Worries Tracked</span><b>${A.length}</b><small>big risks</small></div><div><span>Getting Worse</span><b style="color:#D72B45">${worse}</b><small>of ${A.length}</small></div><div><span>Key Date Within A Month</span><b>${soon}</b><small>worries</small></div>${nx ? `<div><span>Next Key Date</span><b>${esc(fmtD(nx.next).replace(/, \d{4}$/, ''))}</b><small>${esc(nx.next.slice(0, 4))} · ${esc(nx.name)}</small></div>` : ''}</div>
    <div class="card"><div class="card-h"><h3>The Worry Map</h3><span>Hotter Square = Bigger Hit, Sooner · Click One To Read It</span></div>${map(A)}<div class="mw-key">${Object.values(TR).map(x => `<span><b style="background:${x[1]}"></b>${x[0]}</span>`).join('')}</div>
      <p class="mw-note" style="margin-top:8px">Rows show how much each worry could hurt stocks; columns show when its next key date comes. Numbered by rank: biggest possible hit to stocks first; ties go to the one the market is watching most.</p></div>
    <div class="mw-bar"><span class="mp-seg" id="mw-s" style="flex-wrap:wrap;max-width:100%">${[['sev', 'Biggest Impact'], ['soon', 'Soonest'], ['worse', 'Getting Worse (' + D.W.filter(w => w.trend === 'worse').length + ')'], ['steady', 'Steady (' + D.W.filter(w => w.trend === 'steady').length + ')'], ['easing', 'Easing (' + D.W.filter(w => w.trend === 'easing').length + ')']].map(([k, n]) => `<button type="button" class="b${SORT === k ? ' on' : ''}" data-v="${k}" style="padding:7px 11px;font-size:12.5px">${n}</button>`).join('')}</span>
      <span style="display:flex;gap:8px"><button type="button" class="btn" id="mw-all" style="padding:7px 12px;font-size:12.5px">Open All</button><button type="button" class="btn" id="mw-none" style="padding:7px 12px;font-size:12.5px">Close All</button></span></div>
    <div style="display:flex;flex-direction:column;gap:36px">${L.length ? L.map(card).join('') : `<div class="card"><p style="margin:0">No worries are ${esc((TR[SORT] || [''])[0].toLowerCase())} right now. When one starts to improve or settle, it moves here.</p></div>`}</div>
    ${signup('mw-ml1')}
    <p class="mw-note">Tickerwise’s own summary of public reporting, reviewed every week (next review ${esc(fmtD(D.next_review))}). Outcomes are scenarios, not predictions, and nothing here is investment advice. Live gauges are the last close.</p>
    ${TB.fine}
  </div></section>`;
  bind();
  const wid = location.hash.replace(/^#\/?/, '').split(/[/?#]/)[1]; if (wid && WANT !== wid && D.W.some(w => w.id === wid)) { WANT = wid; OPEN[wid] = true; TAB[wid] = 'o'; SORT = 'sev'; render(); const el = $('#mw-' + wid); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 60); }
}
window.TW41 = { load };
function bind() {
  $$('.mw-h').forEach(b => b.onclick = () => { const id = b.dataset.id; OPEN[id] = !OPEN[id]; const c = b.closest('.mw-c'); c.classList.toggle('on', OPEN[id]); b.setAttribute('aria-expanded', OPEN[id]); });
  $$('.mw-tabs button').forEach(b => b.onclick = () => { TAB[b.dataset.id] = b.dataset.t; const w = D.W.find(x => x.id === b.dataset.id), el = $('#mw-' + w.id); const t = document.createElement('div'); t.innerHTML = card(w); el.replaceWith(t.firstElementChild); bind(); });
  $$('.mw-pro').forEach(d => d.ontoggle = () => { const id = d.closest('.mw-c').id.slice(3); OPEN[id + ':pro'] = d.open; });
  const go = id => { OPEN[id] = true; TAB[id] = TAB[id] || 'p'; render(); const el = $('#mw-' + id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $$('#app [data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); $$('.mw-dot').forEach(g => g.addEventListener('click', () => go(g.dataset.id)));
  $$('#mw-s button').forEach(b => b.onclick = () => { SORT = b.dataset.v; render(); });
  const all = v => { D.W.forEach(w => OPEN[w.id] = v); render(); }; $('#mw-all').onclick = () => all(true); $('#mw-none').onclick = () => all(false);
  $$('.mw-ml form').forEach(f => f.onsubmit = async e => { e.preventDefault(); const m = f.querySelector('.m'), em = f.e.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.textContent = 'Please enter a valid email.'; return; }
    const lists = [f.d.checked && 'Daily market update', f.w.checked && 'Market Risks & Worries changes'].filter(Boolean); if (!lists.length) { m.textContent = 'Pick at least one list.'; return; }
    m.textContent = 'Joining…'; try { const t = PP.token ? await PP.token() : null; const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t || '' }, body: JSON.stringify({ dataCollectionId: 'MailingList', dataItem: { data: { email: em, name: f.n.value.trim(), lists: lists.join(', '), source: 'Market Risks & Worries' } } }) }); if (!r.ok) throw 0;
      m.textContent = 'You’re on the list. Thank you!'; f.querySelector('button').disabled = true; } catch (x) { m.textContent = 'Could not join right now. Please try again.'; } });
}
window.addEventListener('hashchange', () => { WANT = ''; if (BEL()) return; if (ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0])) { render(); window.scrollTo(0, 0); } });
if (ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0])) render();
})();
