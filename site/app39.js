/* Tickerwise app39 (Dec 7, 2026): Industry Champions (Zev: "a fun page … almost looks like a championship … the top stocks and the bottom stocks
   in every theme or in every industry … pick a tab, 1 day … all the way up to 30 years").
   #/champions  League table of every industry (or theme) by average return, a podium (gold, silver, bronze) and a relegation zone for each,
                and an overall leaderboard of all the stocks we cover (Top 10 / 20 / 50). Industries view = the site's sectors (s.sec), Themes view = s.th.
   Data: the same price history as the heatmap and Themes page (TWX.chgP, app5), so every number matches those pages. */
(function () {
if (window.TWP39) return; window.TWP39 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const app = $('#app'); if (!app) return;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PER = [['1D', '1 Day'], ['1W', '1 Week'], ['1M', '1 Month'], ['3M', '3 Months'], ['YTD', 'YTD'], ['1Y', '1 Year'], ['5Y', '5 Years'], ['10Y', '10 Years'], ['20Y', '20 Years'], ['30Y', '30 Years']];
const SIZES = [[3, 'Top 3 & Bottom 3'], [5, 'Top 5 & Bottom 5'], [10, 'Top 10 & Bottom 10']], OV = [10, 20, 50];
let ST = { u: 'ours', v: 'sec', p: '1M', n: 3, o: 10, sk: 'pos', sd: 1, w: 'cap' };
const IXP = { '1D': 4, '1W': 5, '1M': 6, '3M': 7, 'YTD': 8, '1Y': 9 }; /* TW.NX.IX.T rows: [name, sector, cap $B, index bits, 1D, 1W, 1M, 3M, YTD, 1Y] */
const IXT = () => (((window.TW || {}).NX || {}).IX || {}).T || null;
try { Object.assign(ST, JSON.parse(localStorage.getItem('tw-champ') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('tw-champ', JSON.stringify(ST)); } catch (e) {} };
const pct = (v, dp = 1) => v == null || !isFinite(v) ? '—' : (+Math.abs(v).toFixed(dp) === 0 ? '' : v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + '%';
const cls = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
const short = n => String(n || '').replace(/,? (Inc\.?|Corporation|Corp\.?|Holdings?,? Inc\.?|Ltd\.?|plc|N\.V\.|S\.A\.|Co\.|Limited|Incorporated)$/i, '').replace(/,$/, '');
const MED = ['🥇', '🥈', '🥉'];

const css = document.createElement('style'); css.textContent = `
.ch-hero{position:relative;overflow:hidden;border-radius:22px;padding:22px 24px;background:radial-gradient(circle at 85% 20%,rgba(245,183,0,.35),transparent 45%),linear-gradient(120deg,#0B1B3F,#1E2F6B 60%,#3B2A7A);color:#fff;display:grid;grid-template-columns:auto 1fr auto;gap:18px;align-items:center}
.ch-hero{grid-template-columns:minmax(0,1fr) auto!important;align-items:center}.ch-ht{display:grid;grid-template-columns:auto 1fr;column-gap:16px;align-items:center;min-width:0}.ch-ht .cup{grid-row:span 3}.ch-ht p{grid-column:2}
.ch-hero .cup{font-size:54px;line-height:1;filter:drop-shadow(0 6px 14px rgba(245,183,0,.45))}
.ch-bm{margin-top:8px!important;font-size:14px!important;line-height:1.55!important;color:#E2E8F0!important}.ch-bm span{display:block;font-weight:700;color:#CBD5E1;margin-bottom:5px}.ch-bm b{font-weight:800}.upl{color:#4ADE80}.dnl{color:#FF8A8A}
.ch-hps{display:flex;gap:14px}.ch-hp{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:10px 12px 8px;width:320px;min-width:0}.ch-ht p{font-size:15px!important}
.ch-hp>small{display:block;font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#FCD34D;margin-bottom:4px}
.ch-podd a{color:#fff!important}.ch-podd .t{font:800 13px Inter,sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}.ch-podd .v{font:800 12px Inter,sans-serif}.ch-podd .m{font-size:18px}
.ch-podd .p1 .blk{height:44px}.ch-podd .p2 .blk{height:32px}.ch-podd .p3 .blk{height:24px}.ch-podd .blk{font-size:14px}
.ch-hero h2{margin:0 0 4px;font:800 22px 'Space Grotesk',Inter,sans-serif;color:#fff}.ch-hero p{margin:0;color:#CBD5E1;font-size:14px;line-height:1.5}
.ch-hero .ch-kp{display:flex;gap:10px;flex-wrap:wrap}.ch-kp div{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:10px 14px;min-width:150px}
.ch-kp small{display:block;font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#FCD34D}.ch-kp b{display:block;font:800 18px 'Space Grotesk',Inter,sans-serif;margin-top:2px}.ch-kp span{font-size:12.5px;color:#CBD5E1}
.ch-ctl{display:flex;flex-direction:column;gap:10px}.ch-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ch-row>b{font:700 12.5px Inter,sans-serif;color:#475569;min-width:64px}
.ch-seg{display:inline-flex;flex-wrap:wrap;gap:4px;background:#F1F5FB;border-radius:12px;padding:4px;max-width:100%}
.ch-seg button{border:0;background:none;border-radius:9px;padding:7px 11px;font:700 12.5px Inter,sans-serif;color:#334155;cursor:pointer}
.ch-seg button.on{background:#0B1B3F;color:#fff;box-shadow:0 2px 6px rgba(11,27,63,.25)}.ch-seg.gold button.on{background:linear-gradient(135deg,#F5B700,#D97706);color:#fff}
.ch-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.ch-lt{width:100%;border-collapse:separate;border-spacing:0 6px;font:14px Inter,sans-serif;min-width:620px}
.ch-lt th{font:700 12px Inter,sans-serif;color:#64748B;text-align:center;padding:0 8px}.ch-lt th.ch-so{cursor:pointer;user-select:none;white-space:nowrap}.ch-lt th.ch-so:hover,.ch-lt th.on{color:#0B1B3F}.ch-lt th i{font-style:normal;font-size:10px;margin-left:4px;opacity:.55}.ch-lt th.on i{opacity:1;color:#2563EB}.ch-lt th.l,.ch-lt td.l{text-align:left}
.ch-lt td{background:#F8FAFC;padding:10px 8px;text-align:center;white-space:nowrap}.ch-lt td:first-child{border-radius:12px 0 0 12px}.ch-lt td:last-child{border-radius:0 12px 12px 0}
.ch-lt tr.g1 td{background:#FFF8DB}.ch-lt tr.g2 td{background:#F1F4F9}.ch-lt tr.g3 td{background:#FBEFE4}.ch-lt tr.rel td{background:#FEF2F2}
.ch-lt .pos{font:800 15px 'Space Grotesk',Inter,sans-serif;width:44px}.ch-lt a{color:#0B1B3F;text-decoration:none;font-weight:700}.ch-lt a:hover{text-decoration:underline}
.ch-lt small{color:#64748B;font-size:12px;margin-left:4px}.ch-zone{font:700 11px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:2px 8px;border-radius:999px;margin-left:6px;vertical-align:middle}
.ch-zone.c{background:#FEF3C7;color:#92400E}.ch-zone.r{background:#FEE2E2;color:#B91C1C}
.up{color:#047857}.dn{color:#B91C1C}.ch-lt b.up,.ch-lt b.dn,.ch-c b.up,.ch-c b.dn{font-weight:800}
.ch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px}
.ch-c{background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0}
.ch-c.r1{border-color:#F5B700;box-shadow:0 0 0 3px rgba(245,183,0,.18)}.ch-c.r2{border-color:#A8B3C7}.ch-c.r3{border-color:#CD7F32}
.ch-ch{display:flex;align-items:center;gap:10px}.ch-rk{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font:800 14px 'Space Grotesk',Inter,sans-serif;background:#EEF2F7;color:#0B1B3F}
.ch-c.r1 .ch-rk{background:#F5B700;color:#fff}.ch-c.r2 .ch-rk{background:#A8B3C7;color:#fff}.ch-c.r3 .ch-rk{background:#CD7F32;color:#fff}
.ch-ch h4{margin:0;font:800 15.5px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ch-ch h4 a{color:inherit;text-decoration:none}
.ch-ch .avg{font:800 14px Inter,sans-serif;white-space:nowrap}.ch-ch .avg small{display:block;font:600 11px Inter,sans-serif;color:#64748B;text-align:right}
.ch-pod{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;align-items:end;margin-top:2px}
.ch-pod a{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;text-decoration:none;color:#0B1B3F;min-width:0}
.ch-pod .m{font-size:22px;line-height:1}.ch-pod .t{font:800 14px Inter,sans-serif;margin-top:3px}.ch-pod .v{font:800 12.5px Inter,sans-serif}
.ch-pod .blk{width:100%;border-radius:10px 10px 4px 4px;margin-top:5px;display:grid;place-items:center;font:800 18px 'Space Grotesk',Inter,sans-serif;color:#fff}
.ch-pod .p1 .blk{height:64px;background:linear-gradient(180deg,#FBBF24,#D97706)}.ch-pod .p2 .blk{height:46px;background:linear-gradient(180deg,#CBD5E1,#94A3B8)}.ch-pod .p3 .blk{height:34px;background:linear-gradient(180deg,#E0A36B,#B4682B)}
.ch-li{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
.ch-li li a{display:grid;grid-template-columns:26px 54px 1fr auto;gap:6px;align-items:center;padding:5px 8px;border-radius:9px;text-decoration:none;color:#0B1B3F;font-size:13px}
.ch-li li a:hover{background:#F1F5FB}.ch-li .n{color:#94A3B8;font:700 12px Inter,sans-serif}.ch-li .t{font-weight:800}.ch-li .nm{color:#64748B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ch-li .v{font-weight:800;text-align:right}
.ch-rel{background:#FEF2F2;border-radius:12px;padding:6px 4px 4px}.ch-rel>span{display:block;font:800 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#B91C1C;padding:2px 8px 4px}
.ch-rel li a:hover{background:#FEE2E2}.ch-nt{font-size:12px;color:#64748B;margin:0}
.ch-ov{display:grid;grid-template-columns:1fr 1fr;gap:16px}.ch-ov h4{margin:0 0 6px;font:800 14px Inter,sans-serif}.ch-ov h4.u{color:#047857}.ch-ov h4.d{color:#B91C1C}
.ch-ov .ch-li li a{grid-template-columns:30px 54px 1fr auto auto}.ch-ov .g{font-size:11.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
@media(max-width:1180px){.ch-hp{width:280px}}@media(max-width:980px){.ch-hero{grid-template-columns:1fr!important}.ch-hps{flex-wrap:wrap}.ch-hp{flex:1 1 230px;width:auto}}@media(max-width:760px){.ch-hero{grid-template-columns:1fr;text-align:left}.ch-hero .cup{font-size:42px}.ch-kp div{min-width:0;flex:1 1 140px}.ch-ov{grid-template-columns:1fr}.ch-ov .g{display:none}.ch-ov .ch-li li a{grid-template-columns:30px 54px 1fr auto}.ch-lt .hp{display:none}.ch-lt{min-width:0}.ch-row>b{min-width:0;width:100%}}
`; document.head.appendChild(css);

const head = (t, sub) => `<section class="page-h"><div class="wrap"><h1>${t}</h1><p>${sub}</p></div></section>`;
const wrapS = h => `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${h}</div></section>`;
const card = (t, s, inner) => `<div class="card"><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
const seg = (k, opts, cur, gold) => `<span class="ch-seg${gold ? ' gold' : ''}">${opts.map(([v, n, off, tip]) => `<button type="button" data-${k}="${v}" class="${String(v) === String(cur) ? 'on' : ''}"${off ? ` disabled style="opacity:.38;cursor:not-allowed"` : ''}${tip ? ` title="${esc(tip)}"` : ''}>${n}</button>`).join('')}</span>`;
const row = (s, i, gname) => `<li><a${s.pg ? ` href="#/stock/${esc(s.t)}"` : ''} title="${esc(s.n)}"><span class="n">${i}</span><span class="t">${esc(s.t)}</span><span class="nm">${esc(short(s.n))}</span>${gname != null ? `<span class="g">${esc(gname)}</span>` : ''}<span class="v ${cls(s.r)}">${pct(s.r)}</span></a></li>`;

/* the real indexes for the same period (Zev, Dec 7, 2026): index closes from the nightly index pull (TW.NX.IX.B) for up to 1 year; SPY's own price history beyond that */
function bench() { const B = (((window.TW || {}).NX || {}).IX || {}).B, i = IXP[ST.p], out = [];
  if (B && i != null) { [['SPX', 'S&P 500'], ['IXIC', 'Nasdaq'], ['DJI', 'Dow Jones']].forEach(([k, n]) => { const v = B[k] && B[k][i - 4]; if (v != null) out.push([n, v]); }); }
  else { const CP = (window.TWX || {}).chgP, v = CP ? CP('SPY', ST.p) : null; if (v != null) out.push(['S&amp;P 500 (SPY)', v]); }
  return out; }
function data() {
  const CP = (window.TWX || {}).chgP, S = ((window.TW || {}).stocks || []).filter(s => s && s.t);
  if (!CP || !S.length) return null; const OUR = new Set(S.map(s => s.t));
  let all;
  if (ST.u === 'ix') { const T = IXT(); if (!T) return null; const i = IXP[ST.p];
    all = Object.entries(T).map(([t, a]) => ({ t, n: a[0], g: a[1] || 'Other', r: i != null && a[i] != null && isFinite(a[i]) ? +a[i] : null, pg: OUR.has(t), cap: a[2] > 0 ? a[2] * 1e9 : null })); }
  else { const CAP = (window.TWX || {}).cap, AUM = (((window.TW || {}).NX || {}).AUM) || {};
    all = S.map(s => { let c = CAP ? CAP(s.t) : null; if (!(c > 0)) c = AUM[s.t] > 0 ? AUM[s.t] : null; return { t: s.t, n: s.n, g: (ST.v === 'th' ? s.th : s.sec) || 'Other', r: CP(s.t, ST.p), pg: 1, cap: c }; }); }
  const G = {}; all.forEach(o => { (G[o.g] = G[o.g] || []).push(o); });
  const groups = Object.entries(G).map(([g, L]) => { const has = L.filter(o => o.r != null && isFinite(o.r)).sort((a, b) => b.r - a.r);
    /* size at the START of the period (today's value ÷ (1 + return)), the way an index holds it: weighting by today's size would over-count the stocks that already soared */
    const eq = has.length ? has.reduce((a, b) => a + b.r, 0) / has.length : null, wl = has.filter(o => o.cap > 0 && o.r > -100).map(o => ({ r: o.r, w: o.cap / (1 + o.r / 100) })), wt = wl.reduce((a, b) => a + b.w, 0);
    const cw = wt > 0 ? wl.reduce((a, b) => a + b.r * b.w, 0) / wt : null, fb = ST.w === 'cap' && cw == null && eq != null;
    return { g, L, has, avg: ST.w === 'cap' && cw != null ? cw : eq, fb, nw: wl.length, cap: wt, cn: L.reduce((a, o) => a + (o.cap > 0 ? o.cap : 0), 0), up: has.filter(o => o.r > 0).length }; });
  groups.sort((a, b) => (b.avg == null ? -1e9 : b.avg) - (a.avg == null ? -1e9 : a.avg));
  const ranked = all.filter(o => o.r != null && isFinite(o.r)).sort((a, b) => b.r - a.r);
  return { all, groups, ranked };
}

function render() {
  const W = $('#app .sec .wrap'); if (!W) return; const D = data();
  if (!D || !D.ranked.length) { W.innerHTML = card('Industry Champions', '', '<p class="muted" style="margin:0">Loading prices…</p>'); return; }
  const P = PER.find(x => x[0] === ST.p) || PER[2], word = ST.v === 'th' ? 'theme' : 'industry', Word = ST.v === 'th' ? 'Theme' : 'Industry', plural = ST.v === 'th' ? 'themes' : 'industries';
  const G = D.groups.filter(g => g.has.length), nG = G.length, champ = G[0], top = D.ranked[0], low = D.ranked[D.ranked.length - 1];
  const miss = D.all.length - D.ranked.length;
  const BM = bench(), wtxt = ST.w === 'cap' ? 'weighted by company size' : 'with every stock counted equally';
  const podium = (title, L) => `<div class="ch-hp"><small>${title}</small><div class="ch-pod ch-podd">${[1, 0, 2].map(j => { const x = L[j]; if (!x) return '<span></span>'; return `<a class="p${j + 1}"${x.href ? ` href="${x.href}"` : ''} title="${esc(x.tip || x.name)}"><span class="m">${MED[j]}</span><span class="t">${esc(x.name)}</span><span class="v ${x.v > 0 ? 'upl' : x.v < 0 ? 'dnl' : ''}">${pct(x.v)}</span><span class="blk">${j + 1}</span></a>`; }).join('')}</div></div>`;
  const hero = `<div class="ch-hero"><div class="ch-ht"><div class="cup">🏆</div><h2>${esc(P[1])} Champions</h2><p>${nG} ${plural} ranked by the average return of their stocks, ${wtxt}${({ '1D': ', on the last trading day', '1W': ', over the last week', '1M': ', over the last month', 'YTD': ', so far this year', '1Y': ', over the last year' })[ST.p] || `, over the last ${esc(P[1].toLowerCase())}`}.</p>${BM.length ? `<p class="ch-bm"><span>The indexes themselves:</span>${BM.map(([n, v]) => `${n} <b class="${v > 0 ? 'upl' : v < 0 ? 'dnl' : ''}">${pct(v)}</b>`).join(' · ')}</p>` : ''}</div>
    <div class="ch-hps">${podium('Top 3 ' + (ST.v === 'th' ? 'Themes' : 'Industries'), G.slice(0, 3).map((g, i) => ({ name: g.g, v: g.avg, href: '#ch-' + i })))}${podium('Top 3 Stocks', D.ranked.slice(0, 3).map(x => ({ name: x.t, tip: x.n + ' · ' + x.g, v: x.r, href: x.pg ? '#/stock/' + x.t : '' })))}</div></div>`;
  const IXn = IXT() ? Object.keys(IXT()).length : 0, nOurs = (((window.TW || {}).stocks) || []).length, isIX = ST.u === 'ix';
  const ctl = `<div class="card"><div class="ch-ctl">${IXn ? `<div class="ch-row"><b>Stocks</b>${seg('cu', [['ours', `Stocks We Cover (${nOurs.toLocaleString('en-US')})`], ['ix', `S&amp;P 500, Nasdaq-100 &amp; Dow (${IXn.toLocaleString('en-US')})`]], ST.u)}</div>` : ''}
    <div class="ch-row"><b>View</b>${seg('cv', [['sec', 'Industries View'], ['th', 'Themes View', isIX, isIX ? 'Themes are for the stocks we cover' : '']], ST.v)}</div>
    <div class="ch-row"><b>Period</b>${seg('cp', PER.map(([k, n]) => [k, n, isIX && IXP[k] == null, isIX && IXP[k] == null ? 'Up to 1 year for the full index list; longer periods are for the stocks we cover' : '']), ST.p)}</div><div class="ch-row"><b>Average</b>${seg('cw', [['cap', 'Weighted By Size'], ['eq', 'Equal Weight']], ST.w)}</div><div class="ch-row"><b>Show</b>${seg('cn', SIZES, ST.n, 1)}</div></div></div>`;
  /* league table */
  const zone = i => i < 3 ? 'g' + (i + 1) : i >= nG - 3 && nG > 6 ? 'rel' : '';
  const CNT = G.reduce((a, g) => a + g.cn, 0);
  const lt = card('League Table', `every ${word} ranked by average return · ${esc(P[1].toLowerCase())}`, `<div class="ch-tw"><table class="ch-lt"><thead><tr>${[['pos', 'Pos', ''], ['name', Word, 'l'], ['avg', 'Average', ''], ['wt', 'Weight', ''], ['up', 'Up', ''], ['lead', 'Leader', 'l'], ['lag', 'Laggard', 'l hp']].map(([k, n, c]) => `<th class="${c} ch-so${ST.sk === k ? ' on' : ''}" data-sk="${k}" title="Sort by ${n}">${n}<i>${ST.sk === k ? (ST.sd > 0 ? '▲' : '▼') : '↕'}</i></th>`).join('')}</tr></thead><tbody>${(() => { const SK = { pos: (g, i) => i, name: g => g.g.toLowerCase(), avg: g => g.avg, wt: g => g.cn, up: g => g.has.length ? g.up / g.has.length : 0, lead: g => g.has[0].r, lag: g => g.has[g.has.length - 1].r }[ST.sk] || ((g, i) => i);
      return G.map((g, i) => [g, i]).sort((a, b) => { const x = SK(a[0], a[1]), y = SK(b[0], b[1]); return (x < y ? -1 : x > y ? 1 : a[1] - b[1]) * ST.sd; }); })().map(([g, i]) => {
      const L = g.has[0], Z = g.has[g.has.length - 1];
      return `<tr class="${zone(i)}"><td class="pos">${i < 3 ? MED[i] : i + 1}</td><td class="l"><a href="#ch-${i}">${esc(g.g)}</a>${i === 0 ? '<span class="ch-zone c">Champion</span>' : zone(i) === 'rel' ? '<span class="ch-zone r">Relegation</span>' : ''}</td><td><b class="${cls(g.avg)}">${pct(g.avg)}</b>${g.fb ? '*' : ''}</td><td>${CNT > 0 && g.cn > 0 ? (g.cn / CNT * 100).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%' : '—'}</td><td>${g.up} of ${g.has.length}</td>
        <td class="l"><a${L.pg ? ` href="#/stock/${esc(L.t)}"` : ''}>${esc(L.t)}</a> <b class="${cls(L.r)}">${pct(L.r)}</b></td><td class="l hp">${g.has.length > 1 ? `<a${Z.pg ? ` href="#/stock/${esc(Z.t)}"` : ''}>${esc(Z.t)}</a> <b class="${cls(Z.r)}">${pct(Z.r)}</b>` : '—'}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="ch-nt" style="margin-top:8px">Click any column to sort; click again to flip. Pos and the medals always show the rank by average return. Average = ${ST.w === 'cap' ? `the ${word}'s return with each stock weighted by its market value at the start of the period (funds by their assets), the way the indexes are built` : `the simple average of the ${word}'s stocks, each counted equally`}. Weight = the ${word}'s share of today's total market value of ${ST.u === 'ix' ? 'the S&amp;P 500, Nasdaq-100 and Dow stocks (close to its weight in the S&amp;P 500)' : 'the stocks we cover (funds by their assets where known)'}. Up = how many of them rose.${G.some(g => g.fb) ? ' * No sizes available, so counted equally.' : ''}</p>`);
  /* group cards: podium + list + relegation zone */
  const cards = G.map((g, i) => { const H = g.has, n = H.length, kTop = Math.min(ST.n, Math.ceil(n / 2)), kBot = Math.min(ST.n, n - kTop), topL = H.slice(0, kTop), botL = kBot ? H.slice(n - kBot) : [];
    const pod = topL.slice(0, 3), podH = pod.length === 3 ? `<div class="ch-pod">${[1, 0, 2].map(j => { const s = pod[j]; return `<a class="p${j + 1}"${s.pg ? ` href="#/stock/${esc(s.t)}"` : ''} title="${esc(s.n)}"><span class="m">${MED[j]}</span><span class="t">${esc(s.t)}</span><span class="v ${cls(s.r)}">${pct(s.r)}</span><span class="blk">${j + 1}</span></a>`; }).join('')}</div>` : '';
    const rest = pod.length === 3 ? topL.slice(3) : topL, off = pod.length === 3 ? 4 : 1;
    const nd = g.L.length - n;
    return `<div class="ch-c${i < 3 ? ' r' + (i + 1) : ''}" id="ch-${i}"><div class="ch-ch"><span class="ch-rk">${i + 1}</span><h4 title="${esc(g.g)}">${esc(g.g)}</h4><span class="avg ${cls(g.avg)}">${pct(g.avg)}<small>${ST.w === 'cap' ? (g.fb ? 'equal weight*' : 'weighted') : 'equal weight'}</small></span></div>
      ${podH}${rest.length ? `<ul class="ch-li">${rest.map((s, j) => row(s, j + off)).join('')}</ul>` : ''}
      ${botL.length ? `<div class="ch-rel"><span>⬇ Relegation Zone</span><ul class="ch-li">${botL.map((s, j) => row(s, n - kBot + j + 1)).join('')}</ul></div>` : ''}
      <p class="ch-nt">${n} stock${n === 1 ? '' : 's'} ranked${nd ? ` · ${nd} not listed yet for this period` : ''}</p></div>`; }).join('');
  /* overall leaderboard */
  const R = D.ranked, k = Math.min(ST.o, Math.floor(R.length / 2));
  const ov = card('Overall Leaderboard', `${isIX ? 'all ' + R.length.toLocaleString('en-US') + ' S&amp;P 500, Nasdaq-100 and Dow stocks' : 'all ' + R.length + ' stocks we cover'} · ${esc(P[1].toLowerCase())}`, `<div class="ch-row" style="margin-bottom:12px"><b>Show</b>${seg('co', OV.map(x => [x, 'Top ' + x + ' & Bottom ' + x]), ST.o, 1)}</div>
    <div class="ch-ov"><div><h4 class="u">🏆 Top ${k}</h4><ul class="ch-li">${R.slice(0, k).map((s, j) => row(s, j < 3 ? MED[j] : j + 1, s.g)).join('')}</ul></div>
    <div class="ch-rel" style="padding:8px"><h4 class="d" style="padding:0 6px">⬇ Bottom ${k}</h4><ul class="ch-li">${R.slice(R.length - k).reverse().map((s, j) => row(s, R.length - j, s.g)).join('')}</ul></div></div>`);
  W.innerHTML = hero + ctl + lt + `<div class="ch-grid">${cards}</div>` + ov
    + `<p class="muted" style="margin:0;font-size:12.5px">Price change only (dividends not included), ${isIX ? `from the same index data as the heatmap (read ${esc((((window.TW || {}).NX || {}).IX || {}).read || '')}); industries are the standard market sectors, and stocks we cover open their page.` : 'from the same daily prices as the heatmap and Themes page.'}${miss ? ` ${miss} of ${D.all.length} stocks have no price history this far back (listed later) and are left out of this period.` : ''} Past performance does not predict future returns. Not investment advice.</p>`;
  $$('[data-cv]', W).forEach(b => b.onclick = () => { ST.v = b.dataset.cv; save(); keep(render); });
  $$('[data-cw]', W).forEach(b => b.onclick = () => { ST.w = b.dataset.cw; save(); keep(render); });
  $$('.ch-podd a[href^="#ch-"]', W).forEach(a => a.onclick = e => { e.preventDefault(); const el = document.getElementById(a.getAttribute('href').slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $$('[data-sk]', W).forEach(th => th.onclick = () => { const k = th.dataset.sk; if (ST.sk === k) ST.sd = -ST.sd; else { ST.sk = k; ST.sd = k === 'pos' || k === 'name' ? 1 : -1; } save(); keep(render); });
  $$('[data-cu]', W).forEach(b => b.onclick = () => { ST.u = b.dataset.cu; if (ST.u === 'ix') { ST.v = 'sec'; if (IXP[ST.p] == null) ST.p = '1Y'; } save(); keep(render); });
  $$('[data-cp]', W).forEach(b => b.onclick = () => { ST.p = b.dataset.cp; save(); keep(render); });
  $$('[data-cn]', W).forEach(b => b.onclick = () => { ST.n = +b.dataset.cn; save(); keep(render); });
  $$('[data-co]', W).forEach(b => b.onclick = () => { ST.o = +b.dataset.co; save(); keep(render); });
  $$('.ch-lt a[href^="#ch-"]', W).forEach(a => a.onclick = e => { e.preventDefault(); const el = $(a.getAttribute('href').replace('#', '#'), W) || document.getElementById(a.getAttribute('href').slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}
const keep = f => { const y = window.scrollY; f(); window.scrollTo(0, y); };
let poll = null;
function route() { const p = location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]; if (p !== 'champions') return; document.title = 'Industry Champions — Tickerwise';
  app.innerHTML = head('Industry Champions', 'The leaders and laggards of every industry and theme, over any period from one day to 30 years. Pick a view and a period, and see who takes the podium.') + wrapS('<div class="card"><p class="muted" style="margin:0">Loading…</p></div>'); window.scrollTo(0, 0);
  if (window.TW35nav) TW35nav('champions');
  clearInterval(poll); let n = 0; poll = setInterval(() => { const D = data(); if ((D && D.ranked.length) || n++ > 60) { clearInterval(poll); if (/^#\/champions/.test(location.hash)) render(); } }, 150); }
window.addEventListener('hashchange', route); route();
})();
