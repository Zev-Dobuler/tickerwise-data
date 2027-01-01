/* Tickerwise app114: THE TICKERWISE SCORECARD and the HOW WE SCORE page (Zev approved December 30th, 2026).
   Our own grades replace what visitors used to see from Zacks and TipRanks. Data: X[t].gr from kit/grades.py, MK.grd.
   gr = [Value, Growth, Momentum, Quality, Calm, Goodwill, DebtCash, dcNote, indRank, indCount, theme, AllRound, {v,g,m,q,c percentiles}]
   1) Stock pages: a "Tickerwise Scorecard" card right under the Report Card (where the Zacks Style card used to be for visitors).
   2) #/how-we-score: the whole recipe, open on purpose (Zev: "No one trusts our name because we're no one... being open about how we got there is very important").
   3) Fit Score: pick your style; every stock gets sqrt(score/10 x style percentile) x 10. Saved per visitor (tw_style). */
(function () {
if (window.TW114) return; window.TW114 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TW = () => window.TW || {}, GR = t => ((TW().X || {})[t] || {}).gr || null, ST = t => (TW().stocks || []).find(s => s.t === t);
const GC = { A: ['#00704A', '#D7F5E6'], B: ['#2E7D32', '#E8F5E9'], C: ['#8A6A00', '#FFF4CC'], D: ['#C2410C', '#FFEDD5'], F: ['#B91C1C', '#FEE2E2'] };
const chip = (g, big) => g ? `<span class="tg-g${big ? ' big' : ''}" style="color:${GC[g][0]};background:${GC[g][1]}">${g}</span>` : '<span class="tg-g" style="color:#94A3B8;background:#F1F5F9">—</span>';
const NAMES = ['Value', 'Growth', 'Momentum', 'Quality', 'Calm'], KEYS = ['v', 'g', 'm', 'q', 'c'];
const WHAT = {
  Value: 'Forward P/E (half the weight), forward price to sales and PEG. Cheaper than most of our list = better.',
  Growth: 'Sales growth last year, next year and over two years, plus earnings growth.',
  Momentum: 'Returns over 3, 6 and 12 months, and price against the 200-day average.',
  Quality: 'Operating, net and free cash flow margins, and how often it beat estimates in its last 8 reports.',
  Calm: 'How much the price swings, its beta, and its three biggest Risk Radar risks. Calm = easy to hold.',
  Goodwill: 'Our Goodwill Score from SEC filings: goodwill and intangibles against assets and equity, deal spending and write-downs.',
  'Debt & Cash': 'More cash than debt = A. Otherwise, years of free cash flow it would take to repay the debt: up to 1 A, 1–2 B, 2–4 C, 4–7 D, more F. Money-losing companies: months of cash left.'
};
const STYLES = [['v', 'Bargain Hunter', 'Value'], ['g', 'Growth Seeker', 'Growth'], ['m', 'Trend Rider', 'Momentum'], ['q', 'Long-Term Owner', 'Quality'], ['c', 'Good Sleeper', 'Calm']];
let STY = 'g'; try { STY = localStorage.getItem('tw_style') || 'g'; } catch (e) {}
/* The score ring with our seal, the same as the top of the stock page (Zev, January 1st, 2027: "put the circle and the icon ... for every single stock").
   Same markup as the base page's ring(), so app27 stamps it with the logo seal and the TICKERWISE SCORE label. */
const twRing = (v, size) => { const sw = 7, r = size / 2 - sw / 2 - 1.5, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, v / 10)), col = v >= 8 ? '#00B86B' : v >= 6 ? '#2F6BFF' : v >= 4 ? '#FFB020' : '#F0324F';
  return `<div class="ring" style="width:${size}px;height:${size}px;flex:none"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#EEF2F8" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}"/></svg><div class="v"><b style="font-size:30px">${v}</b><span>/10</span></div></div>`; };
const fit = (s, g, k) => s && g && s.ws ? Math.round(Math.sqrt(s.ws / 10 * ((g[12] || {})[k] || 0) / 100) * 100) / 10 : null;
function plain(g) { const L = NAMES.map((n, i) => [n, g[i]]), best = L.filter(x => x[1] === 'A').map(x => x[0].toLowerCase()), worst = L.filter(x => 'DF'.includes(x[1])).map(x => x[0].toLowerCase());
  const j = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
  let s = best.length ? `Top grades for ${j(best)}` : 'No top grade in any style';
  if (worst.length) s += `; weak on ${j(worst)}`; if (g[6] === 'F' || g[6] === 'D') s += '. Watch the debt and cash.'; else if (g[6] === 'A') s += ', with more cash than debt.'; else s += '.';
  return s; }
