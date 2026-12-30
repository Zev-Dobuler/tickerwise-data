/* Tickerwise app117: "Compare With S&P 500" checkbox on every stock's Price Chart (Zev, December 30th, 2026: "on the individual stock overview where we have the graph, maybe we also have a checkbox that says S&P 500").
   Ticking it opens a second chart inside the same card: the stock and the S&P 500 (SPY) as % change from the same start day, 1M to 5Y, with a hover read-out.
   Off by default; the choice is remembered in this browser (tw-sx-spx). Data: TWX.pxSeries (daily closes, weekly before the last 2 years). Since December 30th, 2026 every stock has the full chart (app103, card .has-tch hides its other children, so .sx-box is let through); its gear also has a Compare With menu. */
(function () {
if (window.TW117) return; window.TW117 = 1;
const X = window.TWX || {}, app = document.getElementById('app'); if (!app || !X.pxSeries) return;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K = 'tw-vs-spx', get = () => { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } }, set = v => { try { localStorage.setItem(K, v ? '1' : '0'); } catch (e) {} };
const R = [['1M', 30], ['3M', 91], ['YTD', 'ytd'], ['1Y', 365], ['3Y', 1095], ['5Y', 1830]]; let RG = '1Y';
const MO = 'January February March April May June July August September October November December'.split(' '), ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const day = d => { const x = new Date(d * 864e5); return MO[x.getUTCMonth()] + ' ' + ord(x.getUTCDate()) + ', ' + x.getUTCFullYear(); };
const pc = v => (v >= 0 ? '+' : '−') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
const ser = t => (X.pxSeries(t) || []).filter(p => p && p.c > 0);
function build(t) {
  const S = ser(t), Q = ser('SPY'); if (S.length < 5 || Q.length < 5) return null;
  const last = Math.min(S[S.length - 1].d, Q[Q.length - 1].d), r = R.find(x => x[0] === RG)[1], y = new Date(last * 864e5).getUTCFullYear(), from = r === 'ytd' ? Date.UTC(y, 0, 1) / 864e5 - 1 : last - r;
  const qm = new Map(Q.map(p => [p.d, p.c])), P = S.filter(p => p.d >= from && p.d <= last && qm.has(p.d));
  if (P.length < 3) return null; const a = P[0].c, b = qm.get(P[0].d);
  return { t, P: P.map(p => ({ d: p.d, s: (p.c / a - 1) * 100, q: (qm.get(p.d) / b - 1) * 100 })), short: S[0].d > from + 7 };
}
function chart(t) {
  const D = build(t); if (!D) return '<p class="muted" style="margin:8px 0 0">Not enough price history to compare.</p>';
  const P = D.P, W = 600, H = 220, pad = 6, lo = Math.min(0, ...P.map(p => Math.min(p.s, p.q))), hi = Math.max(0, ...P.map(p => Math.max(p.s, p.q))), sp = hi - lo || 1;
  const x = i => (i / (P.length - 1)) * W, yv = v => pad + (hi - v) / sp * (H - 2 * pad), line = k => P.map((p, i) => x(i).toFixed(1) + ',' + yv(p[k]).toFixed(1)).join(' ');
  const e = P[P.length - 1], gap = e.s - e.q, cs = e.s >= 0 ? '#059669' : '#DC2626';
  const grid = [hi, (hi + lo) / 2, lo].map(v => `<div class="sx-gl" style="top:${(yv(v) / H * 100).toFixed(2)}%"><span>${pc(v)}</span></div>`).join('');
  return `<div class="sx-seg" role="group" aria-label="Time range">${R.map(o => `<button type="button" data-sxr="${o[0]}" class="${o[0] === RG ? 'on' : ''}" aria-pressed="${o[0] === RG}">${o[0]}</button>`).join('')}</div>
  <p class="sx-say"><b style="color:${cs}">${esc(t)} ${pc(e.s)}</b> vs <b>S&amp;P 500 ${pc(e.q)}</b> since ${day(P[0].d)}: ${Math.abs(gap) < .05 ? 'level with the market' : `<b style="color:${gap >= 0 ? '#059669' : '#DC2626'}">${gap >= 0 ? 'ahead' : 'behind'} by ${Math.abs(gap).toFixed(1)} points</b>`}.</p>
  <div class="sx-plot" data-sxt="${esc(t)}">${grid}<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(t)} ${pc(e.s)}, S&P 500 ${pc(e.q)}"><line x1="0" x2="${W}" y1="${yv(0)}" y2="${yv(0)}" stroke="#94A3B8" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/><polyline points="${line('q')}" fill="none" stroke="#64748B" stroke-width="2" vector-effect="non-scaling-stroke"/><polyline points="${line('s')}" fill="none" stroke="#2F6BFF" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg><i class="sx-cur"></i><div class="sx-tip"></div></div>
  <div class="sx-leg"><span><i style="background:#2F6BFF"></i>${esc(t)}</span><span><i style="background:#64748B"></i>S&amp;P 500 (SPY)</span><span class="muted">${day(P[0].d)} to ${day(e.d)}</span></div>
  <p class="sx-n">Both start at 0% on the same day, so you can see which did better. Price only, dividends not included.${D.short ? ' This stock has less history than the range, so the chart starts at its first day with us.' : ''}${RG === '3Y' || RG === '5Y' ? ' Older years use weekly closes.' : ''}</p>`;
}
function put() {
  const m = location.hash.match(/^#\/stock\/([^/?#]+)/); if (!m) return; const t = decodeURIComponent(m[1]).toUpperCase(); if (t === 'SPY') return;
  /* the visible chart card: on computers the "Price Chart + Timeline" copy (#ptl, app30), on phones the Price Chart itself (app72) */
  const cards = [document.getElementById('px-' + t + '-ptl'), document.getElementById('px-' + t)].map(e => e && e.closest('.card')).filter(c => c && c.offsetHeight > 0), card = cards[0];
  if (!card || card.querySelector(':scope>.sx-box[data-t="' + t + '"]')) return;
  app.querySelectorAll('.sx-box').forEach(x => x.remove());
  const on = get(), box = document.createElement('div'); box.className = 'sx-box'; box.dataset.t = t;
  box.innerHTML = `<label class="sx-ck"><input type="checkbox" data-sxck${on ? ' checked' : ''}> Compare With S&amp;P 500</label><div class="sx-body">${on ? chart(t) : ''}</div>`;
  card.appendChild(box);
}
app.addEventListener('change', e => { const c = e.target.closest && e.target.closest('[data-sxck]'); if (!c) return; const b = c.closest('.sx-box'); set(c.checked); b.querySelector('.sx-body').innerHTML = c.checked ? chart(b.dataset.t) : ''; });
app.addEventListener('click', e => { const r = e.target.closest && e.target.closest('[data-sxr]'); if (!r) return; RG = r.dataset.sxr; const b = r.closest('.sx-box'); b.querySelector('.sx-body').innerHTML = chart(b.dataset.t); });
const hover = e => { const pl = e.target.closest && e.target.closest('.sx-plot'); if (!pl) return; const D = build(pl.dataset.sxt); if (!D) return; const r = pl.getBoundingClientRect(), f = Math.max(0, Math.min(1, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width)), i = Math.round(f * (D.P.length - 1)), p = D.P[i], tip = pl.querySelector('.sx-tip'), cur = pl.querySelector('.sx-cur');
  cur.style.left = (f * 100) + '%'; cur.style.display = 'block'; tip.innerHTML = `<b>${day(p.d)}</b><span style="color:#93C5FD">${esc(D.t)} ${pc(p.s)}</span><span>S&amp;P 500 ${pc(p.q)}</span>`; tip.style.display = 'block'; tip.style.left = f > .6 ? 'auto' : `calc(${f * 100}% + 10px)`; tip.style.right = f > .6 ? `calc(${(1 - f) * 100}% + 10px)` : 'auto'; };
app.addEventListener('pointermove', hover); app.addEventListener('pointerleave', () => {}, true);
app.addEventListener('pointerout', e => { const pl = e.target.closest && e.target.closest('.sx-plot'); if (pl && !pl.contains(e.relatedTarget)) { pl.querySelector('.sx-tip').style.display = 'none'; pl.querySelector('.sx-cur').style.display = 'none'; } });
let tm = 0; new MutationObserver(() => { if (!tm) tm = setTimeout(() => { tm = 0; put(); }, 200); }).observe(app, { childList: true, subtree: true });
addEventListener('hashchange', () => setTimeout(put, 300)); put();
const css = document.createElement('style'); css.textContent = `.has-tch>.sx-box{display:block!important}.sx-box{margin-top:14px;padding-top:12px;border-top:1px solid #EEF2F7}.sx-ck{display:inline-flex;align-items:center;gap:8px;font:700 14px Inter,sans-serif;color:#0B1B3F;cursor:pointer;user-select:none}.sx-ck input{width:18px;height:18px;accent-color:#2F6BFF;margin:0;cursor:pointer}
.sx-seg{display:flex;flex-wrap:wrap;gap:4px;margin:12px 0 8px}.sx-seg button{min-height:34px;padding:0 12px;border:1.5px solid #D5DEEE;border-radius:9px;background:#fff;font:700 13px Inter,sans-serif;color:#334155;cursor:pointer}.sx-seg button.on{background:#2F6BFF;border-color:#2F6BFF;color:#fff}
.sx-say{margin:4px 0 10px;font-size:14.5px;line-height:1.5}.sx-plot{position:relative;height:220px;margin:0 0 0 52px;touch-action:pan-y}.sx-plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.sx-gl{position:absolute;left:0;right:0;border-top:1px solid #EEF2F7}.sx-gl span{position:absolute;right:100%;margin-right:8px;transform:translateY(-50%);font:600 12px Inter,sans-serif;color:#64748B;white-space:nowrap}
.sx-cur{display:none;position:absolute;top:0;bottom:0;width:1px;background:#94A3B8;pointer-events:none}.sx-tip{display:none;position:absolute;top:6px;z-index:3;background:#0B1B3F;color:#fff;border-radius:10px;padding:8px 10px;font:600 13px Inter,sans-serif;pointer-events:none;white-space:nowrap}.sx-tip b,.sx-tip span{display:block}
.sx-leg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 0;font:600 13px Inter,sans-serif;color:#334155}.sx-leg i{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}.sx-n{margin:8px 0 0;font-size:12.5px;line-height:1.5;color:#64748B}
@media(max-width:640px){.sx-plot{height:190px;margin-left:46px}.sx-seg button{flex:1 1 0;padding:0 4px;min-width:0}}`; document.head.appendChild(css);
})();
