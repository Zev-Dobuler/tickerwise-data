/* Tickerwise app37 (Dec 4, 2026): Best Days & Months (Zev: "show how every day of the week has performed … and the same with months").
   #/best-days  Day Of The Week (Mon–Fri average daily move per index, period tabs from the last 4 weeks to all history), Where The Move Happens
                (gap at the open vs during the session, from 2014 when index opens became reliable), Is Friday A Good Day To Buy?, and
                Month Of The Year (Jan–Dec average monthly move, last 4 / 10 / 20 / 30 years or all).
   Data: dow.json (daily closes of the S&P 500 since 1950, Nasdaq Composite since 1971, Russell 2000 since 1987 and Dow Jones since 1992, from Yahoo Finance,
   stored as daily moves in basis points; kit/dow.py appends each night's closes). Closes only: a day's move = its close vs the previous trading day's close,
   so Monday includes the weekend. */
(function () {
if (window.TWP37) return; window.TWP37 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const app = $('#app'); if (!app) return;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SHA = (() => { try { const u = (performance.getEntriesByType('resource').map(e => e.name).concat([...document.scripts].map(x => x.src)).find(n => /tickerwise-data\/[0-9a-f]{40}\/site\/bundle\.js/.test(n)) || ''); return (u.match(/tickerwise-data\/([0-9a-f]{40})\//) || [])[1]; } catch (e) { return null; } })();
const RAW = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/' + (SHA || 'main') + '/', KEY = SHA ? '' : '?h=' + Math.floor(Date.now() / 6e5);
let D = null, loading = null;
const load = () => loading || (loading = fetch(RAW + 'dow.json' + KEY).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { D = j ? decode(j) : null; }));
const AL = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter(c => !'~|"\\,`\'<>&'.includes(c)).join(''), B = AL.length, OFF = Math.floor(B * B / 2), IX = {}; [...AL].forEach((c, i) => IX[c] = i);
const OPEN_FROM = Date.UTC(2014, 0, 1) / 864e5; /* index opens from Yahoo are unreliable before 2014 (many days show open = previous close) */
const ORDER = [['SPX', 'S&P 500'], ['NDX', 'Nasdaq'], ['DJI', 'Dow Jones'], ['RUT', 'Russell 2000']];
function decode(j) { const out = { asof: j.asof, I: {} };
  for (const [k] of ORDER) { const v = j.I[k]; if (!v) continue; const n = v.g.length, day = new Int32Array(n), r = new Float64Array(n), gp = new Float64Array(n).fill(NaN); let d = v.d0;
    for (let i = 0; i < n; i++) { d += IX[v.g[i]]; day[i] = d; r[i] = (IX[v.r[2 * i]] * B + IX[v.r[2 * i + 1]] - OFF) / 1e4; }
    for (let i = 0; i < v.o.length / 2; i++) { const k2 = v.o0 + i; if (k2 < n && day[k2] >= OPEN_FROM) gp[k2] = (IX[v.o[2 * i]] * B + IX[v.o[2 * i + 1]] - OFF) / 1e4; }
    out.I[k] = { n: v.n, day, r, gp, first: day[0] }; }
  out.last = Math.max(...Object.values(out.I).map(x => x.day[x.day.length - 1])); return out; }
const DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], DS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], MS = MN.map(m => m.slice(0, 3));
const wd = d => (new Date(d * 864e5).getUTCDay() + 6) % 7; /* 0 = Monday */
const ym = d => { const t = new Date(d * 864e5); return [t.getUTCFullYear(), t.getUTCMonth()]; };
const fmtD = d => new Date(d * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const pct = (v, dp = 2) => { if (v == null || !isFinite(v)) return '—'; const t = Math.abs(v * 100).toFixed(dp); return (+t === 0 ? '' : v > 0 ? '+' : '−') + t + '%'; };
const nf = n => Number(n).toLocaleString('en-US');
const stats = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), sum = a.reduce((x, y) => x + y, 0); return { n: a.length, avg: sum / a.length, med: s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2, up: a.filter(x => x > 0).length, best: s[s.length - 1], worst: s[0] }; };
const DP = [['4w', 'Last 4 Weeks', 28], ['8w', 'Last 8 Weeks', 56], ['12w', 'Last 12 Weeks', 84], ['6m', 'Last 6 Months', 182], ['1y', 'Last Year', 365], ['5y', 'Last 5 Years', 1826], ['10y', 'Last 10 Years', 3652], ['20y', 'Last 20 Years', 7305], ['all', 'All History', 1e9]];
const MP = [['4', 'Last 4 Years', 4], ['10', 'Last 10 Years', 10], ['20', 'Last 20 Years', 20], ['30', 'Last 30 Years', 30], ['all', 'All History', 999]];
let dp = '12w', mp = '10'; try { dp = localStorage.getItem('t37-dp') || dp; mp = localStorage.getItem('t37-mp') || mp; } catch (e) {}
/* daily stats per index and weekday for one period */
function dayStats(k, days) { const x = D.I[k], from = D.last - days, A = [[], [], [], [], []], G = [[], [], [], [], []], S = [[], [], [], [], []];
  for (let i = x.day.length - 1; i >= 0 && x.day[i] > from; i--) { const w = wd(x.day[i]); if (w > 4) continue; A[w].push(x.r[i]); const g = x.gp[i]; if (isFinite(g)) { G[w].push(g); S[w].push((1 + x.r[i]) / (1 + g) - 1); } }
  return { all: A.map(stats), gap: G.map(stats), ses: S.map(stats), since: Math.max(x.first, from + 1) }; }
/* monthly moves per index: { 'YYYY-M': move } for complete months only (the month of the latest close is still running) */
const MCACHE = {};
function months(k) { if (MCACHE[k]) return MCACHE[k]; const x = D.I[k], o = []; let cur = null, p = 1; const [ly, lm] = ym(D.last);
  for (let i = 0; i < x.day.length; i++) { const [y, m] = ym(x.day[i]), key = y * 12 + m; if (cur !== key) { if (cur != null) o.push([Math.floor(cur / 12), cur % 12, p - 1]); cur = key; p = 1; } p *= 1 + x.r[i]; }
  /* the first month in the data is partial, and the latest month is still running */
  const res = o.slice(1).filter(([y, m]) => !(y === ly && m === lm)); return (MCACHE[k] = res); }
function monthStats(k, yrs) { const L = months(k), out = []; for (let m = 0; m < 12; m++) { const a = L.filter(x => x[1] === m).slice(-yrs); out.push(Object.assign(stats(a.map(x => x[2])) || {}, { y0: a.length ? a[0][0] : null, y1: a.length ? a[a.length - 1][0] : null })); } return out; }
/* cell colour: green / red, stronger for bigger moves (scaled to the biggest average in the table) */
const tint = (v, mx) => { if (v == null || !isFinite(v) || !mx) return ''; const a = Math.min(1, Math.abs(v) / mx), al = 0.07 + 0.78 * a, c = v >= 0 ? '16,185,129' : '239,68,68'; return `background:rgba(${c},${al.toFixed(2)});color:${al > 0.55 ? '#fff' : v >= 0 ? '#065F46' : '#991B1B'}`; };
const card = (t, s, inner, id) => `<div class="card"${id ? ` id="${id}"` : ''}><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
const tabs = (L, cur, attr) => `<div class="t36-tabs">${L.map(([k, n]) => `<button type="button" ${attr}="${k}" class="${k === cur ? 'on' : ''}">${n}</button>`).join('')}</div>`;
function render(W) {
  if (!D) { W.innerHTML = card('Best Days & Months', '', '<p class="muted" style="margin:0">The data could not load. Please refresh.</p>'); return; }
  const P = DP.find(p => p[0] === dp) || DP[2], days = P[2], R = ORDER.filter(([k]) => D.I[k]).map(([k, nm]) => [k, nm, dayStats(k, days)]);
  const mx = Math.max(...R.flatMap(([, , s]) => s.all.map(c => c ? Math.abs(c.avg) : 0)));
  const nPer = Math.round(Math.min(...R.map(([, , s]) => Math.min(...s.all.map(c => c ? c.n : 0)))));
  const warn = nPer < 30 ? `<p class="t37-warn">⚠ Only about ${nf(nPer)} ${nPer === 1 ? 'day' : 'days'} behind each box. One big news day can swing it, so treat short periods as a hint and check the longer tabs.</p>` : '';
  const best = s => { let b = -1; s.all.forEach((c, i) => { if (c && (b < 0 || c.avg > s.all[b].avg)) b = i; }); return b; }, worst = s => { let b = -1; s.all.forEach((c, i) => { if (c && (b < 0 || c.avg < s.all[b].avg)) b = i; }); return b; };
  const cellT = (c, nm, d) => c ? `${nm} on ${DN[d]}s: average ${pct(c.avg)}, median ${pct(c.med)}, up ${nf(c.up)} of ${nf(c.n)} days (${Math.round(c.up / c.n * 100)}%), best ${pct(c.best)}, worst ${pct(c.worst)}` : '';
  const dayTable = `<div class="t37-tw"><table class="t37-t"><thead><tr><th class="l">Index</th>${DN.map(d => `<th>${d}</th>`).join('')}<th>Best Day</th><th>Worst Day</th></tr></thead><tbody>${R.map(([k, nm, s]) => { const b = best(s), w = worst(s);
      return `<tr><td class="l"><b>${esc(nm)}</b><small>since ${esc(fmtD(s.since))}</small></td>${s.all.map((c, i) => `<td style="${tint(c && c.avg, mx)}" title="${esc(cellT(c, nm, i))}"><b>${c ? pct(c.avg) : '—'}</b><small>${c ? `${nf(c.up)} of ${nf(c.n)} up` : ''}</small></td>`).join('')}<td><b class="up">${b >= 0 ? DS[b] : '—'}</b></td><td><b class="dn">${w >= 0 ? DS[w] : '—'}</b></td></tr>`; }).join('')}</tbody></table></div>`;
  /* takeaway lines */
  const take = R.map(([k, nm, s]) => { const b = best(s), w = worst(s); if (b < 0) return ''; const cb = s.all[b], cw = s.all[w];
    return `<li><b>${esc(nm)}:</b> best on <b class="up">${DN[b]}s</b> (${pct(cb.avg)} average, up ${nf(cb.up)} of ${nf(cb.n)}), worst on <b class="dn">${DN[w]}s</b> (${pct(cw.avg)}, up ${nf(cw.up)} of ${nf(cw.n)}).</li>`; }).join('');
  /* Friday box: buying at Friday's close earns Monday's move (weekend + Monday) */
  const fri = R.map(([k, nm, s]) => { const f = s.all[4], m = s.all[0], fs = s.ses[4], mg = s.gap[0]; if (!f || !m) return '';
    const verdict = m.avg > 0 && f.avg < 0 ? 'Friday weak, Monday strong: buying at Friday\'s close paid off' : m.avg > 0 ? 'Monday was up on average, so buying at Friday\'s close paid off' : 'Monday was down on average, so buying at Friday\'s close did not pay off';
    return `<div class="t37-f"><span>${esc(nm)}</span><div class="t37-fr"><div><small>Friday</small><b class="${f.avg >= 0 ? 'up' : 'dn'}">${pct(f.avg)}</b></div><div><small>Friday Session</small><b class="${fs && fs.avg >= 0 ? 'up' : 'dn'}">${fs ? pct(fs.avg) : '—'}</b></div><div><small>Weekend Gap</small><b class="${mg && mg.avg >= 0 ? 'up' : 'dn'}">${mg ? pct(mg.avg) : '—'}</b></div><div><small>Next Monday</small><b class="${m.avg >= 0 ? 'up' : 'dn'}">${pct(m.avg)}</b></div></div><p>${verdict}.</p></div>`; }).join('');
  /* gap vs session (2014+ only) */
  const gs = R.map(([k, nm, s]) => [k, nm, s]); const mxg = Math.max(...gs.flatMap(([, , s]) => s.gap.concat(s.ses).map(c => c ? Math.abs(c.avg) : 0)));
  const gapTable = `<div class="t37-tw"><table class="t37-t t37-g"><thead><tr><th class="l" rowspan="2">Index</th>${DN.map(d => `<th colspan="2" class="gh">${d}</th>`).join('')}</tr><tr>${DN.map(() => '<th class="sub gh">Gap At Open</th><th class="sub">During Session</th>').join('')}</tr></thead><tbody>${gs.map(([k, nm, s]) =>
      `<tr><td class="l"><b>${esc(nm)}</b></td>${DN.map((d, i) => { const g = s.gap[i], q = s.ses[i]; return `<td class="gh" style="${tint(g && g.avg, mxg)}" title="${esc(g ? `${nm} ${d}s: gap from the previous close to the open, average ${pct(g.avg, 3)} over ${nf(g.n)} days` : '')}">${g ? pct(g.avg) : '—'}</td><td style="${tint(q && q.avg, mxg)}" title="${esc(q ? `${nm} ${d}s: open to close, average ${pct(q.avg, 3)}, up ${nf(q.up)} of ${nf(q.n)}` : '')}">${q ? pct(q.avg) : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  const gapNote = dp === '20y' || dp === 'all' ? '<p class="t37-warn">This table only goes back to 2014 (the first year with reliable index opening prices), so on this tab it shows 2014 to today.</p>' : '';
  /* months */
  const M = MP.find(p => p[0] === mp) || MP[1], MR = ORDER.filter(([k]) => D.I[k]).map(([k, nm]) => [k, nm, monthStats(k, M[2])]);
  const mmx = Math.max(...MR.flatMap(([, , s]) => s.map(c => c.n ? Math.abs(c.avg) : 0)));
  const mb = s => { let b = -1; s.forEach((c, i) => { if (c.n && (b < 0 || c.avg > s[b].avg)) b = i; }); return b; }, mw = s => { let b = -1; s.forEach((c, i) => { if (c.n && (b < 0 || c.avg < s[b].avg)) b = i; }); return b; };
  const monTable = `<div class="t37-tw"><table class="t37-t t37-m"><thead><tr><th class="l">Index</th>${MS.map(m => `<th>${m}</th>`).join('')}<th>Best</th><th>Worst</th></tr></thead><tbody>${MR.map(([k, nm, s]) => { const b = mb(s), w = mw(s);
      return `<tr><td class="l"><b>${esc(nm)}</b></td>${s.map((c, i) => `<td style="${tint(c.n ? c.avg : null, mmx)}" title="${esc(c.n ? `${nm} in ${MN[i]}, ${c.y0}–${c.y1} (${c.n} years): average ${pct(c.avg)}, median ${pct(c.med)}, up ${c.up} of ${c.n} years, best ${pct(c.best)}, worst ${pct(c.worst)}` : '')}"><b>${c.n ? pct(c.avg, 1) : '—'}</b><small>${c.n ? `${c.up} of ${c.n} up` : ''}</small></td>`).join('')}<td><b class="up">${b >= 0 ? MS[b] : '—'}</b></td><td><b class="dn">${w >= 0 ? MS[w] : '—'}</b></td></tr>`; }).join('')}</tbody></table></div>`;
  const nowM = ym(D.last)[1], mTake = MR.map(([k, nm, s]) => { const c = s[nowM]; return c.n ? `<li><b>${esc(nm)}</b> in ${MN[nowM]}: ${pct(c.avg, 1)} average, up ${c.up} of ${c.n} years.</li>` : ''; }).join('');
  /* phone layout (Zev, Dec 4, 2026: no sideways swiping): the same numbers turned on their side, days / months down, indexes across */
  const sn = nm => ({ 'Dow Jones': 'Dow', 'Russell 2000': 'Russell' }[nm] || nm);
  const phHead = L => `<thead><tr><th class="l"></th>${L.map(([, nm]) => `<th>${esc(sn(nm))}</th>`).join('')}</tr></thead>`;
  const dayPh = `<table class="t37-t t37-ph">${phHead(R)}<tbody>${DN.map((d, i) => `<tr><td class="l"><b>${DS[i]}</b></td>${R.map(([k, nm, s]) => { const c = s.all[i], b = best(s) === i, w = worst(s) === i;
      return `<td style="${tint(c && c.avg, mx)}" title="${esc(cellT(c, nm, i))}"><b>${c ? pct(c.avg) : '—'}</b><small>${c ? `${nf(c.up)}/${nf(c.n)} up` : ''}${b ? ' ★' : w ? ' ▼' : ''}</small></td>`; }).join('')}</tr>`).join('')}</tbody></table><p class="t37-key">★ best day · ▼ worst day</p>`;
  const gapPh = `<table class="t37-t t37-ph">${phHead(gs)}<tbody>${DN.map((d, i) => `<tr><td class="l"><b>${DS[i]}</b></td>${gs.map(([k, nm, s]) => { const g = s.gap[i], q = s.ses[i];
      return `<td class="t37-gs"><span style="${tint(g && g.avg, mxg)}">${g ? pct(g.avg) : '—'}</span><span style="${tint(q && q.avg, mxg)}">${q ? pct(q.avg) : '—'}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table><p class="t37-key">Top = gap at the open · bottom = during the session</p>`;
  const monPh = `<table class="t37-t t37-ph">${phHead(MR)}<tbody>${MS.map((m, i) => `<tr><td class="l"><b>${m}</b></td>${MR.map(([k, nm, s]) => { const c = s[i], b = mb(s) === i, w = mw(s) === i;
      return `<td style="${tint(c.n ? c.avg : null, mmx)}" title="${esc(c.n ? `${nm} in ${MN[i]}, ${c.y0}–${c.y1}: average ${pct(c.avg)}, up ${c.up} of ${c.n} years` : '')}"><b>${c.n ? pct(c.avg, 1) : '—'}</b><small>${c.n ? `${c.up}/${c.n} up` : ''}${b ? ' ★' : w ? ' ▼' : ''}</small></td>`; }).join('')}</tr>`).join('')}</tbody></table><p class="t37-key">★ best month · ▼ worst month</p>`;
  const asof = fmtD(D.last);
  W.innerHTML = card('Day Of The Week', `average daily move by weekday · closes through ${esc(asof)}`, `${tabs(DP.map(p => [p[0], p[1]]), dp, 'data-dp')}${dayTable}<div class="t37-pw">${dayPh}</div>${warn}<ul class="t37-l">${take}</ul>
      <p class="muted t37-n">Each box = the average move on that weekday, close to close (Monday's move includes the weekend). Green = up on average, red = down; the stronger the colour, the bigger the move. "8 of 12 up" = how many of those days closed higher. Hover a box for the median, best and worst day.</p>`, 't37-day')
    + card('Is Friday A Good Day To Buy?', esc(P[1].toLowerCase()) + ' · buying at Friday\'s close earns the weekend gap plus Monday', `<div class="t37-fg">${fri}</div>
      <p class="muted t37-n">"Friday Session" = Friday's open to close, a stand-in for Friday afternoon selling. "Weekend Gap" = Friday's close to Monday's open. "Next Monday" = Friday's close to Monday's close, which is what you earn by buying at Friday's close. Session and gap figures start in 2014.</p>`, 't37-fri')
    + card('Where The Move Happens', 'gap at the open vs during the session, by weekday · ' + esc(P[1].toLowerCase()), `${tabs(DP.map(p => [p[0], p[1]]), dp, 'data-dp')}${gapTable}<div class="t37-pw">${gapPh}</div>${gapNote}<p class="muted t37-n">Gap At Open = previous close to that day's open (overnight news; for Monday, the weekend). During Session = open to close. Together they make the day's full move.</p>`, 't37-gap')
    + card('Month Of The Year', `average monthly move · complete months through ${esc(fmtD(D.last))}`, `${tabs(MP.map(p => [p[0], p[1]]), mp, 'data-mp')}${monTable}<div class="t37-pw">${monPh}</div><ul class="t37-l">${mTake}</ul>
      <p class="muted t37-n">Each box = the average move in that calendar month over the last N times it happened ("Last 4 Years" = the last 4 Januaries, the last 4 Februaries, …). "7 of 10 up" = years the month ended higher. The month still in progress is not counted. Past patterns do not guarantee future returns. Not investment advice.</p>`, 't37-mon');
  $$('[data-dp]', W).forEach(b => b.onclick = () => { dp = b.dataset.dp; try { localStorage.setItem('t37-dp', dp); } catch (e) {} const y = window.scrollY; render(W); window.scrollTo(0, y); });
  $$('[data-mp]', W).forEach(b => b.onclick = () => { mp = b.dataset.mp; try { localStorage.setItem('t37-mp', mp); } catch (e) {} const y = window.scrollY; render(W); window.scrollTo(0, y); });
}
const css = document.createElement('style'); css.textContent = `.t37-pw{display:none}.t37-key{margin:6px 0 0;font-size:11.5px;color:#64748B}
@media (max-width:760px){.t37-tw{display:none}.t37-pw{display:block}.t37-t.t37-ph{min-width:0;border-spacing:2px;table-layout:fixed}.t37-ph th{font-size:11.5px;padding:2px 1px}.t37-ph th.l,.t37-ph td.l{width:34px}.t37-ph td.l b{font-size:13px}
.t37-ph td{padding:7px 0;border-radius:8px;overflow:hidden}.t37-ph td b{font-size:12px;letter-spacing:-.3px}.t37-ph td small{font-size:10px;letter-spacing:-.2px}.t37-ph td.t37-gs{padding:0;background:none}.t37-gs span{display:block;padding:5px 0;border-radius:7px;font-weight:700;font-size:11.5px;letter-spacing:-.3px;background:#F8FAFC}.t37-gs span+span{margin-top:3px}
.t37-fr{grid-template-columns:repeat(2,1fr)}.t37-fr small{min-height:0}.t37-t36tabs{}}
.t37-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
.t37-t{width:100%;border-collapse:separate;border-spacing:4px;font:14px Inter,sans-serif;min-width:640px}.t37-t th{font:700 12.5px Inter,sans-serif;color:#475569;padding:4px 6px;text-align:center;line-height:1.25}
.t37-t td{text-align:center;padding:10px 6px;border-radius:10px;background:#F8FAFC;white-space:nowrap}.t37-t td b{display:block;font-size:15px}.t37-t td small{display:block;font-size:11.5px;opacity:.85;margin-top:2px}
.t37-t .l{text-align:left;background:none;padding-left:2px}.t37-t td.l small{color:#64748B;opacity:1}.t37-m{min-width:900px}.t37-m td b{font-size:14px}.t37-g{min-width:980px}.t37-g td{font-weight:700;font-size:13.5px}.t37-g th.sub{font-weight:600;font-size:11.5px;color:#64748B}
.t37-t .up{color:#047857}.t37-t .dn{color:#B91C1C}.t37-warn{margin:10px 0 0;padding:9px 12px;border-radius:10px;background:#FEF3C7;color:#78350F;font-size:13px}
.t37-l{margin:12px 0 0;padding-left:18px;font-size:14px;line-height:1.6}.t37-l .up{color:#047857}.t37-l .dn{color:#B91C1C}.t37-n{margin:12px 0 0;font-size:12.5px}
.t37-fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.t37-f{border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:12px 14px;min-width:0}.t37-f>span{font-weight:800;font-size:15px}
.t37-fr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.t37-fr small{display:block;font-size:11px;color:#64748B;font-weight:600;line-height:1.2;min-height:26px}.t37-fr b{font-size:15px}.t37-fr .up,.t37-f .up{color:#047857}.t37-fr .dn{color:#B91C1C}.t37-f p{margin:0;font-size:12.5px;color:#475569}`;
document.head.appendChild(css);
const head = (t, sub) => `<section class="page-h"><div class="wrap"><h1>${t}</h1><p>${sub}</p></div></section>`;
const wrapS = h => `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${h}</div></section>`;
function route() { const p = location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]; if (p !== 'best-days') return; document.title = 'Best Days & Months — Tickerwise';
  app.innerHTML = head('Best Days & Months', 'Which days of the week and months of the year have been green or red for the S&amp;P 500, Nasdaq, Dow and Russell 2000, over any period you pick.') + wrapS('<div class="card"><p class="muted" style="margin:0">Loading…</p></div>'); window.scrollTo(0, 0); if (window.TW35nav) TW35nav('best-days');
  load().then(() => { if (!/^#\/best-days/.test(location.hash)) return; const W = $('#app .sec .wrap'); if (W) render(W); }); }
window.addEventListener('hashchange', route); route();
window.TW37 = { data: () => D, load };
})();