const CSS = `.tg-card p.tg-ws,.tg-card .tg-t p{margin:0!important}.tg-card p.tg-h{margin:14px 0 0!important}.tg-card p.tg-why{margin:10px 0 0!important}.tg-card .tg-top{display:flex;flex-wrap:wrap;gap:18px;align-items:center}.tg-ws{font:800 54px/1 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.tg-ws small{font-size:22px;color:#64748B}
.tg-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px}.tg-row.two{grid-template-columns:repeat(2,minmax(0,1fr));max-width:420px}
.tg-t{border:1px solid #E2E8F0;border-radius:12px;padding:8px 6px;text-align:center;background:#fff;cursor:pointer;min-width:0}.tg-t p{margin:0 0 5px;font:700 12.5px Inter,sans-serif;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tg-g{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9px;font:800 18px 'Space Grotesk',Inter,sans-serif}.tg-g.big{width:46px;height:46px;font-size:24px}
.tg-h{margin:14px 0 0;font:800 12.5px Inter,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:#64748B}.tg-why{margin:10px 0 0;font:14px/1.5 Inter,sans-serif;color:#334155;background:#F8FAFC;border-radius:10px;padding:10px 12px}
.tg-fit{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px;background:#0B1B3F;color:#fff;border-radius:12px;padding:12px 14px}.tg-fit b{font:800 30px 'Space Grotesk',Inter,sans-serif}.tg-fit select{border-radius:8px;padding:5px 8px;font:600 14px Inter,sans-serif}
.tg-p{font:15.5px/1.65 Inter,sans-serif;color:#0B1B3F;margin:0 0 10px}.tg-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.tg-box{border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;background:#fff;min-width:0}.tg-box h4{margin:0 0 6px;font:800 17px Inter,sans-serif;color:#6D28D9}
.tg-tw{overflow-x:auto}.tg-tbl{width:100%;border-collapse:collapse;font:14.5px Inter,sans-serif}.tg-tbl th{background:#F1F5F9;text-align:left;padding:9px 10px}.tg-tbl td{border-top:1px solid #E2E8F0;padding:9px 10px;vertical-align:top}
.tg-curve{display:flex;height:34px;border-radius:9px;overflow:hidden;margin:8px 0}.tg-curve div{display:flex;align-items:center;justify-content:center;font:800 13px Inter,sans-serif}
.tg-look{display:flex;gap:8px;flex-wrap:wrap}.tg-look input{flex:1 1 160px;min-width:0;padding:9px 12px;border:1.5px solid #CBD5E1;border-radius:10px;font:600 15px Inter,sans-serif;text-transform:uppercase}.tg-look button{background:#6D28D9;color:#fff;border:0;border-radius:10px;padding:9px 16px;font:700 15px Inter,sans-serif;cursor:pointer}
@media(max-width:700px){.tg-card .tg-top{flex-wrap:nowrap;gap:12px}.tg-card .tg-top>div{min-width:0;font-size:13px}.tg-card .tg-info{display:none}.tg-h{margin-top:8px}.tg-why{font-size:13px;padding:8px 10px}.tg-fit{padding:8px 10px;gap:6px;margin-top:8px}.tg-fit b{font-size:22px}.tg-fit span:last-child{display:none}.tg-row{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.tg-t{padding:6px 2px}.tg-t p{font-size:10.5px}.tg-g{width:28px;height:28px;font-size:15px}.tg-3{grid-template-columns:1fr}.tg-ws{font-size:44px}}`;
function css() { if ($('#tg-css')) return; const c = document.createElement('style'); c.id = 'tg-css'; c.textContent = CSS; document.head.appendChild(c); }
/* ---------- the Scorecard ---------- */
function scorecard(t, opts) { const g = GR(t), s = ST(t); if (!g) return ''; opts = opts || {};
  const tile = (n, x, i) => `<div class="tg-t" data-tg="${esc(n)}" title="${esc(WHAT[n] || '')}"><p>${n}</p>${chip(x)}</div>`;
  const ir = g[8] ? `Industry Rank: <b>#${g[8]} of ${g[9]}</b> · ${esc(g[10])}` : `${esc(g[10] || '')} (too few companies to rank)`;
  const f = fit(s, g, STY), st = STYLES.find(x => x[0] === STY) || STYLES[1];
  return `<div class="card tg-card" id="${opts.id || 'tw-gr'}"><div class="card-h"><h3>Tickerwise Scorecard</h3><span>our own grades · <a href="#/how-we-score">how we score</a></span></div>
  <div class="tg-top">${s && s.ws ? twRing(s.ws, 96) : '<p class="tg-ws">—<small>/10</small></p>'}<div><b style="font:800 17px Inter,sans-serif">Tickerwise Score</b><br><span style="font:14px Inter,sans-serif;color:#475569">${ir}</span><br><span style="font:14px Inter,sans-serif;color:#475569">All-Round Grade ${chip(g[11])}</span></div></div>
  <p class="tg-h">Style Grades</p><div class="tg-row">${NAMES.map((n, i) => tile(n, g[i], i)).join('')}</div>
  <p class="tg-h">Health Checks</p><div class="tg-row two">${tile('Goodwill', g[5])}${tile('Debt & Cash', g[6])}</div>
  ${g[7] ? `<p style="margin:6px 0 0;font:13.5px Inter,sans-serif;color:#475569">Debt &amp; Cash: ${esc(g[7])}.</p>` : ''}
  <p class="tg-why"><b>In plain words:</b> ${esc(plain(g))}</p>
  <div class="tg-fit"><span>Your style</span><select class="tg-sty">${STYLES.map(x => `<option value="${x[0]}"${x[0] === STY ? ' selected' : ''}>${x[1]}</option>`).join('')}</select><span>Your Fit</span><b>${f == null ? '—' : f}</b><span style="font-size:13px;color:#C7D2FE">score × ${esc(st[2])} grade, on a 1 to 10 scale</span></div>
  <p class="tg-info" style="margin:8px 0 0;font:13.5px/1.5 Inter,sans-serif;color:#64748B">Tap a grade to see what goes into it. Grades compare this stock with the ${(TW().MK || {}).grd ? TW().MK.grd.n : 800} companies we score, every night.</p></div>`; }
