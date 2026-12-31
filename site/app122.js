/* Tickerwise app122: Share Count (Zev, December 31st, 2026: "do it just for AMD and for NVIDIA ... an explanation below that may possibly change based on the stock").
   1. Stock page, Valuation > "Valuation & Cash Flow by Quarter": one more panel under Free Cash Flow Margin.
   2. Compare Over Time (app119): the tab "Share Count", only when every stock on the page is in ON.
   ON = AMD and NVDA until Zev approves it for everyone; then make on() true for every stock with fin/<T>.json, and add it to Portfolio and Watchlist Over Time too (the change-together rule).
   Data: fin/<T>.json (SEC filings), diluted shares, splits already corrected. The file's Q4 is the average of the whole year, so Q4 = 4 x year - the other three quarters.
   Stocks are lined up by calendar year or quarter (the middle of the period), because fiscal years differ.
   DEAL = shares given for buying a company, each checked in the filing. A jump of more than 60% in a year without a deal here = the stock probably just listed: the line starts after it and we say so. */
(function () {
if (window.TWSH) return;
const ON = { AMD: 1, NVDA: 1 }, DEAL = { AMD: [{ y: 2022, d: 'February 14th, 2022', n: 'Xilinx', s: 429e6 }] }, JUMP = .6;
const BASE = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/', HR = Math.floor(Date.now() / 36e5), ok = v => v != null && isFinite(v), D = {}, COL = ['#2F6BFF', '#DB2777', '#D97706', '#059669'], NV = '#0B1B3F', PER = ['2Y', '5Y', '10Y'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), day = s => Date.parse(s + 'T00:00:00Z') / 864e5, DT = d => new Date(d * 864e5), utc = (y, m, d) => Date.UTC(y, m, d) / 864e5;
const load = t => D[t] || (D[t] = fetch(BASE + 'fin/' + t + '.json?h=' + HR).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete D[t]; throw e; }));
const pct = v => (Math.abs(v) < .05 ? '' : v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: Math.abs(v) < 10 ? 1 : 0 }) + '%', ab = v => pct(v).replace(/[+−]/, ''), n0 = v => Math.abs(v) < .05 ? 'No change' : ab(v) + (v > 0 ? ' More' : ' Fewer');
const cnt = v => v >= 1e9 ? (v / 1e9).toFixed(v >= 1e10 ? 1 : 2) + 'B' : Math.round(v / 1e6).toLocaleString('en-US') + 'M', usd = v => v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + ' billion' : '$' + Math.round(v / 1e6).toLocaleString('en-US') + ' million';
/* ---------- the numbers ---------- */
function points(f) {
  const A = f.A, Q = f.Q, a = [], q = [], as = A.r.sh || [], qs = Q.r.sh || [];
  A.end.forEach((e, i) => { if (!(as[i] > 0)) return; const y = DT(day(e) - 182).getUTCFullYear(); a.push({ x: utc(y, 6, 1), y, l: String(y), v: as[i], i }); });
  Q.end.forEach((e, i) => { let v = qs[i]; if (!(v > 0)) return; const k = A.end.indexOf(e); if (k >= 0 && as[k] === v) { const z = qs.slice(i - 3, i); if (i < 3 || !z.every(w => w > 0)) return; v = 4 * v - z[0] - z[1] - z[2]; if (Math.abs(v / z[2] - 1) > .15) return; }
    const m = DT(day(e) - 45), y = m.getUTCFullYear(), n = Math.floor(m.getUTCMonth() / 3); q.push({ x: utc(y, n * 3 + 1, 15), y, l: 'Q' + (n + 1) + ' ' + y, v, i }); });
  return { a, q };
}
/* one stock, one period: points, the start, and what happened on the way */
function series(t, f, p) {
  const { a, q } = points(f), z = q[q.length - 1]; if (!z || (p !== '2Y' && a.length < 2)) return null; let P, late = null;
  if (p === '2Y') P = q.slice(-9); else { P = a.filter(o => o.y >= z.y - (p === '5Y' ? 5 : 10)).concat(z); }
  for (let i = 1; i < P.length; i++) { const g = P[i].v / P[i - 1].v - 1; if (g > JUMP && !(DEAL[t] || []).some(d => d.y === P[i].y || d.y === P[i - 1].y)) late = { g: g * 100, a: P[i - 1], b: P[i], i }; }
  if (late) P = P.slice(late.i); return P.length < 2 ? null : { t, f, p, P, late };
}
const cut = (s, x) => ({ ...s, P: s.P.filter(o => o.x >= x) }), chg = s => (s.P[s.P.length - 1].v / s.P[0].v - 1) * 100;
/* money spent on buybacks and paid to staff in shares, after the first point */
function money(s) { const f = s.f, o = s.P[0], add = k => { let n = 0, any = 0; if (s.p === '2Y') f.Q.end.forEach((e, i) => { const v = (f.Q.r[k] || [])[i]; if (i > o.i && ok(v)) { n += v; any = 1; } }); else { const last = f.A.end[f.A.end.length - 1]; f.A.end.forEach((e, i) => { const v = (f.A.r[k] || [])[i]; if (i > o.i && ok(v)) { n += v; any = 1; } }); f.Q.end.forEach((e, i) => { const v = (f.Q.r[k] || [])[i]; if (e > last && ok(v)) { n += v; any = 1; } }); } return any ? n : null; }; return { buy: add('buy'), sbc: add('sbc') }; }
/* ---------- the explanation, written from the stock's own numbers ---------- */
function explain(s, nm) {
  const g = chg(s), a = s.P[0], z = s.P[s.P.length - 1], sl = (a.v / z.v - 1) * 100, M = money(s), add = z.v - a.v, big = g > 2, less = g < -2, out = [], dl = (DEAL[s.t] || []).filter(d => s.p !== '2Y' && d.y > a.y && d.y <= z.y);
  const head = less ? 'Fewer Shares, So Your Slice Grew' : !big ? 'Almost No Change' : dl.length ? 'More Shares, Mostly From One Deal' : 'More Shares, So Your Slice Shrank';
  out.push(less || big ? `If you bought ${nm} in ${a.l} and did nothing since, your slice of the company is <b>${ab(sl)} ${sl > 0 ? 'bigger' : 'smaller'}</b> today.` : `If you bought ${nm} in ${a.l} and did nothing since, your slice of the company is almost the same size today.`);
  dl.forEach(d => { const w = d.s / add; if (big) { const after = s.P.find(o => o.y === d.y + 1 && o !== z), r = after ? (z.v / after.v - 1) * 100 : null; out.push(`${w > .85 ? 'Almost all' : w > .5 ? 'More than half' : 'Part'} of the new shares came from one deal. On ${d.d}, ${nm} bought ${d.n} and paid with ${Math.round(d.s / 1e6)} million new shares. Owners got a smaller slice, but of a bigger company.${ok(r) ? ` Since ${after.l}, the count is ${Math.abs(r) < .05 ? 'unchanged' : (r > 0 ? 'up' : 'down') + ' only ' + ab(r)}.`.replace(Math.abs(r) > 5 ? ' only' : '\u0000', '') : ''}`); } });
  if (ok(M.buy) && ok(M.sbc) && (M.buy > 0 || M.sbc > 0)) { const B = usd(M.buy), S = usd(M.sbc);
    out.push(M.buy < 1e6 ? `It bought back no shares and paid its staff ${S} in stock.` : less ? `It spent ${B} buying back its own shares and paid its staff ${S} in stock. The buybacks won.` : `It spent ${B} buying back its own shares and paid its staff ${S} in stock${dl.length || !big ? ', so the buybacks mostly just made room for the staff shares' : ', so the buybacks were not enough'}.`); }
  if (s.late) out.push(`<b>Why the line starts in ${s.late.b.l}:</b> the count jumped ${ab(s.late.g)} from ${s.late.a.l} to ${s.late.b.l}. That usually happens when a young company joins the stock market or buys another company with shares. It would make ${nm} look worse than it is, so we start after it.`);
  return { head, c: less ? '#047857' : big ? '#B45309' : '#334155', h: out.map(x => `<p>${x}</p>`).join('') };
}
const HOW = 'Counts every share, including those promised to staff. Stock splits are already corrected. Years are the average of the year; the last circle is the latest quarter. Source: company filings with the SEC.', HOW2 = 'Counts every share, including those promised to staff. Stock splits are already corrected. Source: company filings with the SEC.';
const btn = p => `<div class="sc-p" role="group" aria-label="Period">${PER.map(r => `<button type="button" data-scp="${r}" class="${r === p ? 'on' : ''}" aria-pressed="${r === p}">${r === '2Y' ? '2 Years' : r === '5Y' ? '5 Years' : '10 Years'}</button>`).join('')}</div>`;
function chart(g, SS, chips) { const xs = [...new Set(SS.flatMap(s => s.P.map(o => o.x)))].sort((a, b) => a - b), at = i => SS.map(s => s.P.find(o => o.x === xs[i])).find(Boolean);
  return window.TWLN(g, { xs, ser: SS.map(s => ({ t: esc(s.t), c: s.c, v: xs.map(x => { const o = s.P.find(o => o.x === x); return o ? (o.v / s.P[0].v - 1) * 100 : null; }) })), zero: 1, gap: 2, fmt: pct, tick: i => at(i).l.replace(/ 20/, ' ’'), aria: 'Change in share count of ' + SS.map(s => s.t).join(', '), chips: i => chips(i == null ? null : xs[i], i == null ? null : at(i).l) }); }
