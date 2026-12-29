/* Tickerwise app34 (Dec 3, 2026): My Portfolio tools, one tabbed card under the Scorecard insights.
   Portfolio Doctor — specific fixes: weak holdings → the best-scored stock in the same sector, oversized positions → trim amounts,
     missing sectors vs the S&P 500 mix → top-scored, least-correlated candidates, high beta → steadier high scorers.
   What-If — add or sell any amount of any stock and see the before/after: Tickerwise Score, concentration risk, beta,
     largest position and sector, analyst upside, sector mix.
   Rebalancer — equal weight, cap every position, match the S&P 500 sector mix, or your own % per holding, with new cash:
     a buy/sell list in dollars and shares.
   Tax-Loss Harvester — holdings below cost split long-term/short-term from the real lots, estimated tax saved at your rates,
     gains realized this year to offset, 30-day wash-sale warnings and a same-sector replacement idea. US rules; not tax advice. */
(function () {
if (window.TWP34) return; window.TWP34 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { S, BY, esc, nz } = X, TW = window.TW || {}, NX = TW.NX || {}; if (!S || !esc) return;
const GI = () => window.TWGICS;
const usd = (v, d = 0) => v == null || !isFinite(v) ? '—' : (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const cl = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
const dnum = s => Math.floor(Date.parse(s + 'T00:00:00Z') / 864e5), tday = Math.floor(Date.now() / 864e5);
const tk = t => `<a href="#/stock/${esc(t)}" style="font-weight:800;color:#0B1B3F">${esc(t)}</a>`;
const last = t => { const z = GI().ser(t); return z.length ? z[z.length - 1].c : null; };
const isFund = t => ((NX.SEA || {})[t] || [])[1] === 'ETF';
const stk = () => S.filter(s => !isFund(s.t) && nz(s.ws) && last(s.t));
let TAB = 'doc', WI = { t: '', a: 2000 }, RB = { m: 'equal', cap: 15, cash: 0, custom: {} }, TX = { st: 24, lt: 15 };

/* ---------- shared portfolio metrics on a {t: dollars} map ---------- */
function metrics(V) { const T = Object.values(V).reduce((a, b) => a + Math.max(0, b), 0); if (!T) return null; const W = Object.entries(V).filter(([, v]) => v > 0).map(([t, v]) => ({ t, w: v / T, s: BY[t] || {} }));
  const wav = f => { let w = 0, s = 0; W.forEach(x => { const v = f(x); if (v != null && isFinite(v)) { w += x.w; s += x.w * v; } }); return w ? s / w : null; };
  const sec = {}; W.forEach(x => { const k = GI().secOf(x.t); sec[k] = (sec[k] || 0) + x.w * 100; }); const ms = Object.entries(sec).sort((a, b) => b[1] - a[1])[0] || ['—', 0];
  const top = W.slice().sort((a, b) => b.w - a.w)[0], effN = 1 / W.reduce((a, x) => a + x.w * x.w, 0);
  const cc = GI().concentration(W, null);
  return { T, W, ws: wav(x => x.s.ws), beta: wav(x => x.s.beta), up: wav(x => { const A = (TW.AN || {})[x.t], p = last(x.t); return A && nz(A[0]) && p ? (A[0] / p - 1) * 100 : null; }), top, effN, sec, ms, cc: cc.score }; }
const WL = () => /^#\/watchlist/.test(location.hash), TH = 1000; /* My Watchlist (December 29th, 2026): the same check-up as if there were $1,000 in every stock */
function current() { if (WL()) { const V = {}; window.TWWLP.list().forEach(t => { if (last(t)) V[t] = TH; }); return { P: null, R: { open: [] }, V }; } const st = window.TWMPAPI.load(), P = st.list.find(x => x.id === st.cur) || st.list[0], R = window.TWMPAPI.calc(P), V = {}; R.open.forEach(h => { if (h.val > 0) V[h.t] = h.val; }); return { P, R, V }; }
function corrTo(t, W) { const r = (x) => { const z = GI().ser(x).slice(-253), o = {}; for (let i = 1; i < z.length; i++) o[z[i].d] = z[i].c / z[i - 1].c - 1; return o; };
  const a = r(t); let cs = 0, cw = 0; W.forEach(x => { const b = r(x.t), A = [], B = []; Object.keys(a).forEach(d => { if (b[d] != null) { A.push(a[d]); B.push(b[d]); } }); if (A.length < 60) return;
    const m = v => v.reduce((p, q) => p + q, 0) / v.length, ma = m(A), mb = m(B), c = m(A.map((v, i) => (v - ma) * (B[i] - mb))) / Math.sqrt(m(A.map(v => (v - ma) ** 2)) * m(B.map(v => (v - mb) ** 2))); cs += c * x.w; cw += x.w; }); return cw ? cs / cw : null; }

/* ---------- Portfolio Doctor ---------- */
function doctor() { const { V } = current(), M = metrics(V); if (!M) return '<p style="margin:0">Add holdings to get a check-up.</p>'; const held = new Set(Object.keys(V)), out = [];
  const best = (sec, f = () => true) => stk().filter(s => !held.has(s.t) && GI().secOf(s.t) === sec && f(s)).sort((a, b) => b.ws - a.ws);
  M.W.filter(x => nz(x.s.ws) && x.s.ws <= 4).forEach(x => { const b = best(GI().secOf(x.t))[0]; out.push(['🔻', `<b>${esc(x.t)}</b> scores ${x.s.ws}/10, one of the weakest in your portfolio.${b ? ` In the same sector, ${tk(b.t)} scores ${b.ws}/10.` : ''}`, b ? b.t : null, b ? Math.round(x.w * M.T) : 0]); });
  M.W.filter(x => x.w > 0.2).forEach(x => out.push(['⚖️', `<b>${esc(x.t)}</b> is ${(x.w * 100).toFixed(0)}% of your money. Trimming it to 15% means selling about <b>${usd((x.w - 0.15) * M.T)}</b>, which cuts your Concentration Risk.`, null, 0]));
  const gaps = GI().SPX.map(([k, v]) => [k, v - (M.sec[k] || 0)]).filter(x => x[1] >= 6).sort((a, b) => b[1] - a[1]).slice(0, 3);
  gaps.forEach(([k, g]) => { const c = best(k).slice(0, 6).map(s => ({ s, c: corrTo(s.t, M.W) })).sort((a, b) => (b.s.ws - (b.c || 0) * 3) - (a.s.ws - (a.c || 0) * 3)).slice(0, 2);
    if (c.length) out.push(['🧩', `You have ${(M.sec[k] || 0).toFixed(0)}% in <b>${esc(k)}</b> vs ${(g + (M.sec[k] || 0)).toFixed(0)}% in the S&amp;P 500. Highest-scored ideas that move least like what you own: ${c.map(o => `${tk(o.s.t)} (${o.s.ws}/10${o.c != null ? ', correlation ' + o.c.toFixed(2) : ''})`).join(' and ')}.`, c[0].s.t, Math.round(M.T * 0.05)]); });
  if (M.beta > 1.3) { const c = stk().filter(s => !held.has(s.t) && s.beta && s.beta < 0.9 && s.ws >= 7).sort((a, b) => b.ws - a.ws).slice(0, 3); if (c.length) out.push(['🎢', `Your beta is ${M.beta.toFixed(2)}: a 10% market drop would mean about ${(M.beta * 10).toFixed(0)}% for you. Steadier stocks that still score well: ${c.map(s => `${tk(s.t)} (beta ${s.beta.toFixed(2)}, ${s.ws}/10)`).join(', ')}.`, c[0].t, Math.round(M.T * 0.05)]); }
  if (M.W.length < 8) out.push(['🧺', `You own ${M.W.length} stock${M.W.length === 1 ? '' : 's'}. Many investors aim for 15–30 so one bad stock can't sink the portfolio.`, null, 0]);
  return (out.length ? `<div class="mp-att">${out.map(o => `<div><span>${o[0]}</span><span>${o[1]}${o[2] ? ` <button type="button" class="mp-btn g s" data-try="${esc(o[2])}" data-amt="${o[3]}" style="margin-left:6px">Try it in What-If</button>` : ''}</span></div>`).join('')}</div>` : '<p style="margin:0">✅ No problems found: healthy scores, no oversized positions, sectors close to the market mix.</p>') + '<p class="mp-note">Ideas to research, not advice. Suggestions come from the stocks Tickerwise covers, ranked by Tickerwise Score.</p>'; }

/* ---------- What-If ---------- */
function whatif() { const { V } = current(), A = metrics(V); if (!A) return '<p style="margin:0">Add holdings first.</p>'; const t = (WI.t || '').toUpperCase(), amt = +WI.a || 0, p = t ? last(t) : null;
  let body = ''; if (t && p) { const V2 = Object.assign({}, V); V2[t] = Math.max(0, (V2[t] || 0) + amt); const B = metrics(V2);
    const row = (n, a, b, f, good) => { const d = b != null && a != null ? b - a : null, g = d == null || Math.abs(d) < 1e-9 ? '' : (good === 'up' ? d > 0 : d < 0) ? 'up' : 'dn'; return `<tr><td>${n}</td><td>${f(a)}</td><td><b>${f(b)}</b></td><td class="${g}">${d == null || Math.abs(d) < 1e-9 ? '—' : (d > 0 ? '▲ ' : '▼ ') + f(Math.abs(d)).replace(/^[+−]/, '')}</td></tr>`; };
    body = `<div class="mp-tw" style="margin-top:12px"><table class="mp-t p34t" style="min-width:0"><thead><tr><th>Measure</th><th>Now</th><th>After</th><th>Change</th></tr></thead><tbody>
      ${row('Portfolio value', A.T, B.T, v => usd(v), 'up')}${row('Tickerwise Score', A.ws, B.ws, v => v == null ? '—' : v.toFixed(2) + '/10', 'up')}${row('Concentration Risk', A.cc, B.cc, v => v == null ? '—' : Math.round(v) + '/100', 'down')}
      ${row('Beta (market risk)', A.beta, B.beta, v => v == null ? '—' : v.toFixed(2), 'down')}${row('Analyst upside', A.up, B.up, v => pct(v), 'up')}${row('Largest position', A.top.w * 100, B.top.w * 100, v => v.toFixed(1) + '%', 'down')}
      ${row('Effective number of stocks', A.effN, B.effN, v => v.toFixed(1), 'up')}${row('Largest sector', A.ms[1], B.ms[1], v => v.toFixed(1) + '%', 'down')}</tbody></table></div>
      <p class="mp-note">${amt >= 0 ? 'Buying' : 'Selling'} ${usd(Math.abs(amt))} of ${esc(t)} (about ${(Math.abs(amt) / p).toFixed(2)} shares at ${usd(p, 2)}). Largest sector after: ${esc(B.ms[0])}. Nothing is saved: add it as a real trade above if you go ahead.</p>`; }
  else if (t) body = `<p class="mp-note" style="color:#B91C1C">${esc(t)} isn't a stock Tickerwise has prices for.</p>`;
  return `<p style="margin:0 0 10px;font-size:14px">Test a trade before you make it. Use a minus amount to see a sale.</p><div class="mp-f"><label>Stock<input id="wi-t" list="mp-dl" value="${esc(WI.t)}" placeholder="e.g. JPM" autocapitalize="characters"></label><label>Amount $ (minus = sell)<input id="wi-a" type="number" step="any" value="${esc(String(WI.a))}"></label><button class="mp-btn" id="wi-go" type="button">Show The Impact</button></div>${body}`; }

/* ---------- Rebalancer ---------- */
function rebal() { const { V, R } = current(), M = metrics(V); if (!M) return '<p style="margin:0">Add holdings first.</p>'; const T = M.T + (+RB.cash || 0), tg = {};
  const H = M.W.map(x => x.t); let note = '';
  if (RB.m === 'equal') H.forEach(t => tg[t] = T / H.length);
  else if (RB.m === 'cap') { const cap = (+RB.cap || 15) / 100; let w = {}; H.forEach(t => w[t] = V[t] / M.T); for (let k = 0; k < 20; k++) { let ex = 0, free = 0; H.forEach(t => { if (w[t] > cap) { ex += w[t] - cap; w[t] = cap; } }); H.forEach(t => { if (w[t] < cap) free += w[t]; }); if (ex < 1e-9 || !free) break; H.forEach(t => { if (w[t] < cap) w[t] += ex * w[t] / free; }); } H.forEach(t => tg[t] = w[t] * T); if (H.length * cap < 1) note = `With ${H.length} stocks a ${RB.cap}% cap can't add up to 100%, so some money stays in cash.`; }
  else if (RB.m === 'spx') { const SP = Object.fromEntries(GI().SPX), bySec = {}; H.forEach(t => { const k = GI().secOf(t); (bySec[k] = bySec[k] || []).push(t); }); const covered = Object.keys(bySec).filter(k => SP[k]), tot = covered.reduce((a, k) => a + SP[k], 0);
    covered.forEach(k => { const sv = bySec[k].reduce((a, t) => a + V[t], 0); bySec[k].forEach(t => tg[t] = T * SP[k] / tot * V[t] / sv); }); Object.keys(bySec).filter(k => !SP[k]).forEach(k => bySec[k].forEach(t => tg[t] = 0));
    const miss = GI().SPX.filter(([k]) => !bySec[k]).map(([k, v]) => k + ' ' + v.toFixed(0) + '%'); note = `Each sector you own is scaled to its S&amp;P 500 weight (re-spread over the sectors you hold).${miss.length ? ' Sectors you don\'t own yet: ' + esc(miss.join(', ')) + '.' : ''}${Object.keys(bySec).some(k => !SP[k]) ? ' Broad funds, gold and crypto are moved to the sectors.' : ''}`; }
  else { let s = 0; H.forEach(t => s += +(RB.custom[t] != null ? RB.custom[t] : (V[t] / M.T * 100).toFixed(1))); H.forEach(t => tg[t] = T * (+(RB.custom[t] != null ? RB.custom[t] : (V[t] / M.T * 100).toFixed(1))) / (s || 100)); if (Math.abs(s - 100) > 0.5) note = `Your targets add up to ${s.toFixed(1)}%, so they were scaled to 100%.`; }
  const rows = H.map(t => { const p = last(t), d = tg[t] - V[t]; return { t, now: V[t], tg: tg[t], d, sh: p ? d / p : null, w0: V[t] / M.T * 100, w1: tg[t] / T * 100 }; }).sort((a, b) => a.d - b.d);
  const turn = rows.reduce((a, r) => a + Math.abs(r.d), 0) / 2;
  return `<div class="mp-bar" style="margin-bottom:10px"><span class="mp-seg" id="rb-m">${[['equal', 'Equal Weight'], ['cap', 'Cap Each At'], ['spx', 'S&amp;P 500 Sector Mix'], ['custom', 'My Own Targets']].map(([k, n]) => `<button type="button" class="b${RB.m === k ? ' on' : ''}" data-v="${k}" style="padding:7px 10px;font-size:12.5px">${n}</button>`).join('')}</span>
    ${RB.m === 'cap' ? `<label style="font:600 12.5px Inter">Cap % <input id="rb-cap" type="number" min="1" max="100" value="${RB.cap}" style="width:70px;padding:7px;border:1.5px solid #E2E8F0;border-radius:9px"></label>` : ''}<label style="font:600 12.5px Inter">New cash to add $ <input id="rb-cash" type="number" min="0" value="${RB.cash || ''}" placeholder="0" style="width:110px;padding:7px;border:1.5px solid #E2E8F0;border-radius:9px"></label></div>
    <div class="mp-tw"><table class="mp-t p34t" style="min-width:0"><thead><tr><th>Stock</th><th>Now</th><th>Target</th>${RB.m === 'custom' ? '<th>Target %</th>' : ''}<th>Trade</th><th>Shares</th></tr></thead><tbody>${rows.map(r => `<tr><td>${tk(r.t)}</td><td>${r.w0.toFixed(1)}%<br><small>${usd(r.now)}</small></td><td>${r.w1.toFixed(1)}%<br><small>${usd(r.tg)}</small></td>${RB.m === 'custom' ? `<td><input data-ct="${esc(r.t)}" type="number" step="any" value="${RB.custom[r.t] != null ? RB.custom[r.t] : r.w0.toFixed(1)}" style="width:64px;padding:5px;border:1.5px solid #E2E8F0;border-radius:8px"></td>` : ''}<td class="${cl(r.d)}"><b>${Math.abs(r.d) < 1 ? 'Hold' : (r.d > 0 ? 'Buy ' : 'Sell ') + usd(Math.abs(r.d))}</b></td><td>${r.sh == null || Math.abs(r.d) < 1 ? '—' : Math.abs(r.sh).toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
    <p class="mp-note">${note ? note + ' ' : ''}Total to trade: ${usd(turn)}. Selling can create taxable gains; check the Tax-Loss Harvester tab first. Nothing is traded or saved.</p>`; }

/* ---------- Tax-Loss Harvester ---------- */
function harvest() { const { P, R } = current(); if (!R.open.length) return '<p style="margin:0">Add holdings first.</p>';
  const y0 = new Date().getUTCFullYear() + '-01-01', before = window.TWMPAPI.calc(Object.assign({}, P, { tx: P.tx.filter(x => x.k === 'b' || x.d < y0) })), all = R;
  const ytd = { st: all.realST - before.realST, lt: all.realLT - before.realLT }, held = new Set(R.open.map(h => h.t));
  const L = R.open.map(h => { if (h.px == null) return null; let st = 0, lt = 0; h.lots.forEach(l => { const g = l.q * (h.px - l.c); if (g < 0) { if (tday - dnum(l.d) > 365) lt += g; else st += g; } }); if (st >= 0 && lt >= 0) return null;
    const wash = P.tx.filter(x => x.t === h.t && x.k === 'b' && tday - dnum(x.d) <= 30).length, sec = GI().secOf(h.t), sub = stk().filter(s => !held.has(s.t) && s.t !== h.t && GI().secOf(s.t) === sec).sort((a, b) => b.ws - a.ws)[0];
    return { h, st, lt, save: -st * TX.st / 100 - lt * TX.lt / 100, wash, sub }; }).filter(Boolean).sort((a, b) => b.save - a.save);
  const tot = L.reduce((a, x) => a + x.save, 0), loss = L.reduce((a, x) => a + x.st + x.lt, 0);
  return `<div class="mp-f" style="margin-bottom:10px"><label>Your short-term tax rate %<input id="tx-st" type="number" min="0" max="60" value="${TX.st}"></label><label>Your long-term tax rate %<input id="tx-lt" type="number" min="0" max="40" value="${TX.lt}"></label></div>
    <div class="mp-k">${'<div><span>Losses You Could Harvest</span><b class="dn">' + usd(loss) + '</b><small>' + L.length + ' holding' + (L.length === 1 ? '' : 's') + ' below cost</small></div>'}${'<div><span>Estimated Tax Saved</span><b class="up">' + usd(tot) + '</b><small>at your rates, if used against gains</small></div>'}${'<div><span>Gains Realized This Year</span><b class="' + cl(ytd.st + ytd.lt) + '">' + usd(ytd.st + ytd.lt) + '</b><small>short-term ' + usd(ytd.st) + ' · long-term ' + usd(ytd.lt) + '</small></div>'}</div>
    ${L.length ? `<div class="mp-tw" style="margin-top:12px"><table class="mp-t p34t" style="min-width:0"><thead><tr><th>Stock</th><th>Short-Term Loss</th><th>Long-Term Loss</th><th>Tax Saved</th><th>Watch Out</th><th>Similar Stock To Hold Instead</th></tr></thead><tbody>${L.map(x => `<tr><td>${tk(x.h.t)}</td><td class="dn">${x.st < 0 ? usd(x.st) : '—'}</td><td class="dn">${x.lt < 0 ? usd(x.lt) : '—'}</td><td class="up"><b>${usd(x.save)}</b></td><td>${x.wash ? '<span style="color:#B91C1C;font-weight:700">⚠️ Bought in the last 30 days: wash-sale risk</span>' : 'Don\'t buy it back for 31 days'}</td><td>${x.sub ? `${tk(x.sub.t)} <small>${x.sub.ws}/10, same sector</small>` : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<p style="margin:12px 0 0">✅ None of your holdings are below what you paid, so there are no losses to harvest.</p>'}
    <p class="mp-note">How it works: selling a stock below what you paid creates a loss that can offset gains (and up to $3,000 a year of income in the US). If you buy the same stock back within 30 days before or after, the loss is disallowed (the wash-sale rule), which is why a similar, not identical, stock is suggested. Estimates only, US rules; not tax advice. Talk to a tax professional.</p>`; }

/* ---------- card + wiring ---------- */
const css = document.createElement('style'); css.textContent = `#p34 .mp-seg{flex-wrap:wrap;max-width:100%}#p34 .mp-bar label{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
@media(max-width:640px){#p34 .p34t td,#p34 .p34t th{white-space:normal;padding:7px 4px;font-size:12px}#p34 .p34t small{display:block}#p34 .p34t input{width:52px!important}#p34 .mp-seg button{padding:7px 8px!important;font-size:12px!important}}`; document.head.appendChild(css);
const TABS = [['doc', '🩺 Portfolio Doctor', doctor], ['wi', '🧪 What-If', whatif], ['rb', '⚖️ Rebalancer', rebal], ['tx', '🧾 Tax-Loss Harvester', harvest]];
function draw() { const box = $('#p34'); if (!box) return; const wl = WL(), bp = !wl && !/^#\/myportfolio/.test(location.hash), TB = wl ? TABS.slice(0, 2) : bp ? TABS.slice(0, 3) : TABS, T = TB.find(x => x[0] === TAB) || TB[0];
  let inner; try { inner = T[2](); } catch (e) { inner = '<p>Something went wrong here.</p>'; if (window.console) console.error(e); }
  if (wl) inner = [['in your portfolio', 'on your list'], ['of your money', 'of your list'], ['You own ', 'You follow '], ['what you own', 'what you follow'], ['sink the portfolio', 'do too much damage'], ['Portfolio value', 'Pretend value'], ['add it as a real trade above if you go ahead', 'it only shows what the stock would change'], ['Add holdings to get a check-up.', 'Add stocks to get a check-up.']].reduce((s, x) => s.split(x[0]).join(x[1]), inner);
  if (bp) { inner = [['Selling can create taxable gains; check the Tax-Loss Harvester tab first. ', ''], ['add it as a real trade above if you go ahead', 'it only shows what the change would do']].reduce((s, x) => s.split(x[0]).join(x[1]), inner); if (!$('#mp-dl')) { const l = document.createElement('datalist'); l.id = 'mp-dl'; l.innerHTML = S.map(s => `<option value="${esc(s.t)}">${esc(s.n || '')}</option>`).join(''); box.parentElement.append(l); } }
  box.innerHTML = `<div class="card"><div class="card-h"><h3>${wl ? 'Watchlist' : 'Portfolio'} Tools</h3><span>${wl ? 'as if you had $1,000 in every stock on your list' : bp ? 'check-ups and what-ifs, nothing here changes it' : 'check-ups and what-ifs on your real holdings'}</span></div><div class="mp-bar" style="margin-bottom:12px"><span class="mp-seg" id="p34-t" style="flex-wrap:wrap">${TB.map(([k, n]) => `<button type="button" class="b${T[0] === k ? ' on' : ''}" data-v="${k}" style="padding:8px 12px;font-size:13px">${wl ? n.replace('Portfolio', 'Watchlist') : n}</button>`).join('')}</span></div>${inner}</div>`;
  $$('#p34-t [data-v]').forEach(b => b.onclick = () => { TAB = b.dataset.v; draw(); });
  $$('[data-try]', box).forEach(b => b.onclick = () => { WI = { t: b.dataset.try, a: +b.dataset.amt || 1000 }; TAB = 'wi'; draw(); });
  const go = $('#wi-go'); if (go) { const run = () => { WI = { t: $('#wi-t').value.trim().toUpperCase(), a: +$('#wi-a').value || 0 }; draw(); }; go.onclick = run; $('#wi-a').addEventListener('keydown', e => { if (e.key === 'Enter') run(); }); }
  $$('#rb-m [data-v]').forEach(b => b.onclick = () => { RB.m = b.dataset.v; draw(); });
  const cap = $('#rb-cap'); if (cap) cap.onchange = () => { RB.cap = +cap.value || 15; draw(); }; const cash = $('#rb-cash'); if (cash) cash.onchange = () => { RB.cash = +cash.value || 0; draw(); };
  $$('[data-ct]', box).forEach(i => i.onchange = () => { RB.custom[i.dataset.ct] = +i.value || 0; draw(); });
  const ts = $('#tx-st'), tl = $('#tx-lt'); if (ts) { ts.onchange = () => { TX.st = +ts.value || 0; draw(); }; tl.onchange = () => { TX.lt = +tl.value || 0; draw(); }; } }
function mount() { if (!GI() || !window.TWMPAPI) return; $$('#p34').forEach(e => e.remove()); const anchor = $('#mp-hold'); if (!anchor) return; const d = document.createElement('div'); d.id = 'p34'; anchor.after(d); draw(); }
window.TWP34W = w => { if (!GI() || !window.TWWLP) return; $$('#p34').forEach(e => e.remove()); const d = document.createElement('div'); d.id = 'p34'; w.append(d); if (!$('#mp-dl')) { const l = document.createElement('datalist'); l.id = 'mp-dl'; l.innerHTML = S.map(s => `<option value="${esc(s.t)}">${esc(s.n || '')}</option>`).join(''); w.append(l); } draw(); };
const prev = window.__mpAfter; window.__mpAfter = (st, P, R) => { if (prev) prev(st, P, R); try { mount(); } catch (e) { if (window.console) console.error('Portfolio tools', e); } };
if (/^#\/myportfolio/.test(location.hash) && window.TWMPAPI && window.TWMPAPI.page) window.TWMPAPI.page();
})();