function wire(root) { $$('.tg-t', root).forEach(e => e.onclick = () => { const i = e.closest('.tg-card').querySelector('.tg-info'); if (i) i.innerHTML = `<b>${esc(e.dataset.tg)}:</b> ${esc(WHAT[e.dataset.tg] || '')}`; });
  $$('.tg-sty', root).forEach(sel => sel.onchange = () => { STY = sel.value; try { localStorage.setItem('tw_style', STY); } catch (e) {} $$('.tg-card').forEach(c => { const t = c.dataset.t; if (t) { c.outerHTML = scorecard(t, { id: c.id }).replace('class="card tg-card"', `class="card tg-card" data-t="${esc(t)}"`); } }); wire(document); }); }
function stockPage() { const m = /^#\/stock\/([A-Z0-9.\-]+)(?:\/(overview))?\/?$/i.exec(location.hash); if (!m || $('#tw-gr')) return; const t = m[1].toUpperCase(); if (!GR(t)) return;
  const rc = document.getElementById('tt-rc'); if (!rc) return; const at = rc.closest('.card') || rc; css();
  at.insertAdjacentHTML('afterend', scorecard(t).replace('class="card tg-card"', `class="card tg-card" data-t="${esc(t)}"`)); wire(document); }
/* ---------- How We Score ---------- */
/* the example table in part 1 follows the stock looked up below (January 1st, 2027: it stayed on Nvidia) */
const exT = t => { const nv = ST(t); if (!nv || !nv.P) return ''; const nm = esc(((nv.n || t).replace(/,? (Inc\.|Corporation|Corp\.|Company|Holdings,? Inc\.|plc|Ltd\.?|N\.V\.)$/i, '')).slice(0, 28)); return `<div class="tg-tw" id="tg-extbl"><table class="tg-tbl"><tr><th>Part</th><th>What it reads</th><th>${nm} (${esc(t)})</th></tr>
    <tr><td><b>Momentum</b></td><td>Price against its 50-day and 200-day averages, and against the Nasdaq 100</td><td>${nv.P.m}</td></tr>
    <tr><td><b>Earnings</b></td><td>How often it beat estimates, and whether growth and margins are improving</td><td>${nv.P.e}</td></tr>
    <tr><td><b>Growth</b></td><td>Sales growth over the last year</td><td>${nv.P.g}</td></tr>
    <tr><td><b>Profitability</b></td><td>Operating, net and free cash flow margins</td><td>${nv.P.p}</td></tr>
    <tr><td><b>Financial Health</b></td><td>Cash, debt and goodwill from SEC filings, and the biggest risks</td><td>${nv.P.b}</td></tr>
    <tr><td colspan="2"><b>Average, on a 1 to 10 scale</b></td><td><b>${nv.ws}/10</b></td></tr></table></div>`; };