const seen = new WeakMap(); function redraw(el, f) { const w = el.clientWidth; f(); seen.set(el, w); if (!el.dataset.ro && window.ResizeObserver) { el.dataset.ro = 1; new ResizeObserver(() => { const n = el.clientWidth; if (n && Math.abs(n - (seen.get(el) || 0)) > 12) { seen.set(el, n); el._sc && el._sc(); } }).observe(el); } el._sc = f; }
/* ---------- 1. the stock page ---------- */
let P1 = '5Y'; const NM = { AMD: 'AMD', NVDA: 'Nvidia' }, name = t => NM[t] || t;
function panel(el, t, f) { const s = series(t, f, P1); if (!s) { el.innerHTML = ''; return; } s.c = COL[0]; const e = explain(s, name(t)), a = s.P[0], bx = (l, v, m, k) => `<div class="qh-b ${k || ''}"><span>${l}</span><b>${v}</b><small>${m}</small></div>`;
  el.innerHTML = `<div class="qh-t"><b>Share Count: Is Your Slice Growing Or Shrinking?</b></div><p class="sc-i">Think of the company as a pizza. More shares means more slices, so each one is smaller. A falling line is good for you.</p>${btn(P1)}<div class="qh-bx" style="--c:${s.c}"></div><div class="sc-g"></div><div class="sc-e"><h4 style="color:${e.c}">${e.head}</h4>${e.h}</div><p class="sc-n">${P1 === '2Y' ? HOW2 : HOW}</p>`;
  const b = el.querySelector('.qh-bx'), g = el.querySelector('.sc-g'); redraw(g, () => chart(g, [s], x => { const o = x == null ? s.P[s.P.length - 1] : s.P.find(q => q.x === x), sl = (a.v / o.v - 1) * 100, i = s.P.indexOf(o), y = i ? (o.v / s.P[i - 1].v - 1) * 100 : null;
    b.innerHTML = bx(`${a.l} To ${o.l}`, n0((o.v / a.v - 1) * 100), 'shares than at the start', 'avg') + bx(`Shares In ${o.l}`, cnt(o.v), i ? `${n0(y).toLowerCase()} ${Math.abs(y) < .05 ? 'from' : 'than'} ${s.P[i - 1].l}` : 'the start', 'now') + bx('Your Slice', Math.abs(sl) < .05 ? 'The Same' : ab(sl) + (sl > 0 ? ' Bigger' : ' Smaller'), 'if you did nothing', sl > .05 ? 'good' : sl < -.05 ? 'bad' : ''); })); }
