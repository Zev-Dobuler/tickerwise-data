/* Tickerwise app12: Famous Investors — 30 superinvestor and hedge fund portfolios from their latest 13F filings,
   with quarter-by-quarter changes, consensus picks, treemaps and a homepage teaser. Data: SEC 13F filings via Dataroma. */
(function () {
if (window.TWFI) return;
const D = __DATA__;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { BY, esc, nz, cls } = X, PP = window.TWPP || {}, app = $('#app'); if (!app || !esc) return;
const INV = D.inv, byId = {}; INV.forEach(m => { byId[m.id] = m; });
const Q = INV[0].q, QP = (() => { const k = {}; INV.forEach(m => Object.keys(m.A).forEach(q => { k[q] = 1; })); return Object.keys(k).filter(q => q !== Q).sort((a, b) => b.slice(-4) + b[1] > a.slice(-4) + a[1] ? 1 : -1)[0]; })();
const bn = v => v >= 1e9 ? '$' + (v / 1e9).toFixed(v >= 1e11 ? 0 : 1) + 'B' : v >= 1e6 ? '$' + (v / 1e6).toFixed(0) + 'M' : '$' + Math.round(v).toLocaleString();
const pct = (v, d) => nz(v) ? (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d == null ? 1 : d) + '%' : '—';
const kind = a => !a ? '' : /^Buy/.test(a) ? 'new' : /^Add/.test(a) ? 'add' : /^Sell/.test(a) ? 'sold' : /^Reduce/.test(a) ? 'cut' : '';
const KL = { new: 'New', add: 'Added', cut: 'Trimmed', sold: 'Sold out' };
const ini = n => n.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const GR = ['#1E4FD8,#5B2FD6', '#00794A,#0369A1', '#C2410C,#B4233A', '#5B2FD6,#BE185D', '#0369A1,#0F766E', '#A16207,#C2410C'];
const mono = (m, s) => { let h = 0; for (const c of m.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `<span class="fi-mono" style="width:${s}px;height:${s}px;font-size:${Math.round(s * 0.38)}px;background:linear-gradient(135deg,${GR[h % GR.length]})">${ini(m.name)}</span>`; };
const FK = 'tw_inv_follow', rdF = () => { try { return JSON.parse(localStorage.getItem(FK) || '{}'); } catch (e) { return {}; } }, wrF = o => { try { localStorage.setItem(FK, JSON.stringify(o)); } catch (e) {} };
const stockLink = (t, nm) => BY[t] ? `<a href="#/stock/${esc(t)}"><b>${esc(t)}</b></a>` : `<b>${esc(t)}</b>`;

/* ---------- derived stats ---------- */
INV.forEach(m => { // latest quarter: every held position's change comes from the holdings list (complete); exits come from the activity list
  const a0 = m.A[Q] || [], imp = {}; a0.forEach(r => { imp[r[0]] = r; });
  m.A[Q] = m.H.filter(h => h[3]).map(h => [h[0], h[3], imp[h[0]] ? imp[h[0]][2] : null, imp[h[0]] ? imp[h[0]][3] : null]).concat(a0.filter(r => /^Sell/.test(r[1])));
  m.trunc = {}; Object.keys(m.A).forEach(q => { if (q !== Q && m.A[q].length >= 25) m.trunc[q] = 1; }); m.trunc.__noprev = 1;
});
INV.forEach(m => {
  const H = m.H; m.top10 = H.slice(0, 10).reduce((a, h) => a + (h[2] || 0), 0);
  let w = 0, s = 0; H.forEach(h => { if (h[5] && h[6] && h[2]) { w += h[2]; s += h[2] * (h[6] / h[5] - 1); } }); m.since = w ? s / w * 100 : null;
  const a = m.A[Q] || []; m.cnt = { new: 0, add: 0, cut: 0, sold: 0 }; a.forEach(r => { const k = kind(r[1]); if (k) m.cnt[k]++; }); m.moves = a.length;
  m.turn = a.reduce((x, r) => x + (r[3] || 0), 0);
});
const OWN = {}; INV.forEach(m => m.H.forEach(h => { (OWN[h[0]] = OWN[h[0]] || { t: h[0], n: h[1], who: [], w: 0 }).who.push(m); OWN[h[0]].w += h[2] || 0; }));
/* dollars moved by one change: share change x quarter-end price; a full exit uses its weight in the portfolio */
const usd = (m, r) => { const k = kind(r[1]), h = m.H.find(x => x[0] === r[0]), x = parseFloat((r[1].match(/([\d.]+)%/) || [])[1]);
  if (k === 'sold' || !h || !h[5]) return nz(r[3]) ? r[3] / 100 * m.val : 0;
  let d = 0; if (k === 'new') d = h[4]; else if (k === 'add' && x > 0) d = h[4] - h[4] / (1 + x / 100); else if (k === 'cut' && x > 0 && x < 100) d = h[4] / (1 - x / 100) - h[4]; return d * h[5]; };
const ACT = {}; INV.forEach(m => (m.A[Q] || []).forEach(r => { const k = kind(r[1]); const o = ACT[r[0]] = ACT[r[0]] || { t: r[0], buy: [], sell: [], imp: 0, bv: 0, sv: 0 }; if (k === 'new' || k === 'add') { o.buy.push([m, r]); o.imp += r[3] || 0; o.bv += usd(m, r); } else if (k) { o.sell.push([m, r]); o.imp -= r[3] || 0; o.sv += usd(m, r); } }));
Object.values(ACT).forEach(o => { o.net = o.bv - o.sv; });
const rankIn = (m, t) => m.H.findIndex(h => h[0] === t) + 1;
const nameOf = t => (OWN[t] || {}).n || ((BY[t] || {}).n) || '';

const css = document.createElement('style'); css.id = 'fi-css'; css.textContent = `
.fi-mono{flex:none;display:inline-grid;place-items:center;border-radius:50%;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35);line-height:1;font:800 16px 'Space Grotesk',sans-serif;letter-spacing:.02em;box-shadow:0 6px 16px rgba(11,27,63,.18)}
.fi-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}
.fi-c{display:flex;flex-direction:column;gap:10px;border:1.5px solid var(--line);border-radius:18px;padding:16px;background:#fff;text-decoration:none;color:inherit;transition:transform .2s,box-shadow .2s,border-color .2s;min-width:0}
.fi-c:hover{transform:translateY(-3px);box-shadow:0 16px 34px rgba(11,27,63,.12);border-color:#2F6BFF}
.fi-h{display:flex;gap:12px;align-items:center;min-width:0}.fi-h b{display:block;font:700 17px 'Space Grotesk',sans-serif}.fi-h span{font-size:12.5px;color:var(--mut)}.fi-h .fi-mono,.fi-mono{color:#fff}
.fi-hit{display:flex;justify-content:space-between;gap:8px;align-items:center;background:linear-gradient(90deg,#FFF7E0,#FFFBEF);border:1.5px solid #F5C451;border-radius:12px;padding:8px 12px;font-size:13.5px}.fi-hit b{font:800 16px 'Space Grotesk',sans-serif}
.fi-sum{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;border-radius:14px;padding:12px 16px;background:#0B1B3F;color:#E6F0FF;font-size:14px}.fi-sum a{color:#7FE3FF;font-weight:700}
.fi-st{display:inline-block;font:700 11px Inter,sans-serif;padding:3px 8px;border-radius:999px;background:#EEF4FF;color:#1E4FD8;margin-left:auto;white-space:nowrap}
.fi-st.Activist{background:#FFF1E6;color:#B45309}.fi-st.Quality{background:#E7F8EF;color:#00794A}.fi-st.Growth{background:#F2EDFF;color:#5B2FD6}.fi-st.Hedge{background:#E6F6FD;color:#0369A1}.fi-st.Foundation{background:#F1F5F9;color:#334155}.fi-st.Contrarian{background:#FDECEF;color:#B4233A}
.fi-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.fi-k div{background:#F7F9FC;border-radius:10px;padding:7px 9px;min-width:0}.fi-k span{display:block;font-size:11px;color:var(--mut);font-weight:600}.fi-k b{font:800 16px 'Space Grotesk',sans-serif}
.fi-bar{display:flex;height:10px;border-radius:6px;overflow:hidden;background:#EEF2F8}.fi-bar i{display:block;height:100%}
.fi-tk{display:flex;gap:6px;flex-wrap:wrap}.fi-tk span{font:700 12px Inter,sans-serif;padding:4px 8px;border-radius:8px;background:#F1F5F9;color:#0B1B3F}
.fi-mv{display:flex;gap:6px;flex-wrap:wrap;font-size:12px}.fi-mv span{padding:3px 8px;border-radius:999px;font-weight:700}
.fi-mv .new,.fi-b.new{background:#E7F8EF;color:#00794A}.fi-mv .add,.fi-b.add{background:#EEF4FF;color:#1E4FD8}.fi-mv .cut,.fi-b.cut{background:#FFF4E5;color:#9A5B00}.fi-mv .sold,.fi-b.sold{background:#FDECEF;color:#B4233A}
.fi-b{display:inline-block;font:700 11.5px Inter,sans-serif;padding:3px 8px;border-radius:999px;white-space:nowrap}
.fi-flt{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.fi-flt input{flex:1 1 220px;min-width:0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;font:500 14px Inter,sans-serif}
.fi-seg{display:flex;gap:6px;flex-wrap:wrap}.fi-seg button{cursor:pointer;padding:7px 12px;border-radius:999px;border:1.5px solid var(--line);background:#fff;font:600 13px Inter,sans-serif;color:#334155}.fi-seg button.on{background:#0B1B3F;color:#fff;border-color:#0B1B3F}
.fi-tb .fi-hm{}@media (max-width:600px){.fi-tb .fi-hm{display:none}.fi-tb td,.fi-tb th{padding:8px 6px}}
.fi-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}@media (max-width:980px){.fi-2{grid-template-columns:minmax(0,1fr)}}
.fi-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}@media (max-width:980px){.fi-3{grid-template-columns:minmax(0,1fr)}}
.fi-l{list-style:none;margin:0;padding:0}.fi-l li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #EEF2F8;font-size:13.5px}.fi-l li:last-child{border-bottom:0}
.fi-l .r{font:800 13px 'Space Grotesk',sans-serif;color:#94A3B8}.fi-l small{display:block;color:var(--mut);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fi-who{display:flex}.fi-who .fi-mono{margin-left:-8px;border:2px solid #fff}.fi-who .fi-mono:first-child{margin-left:0}
.fi-hero{background:linear-gradient(120deg,#071334,#0B1B3F 45%,#1E3A8A);color:#F5F8FF;padding:30px 0}.fi-hero h1{font:800 34px/1.1 'Space Grotesk',sans-serif;margin:0;color:#fff}.fi-hero p{color:#C4D3F5;margin:6px 0 0;max-width:760px}
.fi-ph{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:center}@media (max-width:760px){.fi-ph{grid-template-columns:minmax(0,1fr)}}
.fi-fb{cursor:pointer;border:0;border-radius:12px;padding:11px 16px;font:700 14px Inter,sans-serif;background:linear-gradient(90deg,#00C176,#0EA5E9);color:#fff}.fi-fb.on{background:#fff;color:#0B1B3F}
.fi-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.fi-kp>div{background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;min-width:0}.fi-kp span{display:block;font-size:12px;color:var(--mut);font-weight:600}.fi-kp b{display:block;font:800 23px 'Space Grotesk',sans-serif}.fi-kp small{font-size:11.5px;color:var(--mut)}
.fi-tm{position:relative;width:100%;height:360px;border-radius:14px;overflow:hidden;background:#0B1B3F}.fi-tm a{position:absolute;box-sizing:border-box;border:2px solid #0B1B3F;padding:6px 7px;color:#fff;text-decoration:none;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-start;transition:filter .2s;animation:fiin .6s both}.fi-tm a:hover{filter:brightness(1.15)}
.fi-tm b{font:800 14px 'Space Grotesk',sans-serif;line-height:1.1}.fi-tm span{font-size:11px;opacity:.9}@keyframes fiin{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.fi-pb{height:8px;background:#EEF2F8;border-radius:4px;overflow:hidden;min-width:60px}.fi-pb i{display:block;height:100%;background:linear-gradient(90deg,#2F6BFF,#00B86B)}
.fi-tb{width:100%;border-collapse:collapse;font-size:13.5px}.fi-tb th{font:700 11.5px Inter,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);text-align:left;padding:9px 8px;border-bottom:1.5px solid var(--line);white-space:nowrap;cursor:pointer}.fi-tb td{padding:9px 8px;border-bottom:1px solid #EEF2F8;white-space:nowrap}.fi-tb .num{text-align:right;font-variant-numeric:tabular-nums}
.fi-ch{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}@media (max-width:980px){.fi-ch{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:560px){.fi-ch{grid-template-columns:minmax(0,1fr)}}
.fi-ch>div{border:1.5px solid var(--line);border-radius:14px;padding:12px;min-width:0}.fi-ch h4{margin:0 0 6px;font:800 14px 'Space Grotesk',sans-serif;display:flex;justify-content:space-between}
.fi-ch li{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed #EEF2F8;font-size:13px}.fi-ch ul{list-style:none;margin:0;padding:0}
.fi-tape{overflow:hidden;white-space:nowrap;border-radius:12px;background:#0B1B3F;color:#E6F0FF;padding:10px 0;font-size:13px;mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.fi-tape div{display:inline-flex;gap:28px;animation:fitp 70s linear infinite;padding-left:20px}.fi-tape span b{color:#fff}@keyframes fitp{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.fi-tape div,.fi-tm a{animation:none}}
.tabs.tabs-5.fi-4{grid-template-columns:repeat(4,1fr)}@media (max-width:980px){.tabs.tabs-5.fi-4{grid-template-columns:repeat(2,1fr)}}
.fi-gauge{display:flex;height:12px;border-radius:7px;overflow:hidden;background:#EEF2F8;flex:1;min-width:120px}.fi-gauge i{display:block;height:100%}
.fi-art{background:rgba(255,255,255,.97);color:var(--ink);border-radius:20px;padding:14px;box-shadow:0 30px 60px rgba(0,0,0,.3)}.fi-art h5{margin:0 0 8px;font:800 12px Inter,sans-serif;letter-spacing:.08em;color:#64748B;display:flex;justify-content:space-between}
.fi-feed{height:250px;overflow:hidden;position:relative}.fi-feed ul{list-style:none;margin:0;padding:0;animation:fifd 40s linear infinite}.fi-feed li{display:flex;gap:10px;align-items:center;padding:7px 2px;border-bottom:1px solid #EEF2F8;font-size:13px}@keyframes fifd{from{transform:translateY(0)}to{transform:translateY(-50%)}}
`;
document.head.appendChild(css);

/* ---------- squarified treemap ---------- */
function treemap(items, W, H) {
  const out = [], tot = items.reduce((a, x) => a + x.v, 0); if (!tot) return out; let x = 0, y = 0, w = W, h = H, rest = items.map(i => Object.assign({}, i, { a: i.v / tot * W * H }));
  const worst = (row, s) => { const sum = row.reduce((a, r) => a + r.a, 0), mx = Math.max(...row.map(r => r.a)), mn = Math.min(...row.map(r => r.a)); return Math.max(s * s * mx / (sum * sum), sum * sum / (s * s * mn)); };
  while (rest.length) { const s = Math.min(w, h); let row = [rest[0]], i = 1; while (i < rest.length && worst(row.concat([rest[i]]), s) <= worst(row, s)) { row.push(rest[i]); i++; }
    const sum = row.reduce((a, r) => a + r.a, 0); if (w >= h) { const cw = sum / h; let cy = y; row.forEach(r => { const rh = r.a / cw; out.push(Object.assign(r, { x, y: cy, w: cw, h: rh })); cy += rh; }); x += cw; w -= cw; }
    else { const ch = sum / w; let cx = x; row.forEach(r => { const rw = r.a / ch; out.push(Object.assign(r, { x: cx, y, w: rw, h: ch })); cx += rw; }); y += ch; h -= ch; } rest = rest.slice(i); }
  return out;
}
const chgCol = c => !nz(c) ? '#334155' : c >= 0 ? `rgb(${Math.round(0 + 20 * (1 - Math.min(1, c / 25)))},${Math.round(120 + 70 * Math.min(1, c / 25))},${Math.round(90 + 20 * Math.min(1, c / 25))})` : `rgb(${Math.round(150 + 70 * Math.min(1, -c / 25))},${Math.round(50 - 10 * Math.min(1, -c / 25))},${Math.round(70)})`;
function tmHtml(m) { const H = m.H.filter(h => h[2] > 0), top = H.slice(0, 24), rest = H.slice(24).reduce((a, h) => a + h[2], 0), items = top.map(h => ({ t: h[0], v: h[2], c: h[5] && h[6] ? (h[6] / h[5] - 1) * 100 : null })); if (rest > 0.2) items.push({ t: 'Other', v: rest, c: null });
  return `<div class="fi-tm">${treemap(items, 100, 100).map((r, i) => `<a ${r.t === 'Other' ? '' : `href="${BY[r.t] ? '#/stock/' + esc(r.t) : '#/investors/stock/' + esc(r.t)}"`} style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;background:${chgCol(r.c)};animation-delay:${i * 30}ms" title="${esc(r.t)} · ${r.v.toFixed(1)}% of portfolio${nz(r.c) ? ' · ' + pct(r.c) + ' since ' + m.date : ''}">${r.w > 7 && r.h > 7 ? `<b>${esc(r.t)}</b><span>${r.v.toFixed(1)}%${nz(r.c) && r.h > 12 ? ' · ' + pct(r.c) : ''}</span>` : ''}</a>`).join('')}</div><p class="muted" style="font-size:12px;margin:8px 0 0">Box size = share of the portfolio. Color = price change since ${esc(m.date)} (green up, red down).</p>`; }

/* ---------- pieces ---------- */
const PAL = ['#2F6BFF', '#00B86B', '#F28C28', '#7C4DFF', '#0EA5E9', '#E04B4B', '#C9A000', '#14B8A6'];
const styleCls = s => s.split(' ')[0];
const invCard = m => `<a class="fi-c" href="#/investors/${m.id}"><div class="fi-h">${mono(m, 48)}<div style="min-width:0"><b>${esc(m.name)}</b><span>${esc(m.firm)}</span></div><span class="fi-st ${styleCls(m.style)}">${esc(m.style)}</span></div>
  <div class="fi-k"><div><span>Portfolio</span><b>${bn(m.val)}</b></div><div><span>Stocks</span><b>${m.n}</b></div><div><span>Since ${esc(m.date.slice(0, 6))}</span><b class="${cls(m.since)}">${pct(m.since)}</b></div></div>
  <div class="fi-bar">${m.H.slice(0, 6).map((h, i) => `<i style="width:${h[2]}%;background:${PAL[i]}" title="${esc(h[0])} ${h[2]}%"></i>`).join('')}</div>
  <div class="fi-tk">${m.H.slice(0, 4).map(h => `<span>${esc(h[0])} ${h[2] >= 1 ? h[2].toFixed(0) : h[2].toFixed(1)}%</span>`).join('')}</div>
  <div class="fi-mv">${['new', 'add', 'cut', 'sold'].filter(k => m.cnt[k]).map(k => `<span class="${k}">${m.cnt[k]} ${KL[k].toLowerCase()}</span>`).join('') || '<span class="muted" style="font-weight:500">No changes in ' + esc(Q) + '</span>'}</div></a>`;
const followBtn = m => { const on = !!rdF()[m.id]; return `<button type="button" class="fi-fb ${on ? 'on' : ''}" data-fi-f="${m.id}">${on ? '✓ Following' : '＋ Follow ' + esc(m.name.split(' ')[0])}</button>`; };
const wireF = () => $$('[data-fi-f]').forEach(b => b.onclick = e => { e.preventDefault(); const o = rdF(), id = b.dataset.fiF; if (o[id]) delete o[id]; else o[id] = 1; wrF(o); const m = byId[id], on = !!o[id]; b.classList.toggle('on', on); b.textContent = on ? '✓ Following' : '＋ Follow ' + m.name.split(' ')[0]; });
const note = `<p class="muted" style="font-size:12.5px;margin:0">Holdings come from each manager's 13F filing with the SEC for ${esc(Q)} (positions as of ${esc(INV[0].date)}), via Dataroma. 13F filings show U.S.-listed long stock positions only, filed up to 45 days after the quarter ends, so they can be out of date. Prices "now" as of ${esc(D.asof)}. Not investment advice.</p>`;
const tape = () => { const ev = []; INV.forEach(m => (m.A[Q] || []).filter(r => /^(Buy|Sell)/.test(r[1]) && (r[3] || 0) >= 0.5).forEach(r => ev.push([m, r]))); ev.sort((a, b) => b[1][3] - a[1][3]); const h = ev.slice(0, 30).map(([m, r]) => `<span>${mono(m, 20)} <b>${esc(m.name)}</b> <span class="${/^Buy/.test(r[1]) ? 'up' : 'dn'}">${/^Buy/.test(r[1]) ? 'bought' : 'sold out of'}</span> <b>${esc(r[0])}</b> · ${r[3].toFixed(1)}% of portfolio</span>`).join(''); return `<div class="fi-tape"><div>${h}${h}</div></div>`; };
const head = (t, sub) => `<section class="page-h"><div class="wrap"><h1>${t}</h1><p>${sub}</p></div></section>`;
const wrap = h => `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${h}</div></section>`;
const card = (t, s, inner, id) => `<div class="card"${id ? ` id="${id}"` : ''}><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
const lrow = (i, main, sub, right) => `<li><span class="r">${i}</span><div style="min-width:0">${main}<small>${sub}</small></div><div>${right}</div></li>`;
const whoStack = arr => `<span class="fi-who">${arr.slice(0, 5).map(m => mono(m, 26)).join('')}</span>`;

/* ---------- directory ---------- */
let QS = '', ST = 'All', SO = 'val';
function directory() {
  const tot = INV.reduce((a, m) => a + m.val, 0), styles = ['All'].concat([...new Set(INV.map(m => m.style))].sort());
  const owned = Object.values(OWN).filter(o => o.who.length >= 3).sort((a, b) => b.who.length - a.who.length || b.w - a.w).slice(0, 10);
  const bought = Object.values(ACT).filter(o => o.buy.length).sort((a, b) => b.buy.length - a.buy.length || b.imp - a.imp).slice(0, 10), sold = Object.values(ACT).filter(o => o.sell.length).sort((a, b) => b.sell.length - a.sell.length || a.imp - b.imp).slice(0, 10);
  const feed = []; INV.forEach(m => (m.A[Q] || []).filter(r => (r[3] || 0) >= 0.8).forEach(r => feed.push([m, r]))); feed.sort((a, b) => b[1][3] - a[1][3]); const fh = feed.slice(0, 16).map(([m, r]) => `<li>${mono(m, 30)}<div style="min-width:0;flex:1"><b>${esc(m.name)}</b><div class="muted" style="font-size:12px">${esc(r[1])} · ${esc(r[0])}</div></div><span class="fi-b ${kind(r[1])}">${r[3].toFixed(1)}%</span></li>`).join('');
  app.innerHTML = head('Famous Investors', 'See what the world\'s best-known investors and hedge funds own, and every change they made last quarter.') + wrap(`
    ${PP.mkHero ? PP.mkHero({ eb: 'Famous Investors · 13F tracker', h: 'Invest alongside <em>the legends</em>.', p: 'Warren Buffett, Bill Ackman, Seth Klarman, David Tepper and 26 more. Full portfolios, new buys, sells and the stocks they agree on, refreshed every quarter.', cta: [['Browse All 30', '#/investors#fi-all'], ['Most Bought This Quarter', '#/investors#fi-con']], st: [[INV.length, 'famous investors'], [bn(tot), 'in tracked portfolios'], [Object.keys(OWN).length, 'different stocks held']], art: `<div class="fi-art"><h5><span>⚡ Biggest moves · ${esc(Q)}</span><span class="mo-live">13F</span></h5><div class="fi-feed"><ul>${fh}${fh}</ul></div></div>` }) : ''}
    ${tape()}
    <div class="fi-flt" id="fi-all"><input id="fi-q" placeholder="Search investors, firms or stocks (e.g. Buffett, Pershing, NVDA)" value="${esc(QS)}"><div class="fi-seg">${styles.map(s => `<button type="button" data-st="${esc(s)}" class="${s === ST ? 'on' : ''}">${esc(s)}</button>`).join('')}</div></div>
    <div class="fi-seg" style="margin-top:-6px">${[['val', 'Largest portfolio'], ['since', 'Best since ' + INV[0].date.slice(0, 6)], ['moves', 'Most active'], ['top10', 'Most concentrated'], ['name', 'A–Z']].map(s => `<button type="button" data-so="${s[0]}" class="${s[0] === SO ? 'on' : ''}">${s[1]}</button>`).join('')}</div>
    <div class="fi-g" id="fi-grid"></div>
    <div id="fi-con">${card('What The Legends Agree On', esc(Q) + ' consensus across all ' + INV.length + ' portfolios', `<div class="fi-3">
      <div><b style="font-size:14px">🏛️ Most owned</b><ul class="fi-l">${owned.map((o, i) => lrow(i + 1, stockLink(o.t) + ' <span class="muted">' + esc(o.n.slice(0, 22)) + '</span>', o.who.map(m => m.name.split(' ').slice(-1)[0]).slice(0, 4).join(', ') + (o.who.length > 4 ? ' +' + (o.who.length - 4) : ''), `<b>${o.who.length}</b> <span class="muted" style="font-size:12px">owners</span>`)).join('')}</ul></div>
      <div><b style="font-size:14px">🟢 Most bought in ${esc(Q)}</b><ul class="fi-l">${bought.map((o, i) => lrow(i + 1, stockLink(o.t) + ' <span class="muted">' + esc(nameOf(o.t).slice(0, 22)) + '</span>', o.buy.map(([m, r]) => m.name.split(' ').slice(-1)[0] + (/^Buy/.test(r[1]) ? ' (new)' : '')).slice(0, 3).join(', ') + (o.buy.length > 3 ? ' +' + (o.buy.length - 3) : ''), whoStack(o.buy.map(x => x[0])))).join('')}</ul></div>
      <div><b style="font-size:14px">🔴 Most sold in ${esc(Q)}</b><ul class="fi-l">${sold.map((o, i) => lrow(i + 1, stockLink(o.t) + ' <span class="muted">' + esc(nameOf(o.t).slice(0, 22)) + '</span>', o.sell.map(([m, r]) => m.name.split(' ').slice(-1)[0] + (/^Sell/.test(r[1]) ? ' (exit)' : '')).slice(0, 3).join(', ') + (o.sell.length > 3 ? ' +' + (o.sell.length - 3) : ''), whoStack(o.sell.map(x => x[0])))).join('')}</ul></div></div>`)}</div>
    ${(() => { const nb = Object.values(ACT).filter(o => o.net > 0).sort((a, b) => b.net - a.net).slice(0, 12), ns = Object.values(ACT).filter(o => o.net < 0).sort((a, b) => a.net - b.net).slice(0, 12);
      const tb = (L, buy) => `<div class="tbl-wrap" style="max-height:none"><table class="fi-tb"><thead><tr><th>#</th><th>Stock</th><th class="num">Net</th><th class="num">Bought</th><th class="num">Sold</th><th class="fi-hm">Investors</th></tr></thead><tbody>${L.map((o, i) => `<tr><td class="muted">${i + 1}</td><td>${stockLink(o.t)} <span class="muted fi-hm">${esc(nameOf(o.t).slice(0, 18))}</span></td><td class="num"><b class="${buy ? 'up' : 'dn'}">${(buy ? '+' : '−') + bn(Math.abs(o.net))}</b></td><td class="num up">${o.bv ? bn(o.bv) : '—'}</td><td class="num dn">${o.sv ? bn(o.sv) : '—'}</td><td class="fi-hm"><span class="muted" style="font-size:12px">${o.buy.length} buying · ${o.sell.length} selling</span></td></tr>`).join('')}</tbody></table></div>`;
      return card('Net Money Flow In ' + esc(Q), 'dollars bought minus dollars sold, so each stock appears only once', `<div class="fi-2"><div><b style="font-size:14px">🟢 Biggest net buys</b>${tb(nb, 1)}</div><div><b style="font-size:14px">🔴 Biggest net sells</b>${tb(ns, 0)}</div></div><p class="muted" style="font-size:12px;margin:8px 0 0">Estimated from each filing: share change × the stock's price on ${esc(INV[0].date)}. Full exits use the position's last reported weight × portfolio value. Across all ${INV.length} famous investors.</p>`); })()}
    ${note}`);
  const grid = () => { const q = QS.trim().toLowerCase(), T = q.toUpperCase(), tk = OWN[T] || ACT[T] ? T : null, key = { val: m => m.val, since: m => nz(m.since) ? m.since : -999, moves: m => m.moves, top10: m => m.top10, name: m => 0 }[SO];
    const pos = m => m.H.find(h => h[0] === tk), mvOf = m => (m.A[Q] || []).find(r => r[0] === tk);
    let L = INV.filter(m => (ST === 'All' || m.style === ST) && (!q || (m.name + ' ' + m.firm).toLowerCase().includes(q) || (tk && (pos(m) || mvOf(m)))));
    if (tk) L.sort((a, b) => ((pos(b) || [0, 0, -1])[2]) - ((pos(a) || [0, 0, -1])[2])); else L = SO === 'name' ? L.sort((a, b) => a.name.localeCompare(b.name)) : L.sort((a, b) => key(b) - key(a));
    const hit = m => { const h = pos(m), r = mvOf(m), k = r ? kind(r[1]) : '', x = r ? parseFloat((r[1].match(/([\d.]+)%/) || [])[1]) : 0;
      const prev = !h ? null : k === 'new' ? 0 : k === 'add' && x ? h[4] / (1 + x / 100) : k === 'cut' && x && x < 100 ? h[4] / (1 - x / 100) : h[4], d = h && prev != null ? h[4] - prev : null;
      const fmtSh = v => Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e3 ? Math.round(Math.abs(v) / 1e3) + 'K' : Math.round(Math.abs(v)).toLocaleString();
      const dir = { new: ['★ New position', 'new'], add: ['▲ Added ' + (x ? x.toFixed(1) + '%' : ''), 'add'], cut: ['▼ Trimmed ' + (x ? x.toFixed(1) + '%' : ''), 'cut'], sold: ['✕ Sold out', 'sold'] }[k] || ['● Held steady', ''];
      return `<div class="fi-hit"><div style="min-width:0"><div>${esc(tk)}: <b>${h ? h[2].toFixed(2) + '%' : '0%'}</b> of portfolio${h ? ' · #' + rankIn(m, tk) + ' holding' : ''}</div><div class="muted" style="font-size:12px">${h ? h[4].toLocaleString() + ' shares' + (d ? ` · ${d > 0 ? '+' : '−'}${fmtSh(d)} in ${esc(Q)}` : ` · unchanged in ${esc(Q)}`) : 'Sold the whole position in ' + esc(Q)}</div></div><span class="fi-b ${dir[1]}" style="${dir[1] ? '' : 'background:#F1F5F9;color:#334155'}">${dir[0]}</span></div>`; };
    const a = tk ? (ACT[tk] || { net: 0, bv: 0, sv: 0 }) : null, own = tk && OWN[tk] ? OWN[tk].who.length : 0;
    $('#fi-grid').innerHTML = (tk ? `<div class="fi-sum" style="grid-column:1/-1"><span><b style="color:#fff">${esc(tk)}</b> ${esc(nameOf(tk))} · owned by <b style="color:#fff">${own}</b> of ${INV.length} famous investors${a.net ? ' · net ' + (a.net > 0 ? 'buying +' : 'selling −') + bn(Math.abs(a.net)) + ' in ' + esc(Q) : ''}</span><a href="${BY[tk] ? '#/stock/' + esc(tk) + '/famous' : '#/investors/stock/' + esc(tk)}">Full ${esc(tk)} owners page →</a></div>` : '')
      + (L.map(m => tk ? invCard(m).replace('<div class="fi-k">', hit(m) + '<div class="fi-k">') : invCard(m)).join('') || '<p class="muted">No investors match.</p>'); };
  grid(); $('#fi-q').oninput = e => { QS = e.target.value; grid(); };
  $$('[data-st]').forEach(b => b.onclick = () => { ST = b.dataset.st; $$('[data-st]').forEach(x => x.classList.toggle('on', x === b)); grid(); });
  $$('[data-so]').forEach(b => b.onclick = () => { SO = b.dataset.so; $$('[data-so]').forEach(x => x.classList.toggle('on', x === b)); grid(); });
  const hs = location.hash.split('#')[2]; if (hs) setTimeout(() => { const e = document.getElementById(hs); if (e) e.scrollIntoView({ behavior: 'smooth' }); }, 60);
  document.title = 'Famous Investors — Tickerwise';
}

/* ---------- one investor ---------- */
let HS = { k: 'pct', d: -1 };
function investor(id) {
  const m = byId[id]; if (!m) { location.hash = '#/investors'; return; }
  const aq = m.A[Q] || [], ap = m.A[QP] || [], actOf = t => (aq.find(r => r[0] === t) || [])[1] || '';
  const others = t => (OWN[t] ? OWN[t].who.filter(x => x !== m) : []);
  const sim = INV.filter(x => x !== m).map(x => ({ x, s: x.H.filter(h => m.H.some(k => k[0] === h[0])).length })).filter(o => o.s).sort((a, b) => b.s - a.s).slice(0, 4);
  const chCol = (arr, k, title) => { const L = arr.filter(r => kind(r[1]) === k).sort((a, b) => (b[3] || 0) - (a[3] || 0)); return `<div><h4><span>${title}</span><span class="fi-b ${k}">${L.length}</span></h4><ul>${L.slice(0, 14).map(r => `<li><span>${stockLink(r[0])} <span class="muted" style="font-size:12px">${esc(nameOf(r[0]).slice(0, 16))}</span></span><span class="muted">${k === 'new' || k === 'sold' ? '' : esc(r[1].replace(/^(Add|Reduce) /, '')) + ' · '}${nz(r[3]) ? r[3].toFixed(2) + '%' : ''}</span></li>`).join('') || '<li class="muted">None</li>'}</ul></div>`; };
  const changes = (arr, q) => (m.trunc[q] ? '<p class="muted" style="font-size:12.5px;margin:0 0 10px">Showing the 25 biggest changes for ' + esc(q) + '.</p>' : '') + (arr.length ? `<div class="fi-ch">${chCol(arr, 'new', '🟢 New buys')}${chCol(arr, 'add', '⬆️ Added to')}${chCol(arr, 'cut', '⬇️ Trimmed')}${chCol(arr, 'sold', '🔴 Sold out')}</div><p class="muted" style="font-size:12px;margin:8px 0 0">Percent after each stock = how much of the whole portfolio the change represents. For adds and trims, the first number is the change in shares held.</p>` : `<p class="muted" style="margin:0">No changes reported in ${esc(q)}.</p>`);
  app.innerHTML = `<section class="fi-hero"><div class="wrap"><div style="margin-bottom:12px"><a href="#/investors" style="color:#C4D3F5;font-size:14px">← Famous Investors</a></div><div class="fi-ph">${mono(m, 92)}<div style="min-width:0"><h1>${esc(m.name)}</h1><p><b style="color:#fff">${esc(m.firm)}</b> · <span class="fi-st ${styleCls(m.style)}" style="margin:0">${esc(m.style)}</span></p><p>${esc(m.bio)}</p></div><div>${followBtn(m)}<p style="font-size:12px;color:#9FB3DD;margin:8px 0 0">Get alerts when the next 13F is filed</p></div></div></div></section>` + wrap(`
    <div class="fi-kp"><div><span>Portfolio value</span><b data-count>${bn(m.val)}</b><small>as of ${esc(m.date)}</small></div><div><span>Stocks held</span><b data-count>${m.n}</b><small>U.S.-listed positions</small></div><div><span>Top 10 holdings</span><b>${m.top10.toFixed(0)}%</b><small>of the portfolio</small></div><div><span>Since ${esc(m.date)}</span><b class="${cls(m.since)}">${pct(m.since)}</b><small>holdings at today's prices</small></div><div><span>Changes in ${esc(Q)}</span><b>${m.moves}</b><small>${m.cnt.new} new · ${m.cnt.sold} sold out</small></div></div>
    ${card('Portfolio Map', 'top holdings sized by weight', tmHtml(m))}
    ${card('Changes In ' + esc(Q), 'what ' + esc(m.name.split(' ')[0]) + ' bought and sold last quarter', `<div class="fi-seg" style="margin-bottom:12px"><button type="button" class="on" data-q="0">${esc(Q)}</button>${QP && ap.length ? `<button type="button" data-q="1">${esc(QP)}</button>` : ''}</div><div id="fi-chg">${changes(aq, Q)}</div>`)}
    ${card('Holdings', m.H.length < m.n ? 'top ' + m.H.length + ' of ' + m.n + ' positions · click a column to sort' : m.n + ' positions · click a column to sort', `<div class="tbl-wrap" style="max-height:none"><table class="fi-tb"><thead><tr>${[['pct', 'Weight', 1], ['t', 'Stock'], ['act', esc(Q) + ' move'], ['sh', 'Shares', 1], ['val', 'Value', 1], ['rp', 'Price ' + esc(m.date.slice(0, 6)), 1], ['cp', 'Price now', 1], ['chg', 'Change', 1], ['own', 'Also owned by'], ['ws', 'Score', 1]].map(c => `<th data-hk="${c[0]}" class="${c[2] ? 'num' : ''}">${c[1]}</th>`).join('')}</tr></thead><tbody id="fi-hb"></tbody></table></div>`)}
    ${sim.length ? card('Investors With Similar Portfolios', 'most stocks in common', `<div class="fi-g">${sim.map(o => invCard(o.x).replace('</a>', `<div class="muted" style="font-size:12px">${o.s} stocks in common</div></a>`)).join('')}</div>`) : ''}
    ${note}`);
  const rows = m.H.map(h => ({ t: h[0], n: h[1], pct: h[2], act: actOf(h[0]), sh: h[4], val: h[4] * (h[5] || 0), rp: h[5], cp: h[6], chg: h[5] && h[6] ? (h[6] / h[5] - 1) * 100 : null, own: others(h[0]), ws: BY[h[0]] ? BY[h[0]].ws : null }));
  const body = () => { const k = HS.k, d = HS.d, v = r => k === 'own' ? r.own.length : k === 't' ? r.t : k === 'act' ? r.act : r[k];
    rows.sort((a, b) => { const x = v(a), y = v(b); if (x == null) return 1; if (y == null) return -1; return (x > y ? 1 : x < y ? -1 : 0) * d; });
    $('#fi-hb').innerHTML = rows.map(r => `<tr><td class="num"><div style="display:flex;gap:8px;align-items:center;justify-content:flex-end"><b>${r.pct.toFixed(2)}%</b><div class="fi-pb" style="width:70px"><i style="width:${Math.min(100, r.pct / rows[0].pct * 100)}%"></i></div></div></td><td>${stockLink(r.t)} <span class="muted">${esc(r.n.slice(0, 24))}</span></td><td>${r.act ? `<span class="fi-b ${kind(r.act)}">${esc(r.act)}</span>` : '<span class="muted">—</span>'}</td><td class="num">${r.sh.toLocaleString()}</td><td class="num">${bn(r.val)}</td><td class="num">${nz(r.rp) ? '$' + r.rp.toFixed(2) : '—'}</td><td class="num">${nz(r.cp) ? '$' + r.cp.toFixed(2) : '—'}</td><td class="num"><b class="${cls(r.chg)}">${pct(r.chg)}</b></td><td>${r.own.length ? `<span title="${esc(r.own.map(x => x.name).join(', '))}" style="display:inline-flex;gap:6px;align-items:center">${whoStack(r.own)}<span class="muted" style="font-size:12px">${r.own.length}</span></span>` : '<span class="muted">Only ' + esc(m.name.split(' ').slice(-1)[0]) + '</span>'}</td><td class="num">${nz(r.ws) ? `<b>${r.ws}</b>/10` : '—'}</td></tr>`).join(''); };
  body(); $$('[data-hk]').forEach(th => th.onclick = () => { HS = { k: th.dataset.hk, d: HS.k === th.dataset.hk ? -HS.d : (th.dataset.hk === 't' ? 1 : -1) }; body(); });
  $$('[data-q]').forEach(b => b.onclick = () => { $$('[data-q]').forEach(x => x.classList.toggle('on', x === b)); $('#fi-chg').innerHTML = b.dataset.q === '1' ? changes(ap, QP) : changes(aq, Q); });
  wireF(); document.title = m.name + ' Portfolio — Tickerwise'; window.scrollTo(0, 0);
}

/* ---------- one stock: which legends own it (for stocks outside our 167) ---------- */
function stockOwners(t) {
  const o = OWN[t], a = ACT[t]; app.innerHTML = head(esc(t) + ' · Famous Owners', esc(nameOf(t)) + ' · which famous investors own it, from ' + esc(Q) + ' 13F filings') + wrap(card('Owners', (o ? o.who.length : 0) + ' of ' + INV.length + ' famous investors', o ? `<div class="fi-g">${o.who.map(m => { const h = m.H.find(x => x[0] === t); return invCard(m).replace('</a>', `<div class="tq-out" style="margin:0;font-size:13px"><b>${h[2].toFixed(2)}%</b> of the portfolio · ${h[4].toLocaleString()} shares${(m.A[Q] || []).find(r => r[0] === t) ? ' · ' + esc((m.A[Q] || []).find(r => r[0] === t)[1]) : ''}</div></a>`); }).join('')}</div>` : '<p class="muted">None of the 30 tracked investors reported this stock.</p>') + (a && a.sell.some(x => /^Sell/.test(x[1][1])) ? card('Sold Out In ' + esc(Q), '', `<p style="margin:0">${a.sell.filter(x => /^Sell/.test(x[1][1])).map(x => esc(x[0].name)).join(', ')}</p>`) : '') + '<a class="btn ghost" href="#/investors">← All famous investors</a>' + note);
  document.title = t + ' Famous Owners — Tickerwise';
}

/* ---------- stock page: "Famous owners" box on stocks we cover ---------- */
function stockBox(t) {
  const host = $('#app'); if (!host || $('#fi-sb', host)) return; const o = OWN[t]; if (!o) return; const tabs = $('nav.tabs', host); if (!tabs) return;
  const a = ACT[t] || { buy: [], sell: [] }, el = document.createElement('div'); el.id = 'fi-sb'; el.className = 'card'; el.style.margin = '14px 0';
  el.innerHTML = `<div class="card-h"><h3>Famous Investors Who Own ${esc(t)}</h3><span><a href="#/stock/${esc(t)}/famous">${o.who.length} of ${INV.length} · see all →</a></span></div><div style="display:flex;gap:10px;flex-wrap:wrap">${o.who.slice(0, 12).map(m => { const h = m.H.find(x => x[0] === t), r = (m.A[Q] || []).find(x => x[0] === t); return `<a href="#/investors/${m.id}" style="display:flex;gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:6px 10px;text-decoration:none;color:inherit">${mono(m, 28)}<span style="font-size:13px"><b>${esc(m.name)}</b><br><span class="muted">${h[2].toFixed(1)}% of portfolio${r ? ' · ' + esc(r[1].split(' ')[0]) : ''}</span></span></a>`; }).join('')}</div>${a.buy.length || a.sell.length ? `<p class="muted" style="font-size:12.5px;margin:10px 0 0">${esc(Q)}: ${a.buy.length} bought or added, ${a.sell.length} trimmed or sold.</p>` : ''}`;
  tabs.after(el);
}

/* ---------- homepage teaser ---------- */
function homeTeaser() {
  if ($('#hm-inv', app)) return; const anchor = $('#hm-social', app) || $('#hm-paper', app); if (!anchor) return;
  const pick = ['brk', 'psc', 'baupost', 'am', 'tci', 'hh'].map(i => byId[i]).filter(Boolean), bought = Object.values(ACT).filter(o => o.buy.length).sort((a, b) => b.buy.length - a.buy.length || b.imp - a.imp).slice(0, 8);
  const s = document.createElement('section'); s.className = 'sec'; s.id = 'hm-inv';
  s.innerHTML = `<div class="wrap" style="display:flex;flex-direction:column;gap:16px"><div class="sec-h"><div><h2>Famous Investors</h2><p>What Buffett, Ackman, Klarman, Tepper and 26 more legends own, and what they bought and sold last quarter.</p></div><a href="#/investors" class="btn ghost">See all ${INV.length} →</a></div>${tape()}<div class="fi-g">${pick.map(invCard).join('')}</div>
    <div class="card"><div class="card-h"><h3>Most Bought By The Legends In ${esc(Q)}</h3><span>number of famous investors buying or adding</span></div><div style="display:flex;gap:8px;flex-wrap:wrap">${bought.map(o => `<a href="${BY[o.t] ? '#/stock/' + esc(o.t) : '#/investors/stock/' + esc(o.t)}" style="display:inline-flex;gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:999px;padding:5px 12px 5px 6px;text-decoration:none;color:inherit;font-size:13px">${whoStack(o.buy.map(x => x[0]))}<b>${esc(o.t)}</b><span class="muted">${o.buy.length} investors</span></a>`).join('')}</div></div></div>`;
  anchor.after(s);
}


/* ---------- stock page: Famous Investors tab ---------- */
function famousTab(t) {
  const o = OWN[t], a = ACT[t] || { buy: [], sell: [], bv: 0, sv: 0, net: 0 }, rows = o ? o.who.map(m => { const h = m.H.find(x => x[0] === t), r = (m.A[Q] || []).find(x => x[0] === t), r2 = QP ? (m.A[QP] || []).find(x => x[0] === t) : null; return { m, h, r, r2, val: h[4] * (h[5] || 0) }; }).sort((x, y) => y.h[2] - x.h[2]) : [];
  const exits = a.sell.filter(x => /^Sell/.test(x[1][1])), nb = a.buy.length, ns = a.sell.length, tot = rows.reduce((x, r) => x + r.val, 0), nm = nameOf(t);
  const mv = (r, m2, q) => !r ? `<span class="muted">${m2 && q && (m2.trunc[q] || !m2.A[q]) ? '—' : 'No change'}</span>` : `<span class="fi-b ${kind(r[1])}">${esc(/^Buy/.test(r[1]) ? 'New position' : r[1].replace(/^Reduce/, 'Trimmed').replace(/^Add/, 'Added'))}</span>`;
  return `<div class="card"><div class="card-h"><h3>Famous Investors Who Own ${esc(t)}</h3><span>${esc(Q)} 13F filings · positions as of ${esc(INV[0].date)}</span></div>
    <div class="fi-kp"><div><span>Famous owners</span><b>${rows.length}</b><small>of ${INV.length} tracked investors</small></div><div><span>Value they hold</span><b>${tot ? bn(tot) : '—'}</b><small>at ${esc(INV[0].date)} prices</small></div><div><span>Bought or added in ${esc(Q)}</span><b class="up">${nb}</b><small>${a.buy.filter(x => /^Buy/.test(x[1][1])).length} new positions</small></div><div><span>Trimmed or sold in ${esc(Q)}</span><b class="dn">${ns}</b><small>${exits.length} sold out completely</small></div><div><span>Net money flow in ${esc(Q)}</span><b class="${cls(a.net || 0)}">${a.net ? (a.net > 0 ? '+' : '−') + bn(Math.abs(a.net)) : '—'}</b><small>${a.bv ? bn(a.bv) : '$0'} bought · ${a.sv ? bn(a.sv) : '$0'} sold</small></div></div>
    ${nb + ns ? `<div style="display:flex;gap:12px;align-items:center;margin-top:14px;font-size:13px"><b class="up">${Math.round(nb / (nb + ns) * 100)}% buying</b><div class="fi-gauge"><i style="width:${nb / (nb + ns) * 100}%;background:#00B86B"></i><i style="width:${ns / (nb + ns) * 100}%;background:#E04B4B"></i></div><b class="dn">${Math.round(ns / (nb + ns) * 100)}% selling</b></div>` : ''}</div>
    ${card('Who Owns It', rows.length ? 'sorted by how big ' + esc(t) + ' is in each portfolio' : '', rows.length ? `<div class="tbl-wrap" style="max-height:none"><table class="fi-tb"><thead><tr><th>Investor</th><th>Style</th><th class="num">% of their portfolio</th><th class="num">Rank in portfolio</th><th class="num">Shares</th><th class="num">Value</th><th>${esc(Q)} change</th>${QP ? `<th>${esc(QP)} change</th>` : ''}</tr></thead><tbody>${rows.map(r => `<tr><td><a href="#/investors/${r.m.id}" style="display:flex;gap:10px;align-items:center;color:inherit">${mono(r.m, 34)}<span><b>${esc(r.m.name)}</b><br><span class="muted" style="font-size:12px">${esc(r.m.firm)}</span></span></a></td><td><span class="fi-st ${styleCls(r.m.style)}" style="margin:0">${esc(r.m.style)}</span></td><td class="num"><div style="display:flex;gap:8px;align-items:center;justify-content:flex-end"><b>${r.h[2].toFixed(2)}%</b><div class="fi-pb" style="width:70px"><i style="width:${Math.min(100, r.h[2] / rows[0].h[2] * 100)}%"></i></div></div></td><td class="num">#${rankIn(r.m, t)} of ${r.m.n}</td><td class="num">${r.h[4].toLocaleString()}</td><td class="num">${bn(r.val)}</td><td>${mv(r.r)}</td>${QP ? `<td>${mv(r.r2, r.m, QP)}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : `<p style="margin:0">None of the ${INV.length} famous investors we track reported ${esc(t)} at the end of ${esc(Q)}.</p>`)}
    ${exits.length ? card('Sold Out In ' + esc(Q), 'closed the whole position', `<div style="display:flex;gap:10px;flex-wrap:wrap">${exits.map(([m, r]) => `<a href="#/investors/${m.id}" style="display:flex;gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:6px 10px;text-decoration:none;color:inherit">${mono(m, 28)}<span style="font-size:13px"><b>${esc(m.name)}</b><br><span class="muted">was ${nz(r[3]) ? r[3].toFixed(2) + '% of portfolio' : 'a small position'}</span></span></a>`).join('')}</div>`) : ''}
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn ghost" href="#/investors">All ${INV.length} famous investors →</a><a class="btn ghost" href="#/investors#fi-con">What the legends agree on →</a></div>${note}`;
}
function stockTab(t) {
  const nav = $('nav.tabs'); if (!nav) return false; nav.classList.add('fi-4');
  if (!$('a[data-k="famous"]', nav)) { const after = $('a[data-k="institutions"]', nav), a = `<a href="#/stock/${esc(t)}/famous" class="x-tab" data-k="famous">Famous Investors</a>`; if (after) after.insertAdjacentHTML('afterend', a); else nav.insertAdjacentHTML('beforeend', a); }
  const p = location.hash.replace(/^#\/?/, '').split('#')[0].split('/'); if (p[2] === 'famous') { $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.k === 'famous')); const m = $('.main'); if (m && !$('#fi-st', m)) { m.innerHTML = `<div id="fi-st" style="display:flex;flex-direction:column;gap:18px">${famousTab(t)}</div>`; document.title = '$' + t + ' Famous Investors — Tickerwise'; } }
  return true;
}

/* ---------- nav + router ---------- */
function nav() { const n = $('#navlinks'); if (!n || $('a[data-r="investors"]', n)) return; const a = document.createElement('a'); a.href = '#/investors'; a.dataset.r = 'investors'; a.textContent = 'Investors'; const so = $('a[data-r="social"]', n); n.insertBefore(a, so || null); }
function route() {
  nav(); const p = location.hash.replace(/^#\/?/, '').split('#')[0].split('/'); $$('#navlinks a').forEach(a => { if (a.dataset.r === 'investors') a.classList.toggle('on', p[0] === 'investors'); });
  if (p[0] === 'investors') { $$('#navlinks a').forEach(a => { if (a.dataset.r !== 'investors') a.classList.remove('on'); }); try { if (p[1] === 'stock' && p[2]) stockOwners(decodeURIComponent(p[2]).toUpperCase()); else if (p[1]) investor(p[1].toLowerCase()); else directory(); } catch (e) { if (window.console) console.error(e); } return; }
  if (!p[0]) setTimeout(homeTeaser, 400); if (p[0] === 'stock' && p[1]) { const t = decodeURIComponent(p[1]).toUpperCase(); let n = 0; const go = () => { if ($('nav.tabs a.x-tab')) { stockTab(t); if (!p[2] || p[2] === 'overview') stockBox(t); if (p[2] === 'famous' && n++ < 12) setTimeout(go, 150); } else if (n++ < 40) setTimeout(go, 100); }; setTimeout(go, 120); }
}
let pend = 0; new MutationObserver(() => { if (pend) return; pend = 1; setTimeout(() => { pend = 0; nav(); const p = location.hash.replace(/^#\/?/, '').split('#')[0].split('/'); if (!p[0]) homeTeaser(); if (p[0] === 'stock' && p[1]) stockTab(decodeURIComponent(p[1]).toUpperCase()); }, 120); }).observe(app, { childList: true, subtree: true });
window.addEventListener('hashchange', () => setTimeout(route, 30)); route();
window.TWFI = { INV, OWN, ACT, Q };
})();