function page() { const T = TW(), N = (T.MK || {}).grd || {}, nv = ST('NVDA'), gN = GR('NVDA');
  const top = (N.top || []).slice(0, 5), bot = (N.top || []).slice(-3);
  const ex = exT('NVDA');
  const best = k => (T.stocks || []).filter(s => GR(s.t) && s.ws).map(s => [s, fit(s, GR(s.t), k)]).filter(x => x[1] != null && ((x[0].val || {}).mc || 0) >= 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<section class="page-h"><div class="wrap"><h1>How We Score</h1><p>Every Tickerwise score and grade, with the full recipe. We're a new name, so we don't ask you to trust it: we show our work, for all ${N.n || 800} companies, every night.</p></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">
  <div class="tg-3"><div class="tg-box"><h4>Open Recipe</h4><p class="tg-p" style="margin:0">Every score and grade on this page is explained down to the numbers that go in. Nothing is a black box.</p></div>
  <div class="tg-box"><h4>Same Rules For Everyone</h4><p class="tg-p" style="margin:0">All ${N.n || 800} companies are scored the same way, from the same data, rebuilt every night after the US close.</p></div>
  <div class="tg-box"><h4>Proved In Public</h4><p class="tg-p" style="margin:0">From January 1st, 2027 the <a href="#/score-record">Tickerwise Score Record</a> tracks how every score did. If it stops working, you'll see it there first.</p></div></div>
  ${card('Look Up Any Stock', 'its Tickerwise Scorecard', `<div class="tg-look"><input id="tg-q" placeholder="Ticker, like NVDA" maxlength="8"><button type="button" id="tg-go">Show Grades</button></div><div id="tg-out" style="margin-top:12px">${gN ? scorecard('NVDA', { id: 'tg-ex' }).replace('class="card tg-card"', 'class="card tg-card" data-t="NVDA"') : ''}</div>`)}
  ${card('1. The Tickerwise Score', 'one number from 1 to 10', `<p class="tg-p">Five parts, each scored 0 to 100, averaged and turned into a 1 to 10 score. Equal weights: no part counts more than another.</p>${ex}`)}
  ${card('2. Five Style Grades', 'A to F, for five kinds of investor', `<p class="tg-p">One score can hide very different stocks: a bargain and an expensive grower can both score 9. The grades show which kind it is.</p>
    <div class="tg-tw"><table class="tg-tbl"><tr><th>Grade</th><th>For</th><th>What goes in</th></tr>${STYLES.map(x => `<tr><td><b>${x[2]}</b></td><td>The ${x[1].toLowerCase()}</td><td>${esc(WHAT[x[2]])}</td></tr>`).join('')}</table></div>
    <p class="tg-p" style="margin-top:12px"><b>Graded on a curve</b> against every company we score, so an A always means something:</p>
    <div class="tg-curve"><div style="width:15%;background:${GC.A[1]};color:${GC.A[0]}">A 15%</div><div style="width:25%;background:${GC.B[1]};color:${GC.B[0]}">B 25%</div><div style="width:30%;background:${GC.C[1]};color:${GC.C[0]}">C 30%</div><div style="width:20%;background:${GC.D[1]};color:${GC.D[0]}">D 20%</div><div style="width:10%;background:${GC.F[1]};color:${GC.F[0]}">F</div></div>
    <p class="tg-p"><b>Calm is ours alone.</b> No other rating we know grades how rough the ride is. We can, because every company has a Risk Radar with 12 risks, each scored and explained.</p>`)}
  ${card('3. Two Health Checks', 'the quiet ways companies get into trouble', `<div class="tg-3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="tg-box"><h4>Goodwill</h4><p class="tg-p" style="margin:0">${esc(WHAT.Goodwill)} Overpaid deals sit on the books as goodwill and can be written off later. 90+ A, 75+ B, 60+ C, 45+ D, else F.</p></div>
    <div class="tg-box"><h4>Debt &amp; Cash</h4><p class="tg-p" style="margin:0">${esc(WHAT['Debt & Cash'])} Under 12 months F, 12 to 24 D, more C. Banks, insurers and carmakers with a lending arm aren't graded: borrowing is their business.</p></div></div>
    <p class="tg-p" style="margin-top:12px">These use fixed lines, not a curve: a company with no problem should get an A, however many others have none either. The card always shows the number behind the grade, such as "4.7 years of free cash flow to repay its debt".</p>`)}
  ${card('4. Tickerwise Industry Rank', `${N.themes || ''} industries, ranked every night`, `<p class="tg-p">The average Tickerwise Score of the companies in each industry (3 or more), best first. Today's leaders: ${top.map((x, i) => `<b>#${i + 1} ${esc(x[0])}</b> (${x[1]})`).join(', ')}. At the bottom: ${bot.map(x => `${esc(x[0])} (${x[1]})`).join(', ')}.</p>`)}
  ${card('5. Your Fit Score', 'the score, seen through your style', `<p class="tg-p">Pick the kind of investor you are. Your Fit multiplies the Tickerwise Score by the stock's rank in your style, then takes the square root, so it stays on a 1 to 10 scale and both have to be good. The Tickerwise Score itself never changes.</p>
    <div class="tg-fit" style="margin-bottom:12px"><span>Your style</span><select class="tg-sty" id="tg-psty">${STYLES.map(x => `<option value="${x[0]}"${x[0] === STY ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></div><div id="tg-best"></div>`)}
  ${card('Why Show The Recipe?', 'doesn\'t that make it easy to copy?', `<p class="tg-p">A recipe is the easy part. The work is the kitchen: reading SEC filings for ${N.n || 800} companies, checking every quarter against the last, writing a reason for each of 12 risks per company, rebuilding all of it every night, and keeping a public record of how it turned out. Showing the recipe is how a new name earns trust; the record is how it keeps it.</p>`)}
  ${card('What It Can\'t Tell You', 'read this before you act on it', `<ul class="tg-p" style="padding-left:20px"><li>A grade compares a company with the others we score. It is not a forecast and not advice.</li><li>Our list is about ${N.n || 800} companies, not the whole market, so an A means top of <b>our</b> list.</li><li>Some estimates behind Value come from outside data providers until our licensed feed starts.</li><li>No grade has a long record yet. The Tickerwise Score Record starts January 1st, 2027.</li></ul>`)}
  </div></section>`; }
const card = (t, s, inner) => `<div class="card"><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
function bestList() { const el = $('#tg-best'); if (!el) return; const T = TW(), st = STYLES.find(x => x[0] === STY) || STYLES[1];
  const L = (T.stocks || []).map(s => [s, fit(s, GR(s.t), STY)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]).slice(0, 10);
  el.innerHTML = `<p class="tg-p"><b>Top 10 for a ${esc(st[1].toLowerCase())}</b> today (examples of the method, not recommendations):</p><div class="tg-tw"><table class="tg-tbl"><tr><th>Stock</th><th>Score</th><th>${esc(st[2])}</th><th>Your Fit</th></tr>${L.map(([s, f]) => `<tr><td><a href="#/stock/${esc(s.t)}"><b>${esc(s.t)}</b></a> ${esc(s.n || '')}</td><td>${s.ws}</td><td>${chip(GR(s.t)[KEYS.indexOf(STY)])}</td><td><b>${f}</b></td></tr>`).join('')}</table></div>`; }
function render() { css(); document.title = 'How We Score — Tickerwise'; app.innerHTML = page(); wire(app); bestList();
  const ps = $('#tg-psty'); if (ps) ps.onchange = () => { STY = ps.value; try { localStorage.setItem('tw_style', STY); } catch (e) {} bestList(); };
  const go = () => { const t = ($('#tg-q').value || '').trim().toUpperCase(); const o = $('#tg-out'); if (!t) return; o.innerHTML = GR(t) ? scorecard(t, { id: 'tg-ex' }).replace('class="card tg-card"', `class="card tg-card" data-t="${esc(t)}"`) : `<p class="tg-p">We don't grade ${esc(t)} yet.</p>`; wire(o); const xb = $('#tg-extbl'); if (xb && GR(t)) { const h = exT(t); if (h) xb.outerHTML = h; } };
  $('#tg-go').onclick = go; $('#tg-q').onkeydown = e => { if (e.key === 'Enter') go(); }; window.scrollTo(0, 0); }
/* ---------- Compare and Upcoming Earnings (base pages on Wix): add our grades where the Zacks and TipRanks rows/columns were ---------- */
const GI = [['Value Grade', 0], ['Growth Grade', 1], ['Momentum Grade', 2], ['Quality Grade', 3], ['Calm Grade', 4], ['Goodwill Check', 5], ['Debt & Cash', 6], ['All-Round Grade', 11]];
const tkOf = el => { const a = el && el.querySelector('a[href^="#/stock/"]'); return a ? decodeURIComponent(a.getAttribute('href').split('/')[2] || '').toUpperCase() : null; };
function compare() { if (!/^#\/compare/.test(location.hash)) return; $$('#app table.tw').forEach(t => { if (t.dataset.tg) return; const hr = t.rows[0]; if (!hr) return;
  const T = [...hr.cells].slice(1).map(tkOf); if (!T.some(x => x && GR(x))) return;
  const sr = [...t.rows].find(r => r.cells.length > 1 && /^Tickerwise Score/.test((r.cells[0].textContent || '').trim())); if (!sr) return; t.dataset.tg = 1;
  const rows = GI.map(([n, i]) => `<tr data-tg="1"><td>${n}</td>${T.map(x => `<td>${x && GR(x) ? chip(GR(x)[i]) : '—'}</td>`).join('')}</tr>`).join('')
    + `<tr data-tg="1"><td>Tickerwise Industry Rank</td>${T.map(x => { const g = x && GR(x); return `<td>${g && g[8] ? '#' + g[8] + ' of ' + g[9] : '—'}</td>`; }).join('')}</tr>`;
  sr.insertAdjacentHTML('afterend', rows); css();
  /* Cash & Dilution and Long-Term Quality scores (s2.json), then green on the best one like the other rows */
  fetch('https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/s2.json?h=' + Math.floor(Date.now() / 36e5)).then(r => r.json()).then(j => { const at = [...t.rows].find(r => r.cells[0] && r.cells[0].textContent.trim() === 'All-Round Grade'); if (!at) return;
    at.insertAdjacentHTML('afterend', [['Long-Term Quality Score', 'q'], ['Cash & Dilution Score', 'c']].map(([n, k]) => { const V = T.map(x => { const o = x && j.T[x]; return o && o[k] ? o[k][0] : null; }), ok = V.filter(v => v != null), mx = ok.length > 1 ? Math.max(...ok) : null; return `<tr data-tg="1"><td>${n}</td>${V.map(v => `<td${v != null && v === mx ? ' class="cmp-best"' : ''}>${v == null ? '—' : v + '/100'}</td>`).join('')}</tr>`; }).join('')); }).catch(() => {}); }); }
function earnings() { $$('#app table').forEach(t => { const hr = t.tHead ? t.tHead.rows[0] : t.rows[0]; if (!hr) return;
  const orig = [...hr.cells].filter(c => !c.dataset.tg), H = orig.map(c => (c.textContent || '').trim());
  const wi = H.findIndex(h => /^Tickerwise Score/.test(h)); if (wi < 0 || !H.some(h => /^EPS Beats/.test(h))) return; css();
  if (!hr.querySelector('[data-tg]')) orig[wi].insertAdjacentHTML('afterend', '<th data-tg="1">All-Round</th><th data-tg="1">Debt &amp; Cash</th>');
  [...t.rows].forEach(r => { if (r === hr || r.querySelector('[data-tg]') || r.cells.length !== H.length) return; const g = GR(tkOf(r)), c = r.cells[wi];
    if (c) c.insertAdjacentHTML('afterend', `<td data-tg="1">${g ? chip(g[11]) : '—'}</td><td data-tg="1">${g ? chip(g[6]) : '—'}</td>`); }); }); }

/* Grades beside the score (Zev approved December 30th, 2026, brutal scan run 4 item 3): a one-line strip under the score
   on phones (.ph-s) and inside the desktop score panel (.sp-score), on every stock tab. Tap = the full Scorecard. */
const SCSS = `.tg-strip{display:block;margin:8px 0 0;padding:8px 10px;border:1px solid #E2E8F0;border-radius:12px;background:#fff;text-decoration:none;color:#0B1B3F;font-size:13px;line-height:1.2;cursor:pointer}
.tg-strip .tg-st{display:flex;justify-content:space-between;gap:8px;font-size:13px!important;color:#334155;margin:0 0 6px}.tg-strip .tg-st b{color:#0B1B3F}.tg-strip .tg-st span{white-space:nowrap}.tg-strip .tg-st,.tg-strip .tg-st *{font-size:13px!important;line-height:1.3!important}
.tg-strip .tg-sg{display:flex;justify-content:space-between;gap:4px}.tg-strip .tg-si{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}
.tg-strip .tg-si small{font-size:12px!important;line-height:1.2!important;color:#475569;white-space:nowrap;margin:0!important}.tg-strip .tg-g{display:inline-block;min-width:28px;padding:3px 6px;border-radius:7px;font-weight:800;font-size:14px;text-align:center}.sp-score .tg-strip{margin-top:12px;grid-column:1/-1}
.tg-strip .tg-swhy{margin:8px 0 0!important;padding:0!important;font-size:12px!important;line-height:1.35!important;color:#64748B;font-weight:400}`;
function stripHTML(t, g) { const ar = g[11], ir = g[8] && g[9] ? `Industry #${g[8]} of ${g[9]}` : '';
  return `<div class="tg-st"><span><b>Grades</b> · All-Round <b>${esc(ar || '—')}</b></span><span>${esc(ir)} ›</span></div><div class="tg-sg">${NAMES.map((n, i) => `<span class="tg-si">${chip(g[i])}<small>${n}</small></span>`).join('')}</div><p class="tg-swhy">${window.innerWidth <= 640 ? 'The score adds up the five bars above. The grades rank the stock against our 800 others.' : 'The score adds up five things: momentum, earnings, growth, profit and financial health. The grades rank the stock against our 800 others, one style at a time, so a high score can still come with an F.'}</p>`; }
function strip() { const m = /^#\/stock\/([A-Z0-9.\-]+)/i.exec(location.hash); if (!m) return; const t = m[1].toUpperCase(), g = GR(t); if (!g) return;
  if (!$('#tg-scss')) { const c = document.createElement('style'); c.id = 'tg-scss'; c.textContent = SCSS; document.head.appendChild(c); }
  const go = e => { e.preventDefault(); const to = () => { const c = $('#tw-gr'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (/^#\/stock\/[^/]+(\/overview)?\/?$/i.test(location.hash) && $('#tw-gr')) to(); else { location.hash = '#/stock/' + t; setTimeout(to, 900); setTimeout(to, 1800); } };
  const mk = cls => { const a = document.createElement('a'); a.href = '#/stock/' + t; a.className = 'tg-strip ' + cls; a.dataset.t = t; a.setAttribute('aria-label', 'Tickerwise Grades for ' + t + ', open the Scorecard'); a.innerHTML = stripHTML(t, g); a.onclick = go; return a; };
  const ph = $('#app .ph-s'); if (ph) { let x = ph.nextElementSibling; if (!(x && x.classList.contains('tg-ph'))) { $$('#app .tg-ph').forEach(e => e.remove()); x = mk('tg-ph'); ph.after(x); } else if (x.dataset.t !== t) { x.replaceWith(mk('tg-ph')); }
    const xs = ph.nextElementSibling; if (xs) xs.style.display = getComputedStyle(ph).display === 'none' ? 'none' : ''; }
  const sp = $('#app .sp-score'); if (sp) { const x = $('.tg-dk', sp); if (!x || x.dataset.t !== t) { if (x) x.remove(); sp.appendChild(mk('tg-dk')); } }
}
function route() { if (/^#\/how-we-score/.test(location.hash)) render(); }
window.addEventListener('hashchange', () => { route(); setTimeout(stockPage, 400); setTimeout(stockPage, 1500); }); route();
/* not pushed back by a page that never stands still (Compare's race) */ let tt = 0; new MutationObserver(M => { if (tt || !M.some(m => !(m.target.closest && m.target.closest('svg, canvas')))) return; tt = setTimeout(() => { tt = 0; stockPage(); strip(); compare(); earnings(); }, 120); }).observe(document.body, { childList: true, subtree: true });
window.TWGR = { scorecard, GR, fit };
})();