function mount() { const m = location.hash.match(/^#\/stock\/([A-Z.-]+)/), old = document.getElementById('sc-pn'); if (!m || !ON[m[1]]) { if (old) old.remove(); return; } const t = m[1]; if (old && old.dataset.t === t) return; if (old) old.remove();
  const h = [...document.querySelectorAll('#app .card h3')].find(x => /^Valuation & Cash Flow by Quarter/i.test(x.textContent)); if (!h) return; const L = h.closest('.card').querySelectorAll('.qh-p'); if (!L.length) return;
  const el = document.createElement('div'); el.id = 'sc-pn'; el.className = 'qh-p'; el.dataset.t = t; L[L.length - 1].after(el); el.addEventListener('click', e => { const b = e.target.closest('[data-scp]'); if (!b) return; P1 = b.dataset.scp; load(t).then(f => panel(el, t, f)); });
  load(t).then(f => { if (el.isConnected) panel(el, t, f); }).catch(() => { el.innerHTML = '<p class="sc-n">The share count could not load. Try again in a minute.</p>'; }); }
/* ---------- 2. Compare Over Time ---------- */
let P2 = '5Y';
function cmp(b, L) { const run = ++cmp.n; if (!b.querySelector('.sc-c')) b.innerHTML = '<p class="ct-e">Loading…</p>'; Promise.all(L.map(load)).then(F => { if (run !== cmp.n || !b.isConnected) return;
    let S = L.map((t, i) => { const s = series(t, F[i], P2); if (s) s.c = COL[i]; return s; }).filter(Boolean); if (!S.length) { b.innerHTML = '<p class="ct-e">We have no share count for these stocks.</p>'; return; } const x0 = Math.max(...S.map(s => s.P[0].x)); S = S.map(s => cut(s, x0)).filter(s => s.P.length > 1);
    b.innerHTML = `<div class="sc-c"><h4>Share Count</h4><p class="ct-y">Who is making new shares, and who is buying them back? All lines start at 0%. A falling line is good for owners: each share becomes a bigger slice of the company.</p>${btn(P2)}<div class="ct-h"><span class="d"></span></div><div class="ct-cs" data-n="${S.length}"></div><div class="ct-g"></div>
    <table class="ct-t"><tr><th></th><th>${S[0].P[0].l}</th><th>Now</th><th>Your Slice</th></tr>${S.map(s => { const z = s.P[s.P.length - 1], sl = (s.P[0].v / z.v - 1) * 100; return `<tr><td><i style="background:${s.c}"></i>${esc(s.t)}</td><td>${cnt(s.P[0].v)}</td><td>${cnt(z.v)}</td><td class="${sl > .05 ? 'g' : sl < -.05 ? 'r' : ''}">${Math.abs(sl) < .05 ? 'The same' : ab(sl) + (sl > 0 ? ' bigger' : ' smaller')}</td></tr>`; }).join('')}</table>
    <div class="sc-x">${S.map(s => { const e = explain(s, name(s.t)); return `<div class="sc-e"><h4><i style="background:${s.c}"></i>${esc(s.t)}: <span style="color:${e.c}">${e.head}</span></h4>${e.h}</div>`; }).join('')}</div><p class="ct-n">${P2 === '2Y' ? HOW2 : HOW}</p></div>`;
    b.querySelector('.sc-p').onclick = e => { const q = e.target.closest('[data-scp]'); if (q) { P2 = q.dataset.scp; cmp(b, L); } };
    const g = b.querySelector('.ct-g'); redraw(g, () => chart(g, S, (x, l) => { const V = S.map(s => { const o = x == null ? s.P[s.P.length - 1] : s.P.find(q => q.x === x); return { s, v: o ? (o.v / s.P[0].v - 1) * 100 : null }; }), lo = Math.min(...V.map(q => q.v).filter(ok)); b.querySelector('.d').textContent = x == null ? `${S[0].P[0].l} to the latest quarter` : `${S[0].P[0].l} to ${l}`;
      b.querySelector('.ct-cs').innerHTML = V.map(({ s, v }) => { const best = ok(v) && v === lo && V.length > 1 && V.some(q => ok(q.v) && Math.abs(q.v - lo) > .05); return `<div class="ct-c${best ? ' b' : ''}" style="--c:${s.c}"><span><i></i>${esc(s.t)}</span><b class="twpc">${ok(v) ? n0(v) : '—'}</b><small>${!ok(v) ? 'No number here' : best ? 'Better for owners' : v > .05 ? 'New shares' : v < -.05 ? 'Shares bought back' : '&nbsp;'}</small></div>`; }).join(''); }));
  }).catch(e => { if (run === cmp.n) b.innerHTML = '<p class="ct-e">The share count could not load. Try again in a minute.</p>'; if (window.console) console.error('app122', e); }); }
cmp.n = 0;
window.TWSH = { ON, load, name, usd, pct, COL, on: L => L.length > 0 && L.every(t => ON[t]), draw: cmp, stop: () => { cmp.n++; }, series, explain };
setInterval(() => { try { mount(); } catch (e) { if (window.console) console.error('app122', e); } }, 500);
const css = document.createElement('style'); css.textContent = `#sc-pn{margin-top:22px;padding-top:16px;border-top:1px solid #E2E8F0}.sc-i{margin:4px 0 10px;color:#475569;font-size:15px;line-height:1.5}.sc-p{display:flex;gap:4px;width:max-content;max-width:100%;background:#EEF3FB;border-radius:12px;padding:4px;margin:0 0 10px}.sc-p button{min-height:38px;padding:0 14px;border:0;border-radius:9px;background:none;color:${NV};font:700 .9rem Inter,sans-serif;cursor:pointer}.sc-p .on{background:${NV};color:#fff}
.sc-g{margin-top:8px}.sc-e{margin:12px 0 0;padding:14px 16px;border-radius:14px;background:#F5F8FF}.sc-e h4{margin:0 0 6px!important;font:800 1.12rem/1.3 'Space Grotesk',sans-serif!important}.sc-e h4 i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:8px}.sc-e p{margin:0 0 8px;color:#334155;font-size:1rem;line-height:1.55}.sc-e p:last-child{margin:0}.sc-n{margin:10px 0 0;color:#64748B;font-size:.85rem;line-height:1.5}.sc-x{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-top:14px}.sc-x .sc-e{margin:0}
#sc-pn .qh-b{text-align:center}@media(max-width:760px){.sc-p{width:100%}.sc-p button{flex:1;padding:0 4px;font-size:.82rem}.sc-i{font-size:13px}.sc-e{padding:12px}.sc-e h4{font-size:.98rem!important}.sc-e p{font-size:.88rem}.sc-n{font-size:.76rem}#sc-pn .qh-b b{font-size:15px;line-height:1.25}#sc-pn .qh-b small{font-size:10px}}`; document.head.appendChild(css);
})();
