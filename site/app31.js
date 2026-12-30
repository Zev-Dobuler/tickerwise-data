/* Tickerwise app31 (Dec 3, 2026): My Portfolio (#/myportfolio) — a visitor's real holdings, next to the Watchlist.
   Trades (buys and sells with date, shares, price, fees; several buys per stock), FIFO lots, realized and unrealized gains,
   long-term vs short-term, day change, Tickerwise overlay (score, analyst upside, next earnings), Needs Attention,
   portfolio vs the S&P 500 (same buys and sells), sector and theme allocation, paste import (Schwab, Fidelity, Robinhood),
   manual dividends (no dividend feed yet), private by default, and one-click Portfolio Check (X-Ray, Risk Scan).
   Storage: localStorage 'tw_port' = {cur, list:[{id, name, tx:[{id,t,k:'b'|'s',d,q,p,f}], div:[{id,t,d,a}]}]};
   members sync it through app14 (MemberSync, newest change wins). Limits: 3 stocks without an account, 100 free, unlimited
   and several portfolios on Pro/Premium. (#/portfolio is the owner's encrypted view in app3; this page is separate.) */
(function () {
if (window.TWMP) return; window.TWMP = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { S, BY, esc, nz } = X, TW = window.TW || {}, app = $('#app'); if (!app || !S || !esc) return;
const K = 'tw_port', jget = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dnum = s => Math.floor(Date.parse(s + 'T00:00:00Z') / 864e5), dstr = n => new Date(n * 864e5).toISOString().slice(0, 10);
const PX = {}, ser = t => PX[t] || (PX[t] = (X.pxSeries ? X.pxSeries(t) || [] : []).filter(p => nz(p.c) && p.c > 0));
const last = t => { const z = ser(t); return z[z.length - 1] || null; }, prev = t => { const z = ser(t); return z[z.length - 2] || null; };
const closeOn = (t, d) => { const z = ser(t); let lo = 0, hi = z.length - 1, r = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (z[m].d <= d) { r = z[m]; lo = m + 1; } else hi = m - 1; } return r; };
const usd = (v, d = 2) => v == null || !isFinite(v) ? '—' : (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const usd0 = v => usd(v, Math.abs(v) >= 1000 ? 0 : 2);
const pct = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const cl = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
const fmtD = s => { if (!s) return '—'; const d = new Date(s + 'T00:00:00Z'); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
const erF = s => window.erFmt ? window.erFmt(s) : s;
const member = () => !!(window.TWA && window.TWA.member && window.TWA.member());
const paid = () => !!(window.TWA && window.TWA.paid && window.TWA.paid());
const LIM = () => { const L = (window.TWA && window.TWA.limits) || { guest: 3, free: 100 }; return paid() ? Infinity : member() ? L.free : L.guest; };
const pop = (kind, lim) => { if (window.TWA && window.TWA.limitPop) window.TWA.limitPop(kind, lim); else alert('Create a free account to add more.'); };

/* ---------- data ---------- */
/* My Built Portfolios (Zev, December 29th, 2026: "exactly like my portfolio, the same views"): app104 puts the saved portfolio in window.TWBP as a locked portfolio (lock, cash, top, end, extra, wire). It is only used while its page is open, is never saved, and never mixes with tw_port. */
const BP = () => window.TWBP && /^#\/build-my-portfolio\/saved/.test(location.hash) ? window.TWBP : null;
window.TWPFON = () => /^#\/myportfolio/.test(location.hash) || !!BP();
function load() { const bp = BP(); if (bp) return { cur: bp.id, list: [bp] }; let st = jget(K, null); if (!st || !Array.isArray(st.list) || !st.list.length) st = { cur: 'p1', list: [{ id: 'p1', name: 'My Portfolio', tx: [], div: [] }] };
  st.list.forEach(P => { P.tx = P.tx || []; P.div = P.div || []; }); if (!st.list.find(P => P.id === st.cur)) st.cur = st.list[0].id; return st; }
const save = st => { if (!st.list.some(P => P.lock)) jset(K, st); };
const cur = st => st.list.find(P => P.id === st.cur) || st.list[0];
const allTickers = st => [...new Set(st.list.flatMap(P => P.tx.filter(x => x.k === 'b').map(x => x.t)))];

/* FIFO engine: lots, realized (LT/ST), open position per ticker */
function calc(P) {
  const by = {}, tx = P.tx.slice().sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.k === 'b' ? -1 : 1));
  const td = dnum(today());
  tx.forEach(x => { const h = by[x.t] || (by[x.t] = { t: x.t, lots: [], real: 0, realLT: 0, realST: 0, sold: 0, warn: '' });
    if (x.k === 'b') h.lots.push({ d: x.d, q: +x.q, c: (+x.q * +x.p + (+x.f || 0)) / +x.q });
    else { let q = +x.q; const pps = +x.p - (+x.f || 0) / +x.q; while (q > 1e-9 && h.lots.length) { const L = h.lots[0], u = Math.min(q, L.q), g = u * (pps - L.c);
        h.real += g; if (dnum(x.d) - dnum(L.d) > 365) h.realLT += g; else h.realST += g; L.q -= u; q -= u; h.sold += u; if (L.q <= 1e-9) h.lots.shift(); }
      if (q > 1e-9) h.warn = 'Sold more shares than were bought (' + (+q.toFixed(4)) + ' extra); check the trades.'; } });
  const H = Object.values(by).map(h => { const q = h.lots.reduce((a, L) => a + L.q, 0), cost = h.lots.reduce((a, L) => a + L.q * L.c, 0), l = last(h.t), p = prev(h.t), s = BY[h.t];
    const px = l ? l.c : null, val = px != null ? q * px : null, ltQ = h.lots.filter(L => td - dnum(L.d) > 365).reduce((a, L) => a + L.q, 0);
    const unLT = px != null ? h.lots.filter(L => td - dnum(L.d) > 365).reduce((a, L) => a + L.q * (px - L.c), 0) : null;
    return Object.assign(h, { q, cost, avg: q ? cost / q : null, px, val, s, day: l && p && q ? q * (l.c - p.c) : null, dayP: l && p ? (l.c / p.c - 1) * 100 : null,
      un: val != null ? val - cost : null, unP: val != null && cost ? (val / cost - 1) * 100 : null, ltQ, unLT, unST: px != null ? (val - cost) - unLT : null,
      first: h.lots.length ? h.lots[0].d : null }); });
  const cash = P.cash || 0, open = H.filter(h => h.q > 1e-9), tot = open.reduce((a, h) => a + (h.val || 0), cash);
  if (P.lock) open.forEach(h => { const l = last(h.t); if (l && h.first && dnum(h.first) >= l.d) h.day = 0; }); /* bought at that close, so that day's move isn't yours */
  open.forEach(h => { h.w = tot && h.val != null ? h.val / tot * 100 : null; });
  const divT = P.div.reduce((a, d) => a + (+d.a || 0), 0) + (window.TWDV ? window.TWDV(P).auto : 0) /* app105 */, real = H.reduce((a, h) => a + h.real, 0);
  return { H, open: open.sort((a, b) => (b.val || 0) - (a.val || 0)), closed: H.filter(h => h.q <= 1e-9), tot, cash, cost: open.reduce((a, h) => a + h.cost, cash),
    day: open.reduce((a, h) => a + (h.day || 0), 0), real, realLT: H.reduce((a, h) => a + h.realLT, 0), realST: H.reduce((a, h) => a + h.realST, 0), divT };
}
const sharesOn = (P, t, d, skipId) => P.tx.filter(x => x.t === t && x.d <= d && x.id !== skipId).reduce((a, x) => a + (x.k === 'b' ? +x.q : -x.q), 0);

/* ---------- styles ---------- */
const css = document.createElement('style'); css.textContent = `
.mp-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.mp-k>div{background:#fff;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:12px 14px;min-width:0}
@media(min-width:981px){.mp-k.mp-k7{grid-template-columns:repeat(7,minmax(0,1fr))}}@media(min-width:981px) and (max-width:1199px){.mp-k.mp-k7>div{padding:11px 10px}.mp-k.mp-k7 b{font-size:17px}}@media(max-width:760px){.mp-k.mp-k7>div:last-child:nth-child(odd){grid-column:1/-1}}
.mp-k span{display:block;font-size:12px;color:#64748B;font-weight:600}.mp-k b{display:block;font:800 21px 'Space Grotesk',sans-serif;margin-top:2px;overflow-wrap:anywhere}.mp-k small{display:block;font-size:12px;color:#64748B;margin-top:2px}
.mp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.mp-bar select,.mp-f input,.mp-f select,.mp-ta{font:500 14px Inter,sans-serif;padding:9px 11px;border:1.5px solid var(--line,#E2E8F0);border-radius:10px;background:#fff;min-width:0}
.mp-btn{cursor:pointer;border:0;border-radius:10px;padding:10px 14px;font:700 14px Inter,sans-serif;background:linear-gradient(90deg,#00C176,#0EA5E9);color:#fff;white-space:nowrap}.mp-btn.g{background:#fff;color:#0B1B3F;border:1.5px solid var(--line,#E2E8F0)}.mp-btn.s{padding:6px 10px;font-size:12.5px}
.mp-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;align-items:end}.mp-f label{display:flex;flex-direction:column;gap:4px;font:600 12.5px Inter,sans-serif;color:#475569;min-width:0}
.mp-seg{display:inline-flex;border:1.5px solid var(--line,#E2E8F0);border-radius:10px;overflow:hidden}.mp-seg button{border:0;background:#fff;padding:9px 14px;font:700 14px Inter,sans-serif;cursor:pointer}.mp-seg button.on.b{background:#DCFCE7;color:#047857}.mp-seg button.on.s{background:#FEE2E2;color:#B91C1C}
.mp-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;background:#fff}
.mp-t{border-collapse:collapse;width:100%;font:500 13.5px Inter,sans-serif;min-width:980px}.mp-t th{position:sticky;top:0;background:#F8FAFC;font:700 12px Inter,sans-serif;color:#475569;padding:9px 10px;text-align:center;border-bottom:1.5px solid var(--line,#E2E8F0);cursor:pointer;white-space:nowrap}
.mp-t td{padding:9px 10px;text-align:center;vertical-align:middle;border-bottom:1px solid #EEF2F7;white-space:nowrap}.mp-t td:first-child,.mp-t th:first-child{text-align:left}.mp-t tr:hover td{background:#FAFCFF}
.mp-t .up{color:#047857;font-weight:700}.mp-t .dn{color:#B91C1C;font-weight:700}.mp-t a{font-weight:800;color:#0B1B3F;text-decoration:none}.mp-t small{color:#94A3B8;font-weight:500}
.mp-er{background:#FFE45C;border-radius:6px;padding:2px 6px;font-weight:700}.mp-sc{display:inline-block;min-width:38px;border-radius:999px;padding:2px 8px;font-weight:800}
.mp-att{display:flex;flex-direction:column;gap:8px}.mp-att>div{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:#F8FAFC;font-size:14px;line-height:1.5}
.mp-al{display:flex;flex-direction:column;gap:8px}.mp-al>div{display:grid;grid-template-columns:minmax(90px,170px) 1fr 58px;gap:10px;align-items:center;font-size:13.5px}.mp-al i{display:block;height:12px;border-radius:6px;background:linear-gradient(90deg,#2F6FDE,#0EA5E9)}.mp-al em{font-style:normal;font-weight:700;text-align:right}
.mp-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:18px}
.mp-note{font-size:12.5px;color:#64748B;line-height:1.55;margin:8px 0 0}.mp-priv{display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:12px;background:#F0FDF4;border:1.5px solid #BBF7D0;font-size:13.5px;color:#14532D}
.mp-tx td:last-child{white-space:nowrap}.mp-x{border:0;background:none;color:#94A3B8;cursor:pointer;font-size:15px}
.mp-ch{width:100%;height:auto;display:block}.mp-lg{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;margin-top:6px}.mp-lg i{display:inline-block;width:14px;height:3px;border-radius:2px;vertical-align:middle;margin-right:6px}
.mp-empty{text-align:center;padding:26px 10px}.mp-empty b{display:block;font:800 22px 'Space Grotesk',sans-serif;margin-bottom:6px}
.mp-hc{display:none}

/* Distance From High */
.df-hd{margin:2px 0 10px;font-size:13px;color:#475569}.df-hd b{color:#0B1B3F}.df-r{display:grid;grid-template-columns:74px minmax(0,1fr) 92px;gap:10px;align-items:center;padding:5px 0}
.df-l{font:700 13px Inter,sans-serif;white-space:nowrap}.df-l i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px}.df-b{position:relative;height:28px;background:#F5F7FB;border-radius:7px}.df-b>i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;opacity:.9}
.df-b>u{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-1px;background:#0B1B3F;border-radius:2px;z-index:1}.df-t{position:relative;z-index:2;display:block;padding:0 8px;line-height:28px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 11.5px Inter,sans-serif}
.df-t a{color:#0B1B3F;text-decoration:none;background:rgba(255,255,255,.9);border-radius:5px;padding:2px 5px;margin-right:2px}.df-v{text-align:right;font:800 13.5px Inter,sans-serif}.df-v small{display:block;font:600 10.5px Inter,sans-serif;color:#64748B}
.df-h{border-bottom:1px solid #E3E8F3;padding-bottom:6px}.df-h>*{font:700 11.5px Inter,sans-serif!important;color:#64748B}.df-cost .df-r{grid-template-columns:118px minmax(0,1fr) 92px}.df-4 .df-r{grid-template-columns:74px minmax(0,1fr) 34px 92px}.df-4.df-cost .df-r{grid-template-columns:118px minmax(0,1fr) 34px 92px}.df-n{text-align:right;font:800 13.5px Inter,sans-serif}.df-ft{margin:8px 0 0;font-size:11.5px;color:#94A3B8}.df-ft u{display:inline-block;width:3px;height:11px;background:#0B1B3F;vertical-align:-1px;margin-right:4px}
@media(max-width:640px){.df-r{grid-template-columns:70px minmax(0,1fr) 66px;gap:6px}.df-l i{display:none}.df-h .df-l,.df-h>span{white-space:normal;line-height:1.2}.df-t{padding:0 4px}.df-t a{padding:1px 3px}.df-cost .df-r{grid-template-columns:84px minmax(0,1fr) 66px}#mp-dfh .mv-tl{width:100%}#mp-dfh .mv-tl .mv-tabs{flex-wrap:nowrap;width:100%}#mp-dfh .mv-tl .mv-tabs button{flex:1 1 auto;font-size:11px;padding:6px 5px}.df-4 .df-r{grid-template-columns:62px minmax(0,1fr) 22px 88px;gap:5px}.df-4.df-cost .df-r{grid-template-columns:72px minmax(0,1fr) 22px 88px;gap:5px}#mp-dfh .mv-tabs{flex-wrap:wrap;max-width:100%}#mp-dfh .mv-tabs button{white-space:nowrap;padding:5px 9px}#mp-dfh .df-v,#mp-dfh .df-n{white-space:nowrap}.df-cost .df-l{white-space:normal;line-height:1.15}}
/* market strip */
.mc{display:flex;background:#fff;border:1px solid var(--line,#E3E8F3);border-radius:16px;box-shadow:0 1px 2px rgba(11,27,63,.04),0 8px 24px rgba(11,27,63,.06);overflow-x:auto;scrollbar-width:none}.mc::-webkit-scrollbar{display:none}
.mc-i{flex:1 0 128px;min-width:0;position:relative;display:flex;flex-direction:column;padding:12px 13px 8px;border-right:1px solid #EEF2F7;text-decoration:none;color:#0B1B3F}.mc-i:last-child{border-right:0}.mc-i:hover{background:#FAFBFE}
.mc-i::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--ac)}
.mc-n{font:600 11.5px Inter,sans-serif;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mc-p{font:700 16.5px 'Space Grotesk',Inter,sans-serif;margin-top:3px;letter-spacing:-.01em;white-space:nowrap}
.mc-r{display:flex;align-items:center;gap:6px;margin-top:4px;white-space:nowrap}.mc-pill{font:800 11px Inter,sans-serif;color:#fff!important;border-radius:999px;padding:2px 7px}.mc-ch{font:700 11.5px Inter,sans-serif}
.mc-sp{display:block;width:calc(100% + 8px);height:34px;margin:6px -4px 0}
@media(max-width:640px){.mc-i{flex:1 1 0;padding:11px 9px 7px}.mc-p{font-size:14.5px}.mc-ch{display:none}.mc-sp{height:30px}}

.ma{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}.ma::-webkit-scrollbar{display:none}
.ma-i{flex:1 0 118px;min-width:0;border-radius:12px;padding:10px 11px 8px;text-decoration:none;display:flex;flex-direction:column}.ma-i:hover{filter:brightness(.97)}
.ma-n{font:700 12px Inter,sans-serif;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ma-p{font:700 16px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F;margin:2px 0;white-space:nowrap}
.ma-c{font:800 13px Inter,sans-serif;white-space:nowrap}.ma-c small{font-weight:600;font-size:11.5px;opacity:.8}.ma-sp{display:block;width:calc(100% + 4px);height:30px;margin:6px -2px 0}
@media(max-width:640px){.ma{gap:6px}.ma-i{flex:1 1 0;padding:9px 9px 7px}.ma-p{font-size:14.5px}.ma-c small{display:block}.ma-sp{height:26px}}

.mb{display:flex;background:#0B1B3F;border-radius:14px;overflow-x:auto;scrollbar-width:none}.mb::-webkit-scrollbar{display:none}
.mb-i{flex:1 0 118px;min-width:0;display:flex;flex-direction:column;gap:3px;padding:11px 12px 9px;border-right:1px solid rgba(255,255,255,.08);text-decoration:none}.mb-i:last-child{border-right:0}.mb-i:hover{background:rgba(255,255,255,.04)}
.mb-n{color:#9FB0D6;font:600 11.5px Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mb-p{color:#fff;font:700 15.5px 'Space Grotesk',Inter,sans-serif;white-space:nowrap}
.mb-c{align-self:flex-start;font:800 12px Inter,sans-serif;border-radius:999px;padding:2px 8px;color:#fff}.mb-c.up,.mb-c.dn{color:#fff!important}.mb-c.up{background:#10B981}.mb-c.dn{background:#EF4444}.mb-sp{display:block;width:100%;height:30px;margin-top:4px}
@media(max-width:640px){.mb-i{flex:1 1 0;padding:10px 9px 8px}.mb-p{font-size:14px}}

#mp-strip:empty{display:none}.ms{display:flex;align-items:center;gap:4px;background:#fff;border:1px solid var(--line,#E3E8F3);border-radius:14px;padding:8px 6px}
.ms-sc{display:flex;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0;scroll-snap-type:x proximity}.ms-sc::-webkit-scrollbar{display:none}
.ms-i{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:4px 14px;border-right:1px solid #EEF2F7;text-decoration:none;color:#0B1B3F;scroll-snap-align:start}.ms-i:last-child{border-right:0}
.ms-t{display:flex;flex-direction:column;line-height:1.35;font-size:13px}.ms-t b{color:#1F4FD1;font-weight:700}.ms-t em{font-style:normal;font-weight:700;font-size:12.5px;white-space:nowrap}.ms-sp{width:64px;height:30px;flex:none}
.ms-ar{flex:none;width:26px;height:26px;border-radius:50%;border:0;background:#F1F5FB;color:#0B1B3F;font:700 18px/1 Inter,sans-serif;cursor:pointer}.ms-as{margin:6px 4px 0;font-size:11.5px;color:#94A3B8}
@media(max-width:640px){.ms-x,.ms-ar,.ms-sp{display:none}.ms-sc{justify-content:space-between}.ms-i{padding:2px 6px;flex:1 1 0;min-width:0}.ms-t{font-size:12px}.ms-t em{font-size:11px}.ms-i:nth-child(3){border-right:0}}

/* What Moved Your Portfolio */
.mv-tabs{display:inline-flex;gap:4px;background:#F1F5FB;border-radius:10px;padding:3px}.mv-tabs button{border:0;background:none;border-radius:8px;padding:5px 11px;font:700 12.5px Inter,sans-serif;color:#334155;cursor:pointer}.mv-tabs button.on{background:#0B1B3F;color:#fff}
.mv-hd{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:2px 0 10px}.mv-hd>b{font:800 26px 'Space Grotesk',Inter,sans-serif}.mv-hd>span{font:800 15px Inter,sans-serif}.mv-hd small{color:#64748B;font-size:12.5px}
.mv-bar{display:flex;gap:3px;height:30px;border-radius:9px;overflow:hidden;margin-bottom:12px}.mv-bar i{display:flex;align-items:center;justify-content:center;min-width:4px;cursor:default;overflow:hidden}.mv-bar i.up{background:#10B981}.mv-bar i.dn{background:#EF4444}.mv-bar i.oth{opacity:.55}
.mv-bar i span{font:800 11.5px Inter,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;padding:0 3px}.mv-bar i span.hid{visibility:hidden}
.mv-h{flex-wrap:wrap;gap:8px}.mv-tl{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.mv-tl h3{margin:0}.mv-pw{color:#334155;font-weight:600;text-align:right}.mv-r>span:nth-child(3){text-align:right}.mv-th{border-top:0;padding-bottom:4px}.mv-th>span{font:700 11.5px Inter,sans-serif;color:#64748B;text-align:right;text-transform:none}.mv-th h4{margin:0!important}.mv-by{margin:-4px 0 6px;color:#64748B;font-size:12.5px}.mv-2{display:grid;grid-template-columns:1fr 1fr;gap:28px}.mv-col{min-width:0}.mv-col h4{margin:4px 0 2px;font:800 13px Inter,sans-serif;letter-spacing:.01em}.mv-col h4.up{color:#047857}.mv-col h4.dn{color:#B91C1C}.mv-none{color:#64748B;font-size:12.5px;margin:8px 6px}
.mv-r{display:grid;grid-template-columns:minmax(0,1fr) 72px 66px 96px;gap:10px;align-items:center;padding:7px 6px;border-top:1px solid var(--line,#EEF2F7);font-size:13.5px}.mv-r .mv-k{font-weight:900;font-size:14.5px}
.mv-r a{text-decoration:none;color:#0B1B3F;min-width:0;display:flex;flex-direction:column}.mv-r a small{color:#64748B;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mv-r>b{text-align:right;font-weight:800}.mv-r>span:nth-child(3){text-align:right;font-weight:700}
.mv-w{color:#64748B;font-size:12.5px}.mv-sh{display:flex;align-items:center;gap:8px;min-width:0}.mv-sh i{display:block;height:8px;border-radius:4px;flex:none;max-width:60%}.mv-sh em{font-style:normal;font-size:12px;color:#64748B;white-space:nowrap}
.mv-r.mv-o{border-top:2px solid #94A3B8;margin-top:6px}.mv-tip{position:fixed;z-index:9999;display:none;pointer-events:none;background:#0B1B3F;color:#fff;border-radius:9px;padding:7px 10px;font:600 12.5px/1.5 Inter,sans-serif;white-space:nowrap}.mv-tip b{display:block;color:#FCD34D}
@media(max-width:760px){.mv-2{grid-template-columns:1fr;gap:10px}}@media(max-width:640px){.mv-r{grid-template-columns:minmax(0,1fr) 50px 54px 78px;gap:6px}.mv-hd>b{font-size:22px}.mv-tabs button{padding:5px 9px}}

/* Trade History collapsed by default (Zev, Dec 7, 2026) */
.mp-th>summary{list-style:none;cursor:pointer;margin:0!important}.mp-th>summary::-webkit-details-marker{display:none}.mp-th>summary span b{color:#2563EB;font-weight:700}
.mp-th .mp-thx{display:none}.mp-th[open] .mp-tho{display:none}.mp-th[open] .mp-thx{display:inline}.mp-thc{padding-bottom:18px}
@media(max-width:640px){.mp-al>div{grid-template-columns:96px 1fr 50px}.mp-k b{font-size:18px}
 #mp-hold .mp-tw{display:none}.mp-hc{display:flex;flex-direction:column;gap:10px}
 .mp-hc>a{display:block;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:12px 14px;text-decoration:none;color:#0B1B3F;background:#fff}
 .mp-hc .r1{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.mp-hc .r1 b{font:800 17px 'Space Grotesk',sans-serif}.mp-hc .r1 span{font:800 16px Inter,sans-serif}
 .mp-hc .nm{font-size:12px;color:#64748B;margin:6px 0 8px}.mp-hc .g{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px}.mp-hc .g div{display:flex;justify-content:space-between;gap:6px}.mp-hc .g em{font-style:normal;color:#64748B}
 .mp-hc .mp-sc{display:inline-block;height:20px;line-height:20px;padding:0 8px!important;border-radius:999px}.mp-hc .up{color:#047857;font-weight:700}.mp-hc .dn{color:#B91C1C;font-weight:700}
 .mp-t.mp-tx{min-width:0!important}.mp-tx th:nth-child(6),.mp-tx td:nth-child(6),.mp-tx th:nth-child(7),.mp-tx td:nth-child(7){display:none}.mp-tx td,.mp-tx th{padding:8px 3px;font-size:12.5px}
 .mp-t.mp-sm{min-width:0!important}.mp-sm td,.mp-sm th{padding:8px 6px;font-size:12.5px;white-space:normal}
 .mp-sortbar{display:flex!important}}
.mp-sortbar{display:none;gap:6px;align-items:center;margin-bottom:10px;font-size:12.5px;color:#64748B}.mp-sortbar select{font:600 13px Inter,sans-serif;padding:7px 9px;border:1.5px solid var(--line,#E2E8F0);border-radius:9px;background:#fff}
`; document.head.appendChild(css);

const card = (t, s, inner, id) => `<div class="card"${id ? ` id="${id}"` : ''}><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
const head = (t, sub, extra) => `<section class="page-h"><div class="wrap"><h1>${t}</h1><p>${sub}</p>${extra || ''}</div></section>`;
const wrapS = h => `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${h}</div></section>`;
const scCol = v => v >= 8 ? ['#DCFCE7', '#047857'] : v >= 6 ? ['#E0F2FE', '#0369A1'] : v >= 4 ? ['#FEF3C7', '#B45309'] : ['#FEE2E2', '#B91C1C'];
const riskOf = h => { const r = ((h.s || {}).risk || {}).r || {}, e = Object.keys(r).map(k => (r[k] || {}).e).filter(x => x != null && isFinite(x)); return e.length ? e.reduce((a, b) => a + b, 0) / e.length : null; };
const riskLab = v => v == null ? '—' : v < 3.5 ? 'Low' : v < 5 ? 'Moderate' : v < 6.5 ? 'Elevated' : 'High';
const riskCol = v => v == null ? 'inherit' : v < 3.5 ? '#059669' : v < 5 ? '#B07A00' : v < 6.5 ? '#EA580C' : '#DC2626';
const upside = h => { const A = (TW.AN || {})[h.t]; return A && nz(A[0]) && h.px ? (A[0] / h.px - 1) * 100 : null; };
const daysTo = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? dnum(s) - dnum(today()) : null;

/* ---------- page ---------- */
let SORT = ['val', -1], FORM = { k: 'b' };
function page() {
  const st = load(), P = cur(st), R = calc(P), lim = LIM(), nT = allTickers(st).length;
  if (!P.lock) document.title = 'My Portfolio — Tickerwise';
  const sel = `<div class="mp-bar"><select id="mp-sel" aria-label="Choose portfolio">${st.list.map(x => `<option value="${esc(x.id)}"${x.id === P.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    <button class="mp-btn g s" id="mp-new" type="button">+ New Portfolio${paid() ? '' : ' (Pro)'}</button><button class="mp-btn g s" id="mp-ren" type="button">Rename</button>${st.list.length > 1 ? '<button class="mp-btn g s" id="mp-del" type="button">Delete Portfolio</button>' : ''}</div>`;
  const totRet = (R.tot - R.cost) + R.real + R.divT, unP = R.cost ? (R.tot / R.cost - 1) * 100 : null;
  /* Portfolio Upside and Portfolio Risk, both weighted by value (Zev, Dec 3, 2026) */
  const wsum = f => { let a = 0, w = 0; R.open.forEach(h => { const v = f(h); if (v != null && isFinite(v) && h.val) { a += v * h.val; w += h.val; } }); return w ? { v: a / w, cov: R.tot ? w / R.tot * 100 : 0 } : null; };
  const upW = wsum(upside), rkW = wsum(riskOf), btW = wsum(h => nz((h.s || {}).beta) ? h.s.beta : null);
  /* the Dividends (Entered) box left this row so all seven fit on one line (Zev, December 27th, 2026); the Dividends card further down stays */
  const kp = `<div class="mp-k mp-k7">
    <div><span>Portfolio Value</span><b>${usd0(R.tot)}</b><small>${R.open.length} holding${R.open.length === 1 ? '' : 's'} at last close</small></div>
    <div><span>Today</span><b class="${cl(R.day)}">${usd0(R.day)}</b><small>${pct(R.tot - R.day ? R.day / (R.tot - R.day) * 100 : null, 2)}</small></div>
    <div><span>Unrealized Gain</span><b class="${cl(R.tot - R.cost)}">${usd0(R.tot - R.cost)}</b><small>${pct(unP)} on ${usd0(R.cost)} cost</small></div>
    <div><span>Realized Gain</span><b class="${cl(R.real)}">${usd0(R.real)}</b><small>long-term ${usd0(R.realLT)} · short-term ${usd0(R.realST)}</small></div>
    <div><span>Total Return</span><b class="${cl(totRet)}">${usd0(totRet)}</b><small>unrealized + realized + dividends</small></div>
    <div title="Each stock's upside to its average analyst price target, weighted by how much of your portfolio it is."><span>Portfolio Upside</span><b class="${cl(upW && upW.v)}">${upW ? pct(upW.v) : '—'}</b><small>${upW ? 'to analyst targets, value-weighted' + (upW.cov < 99 ? ' (' + Math.round(upW.cov) + '% of value has targets)' : '') : 'no analyst targets yet'}</small></div>
    <div title="Average exposure to the 12 risks on each stock's risk radar (1 = low, 10 = high), weighted by value. Beta is also value-weighted (the market = 1.00)."><span>Portfolio Risk</span><b style="color:${riskCol(rkW && rkW.v)}">${rkW ? rkW.v.toFixed(1) + '/10' : '—'}</b><small>${rkW ? riskLab(rkW.v) + ' · ' : ''}value-weighted${btW ? ' · beta ' + btW.v.toFixed(2) : ''}</small></div></div>`;
  if (P.lock) { lockPage(st, P, R, { unP, upW, rkW, btW }); return; }
  const empty = !P.tx.length;
  app.innerHTML = head('My Portfolio', 'The stocks you actually own: every buy and sell, your real gains, how you compare with the S&P 500, and what needs your attention. Separate from your Watchlist (stocks you follow) and Paper Trading (practice money).', sel) + wrapS(`
    <div id="mp-strip"></div>
    <div class="mp-priv">🔒 <span><b>Private.</b> ${member() ? 'Saved to your account (safe even if you clear cookies) and never shown in Community or on your profile.' : `Saved in this browser only and never shown to anyone. Without an account you can track ${lim} stocks; <a href="#" id="mp-su">create a free account</a> to track up to ${(window.TWA && window.TWA.limits || {}).free || 100} and keep them safe on every device.`}</span></div>
    ${empty ? '' : kp}
    ${card('Add A Trade', member() ? (lim === Infinity ? 'unlimited stocks' : nT + ' of ' + lim + ' stocks used') : nT + ' of ' + lim + ' stocks used (no account)', form())}
    ${empty ? card('Start Your Portfolio', '', `<div class="mp-empty"><b>Add your first trade</b><p class="muted" style="margin:0 0 12px">Enter a buy above, or paste the export from your broker.</p><button class="mp-btn g" id="mp-imp2" type="button">📋 Import From My Broker</button></div>`) : `
    ${empty ? '' : (window.__mvR = R, movers(R))}
    ${empty ? '' : dfh(R)}
    ${attention(R)}
    ${card('Your Holdings', R.open.length + ' stock' + (R.open.length === 1 ? '' : 's'), holdings(R), 'mp-hold')}
    <div class="mp-2">${card('Your Portfolio vs The S&amp;P 500', 'the same buys and sells, made in the S&amp;P 500 instead', '<div id="mp-bench"></div>')}${card('Allocation', 'by value', alloc(R))}</div>
    <div class="mp-2">${card('Share Without Dollar Amounts', 'optional', `<p style="margin:0 0 12px;font-size:14px;line-height:1.55">Copies your holdings as percentages only, with no share counts, prices or dollar values, so you can share your mix without revealing your money.</p><button class="mp-btn g" id="mp-share" type="button">📋 Copy % Breakdown</button>`)}</div>
    <div class="card mp-thc"><details class="mp-th"><summary class="card-h"><h3>Trade History</h3><span>${P.tx.length.toLocaleString('en-US')} trade${P.tx.length === 1 ? '' : 's'} · <b class="mp-tho">Click to see all trades ▾</b><b class="mp-thx">Hide trades ▴</b></span></summary><div style="margin-top:12px">${txTable(P)}</div></details></div>
    ${R.closed.length ? card('Closed Positions', 'fully sold', closedTable(R)) : ''}`}
    ${card('Dividends', 'added automatically', divBlock(P))}
    ${card('Import From Your Broker', 'Schwab, Fidelity, Robinhood or any CSV', importBlock(), 'mp-impc')}`);
  wire(st, P, R);
  if (!empty) setTimeout(() => bench(P), 30);
  mkStrip();
  if (!empty && window.__mpAfter) setTimeout(() => window.__mpAfter(st, P, R), 0); /* app32 insights */
}

/* a saved portfolio from Build My Portfolio: the same cards as My Portfolio, without anything that edits it */
function lockPage(st, P, R, z) { const m = P.m, r = P.r, vs = v => m * (r.me - v) / 100, box = (n, v) => `<div><span>${n}</span><b class="${r.n ? cl(+vs(v).toFixed(2)) : ''}">${r.n && vs(v) > .005 ? '+' : ''}${usd0(r.n ? vs(v) : 0)}</b><small>${r.n ? pct(r.me - v) + ' ' + (r.me >= v ? 'ahead' : 'behind') : 'starts tonight'}</small></div>`, wait = '<p style="margin:0;font-size:15px;line-height:1.55">⏳ It starts with the next closing prices.</p>';
  const kp = `<div class="mp-k mp-k7">
    <div><span>Portfolio Value</span><b>${usd0(R.tot)}</b><small>${R.open.length} holding${R.open.length === 1 ? '' : 's'}${R.cash ? ' + ' + usd(R.cash, 0) + ' cash' : ''} at last close</small></div>
    <div><span>Today</span><b class="${cl(R.day)}">${usd0(R.day)}</b><small>${pct(R.tot - R.day ? R.day / (R.tot - R.day) * 100 : null, 2)}</small></div>
    <div><span>Unrealized Gain</span><b class="${r.n ? cl(R.tot - R.cost) : ''}">${usd0(r.n ? R.tot - R.cost : 0)}</b><small>${r.n ? pct(z.unP) : '0.0%'} on ${usd(R.cost, 0)}</small></div>
    ${box('Vs Calculator', r.tw)}${box('Vs S&amp;P 500', r.sp)}
    <div title="Each stock's upside to its average analyst price target, weighted by how much of the portfolio it is."><span>Portfolio Upside</span><b class="${cl(z.upW && z.upW.v)}">${z.upW ? pct(z.upW.v) : '—'}</b><small>${z.upW ? 'to analyst targets, value-weighted' : 'no analyst targets yet'}</small></div>
    <div title="Average exposure to the 12 risks on each stock's risk radar (1 = low, 10 = high), weighted by value."><span>Portfolio Risk</span><b style="color:${riskCol(z.rkW && z.rkW.v)}">${z.rkW ? z.rkW.v.toFixed(1) + '/10' : '—'}</b><small>${z.rkW ? riskLab(z.rkW.v) + ' · ' : ''}value-weighted${z.btW ? ' · beta ' + z.btW.v.toFixed(2) : ''}</small></div></div>`;
  window.__mvR = R;
  app.innerHTML = P.top + wrapS(`${kp}${r.n ? movers(R) : card('What Moved Your Portfolio', '', wait)}${dfh(R)}${attention(R)}
    ${card('Your Holdings', R.open.length + ' stock' + (R.open.length === 1 ? '' : 's') + (R.cash ? ' + ' + usd(R.cash, 0) + ' in cash' : ''), holdings(R), 'mp-hold')}
    <div class="mp-2">${card('Your Portfolio vs The S&amp;P 500', 'and the calculator’s version, since the day you saved it', '<div id="mp-bench"></div>')}${card('Allocation', 'by value', alloc(R))}</div>
    ${card('Share Without Dollar Amounts', 'optional', `<p style="margin:0 0 12px;font-size:14px;line-height:1.55">Copies the stocks and their percentages, so you can send your mix to a friend.</p><button class="mp-btn g" id="mp-share" type="button">📋 Copy % Breakdown</button>`)}
    ${card('Trade History', 'everything was bought on the first day', txTable(P))}${P.extra}`).replace('<section class="sec"', '<section class="sec bt-sec"') + P.end;
  wire(st, P, R); setTimeout(() => bench(P), 30); if (window.__mpAfter) setTimeout(() => window.__mpAfter(st, P, R), 0); if (P.wire) P.wire(); }

function form() { const k = FORM.k;
  return `<div class="mp-f">
    <label>Buy or Sell<span class="mp-seg"><button type="button" data-k="b" class="b${k === 'b' ? ' on' : ''}">Buy</button><button type="button" data-k="s" class="s${k === 's' ? ' on' : ''}">Sell</button></span></label>
    <label>Stock<input id="mp-t" list="mp-dl" placeholder="Ticker, e.g. NVDA" autocapitalize="characters" autocomplete="off" value="${esc(FORM.t || '')}"></label>
    <label>Date<input id="mp-d" type="date" max="${today()}" value="${esc(FORM.d || today())}"></label>
    <label>Shares<input id="mp-q" type="number" min="0" step="any" placeholder="e.g. 10"></label>
    <label>Price per Share $<input id="mp-p" type="number" min="0" step="any" placeholder="price paid"></label>
    <label>Fees $<input id="mp-f" type="number" min="0" step="any" placeholder="0"></label>
    <button class="mp-btn" id="mp-add" type="button">${k === 'b' ? 'Add Buy' : 'Add Sell'}</button></div>
    <datalist id="mp-dl">${S.map(s => `<option value="${esc(s.t)}">${esc(s.n || '')}</option>`).join('')}</datalist>
    <p class="mp-note" id="mp-msg">Tip: pick a date and stock and the price fills in with that day's close; change it to what you actually paid. Live values cover the ${S.length} stocks Tickerwise tracks; other tickers show your cost only.</p>`; }

/* Market strip on top of My Portfolio (Zev, Dec 7, 2026; Yahoo-style). Data: strip.json, published nightly by run.sh from kit/ix.js pullStrip()
   (last session, 5-minute prices). Desktop shows all 9 with arrows to scroll inside the box; phones show S&P 500, Dow and Nasdaq only. */
let STRIP = null, STRIPL = null; const STRIP_STYLE = 'c'; /* 'c' = light premium band + day chart (Zev's pick, Dec 8, 2026); kept: 'a2' heat tiles + day chart, 'b2' dark band + day chart, 'yahoo' the original Yahoo-style strip */
function mkStrip() { const box = $('#mp-strip'); if (!box) return;
  const draw = () => { const b = $('#mp-strip'); if (!b || !STRIP || !STRIP.S || !STRIP.S.length) return; const S = STRIP.S;
    const n2 = (v, s) => v == null ? '—' : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: s === '^TNX' ? 3 : 2 });
    const spark = (pts, prev, up) => { if (!pts || pts.length < 2) return ''; const W = 64, H = 30, mn = Math.min(prev, ...pts), mx = Math.max(prev, ...pts), r = mx - mn || 1, y = v => (H - 2 - (v - mn) / r * (H - 4)).toFixed(1), x = i => (i / (pts.length - 1) * W).toFixed(1);
      const c = up ? '#047857' : '#B91C1C', d = pts.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join('');
      return `<svg class="ms-sp" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="0" x2="${W}" y1="${y(prev)}" y2="${y(prev)}" stroke="#94A3B8" stroke-dasharray="1.5 2" stroke-width="1"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.4"/></svg>`; };
    const t = new Date(Math.max(...S.map(r => Date.parse(r[4]) || 0))), when = isFinite(t) ? t.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET' : '';
    if (STRIP_STYLE === 'c') { const spc = (pts, prev, up, k) => { if (!pts || pts.length < 2) return ''; const W = 120, H = 34, mn = Math.min(prev, ...pts), mx = Math.max(prev, ...pts), r = mx - mn || 1, y = v => (H - 3 - (v - mn) / r * (H - 8)).toFixed(1), x = i => (i / (pts.length - 1) * W).toFixed(1);
        const c = up ? '#059669' : '#DC2626', d = pts.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(''), id = 'mcg' + k;
        return `<svg class="mc-sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${up ? 'rgba(5,150,105,.22)' : 'rgba(220,38,38,.20)'}"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#${id})"/><line x1="0" x2="${W}" y1="${y(prev)}" y2="${y(prev)}" stroke="#94A3B8" stroke-dasharray="2 3" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.7" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
      b.innerHTML = `<div class="mc">${S.map(([s, n, p, pc, , pts], i) => { const ch = p - pc, cp = pc ? ch / pc * 100 : 0, up = ch >= 0, col = up ? '#059669' : '#DC2626', sg = ch > 0 ? '+' : ch < 0 ? '−' : '';
        return `<a class="mc-i${i > 2 ? ' ms-x' : ''}" href="#/markets/global" style="--ac:${col}"><span class="mc-n">${esc(n)}</span><b class="mc-p">${n2(p, s)}</b><span class="mc-r"><span class="mc-pill" style="background:${col}">${sg}${Math.abs(cp).toFixed(2)}%</span><span class="mc-ch" style="color:${col}">${sg}${n2(Math.abs(ch), s)}</span></span>${spc((pts || []).concat([p]), pc, up, i)}</a>`; }).join('')}</div><p class="ms-as">Markets as of ${esc(when)} · updated nightly</p>`; return; }
    /* STRIP_STYLE 'a2': heat tiles + day chart (tried Dec 8, 2026; kept) */
    if (STRIP_STYLE === 'a2') { const sp3 = (pts, prev, ink) => { if (!pts || pts.length < 2) return ''; const W = 120, H = 30, mn = Math.min(prev, ...pts), mx = Math.max(prev, ...pts), r = mx - mn || 1, y = v => (H - 2 - (v - mn) / r * (H - 4)).toFixed(1), x = i => (i / (pts.length - 1) * W).toFixed(1);
        const d = pts.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join('');
        return `<svg class="ma-sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${W} ${H} L0 ${H} Z" fill="rgba(255,255,255,.35)"/><line x1="0" x2="${W}" y1="${y(prev)}" y2="${y(prev)}" stroke="rgba(11,27,63,.45)" stroke-dasharray="2 3" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; };
      b.innerHTML = `<div class="ma">${S.map(([s, n, p, pc, , pts], i) => { const ch = p - pc, cp = pc ? ch / pc * 100 : 0, up = ch >= 0, a = Math.min(1, Math.abs(cp) / 3), ink = up ? '#064E3B' : '#7F1D1D', sg = ch > 0 ? '+' : ch < 0 ? '−' : '';
        return `<a class="ma-i${i > 2 ? ' ms-x' : ''}" href="#/markets/global" style="background:${up ? `rgba(16,185,129,${(0.10 + a * 0.55).toFixed(2)})` : `rgba(239,68,68,${(0.10 + a * 0.55).toFixed(2)})`};color:${ink}"><span class="ma-n">${esc(n)}</span><b class="ma-p">${n2(p, s)}</b><span class="ma-c">${sg}${Math.abs(cp).toFixed(2)}% <small>${sg}${n2(Math.abs(ch), s)}</small></span>${sp3((pts || []).concat([p]), pc, ink)}</a>`; }).join('')}</div><p class="ms-as">Markets as of ${esc(when)} · updated nightly</p>`; return; }
    /* STRIP_STYLE 'b2': dark band + day chart (live Dec 7, 2026; saved on Zev's request) */
    if (STRIP_STYLE === 'b2') { const sp2 = (pts, prev, up) => { if (!pts || pts.length < 2) return ''; const W = 120, H = 30, mn = Math.min(prev, ...pts), mx = Math.max(prev, ...pts), r = mx - mn || 1, y = v => (H - 2 - (v - mn) / r * (H - 4)).toFixed(1), x = i => (i / (pts.length - 1) * W).toFixed(1);
        const c = up ? '#34D399' : '#F87171', d = pts.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join('');
        return `<svg class="mb-sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${W} ${H} L0 ${H} Z" fill="${up ? 'rgba(52,211,153,.18)' : 'rgba(248,113,113,.18)'}"/><line x1="0" x2="${W}" y1="${y(prev)}" y2="${y(prev)}" stroke="rgba(159,176,214,.6)" stroke-dasharray="2 3" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; };
      b.innerHTML = `<div class="mb">${S.map(([s, n, p, pc, , pts], i) => { const ch = p - pc, cp = pc ? ch / pc * 100 : null, up = ch >= 0;
        return `<a class="mb-i${i > 2 ? ' ms-x' : ''}" href="#/markets/global"><span class="mb-n">${esc(n)}</span><b class="mb-p">${n2(p, s)}</b><span class="mb-c ${up ? 'up' : 'dn'}">${pct(cp, 2)}</span>${sp2((pts || []).concat([p]), pc, up)}</a>`; }).join('')}</div><p class="ms-as">Markets as of ${esc(when)} · updated nightly</p>`; return; }
    /* STRIP_STYLE 'yahoo': the first version (Dec 7, 2026), kept on Zev's request; set STRIP_STYLE = 'yahoo' to bring it back */
    b.innerHTML = `<div class="ms"><button type="button" class="ms-ar" data-ms="-1" aria-label="Scroll left">‹</button><div class="ms-sc">${S.map(([s, n, p, pc, , pts], i) => { const ch = p - pc, cp = pc ? ch / pc * 100 : null, up = ch >= 0;
      return `<a class="ms-i${i > 2 ? ' ms-x' : ''}" href="#/markets/global"><span class="ms-t"><b>${esc(n)}</b><span>${n2(p, s)}</span><em class="${ch > 0 ? 'up' : ch < 0 ? 'dn' : ''}">${ch > 0 ? '+' : ch < 0 ? '−' : ''}${n2(Math.abs(ch), s)} ${pct(cp, 2)}</em></span>${spark(pts, pc, up)}</a>`; }).join('')}</div><button type="button" class="ms-ar" data-ms="1" aria-label="Scroll right">›</button></div><p class="ms-as">Markets as of ${esc(when)} · updated nightly</p>`;
    $$('.ms-ar', b).forEach(a => a.onclick = () => { const sc = $('.ms-sc', b); sc.scrollBy({ left: (+a.dataset.ms) * sc.clientWidth * 0.8, behavior: 'smooth' }); }); };
  if (STRIP) return draw();
  (STRIPL || (STRIPL = fetch('https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/strip.json?h=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' }).then(r => r.json()).then(j => (STRIP = j)).catch(() => (STRIPL = null)))).then(draw); }
/* What Moved Your Portfolio (Zev, Dec 7, 2026; idea from Yahoo's "What's Driving It Today", in our own look): dollar impact of each holding over the
   last trading day / week / month, a proportional green-red bar, the top 5 movers and "everything else". Nightly closes, so "last trading day", not live. */
let MOVP = 'd', MOVM = 'usd'; /* Dollars is always the default on load (Zev, Dec 7, 2026) */ try { MOVP = localStorage.getItem('tw_mp_mov') || 'd'; } catch (e) {}
function mvFit() { document.querySelectorAll('.mv-bar i span').forEach(sp => { sp.classList.remove('hid'); if (sp.scrollWidth > sp.parentElement.clientWidth - 2) sp.classList.add('hid'); }); }
/* Distance From High (Zev, Dec 9, 2026; option 2 of 3 mock-ups): how many holdings sit 0–5%, 5–10% … 50%+ below their 52-week or all-time high,
   by count, % of portfolio or dollars, with the S&P 500 in the same buckets as a marker (count: share of its stocks; %: share of index weight).
   Highs come from hi.json (nightly, kit/ix.js pullHighs: Yahoo split-adjusted monthly highs); 52-week falls back to the stock's own 52-week figure. */
let DFH = null, DFHL = null, DFHM = '52', DFHV = 'n'; try { DFHM = localStorage.getItem('tw_dfh_m') || '52'; DFHV = localStorage.getItem('tw_dfh_v') || 'n'; } catch (e) {}
const DFBC = [['Above Cost', -1e9, 0], ['0–5% Down', 0, 5], ['5–10% Down', 5, 10], ['10–15% Down', 10, 15], ['15–20% Down', 15, 20], ['20–30% Down', 20, 30], ['30–50% Down', 30, 50], ['50%+ Down', 50, 1e9]], DFCC = ['#065F46', '#10B981', '#84CC16', '#EAB308', '#F59E0B', '#F97316', '#EF4444', '#991B1B']; /* From My Cost tab (Zev, Dec 9, 2026): price vs average cost */
const DFB = [['0–5%', 0, 5], ['5–10%', 5, 10], ['10–15%', 10, 15], ['15–20%', 15, 20], ['20–30%', 20, 30], ['30–50%', 30, 50], ['50%+', 50, 1e9]], DFC = ['#047857', '#10B981', '#84CC16', '#EAB308', '#F59E0B', '#EF4444', '#991B1B'];
function dfhLoad() { if (DFH || DFHL) return; DFHL = fetch('https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/hi.json?h=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' }).then(r => r.json()).then(j => { DFH = j; const c = document.getElementById('mp-dfh'); if (c && window.__mvR) { const t = document.createElement('div'); t.innerHTML = dfh(window.__mvR); if (t.firstElementChild) c.replaceWith(t.firstElementChild); } }).catch(() => { DFHL = null; }); }
const dfOff = (t, mode) => { const H = DFH && DFH.H && (DFH.H[t] || DFH.H[t.replace('-', '.')]); if (H) { const hi = mode === 'ath' ? H[2] : H[1]; return hi > 0 ? Math.max(0, (1 - H[0] / hi) * 100) : null; } if (mode === '52') { const s = (TW.stocks || []).find(x => x.t === t); const o = s && s.tech && s.tech.off; return o != null ? Math.max(0, -o) : null; } return null; };
const dfIdx = o => DFB.findIndex(b => o >= b[1] && o < b[2]);
function dfh(R) { dfhLoad(); const H = (R.open || []).filter(h => h.q > 1e-9 && h.val > 0); if (!H.length) return '';
  const COST = DFHM === 'cost', B = COST ? DFBC : DFB, C = COST ? DFCC : DFC, ix = o => B.findIndex(b => o >= b[1] && o < b[2]);
  const rows = B.map(() => ({ L: [], v: 0 })), miss = []; let tot = 0;
  H.forEach(h => { const o = COST ? (h.avg > 0 && h.px != null ? (1 - h.px / h.avg) * 100 : null) : dfOff(h.t, DFHM); if (o == null) { miss.push(h.t); return; } const r = rows[ix(o)]; r.L.push([h.t, o]); r.v += h.val; tot += h.val; });
  const n = H.length - miss.length; if (!n) return DFH || COST ? '' : '<div class="card" id="mp-dfh"><div class="card-h"><h3>Distance From High</h3></div><p class="df-ft">Loading the highs…</p></div>';
  const sp = B.map(() => ({ n: 0, w: 0 })); let spN = 0, spW = 0; const IX = (TW.NX && TW.NX.IX && TW.NX.IX.T) || {};
  if (!COST) Object.keys(IX).forEach(t => { const r = IX[t]; if (!(r[3] & 1)) return; const o = dfOff(t, DFHM); if (o == null) return; const b = sp[ix(o)]; b.n++; b.w += r[2] || 0; spN++; spW += r[2] || 0; });
  const hasSP = spN > 50, share = (r, i) => DFHV === 'n' ? r.L.length / n * 100 : r.v / tot * 100, spS = i => DFHV === 'n' ? sp[i].n / spN * 100 : sp[i].w / spW * 100;
  const mx = Math.max(...rows.map(share), ...(hasSP && DFHV !== 'v' ? B.map((_, i) => spS(i)) : [0]), 1);
  const offs = rows.flatMap(r => r.L.map(x => x[1])).sort((a, b) => a - b), med = offs[Math.floor(offs.length / 2)], near = COST ? rows[0].L.length : rows[0].L.length, below = COST ? n - rows[0].L.length : 0;
  const spMed = hasSP ? (() => { const a = []; Object.keys(IX).forEach(t => { if (IX[t][3] & 1) { const o = dfOff(t, DFHM); if (o != null) a.push(o); } }); a.sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; })() : null;
  const hiName = DFHM === 'ath' ? 'all-time high' : '52-week high', tip = o => COST ? (o > 0 ? `${o.toFixed(1)}% below your average cost` : `${(-o).toFixed(1)}% above your average cost`) : `${o.toFixed(1)}% below its ${hiName}`;
  const tabs = (k, cur, list) => `<span class="mv-tabs">${list.map(([v, l]) => `<button type="button" data-${k}="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</span>`;
  const valH = DFHV === 'n' ? '# Of Stocks' : DFHV === 'p' ? '% Of Portfolio' : '$ Value';
  const body = rows.map((r, i) => { const w = share(r, i), val = DFHV === 'n' ? `${r.L.length}` : DFHV === 'p' ? (r.v / tot * 100).toFixed(1) + '%' : usdW(r.v), s = hasSP && DFHV !== 'v' ? spS(i) : null;
    return `<div class="df-r"><span class="df-l"><i style="background:${C[i]}"></i>${B[i][0]}</span><div class="df-b"><i style="width:${Math.max(w / mx * 100, r.L.length ? 1.5 : 0).toFixed(1)}%;background:${C[i]}"></i>${s != null ? `<u style="left:${(s / mx * 100).toFixed(1)}%" title="S&P 500: ${s.toFixed(1)}%"></u>` : ''}<span class="df-t">${r.L.map(x => `<a href="#/stock/${esc(x[0])}" title="${esc(x[0])}: ${tip(x[1])}">${esc(x[0])}</a>`).join(' ')}</span></div>${DFHV !== 'n' ? `<b class="df-n">${r.L.length}</b>` : ''}<b class="df-v">${val}${s != null ? `<small>S&P ${s.toFixed(0)}%</small>` : ''}</b></div>`; }).join('');
  return `<div class="card${COST ? ' df-cost' : ''}${DFHV !== 'n' ? ' df-4' : ''}" id="mp-dfh"><div class="card-h mv-h"><span class="mv-tl"><h3>Distance From High</h3>${tabs('dfm', DFHM, [['52', '52-Week'], ['ath', 'All-Time'], ['cost', 'From My Cost']])}</span>${tabs('dfv', DFHV, [['n', '#'], ['p', '%'], ['v', '$']])}</div>
    <p class="df-hd">${COST ? `<b>${below} of ${n} holdings are below what you paid</b> · typical holding ${med > 0 ? med.toFixed(0) + '% below' : (-med).toFixed(0) + '% above'} your average cost` : `<b>Your typical holding is ${med.toFixed(0)}% below its ${hiName}</b> · ${near} of ${n} within 5%`}${spMed != null ? ` · S&P 500 typical stock: ${spMed.toFixed(0)}% below` : ''}</p>
    <div class="df-r df-h"><span class="df-l">${COST ? 'Vs My Cost' : 'Below High'}</span><span>Stocks</span>${DFHV !== 'n' ? '<b class="df-n">#</b>' : ''}<b class="df-v">${valH}</b></div>${body}
    <p class="df-ft">${hasSP && DFHV !== 'v' ? `<u></u> S&P 500 in the same buckets (${DFHV === 'n' ? 'share of its ' + spN + ' stocks' : 'share of the index by size'}). ` : ''}${miss.length ? `Not included (no price history): ${miss.map(esc).join(', ')}. ` : ''}${DFH ? 'Highs as of ' + esc(new Date(DFH.read).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) + '.' : ''}</p></div>`; }
if (!window.__dfBound) { window.__dfBound = 1; document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dfm],[data-dfv]'); if (!b) return; if (b.dataset.dfm) { DFHM = b.dataset.dfm; try { localStorage.setItem('tw_dfh_m', DFHM); } catch (x) {} } else { DFHV = b.dataset.dfv; try { localStorage.setItem('tw_dfh_v', DFHV); } catch (x) {} }
  const c = document.getElementById('mp-dfh'); if (c && window.__mvR) { const t = document.createElement('div'); t.innerHTML = dfh(window.__mvR); if (t.firstElementChild) c.replaceWith(t.firstElementChild); } }); }
const usdW = v => usd(v == null ? v : Math.round(v), 0); /* whole dollars in What Moved (Zev, Dec 7, 2026) */
function movers(R) { setTimeout(mvFit, 0); setTimeout(mvFit, 400); const H = (R.open || []).filter(h => h.q > 1e-9 && h.px != null); if (!H.length) return '';
  const span = { w: 7, m: 30 }[MOVP], lastD = Math.max(...H.map(h => (last(h.t) || {}).d).filter(v => v != null)), S = span ? lastD - span : null;
  const rows = H.map(h => { let imp = null, mv = null;
    if (!span) { imp = h.day; mv = h.dayP; }
    else { const b0 = closeOn(h.t, S); if (b0) mv = (h.px / b0.c - 1) * 100;
      imp = h.lots.reduce((a, L) => { const from = Math.max(dnum(L.d), S), b = closeOn(h.t, from); return b ? a + L.q * (h.px - b.c) : a; }, 0); }
    return { h, imp, mv }; }).filter(r => r.imp != null && isFinite(r.imp));
  if (!rows.length) return '';
  const tot = rows.reduce((a, r) => a + r.imp, 0), val = H.reduce((a, h) => a + (h.val || 0), R.cash || 0), totP = val - tot > 0 ? tot / (val - tot) * 100 : null;
  const gross = rows.reduce((a, r) => a + Math.abs(r.imp), 0) || 1, srt = rows.slice().sort((a, b) => Math.abs(b.imp) - Math.abs(a.imp)), top = srt.slice(0, 5), rest = srt.slice(5), restImp = rest.reduce((a, r) => a + r.imp, 0);
  const seg = top.map(r => ({ t: r.h.t, v: r.imp, mv: r.mv, w: Math.abs(r.imp) / gross * 100 })); if (rest.length) seg.push({ t: 'Other', v: restImp, w: rest.reduce((a, r) => a + Math.abs(r.imp), 0) / gross * 100, n: rest.length });
  const lab = { d: 'last trading day', w: 'last week', m: 'last month' }[MOVP];
  const tabs = [['d', 'Day'], ['w', 'Week'], ['m', 'Month']].map(([k, n]) => `<button type="button" data-mov="${k}" class="${MOVP === k ? 'on' : ''}">${n}</button>`).join('');
  const bar = `<div class="mv-bar">${seg.map(g => `<i class="${g.v > 0 ? 'up' : g.v < 0 ? 'dn' : ''}${g.t === 'Other' ? ' oth' : ''}" style="flex:${Math.max(g.w, 0.6).toFixed(2)} 1 0" data-mt="${esc(g.t === 'Other' ? g.n + ' other holdings' : g.t)}" data-mv="${esc(usdW(g.v))}${g.mv != null ? ' · ' + esc(pct(g.mv)) : ''}"><span>${esc(g.t)}</span></i>`).join('')}</div>`;
  const byU = MOVM === 'usd', key = r => byU ? r.imp : r.mv;
  const gain = rows.filter(r => key(r) != null && key(r) > 0).sort((x, y) => key(y) - key(x)).slice(0, 6), lose = rows.filter(r => key(r) != null && key(r) < 0).sort((x, y) => key(x) - key(y)).slice(0, 6);
  const shown = new Set([...gain, ...lose]), oth = rows.filter(r => !shown.has(r)), othImp = oth.reduce((a, r) => a + r.imp, 0);
  const mtab = [['usd', 'Dollars'], ['pct', 'Percent']].map(([k, n]) => `<button type="button" data-movm="${k}" class="${MOVM === k ? 'on' : ''}">${n}</button>`).join('');
  const nm = h => esc(((h.s || {}).n || '').replace(/,? (Inc\.?|Corporation|Corp\.?|Ltd\.?|plc)$/i, ''));
  const row = r => { const h = r.h; return `<div class="mv-r"><a href="#/stock/${esc(h.t)}"><b>${esc(h.t)}</b></a><span class="mv-pw">${h.w != null ? h.w.toFixed(1) + '%' : '—'}</span><span class="${cl(r.mv)}${byU ? '' : ' mv-k'}">${pct(r.mv)}</span><b class="${cl(r.imp)}${byU ? ' mv-k' : ''}">${r.imp > 0 ? '+' : ''}${usdW(r.imp)}</b></div>`; };
  const col = (L, up) => { const n = L.length, word = up ? 'rose' : 'fell'; return `<div class="mv-col"><div class="mv-r mv-th"><h4 class="${up ? 'up' : 'dn'}">${up ? '▲ Top Gainers' : '▼ Top Losers'}</h4><span>Portfolio</span><span>Move</span><span>Impact</span></div>${n ? L.map(row).join('') : `<p class="mv-none">No holdings ${word} over this period.</p>`}${n && n < 6 ? `<p class="mv-none">Only ${n} holding${n === 1 ? '' : 's'} ${word}.</p>` : ''}</div>`; };
  return `<div class="card" id="mp-mov"><div class="card-h mv-h"><span class="mv-tl"><h3>What Moved Your Portfolio</h3><span class="mv-tabs">${mtab}</span></span><span class="mv-tabs">${tabs}</span></div>
    <div class="mv-hd"><b class="${cl(tot)}">${tot > 0 ? '+' : ''}${usdW(tot)}</b><span class="${cl(totP)}">${totP != null ? pct(totP, 2) : ''}</span><small>${lab}${span ? ' · holdings bought during the period count from their buy date' : ''}</small></div>
    ${bar}<p class="mv-by">Ranked by ${byU ? 'dollar impact on your portfolio' : 'the stock’s own % move (any size of position)'}</p>
    <div class="mv-2">${col(gain, true)}${col(lose, false)}</div>
    </div>`; }

if (!window.__mvBound) { window.__mvBound = 1; window.addEventListener('resize', () => mvFit());
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mov],[data-movm]'); if (!b) return; if (b.dataset.movm) { MOVM = b.dataset.movm; } else { MOVP = b.dataset.mov; try { localStorage.setItem('tw_mp_mov', MOVP); } catch (x) {} } const c = document.getElementById('mp-mov'); if (c && window.__mvR) { const t = document.createElement('div'); t.innerHTML = movers(window.__mvR); if (t.firstElementChild) c.replaceWith(t.firstElementChild); } });
  let tip = null; document.addEventListener('mousemove', e => { const i = e.target.closest && e.target.closest('.mv-bar i'); if (!i) { if (tip) tip.style.display = 'none'; return; }
    if (!tip) { tip = document.createElement('div'); tip.className = 'mv-tip'; document.body.appendChild(tip); }
    tip.innerHTML = `<b>${i.dataset.mt}</b>${i.dataset.mv}`; tip.style.display = 'block'; const w = tip.offsetWidth, vw = document.documentElement.clientWidth; tip.style.left = Math.min(Math.max(6, e.clientX - w / 2), vw - w - 6) + 'px'; tip.style.top = Math.max(6, e.clientY - tip.offsetHeight - 12) + 'px'; }, { passive: true }); }
/* "Needs Attention" replaced by earnings only (Zev, Dec 7, 2026: "remove that section ... unless upcoming earnings in the next 14 days") */
function attention(R) { const A = [];
  R.open.forEach(h => { const s = h.s || {}, de = daysTo((s.earn || {}).next);
    if (de != null && de >= 0 && de <= 14) A.push([de, `<b><a href="#/stock/${esc(h.t)}/earnings">${esc(h.t)}</a></b> reports earnings ${de === 0 ? 'today' : de === 1 ? 'tomorrow' : 'in ' + de + ' days'} (${esc(erOf(s))}).`]); });
  if (!A.length) return '';
  A.sort((a, b) => a[0] - b[0]);
  return card('Earnings In The Next 14 Days', A.length + ' stock' + (A.length === 1 ? '' : 's'), `<div class="mp-att">${A.map(a => `<div><span>📅</span><span>${a[1]}</span></div>`).join('')}</div>`); }

/* Month chart used by every holdings view (List on phones; Cards, Compact, Table, All Columns everywhere) — Zev, Dec 9, 2026 */
function mpSpark(t, cls = 'mp-lsp') { const z = ser(t).slice(-22); if (z.length < 3) return `<span class="${cls}"></span>`; const v = z.map(p => p.c), b = v[0], mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1, W = 80, H = 30, up = v[v.length - 1] >= b, c = up ? '#059669' : '#DC2626';
    const y = x => (H - 3 - (x - mn) / r * (H - 6)).toFixed(1), d = v.map((x, i) => (i ? 'L' : 'M') + (i / (v.length - 1) * W).toFixed(1) + ' ' + y(x)).join('');
    return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${W} ${H} L0 ${H} Z" fill="${up ? 'rgba(5,150,105,.14)' : 'rgba(220,38,38,.13)'}"/><line x1="0" x2="${W}" y1="${y(b)}" y2="${y(b)}" stroke="#94A3B8" stroke-dasharray="2 3" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; }
const COLS = [['t', 'Stock'], ['spark', '1 Month'], ['q', 'Shares'], ['avg', 'Avg Cost'], ['px', 'Price'], ['dayP', 'Today'], ['val', 'Value'], ['w', '% of Portfolio'], ['un', 'Gain $'], ['unP', 'Gain %'], ['lt', 'Long-Term / Short-Term'], ['ws', 'Score'], ['up', 'Analyst Upside'], ['er', 'Next Earnings']];
/* ===== Views (Zev, Dec 3, 2026): Cards · Table · All Columns, on My Portfolio and the Watchlist. "All Columns" is one stock per row
   with every screener column plus everything else we have; sortable, first column pinned, scrolls sideways. Choice saved per page. ===== */
const FCV = (s, k) => X.fcv ? X.fcv(s, k) : null;
const ZSV = (t, k) => { const z = (TW.ZS || {})[t]; return z && z[k] ? z[k] : null; }, ZN = { A: 5, B: 4, C: 3, D: 2, F: 1 };
const CONSR = { 'Strong Buy': 5, 'Moderate Buy': 4, 'Buy': 4, 'Hold': 3, 'Moderate Sell': 2, 'Sell': 2, 'Strong Sell': 1 };
const sgn = (v, d = 0) => v == null || !isFinite(v) ? '—' : `<span class="${cl(v)}">${pct(v, d)}</span>`;
const p0 = v => v == null || !isFinite(v) ? '—' : Math.round(v) + '%';
const topRisk = s => { const r = ((s || {}).risk || {}).r || {}; let b = null; Object.keys(r).forEach(k => { const e = (r[k] || {}).e; if (e != null && (!b || e > b[1])) b = [k, e]; }); return b; };
const RKN = { china: 'China', tariffs: 'Tariffs', ai: 'AI Slowdown', rates_high: 'Higher Rates', rates_low: 'Falling Rates', rare: 'Rare Earths', comp: 'Competition', policy: 'Policy', recession: 'Recession', funding: 'Needs Funding', concentration: 'Customer Concentration', valuation: 'Valuation' };
const lastPx = t => { const l = last(t); return l ? l.c : null; }, dayPx = t => { const a = last(t), b = prev(t); return a && b && b.c ? (a.c / b.c - 1) * 100 : null; };
const anUp = t => { const A = (TW.AN || {})[t], c = lastPx(t); return A && nz(A[0]) && c ? (A[0] / c - 1) * 100 : null; };
const FCOLS = [
  ['Position', 'q', 'Shares', r => r.h && r.h.q, r => r.h ? (+r.h.q.toFixed(4)).toLocaleString('en-US') : '—', 1],
  ['Position', 'avg', 'Avg Cost', r => r.h && r.h.avg, r => r.h ? usd(r.h.avg) : '—', 1],
  ['Position', 'cost', 'Cost Basis', r => r.h && r.h.cost, r => r.h ? usd0(r.h.cost) : '—', 1],
  ['Position', 'val', 'Value', r => r.h && r.h.val, r => r.h ? `<b>${usd0(r.h.val)}</b>` : '—', 1],
  ['Position', 'w', '% Of Portfolio', r => r.h && r.h.w, r => r.h && r.h.w != null ? r.h.w.toFixed(1) + '%' : '—', 1],
  ['Position', 'un', 'Gain $', r => r.h && r.h.un, r => r.h ? `<span class="${cl(r.h.un)}">${usd0(r.h.un)}</span>` : '—', 1],
  ['Position', 'unP', 'Gain %', r => r.h && r.h.unP, r => r.h ? sgn(r.h.unP, 1) : '—', 1],
  ['Position', 'unLT', 'Long-Term Gain', r => r.h && r.h.unLT, r => r.h ? `<span class="${cl(r.h.unLT)}">${usd0(r.h.unLT)}</span>` : '—', 1],
  ['Position', 'unST', 'Short-Term Gain', r => r.h && r.h.unST, r => r.h ? `<span class="${cl(r.h.unST)}">${usd0(r.h.unST)}</span>` : '—', 1],
  ['Position', 'ltQ', 'Shares Held 1 Yr+', r => r.h && r.h.ltQ, r => r.h ? (+r.h.ltQ.toFixed(2)).toLocaleString('en-US') : '—', 1],
  ['Price', 'spark', '1 Month Chart', r => null, r => mpSpark(r.t, 'mp-tsp'), 1],
  ['Price', 'px', 'Price', r => lastPx(r.t), r => usd(lastPx(r.t)), 1],
  ['Price', 'dayP', 'Today', r => dayPx(r.t), r => sgn(dayPx(r.t), 2), 1],
  ['Scores', 'ws', 'Tickerwise Score', r => r.s.ws, r => nz(r.s.ws) ? `<span class="mp-sc" style="background:${scCol(r.s.ws)[0]};color:${scCol(r.s.ws)[1]}">${r.s.ws}/10</span>` : '—', 1],
  ['Scores', 'zs', 'Zev Score', r => FCV(r.s, 'Zev Score'), r => nz(FCV(r.s, 'Zev Score')) ? FCV(r.s, 'Zev Score') : '—', 1],
  ['Scores', 'zk', 'Zacks Rank', r => FCV(r.s, 'Zacks Score'), r => nz(FCV(r.s, 'Zacks Score')) ? FCV(r.s, 'Zacks Score') : '—', 1],
  ['Scores', 'ss', 'Smart Score', r => FCV(r.s, 'Smart Score'), r => nz(FCV(r.s, 'Smart Score')) ? FCV(r.s, 'Smart Score') : '—', 1],
  ['Analysts', 'up', 'Analyst Upside', r => anUp(r.t), r => sgn(anUp(r.t)), 1],
  ['Analysts', 'tgt', 'Avg Price Target', r => ((TW.AN || {})[r.t] || [])[0], r => usd(((TW.AN || {})[r.t] || [])[0]), 1],
  ['Analysts', 'cons', 'Consensus', r => CONSR[((TW.AN || {})[r.t] || [])[7]] || null, r => { const v = ((TW.AN || {})[r.t] || [])[7]; return v && v !== 'void 0' ? esc(v) : '—'; }],
  ['Analysts', 'nan', 'Analysts', r => ((TW.AN || {})[r.t] || [])[9], r => ((TW.AN || {})[r.t] || [])[9] > 0 ? TW.AN[r.t][9] : '—', 1] /* funds have no analysts of their own: a dash, not 0 */,
  ['Pillars', 'pm', 'Momentum', r => (r.s.P || {}).m, r => nz((r.s.P || {}).m) ? r.s.P.m : '—', 1],
  ['Pillars', 'pe', 'Earnings', r => (r.s.P || {}).e, r => nz((r.s.P || {}).e) ? r.s.P.e : '—', 1],
  ['Pillars', 'pg', 'Growth', r => (r.s.P || {}).g, r => nz((r.s.P || {}).g) ? r.s.P.g : '—', 1],
  ['Pillars', 'pp', 'Profitability', r => (r.s.P || {}).p, r => nz((r.s.P || {}).p) ? r.s.P.p : '—', 1],
  ['Pillars', 'pb', 'Financial Health', r => (r.s.P || {}).b, r => nz((r.s.P || {}).b) ? r.s.P.b : '—', 1],
  ['Returns', 'r1m', '1M', r => (r.s.ret || {}).r1m, r => sgn((r.s.ret || {}).r1m), 1],
  ['Returns', 'r3m', '3M', r => (r.s.ret || {}).r3m, r => sgn((r.s.ret || {}).r3m), 1],
  ['Returns', 'r6m', '6M', r => (r.s.ret || {}).r6m, r => sgn((r.s.ret || {}).r6m), 1],
  ['Returns', 'rytd', 'YTD', r => (r.s.ret || {}).rytd, r => sgn((r.s.ret || {}).rytd), 1],
  ['Returns', 'r1y', '1Y', r => (r.s.ret || {}).r1y, r => sgn((r.s.ret || {}).r1y), 1],
  ['Technicals', 'off', 'Off 52W High', r => (r.s.tech || {}).off, r => sgn((r.s.tech || {}).off), 1],
  ['Technicals', 'v50', 'vs 50-Day', r => (r.s.tech || {}).v50, r => sgn((r.s.tech || {}).v50), 1],
  ['Technicals', 'v200', 'vs 200-Day', r => (r.s.tech || {}).v200, r => sgn((r.s.tech || {}).v200), 1],
  ['Technicals', 'rsi', 'RSI (14)', r => (r.s.tech || {}).rsi, r => nz((r.s.tech || {}).rsi) ? r.s.tech.rsi : '—', 1],
  ['Technicals', 'beta', 'Beta', r => r.s.beta, r => nz(r.s.beta) ? (+r.s.beta).toFixed(2) : '—', 1],
  ['Growth & Margins', 'rg', 'Revenue Growth', r => r.s.rg, r => sgn(r.s.rg), 1],
  ['Growth & Margins', 'gm', 'Gross Margin', r => (r.s.mg || {}).gross, r => p0((r.s.mg || {}).gross), 1],
  ['Growth & Margins', 'om', 'Operating Margin', r => (r.s.mg || {}).op, r => p0((r.s.mg || {}).op), 1],
  ['Growth & Margins', 'nm', 'Net Margin', r => (r.s.mg || {}).net, r => p0((r.s.mg || {}).net), 1],
  ['Growth & Margins', 'fm', 'FCF Margin', r => (r.s.mg || {}).fcf, r => p0((r.s.mg || {}).fcf), 1],
  ['Valuation', 'pettm', 'P/E', r => twPE.v(r.s), r => twPE.txt(r.s), 1],
  ['Valuation', 'fpe', 'Forward P/E', r => (r.s.val || {}).fpe > 0 ? r.s.val.fpe : null, r => (r.s.val || {}).fpe > 0 ? r.s.val.fpe.toFixed(1) : 'n/m', 1],
  ['Valuation', 'fpe2', 'Forward P/E 2Y', r => (r.s.val || {}).fpe2 > 0 ? r.s.val.fpe2 : null, r => (r.s.val || {}).fpe2 > 0 ? r.s.val.fpe2.toFixed(1) : nz((r.s.val || {}).fpe2) ? 'n/m' : '—', 1],
  ['Valuation', 'ps', 'P/S', r => (r.s.val || {}).ps, r => nz((r.s.val || {}).ps) ? r.s.val.ps.toFixed(1) : '—', 1],
  ['Valuation', 'peg', 'PEG', r => (r.s.val || {}).peg, r => nz((r.s.val || {}).peg) ? r.s.val.peg.toFixed(2) : '—', 1],
  ['Earnings', 'l8', 'Beat Rate (8 Qtrs)', r => (r.s.earn || {}).l8, r => p0((r.s.earn || {}).l8), 1],
  ['Earnings', 'l4', 'Beat Rate (4 Qtrs)', r => (r.s.earn || {}).l4, r => p0((r.s.earn || {}).l4), 1],
  ['Earnings', 'stk', 'Beat Streak', r => (r.s.earn || {}).streak, r => nz((r.s.earn || {}).streak) ? r.s.earn.streak : '—', 1],
  ['Earnings', 'er', 'Next Earnings', r => daysTo((r.s.earn || {}).next), r => { const d = daysTo((r.s.earn || {}).next); return d != null && d >= 0 ? `<span class="${d <= 14 ? 'mp-er' : ''}">${esc(erOf(r.s))}</span>` : '—'; }, 1],
  ['Zacks Style', 'zv', 'Value', r => ZN[ZSV(r.t, 'v')] || null, r => ZSV(r.t, 'v') || '—', 1],
  ['Zacks Style', 'zg', 'Growth', r => ZN[ZSV(r.t, 'g')] || null, r => ZSV(r.t, 'g') || '—', 1],
  ['Zacks Style', 'zm', 'Momentum', r => ZN[ZSV(r.t, 'm')] || null, r => ZSV(r.t, 'm') || '—', 1],
  ['Zacks Style', 'zvgm', 'VGM', r => ZN[ZSV(r.t, 'vgm')] || null, r => ZSV(r.t, 'vgm') || '—', 1],
  ['Zacks Style', 'zir', 'Industry Rank', r => ZSV(r.t, 'ir'), r => ZSV(r.t, 'ir') ? ZSV(r.t, 'ir') + ' of ' + (ZSV(r.t, 'irn') || '—') : '—', 1],
  /* Tickerwise Grades (December 30th, 2026; kit/grades.py, X[t].gr) */
  ...[['tgv', 'Value Grade', 0], ['tgg', 'Growth Grade', 1], ['tgm', 'Momentum Grade', 2], ['tgq', 'Quality Grade', 3], ['tgc', 'Calm Grade', 4], ['tgw', 'Goodwill', 5], ['tgd', 'Debt & Cash', 6], ['tga', 'All-Round', 11]].map(([k, n, i]) => ['Tickerwise Grades', k, n, r => { const g = (((TW.X || {})[r.t] || {}).gr || [])[i]; return g ? 'FDCBA'.indexOf(g) : null; }, r => { const g = (((TW.X || {})[r.t] || {}).gr || [])[i]; return g ? `<b style="color:${'AB'.includes(g) ? '#00A862' : g === 'C' ? '#B07A00' : '#D72B45'}">${g}</b>` : '—'; }, 1]),
  ['Tickerwise Grades', 'tgi', 'Industry Rank', r => { const g = ((TW.X || {})[r.t] || {}).gr || []; return g[8] || null; }, r => { const g = ((TW.X || {})[r.t] || {}).gr || []; return g[8] ? '#' + g[8] + ' of ' + g[9] : '—'; }, 1],
  ['Risk', 'rk', 'Average Risk', r => riskOf({ s: r.s }), r => { const v = riskOf({ s: r.s }); return v == null ? '—' : `<b style="color:${riskCol(v)}">${v.toFixed(1)}</b>`; }, 1],
  ['Risk', 'trk', 'Biggest Risk', r => (topRisk(r.s) || [])[1], r => { const b = topRisk(r.s); return b ? esc(RKN[b[0]] || b[0]) + ' (' + b[1] + ')' : '—'; }],
  ['About', 'th', 'Theme', r => r.s.th, r => esc(r.s.th || '—')],
  ['About', 'sec', 'Sector', r => r.s.sec, r => esc(r.s.sec || '—')]];
/* owner only (December 30th, 2026): Zacks, TipRanks and the Zev Score are not in the public data, so visitors don't get their columns */
/* Zev, December 30th, 2026: gone for everyone, owner included */ for (let i = FCOLS.length - 1; i >= 0; i--) if (FCOLS[i][0] === 'Zacks Style' || ['zs', 'zk', 'ss', 'cons'].includes(FCOLS[i][1])) FCOLS.splice(i, 1);
const FT = {};
/* a column added after a member saved an order goes next to its neighbor, not to the far right */
const slot = (out, all, k) => { const i = all.indexOf(k); for (let j = i + 1; j < all.length; j++) { const at = out.indexOf(all[j]); if (at >= 0) { out.splice(at, 0, k); return; } } out.push(k); };
/* Custom columns (Zev, Dec 3, 2026): members choose which columns show and in what order; saved as tw_cols and synced to their account. Default = every column. */
const colPref = () => { try { return JSON.parse(localStorage.getItem('tw_cols') || 'null') || null; } catch (e) { return null; } };
function colsFor(pos) { const all = FCOLS.filter(c => pos || c[0] !== 'Position'), P = colPref(); if (!P || !window.TWA || !TWA.member || !TWA.member()) return all;
  const by = {}; all.forEach(c => { by[c[1]] = c; }); const seen = {}, out = [];
  (P.o || []).forEach(k => { if (by[k] && !seen[k]) { seen[k] = 1; out.push(k); } }); const ids = all.map(c => c[1]); ids.forEach(k => { if (!seen[k]) slot(out, ids, k); });
  const hid = new Set(P.h || []); return out.filter(k => !hid.has(k)).map(k => by[k]); }
/* drag and drop with the six dots (Zev, December 27th, 2026; it had up and down arrows). The dragged line stays in the page and its neighbours move around it, so a finger never loses it. Near the top or bottom edge the window scrolls by itself. */
function dragList(box, ol, done) { const keys = () => [...ol.children].map(l => l.dataset.k), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const slide = (el, d) => { if (!calm && el.animate) el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 140, easing: 'ease-out' }); };
  ol.addEventListener('keydown', e => { const g = e.target.closest('.ft-gr'); if (!g || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); const li = g.closest('li'); if (e.key === 'ArrowUp') { const p = li.previousElementSibling; if (p) li.after(p); } else { const n = li.nextElementSibling; if (n) li.before(n); } done(keys()); li.scrollIntoView({ block: 'nearest' }); });
  ol.addEventListener('pointerdown', e => { const g = e.target.closest('.ft-gr'); if (!g || e.button > 0 || ol.querySelector('.drag')) return; e.preventDefault(); const li = g.closest('li'), id = e.pointerId, grab = e.clientY - li.getBoundingClientRect().top; let y = e.clientY, t = 0, raf = 0; g.focus({ preventScroll: true }); li.classList.add('drag'); box.classList.add('dragging');
    const place = () => { const R = ol.getBoundingClientRect(), h = li.offsetHeight; let top = li.getBoundingClientRect().top - t; const want = Math.max(R.top, Math.min(R.bottom - h, y - grab));
      for (let n; (n = li.nextElementSibling) && want > top + n.offsetHeight / 2;) { li.before(n); slide(n, h); top += n.offsetHeight; }
      for (let p; (p = li.previousElementSibling) && want < top - p.offsetHeight / 2;) { li.after(p); slide(p, -h); top -= p.offsetHeight; }
      t = want - top; li.style.transform = `translateY(${t}px)`; };
    let was = 0; const tick = now => { const k = was ? Math.min(60, now - was) / 16.7 : 1; was = now; const B = box.getBoundingClientRect(), f = box.querySelector('.ft-mb'), lo = f ? Math.min(B.bottom, f.getBoundingClientRect().top) : B.bottom, up = B.top + 70 - y, dn = y - (lo - 70), v = up > 0 ? -up : dn > 0 ? dn : 0; if (v) { box.scrollTop += Math.max(-22, Math.min(22, v / 3)) * k; place(); } raf = requestAnimationFrame(tick); };
    const move = ev => { if (ev.pointerId !== id) return; y = ev.clientY; place(); }, end = ev => { if (ev.pointerId !== id) return; cancelAnimationFrame(raf); ['pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => window.removeEventListener(n, i ? end : move)); li.style.transform = ''; li.classList.remove('drag'); box.classList.remove('dragging'); box.dataset.dg = Date.now(); slide(li, t); done(keys()); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); raf = requestAnimationFrame(tick); }); }
function colModal() { const m = window.TWA && TWA.member && TWA.member();
  const o = document.createElement('div'); o.className = 'ft-ov'; o.innerHTML = '<div class="ft-md" role="dialog" aria-label="Customize columns"></div>'; document.body.appendChild(o);
  const md = o.firstChild, close = () => o.remove(); o.addEventListener('click', e => { if (e.target === o && !(Date.now() - (+md.dataset.dg || 0) < 400)) close(); }); /* letting go of a dragged line outside the window must not close it */
  if (!m) { md.innerHTML = `<h3>Customize Your Columns</h3><p>Create a free account to pick which columns you see and put them in your own order. Your layout is saved to your account on every device.</p><div class="ft-mb"><button type="button" class="ft-pri" data-login="up">Create Free Account</button><button type="button" data-login="in">Log In</button><button type="button" class="ft-x">Not now</button></div>`; md.querySelector('.ft-x').onclick = close; md.querySelectorAll('[data-login]').forEach(b => b.addEventListener('click', () => setTimeout(close, 50))); return; }
  const P = colPref() || {}, all = FCOLS.slice(), by = {}; all.forEach(c => { by[c[1]] = c; });
  let order = []; const seen = {}; (P.o || []).forEach(k => { if (by[k] && !seen[k]) { seen[k] = 1; order.push(k); } }); { const ids = all.map(c => c[1]); ids.forEach(k => { if (!seen[k]) slot(order, ids, k); }); }
  let hid = new Set(P.h || []);
  const draw = () => { const y0 = md.scrollTop; md.innerHTML = `<h3>Customize Your Columns</h3><p>Tick the columns you want. To move one, press the dots and drag it. Position columns only show on My Portfolio. ${order.length - hid.size} of ${order.length} showing.</p>
    <div class="ft-mq"><button type="button" data-a="all">Show all</button><button type="button" data-a="none">Hide all</button><button type="button" data-a="reset">Reset to default</button></div>
    <ol class="ft-ml">${order.map((k, i) => `<li data-k="${k}" class="${hid.has(k) ? 'off' : ''}"><label><input type="checkbox" ${hid.has(k) ? '' : 'checked'}> <b>${by[k][2]}</b> <em>${by[k][0]}</em></label><button type="button" class="ft-gr" aria-label="Drag to move ${by[k][2]}, or use the up and down arrow keys" title="Drag to move"><svg viewBox="0 0 16 24" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="11" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="11" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="11" cy="19" r="2"/></svg></button></li>`).join('')}</ol>
    <div class="ft-mb"><button type="button" class="ft-pri" data-a="save">Save</button><button type="button" class="ft-x">Cancel</button></div>`;
    md.querySelector('.ft-x').onclick = close;
    md.querySelectorAll('.ft-ml li').forEach(li => { const k = li.dataset.k; li.querySelector('input').onchange = e => { if (e.target.checked) hid.delete(k); else hid.add(k); draw(); }; });
    dragList(md, md.querySelector('.ft-ml'), L => { order = L; }); md.scrollTop = y0;
    md.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a;
      if (a === 'all') { hid = new Set(); draw(); } else if (a === 'none') { hid = new Set(order); draw(); } else if (a === 'reset') { order = all.map(c => c[1]); hid = new Set(); draw(); }
      else if (a === 'save') { try { localStorage.setItem('tw_cols', JSON.stringify({ o: order, h: [...hid] })); } catch (e) {} close(); document.querySelectorAll('.ft-host').forEach(h => { const t = h.querySelector('.ft'); if (t) h.innerHTML = ftable(t.dataset.ft); }); } }); };
  draw(); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.ft-cust'); if (b) colModal(); });
function ftable(id) { const T = FT[id]; if (!T) return ''; const pos = T.rows.some(r => r.h), C = colsFor(pos), [sk, sd] = T.sort, sc = C.find(c => c[1] === sk);
  const L = T.rows.slice().sort((a, b) => { if (sk === 't') return a.t.localeCompare(b.t) * sd; if (!sc) return 0; const x = sc[3](a), y = sc[3](b); if (!nz(x) && !nz(y)) return 0; if (!nz(x)) return 1; if (!nz(y)) return -1; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sd; });
  const groups = []; C.forEach(c => { const g = groups[groups.length - 1]; if (g && g[0] === c[0]) g[1]++; else groups.push([c[0], 1]); });
  const ar = k => sk === k ? (sd > 0 ? ' ▲' : ' ▼') : '';
  return `<div class="ft-tb"><button type="button" class="ft-cust">⚙ Customize Columns</button><span>${C.length} columns · scroll sideways for more</span></div><div class="ft-w"><table class="ft" data-ft="${id}"><thead><tr class="ft-g"><th></th>${groups.map(g => `<th colspan="${g[1]}">${g[0]}</th>`).join('')}</tr><tr><th data-k="t">Stock${ar('t')}</th>${C.map(c => `<th data-k="${c[1]}">${c[2]}${ar(c[1])}</th>`).join('')}</tr></thead><tbody>${L.map(r => `<tr><td>${r.s.t ? `<a href="#/stock/${esc(r.t)}"><b>${esc(r.t)}</b></a>` : `<b>${esc(r.t)}</b>`}<small>${esc(r.s.n || '')}</small></td>${C.map(c => `<td>${c[4](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mp-note">Tap any column heading to sort. Prices are the last close. Risk: 1 = low, 10 = high, across 12 risks. Yellow = earnings within 14 days.</p>`; }
document.addEventListener('click', e => { const th = e.target.closest && e.target.closest('.ft th[data-k]'); if (!th) return; const tb = th.closest('.ft'), id = tb.dataset.ft, T = FT[id]; if (!T) return; const k = th.dataset.k;
  T.sort = T.sort[0] === k ? [k, -T.sort[1]] : [k, ['t', 'zk', 'pettm', 'fpe', 'fpe2', 'ps', 'peg', 'rsi', 'er', 'zir', 'tgi', 'rk', 'trk'].includes(k) ? 1 : -1]; const w = tb.closest('.ft-host'); if (!w) return; const sc = w.querySelector('.ft-w'), sl = sc ? sc.scrollLeft : 0, y = window.scrollY; w.innerHTML = ftable(id); const sc2 = w.querySelector('.ft-w'); if (sc2) sc2.scrollLeft = sl; window.scrollTo(window.scrollX, y); }); /* sorting keeps the sideways and page scroll position (Zev, Dec 3, 2026) */
const VIEWS = [['cards', 'Cards'], ['table', 'Table'], ['full', 'All Columns']];
const VIEWS_MP = [['list', 'List'], ['cards', 'Cards'], ['compact', 'Compact'], ['table', 'Table'], ['full', 'All Columns']]; /* List and Compact added for phones (Zev, Dec 8, 2026) */
const viewBar = (key, cur, V = key === 'tw_mp_view' ? VIEWS_MP : VIEWS) => `<div class="ft-vb" data-vk="${key}" role="group" aria-label="Choose view"><span>View</span>${V.map(v => `<button type="button" data-v="${v[0]}" class="${cur === v[0] ? 'on' : ''}">${v[1]}</button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.ft-vb button[data-v]'); if (!b) return; const bar = b.closest('.ft-vb'), key = bar.dataset.vk, host = bar.parentNode;
  try { localStorage.setItem(key, b.dataset.v); } catch (x) {} host.setAttribute('data-view', b.dataset.v); bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
const mpPhone = () => !!(window.matchMedia && matchMedia('(max-width:640px)').matches);
const getView = key => { let v = ''; try { v = localStorage.getItem(key) || ''; } catch (e) {} if (v === 'list' && !mpPhone()) v = 'table'; /* List is a phone view only (Dec 9, 2026) */ if ((key === 'tw_mp_view' ? VIEWS_MP : VIEWS).some(x => x[0] === v)) return v; return key === 'tw_mp_view' && window.matchMedia && matchMedia('(max-width:640px)').matches ? 'list' : 'table'; }; /* phones open on List (Dec 8, 2026) */ /* no saved choice: phones open on Cards, computers on Table, and that button is highlighted (Zev, Dec 3, 2026) */
{ const c = document.createElement('style'); c.textContent = `.ft-vb{display:flex;align-items:center;gap:6px;margin:0 0 12px;flex-wrap:wrap}.ft-vb span{font:700 12px Inter,sans-serif;color:#64748B;margin-right:2px}.ft-vb button{font:700 13px Inter,sans-serif;padding:7px 12px;border-radius:999px;border:1.5px solid var(--line,#E2E8F0);background:#fff;color:#0B1B3F;cursor:pointer}.ft-vb button.on{background:#0B1B3F;color:#fff;border-color:#0B1B3F}
.ft-host{display:none}.ft-w{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;background:#fff;max-width:100%}
.ft{border-collapse:separate;border-spacing:0;font:500 13px Inter,sans-serif;width:max-content;min-width:100%}.ft th{background:#F8FAFC;font:700 11.5px Inter,sans-serif;color:#475569;padding:8px 10px;text-align:center;border-bottom:1px solid #E2E8F0;white-space:nowrap;cursor:pointer;user-select:none}
.ft tr.ft-g th{cursor:default;font:800 10.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#94A3B8;background:#F1F5F9;border-left:1px solid #E2E8F0}
.ft td{padding:8px 10px;text-align:center;border-bottom:1px solid #EEF2F7;white-space:nowrap}.ft td:first-child,.ft th:first-child{position:sticky;left:0;z-index:2;text-align:left;background:#fff;box-shadow:1px 0 0 #E2E8F0;min-width:120px;max-width:170px}.ft th:first-child{background:#F8FAFC}.ft tr:not(.ft-g) th:not(:first-child){white-space:normal;width:76px;min-width:58px;max-width:92px;line-height:1.25;vertical-align:middle;overflow-wrap:normal;word-break:normal}
.ft td:first-child small{display:block;font-size:11px;color:#64748B;overflow:hidden;text-overflow:ellipsis;max-width:160px}.ft tr:hover td{background:#FAFCFF}.ft .mp-sc{display:inline-block;padding:1px 8px;border-radius:999px;font-weight:800}.ft .up{color:#047857;font-weight:700}.ft .dn{color:#B91C1C;font-weight:700}
.ft-cards{display:none;flex-direction:column;gap:10px}
[data-view=full]>.ft-host{display:block}[data-view=full] .mp-hc,[data-view=full] .mp-sortbar,[data-view=full] .mp-tw,[data-view=full]>.mp-note,[data-view=full]>.wl-orig,[data-view=full]>.ft-cards{display:none!important}
[data-view=table] .mp-hc,[data-view=table] .mp-sortbar,[data-view=table]>.ft-cards{display:none!important}[data-view=table] .mp-tw{display:block!important}[data-view=table]>.wl-orig{display:block!important}
[data-view=cards] .mp-tw,[data-view=cards]>.wl-orig{display:none!important}[data-view=cards] .mp-hc{display:flex!important}[data-view=cards] .mp-sortbar{display:flex!important}[data-view=cards]>.ft-cards{display:flex!important}
.ft-cards>a{display:block;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:12px 14px;text-decoration:none;color:#0B1B3F;background:#fff}.ft-cards .r1{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.ft-cards .r1 b{font:800 17px 'Space Grotesk',sans-serif}.ft-cards .nm{font-size:12px;color:#64748B;margin:6px 0 8px}.ft-cards .g{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px}.ft-cards .g div{display:flex;justify-content:space-between;gap:6px}.ft-cards .g em{font-style:normal;color:#64748B}.ft-cards .up{color:#047857;font-weight:700}.ft-cards .dn{color:#B91C1C;font-weight:700}.ft-cards .mp-sc{display:inline-block;padding:0 8px;border-radius:999px;font-weight:800}
.ft-tb{display:flex;align-items:center;gap:10px;margin:0 0 8px;flex-wrap:wrap}.ft-tb span{font-size:12px;color:#64748B}.ft-cust{font:700 13px Inter,sans-serif;padding:7px 12px;border-radius:10px;border:1.5px solid var(--line,#E2E8F0);background:#fff;cursor:pointer}
.ft-ov{position:fixed;inset:0;background:rgba(11,27,63,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}.ft-md{background:#fff;border-radius:18px;max-width:520px;width:100%;max-height:85vh;overflow-y:auto;padding:20px;box-sizing:border-box}.ft-md h3{margin:0 0 6px;font:800 20px 'Space Grotesk',sans-serif}.ft-md p{margin:0 0 12px;color:#475569;font-size:14px;line-height:1.5}
.ft-mq{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.ft-mq button,.ft-mb button{font:700 13px Inter,sans-serif;padding:8px 12px;border-radius:10px;border:1.5px solid var(--line,#E2E8F0);background:#fff;cursor:pointer}.ft-mb{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;position:sticky;bottom:-20px;background:#fff;padding:10px 0}.ft-pri{background:#0B1B3F!important;color:#fff;border-color:#0B1B3F!important}
.ft-ml{list-style:none;margin:0;padding:0;border:1.5px solid #EEF2F7;border-radius:12px}.ft-ml li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-bottom:1px solid #EEF2F7;font-size:13.5px}.ft-ml li.off b{color:#94A3B8}.ft-ml label{display:flex;align-items:center;gap:8px;min-width:0;flex:1}.ft-ml em{font-style:normal;font-size:11px;color:#94A3B8}.ft-gr{flex:none;display:grid;place-items:center;width:44px;height:38px;margin:-3px -4px -3px 0;border:0;border-radius:10px;background:none;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent}.ft-gr svg{width:15px;height:22px;fill:#64748B}.ft-gr:hover{background:#EEF4FF}.ft-gr:hover svg{fill:#1E4FD8}.ft-ml li{background:#fff}.ft-ml li:first-child{border-radius:12px 12px 0 0}.ft-ml li:last-child{border-radius:0 0 12px 12px;border-bottom:0}.ft-ml li.drag{border-radius:12px;position:relative;z-index:2;background:#F2F6FF;box-shadow:0 10px 26px rgba(11,27,63,.24)}.ft-ml li.drag .ft-gr svg{fill:#1E4FD8}.ft-md.dragging,.ft-md.dragging .ft-gr{cursor:grabbing;user-select:none;-webkit-user-select:none}
@media(min-width:721px){.ft-cards{display:none;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}[data-view=cards]>.ft-cards{display:grid!important}}
/* holdings cards on desktop (their styles were phone-only, so Cards on a computer showed bare text; Dec 7, 2026) */
.mp-hc>a{display:block;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;padding:12px 14px;text-decoration:none;color:#0B1B3F;background:#fff;min-width:0}.mp-hc>a:hover{border-color:#93C5FD;box-shadow:0 4px 14px rgba(15,23,42,.06)}
.mp-hc .r1{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.mp-hc .r1 b{font:800 17px 'Space Grotesk',sans-serif}.mp-hc .r1 span{font:800 16px Inter,sans-serif}.mp-hc .nm{font-size:12px;color:#64748B;margin:6px 0 8px}
.mp-hc .g{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px}.mp-hc .g div{display:flex;justify-content:space-between;gap:6px;min-width:0}.mp-hc .g em{font-style:normal;color:#64748B}.mp-hc .mp-sc{display:inline-block;height:20px;line-height:20px;padding:0 8px!important;border-radius:999px}.mp-hc .up{color:#047857;font-weight:700}.mp-hc .dn{color:#B91C1C;font-weight:700}
/* List and Compact holdings views (Zev, Dec 8, 2026) */
svg.mp-tsp,span.mp-tsp{display:block;width:72px;height:26px}td.mp-tsp{width:80px;padding-top:4px;padding-bottom:4px}.mp-hcsp{display:block;width:100%;height:34px;margin:2px 0 8px}@media(min-width:641px){.ft-vb[data-vk="tw_mp_view"] button[data-v="list"]{display:none}}
.mp-ls,.mp-cp{display:none}[data-view=list] .mp-ls{display:block}[data-view=compact] .mp-cp{display:block}
[data-view=list] .mp-hc,[data-view=list] .mp-tw,[data-view=compact] .mp-hc,[data-view=compact] .mp-tw,[data-view=compact] .mp-sortbar{display:none!important}[data-view=list] .mp-sortbar{display:flex!important}
.mp-lsn{margin:0 0 6px;font-size:11.5px;color:#94A3B8}.mp-ls{border:1.5px solid var(--line,#E2E8F0);border-radius:14px;background:#fff;padding:2px 14px}
.mp-ls>a{display:grid;grid-template-columns:minmax(0,1fr) 84px auto;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #EEF2F7;text-decoration:none;color:#0B1B3F}.mp-ls>a:last-child{border-bottom:0}
.mp-lst{display:flex;flex-direction:column;min-width:0}.mp-lst b{font:800 16px 'Space Grotesk',Inter,sans-serif}.mp-lst small{font-size:12.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mp-lsp{display:block;width:84px;height:30px}.mp-lsr{display:flex;flex-direction:column;align-items:flex-end;gap:3px;min-width:84px}.mp-lsr b{font:700 15px Inter,sans-serif}
.mp-lsr em{font:800 12.5px Inter,sans-serif;font-style:normal;color:#fff;border-radius:7px;padding:3px 8px;min-width:58px;text-align:center}.mp-lsr em.u{background:#059669}.mp-lsr em.d{background:#DC2626}.mp-lsr em.z{background:#94A3B8}.mp-lsr small{font-size:11.5px;color:#64748B}
.mp-cp{overflow-x:auto;border:1.5px solid var(--line,#E2E8F0);border-radius:14px;background:#fff}.mp-t.mp-tc{width:100%;min-width:0;border-collapse:collapse;font-size:13.5px}.mp-tc th{font:700 11.5px Inter,sans-serif;color:#475569;background:#F8FAFC;padding:9px 8px;text-align:right;cursor:pointer;white-space:nowrap}.mp-tc th:first-child,.mp-tc td:first-child{text-align:left}
.mp-tc td{padding:9px 8px;text-align:right;border-top:1px solid #EEF2F7;white-space:nowrap}.mp-tc td:first-child a{font-weight:800;color:#0B1B3F;text-decoration:none}.mp-tc .up{color:#047857;font-weight:700}.mp-tc .dn{color:#B91C1C;font-weight:700}
@media(max-width:640px){.mp-ls{padding:0 12px}.mp-ls>a{grid-template-columns:minmax(0,1fr) 64px auto;gap:10px}.mp-lsp{width:64px}.mp-lsr{min-width:76px}.mp-t.mp-tc{font-size:12px}.mp-tc th,.mp-tc td{padding:8px 4px}.mp-tc th{font-size:11px}}
@media(min-width:641px){.ft-cards .nm{line-height:18px;min-height:36px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mp-hc .nm{line-height:18px;min-height:36px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}[data-view=cards] .mp-hc{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}}`; document.head.appendChild(c); }
function holdings(R) {
  const v = (h, k) => k === 'ws' ? (h.s || {}).ws : k === 'up' ? upside(h) : k === 'er' ? daysTo(((h.s || {}).earn || {}).next) : k === 'lt' ? h.ltQ : k === 't' ? h.t : h[k];
  const L = R.open.slice().sort((a, b) => { const x = v(a, SORT[0]), y = v(b, SORT[0]); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (x < y ? -1 : x > y ? 1 : 0) * SORT[1]; });
  const cards = `<div class="mp-sortbar">Sort by <select id="mp-sortsel">${[['val', 'Value'], ['unP', 'Gain %'], ['un', 'Gain $'], ['dayP', 'Today'], ['ws', 'Score'], ['up', 'Analyst Upside'], ['er', 'Next Earnings'], ['t', 'Name']].map(o => `<option value="${o[0]}"${SORT[0] === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div>
    <div class="mp-hc">${L.map(h => { const s = h.s || {}, up = upside(h), de = daysTo((s.earn || {}).next), sc = nz(s.ws) ? scCol(s.ws) : null;
      return `<a href="${s.t ? '#/stock/' + esc(h.t) : '#/myportfolio'}"><div class="r1"><b>${esc(h.t)}</b><span>${usd0(h.val)}</span></div><div class="nm">${esc(s.n || 'Not covered: cost only')}${h.w != null ? ' · ' + h.w.toFixed(1) + '% of portfolio' : ''}</div>${mpSpark(h.t, 'mp-hcsp')}
        <div class="g"><div><em>Shares</em><b>${(+h.q.toFixed(4)).toLocaleString('en-US')}</b></div><div><em>Avg cost</em><b>${usd(h.avg)}</b></div>
        <div><em>Today</em><b class="${cl(h.dayP)}">${pct(h.dayP, 2)}</b></div><div><em>Price</em><b>${usd(h.px)}</b></div>
        <div><em>Gain</em><b class="${cl(h.un)}">${usd0(h.un)}</b></div><div><em>Gain %</em><b class="${cl(h.unP)}">${pct(h.unP)}</b></div>
        <div><em>Long-term</em><b class="${cl(h.unLT)}">${usd0(h.unLT)}</b></div><div><em>Short-term</em><b class="${cl(h.unST)}">${usd0(h.unST)}</b></div>
        <div><em>Score</em>${sc ? `<b class="mp-sc" style="background:${sc[0]};color:${sc[1]};min-width:0;padding:1px 7px">${s.ws}/10</b>` : '<b>—</b>'}</div><div><em>Upside</em><b class="${cl(up)}">${pct(up)}</b></div>
        <div style="grid-column:1/-1"><em>Next earnings</em>${s.earn && s.earn.next && de != null && de >= 0 ? `<b class="${de <= 14 ? 'mp-er' : ''}">${esc(erOf(s))}</b>` : '<b>—</b>'}</div></div></a>`; }).join('')}</div>`;
  const list = `<div class="mp-ls"><p class="mp-lsn">Chart: last month · dotted line = a month ago · pill = today</p>${L.map(h => { const s = h.s || {}, d = h.dayP;
    return `<a href="${s.t ? '#/stock/' + esc(h.t) : '#/myportfolio'}"><span class="mp-lst"><b>${esc(h.t)}</b><small>${esc(s.n || 'Not covered')}</small></span>${mpSpark(h.t)}<span class="mp-lsr"><b>${usd(h.px)}</b><em class="${d > 0 ? 'u' : d < 0 ? 'd' : 'z'}">${pct(d, 2)}</em><small>${usd0(h.val)}</small></span></a>`; }).join('')}</div>`;
  const CC = [['t', 'Stock'], ['spark', '1M'], ['px', 'Price'], ['dayP', 'Today'], ['val', 'Value'], ['unP', 'Gain %']];
  const compact = `<div class="mp-cp"><table class="mp-t mp-tc"><thead><tr>${CC.map(c => `<th data-s="${c[0]}">${c[1]}${SORT[0] === c[0] ? (SORT[1] > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead><tbody>${L.map(h => { const s = h.s || {};
    return `<tr><td>${s.t ? `<a href="#/stock/${esc(h.t)}">${esc(h.t)}</a>` : `<b>${esc(h.t)}</b>`}</td><td class="mp-tsp">${mpSpark(h.t, 'mp-tsp')}</td><td>${usd0(h.px)}</td><td class="${cl(h.dayP)}">${pct(h.dayP)}</td><td>${usd0(h.val)}</td><td class="${cl(h.unP)}">${pct(h.unP)}</td></tr>`; }).join('')}</tbody></table></div>`;
  FT.mp = { rows: L.map(h => ({ t: h.t, s: h.s || {}, h })), sort: (FT.mp && FT.mp.sort) || ['val', -1] }; const MV = getView('tw_mp_view');
  return `<div class="ft-vh" data-view="${MV}">` + viewBar('tw_mp_view', MV) + cards + list + compact + `<div class="ft-host">${ftable('mp')}</div>` + `<div class="mp-tw"><table class="mp-t"><thead><tr>${COLS.map(c => `<th data-s="${c[0]}">${c[1]}${SORT[0] === c[0] ? (SORT[1] > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead><tbody>${L.map(h => { const s = h.s || {}, up = upside(h), de = daysTo((s.earn || {}).next), sc = nz(s.ws) ? scCol(s.ws) : null;
    return `<tr><td>${s.t ? `<a href="#/stock/${esc(h.t)}">${esc(h.t)}</a>` : `<b>${esc(h.t)}</b>`}<br><small>${esc(s.n || 'Not covered: cost only')}</small></td><td class="mp-tsp">${mpSpark(h.t, 'mp-tsp')}</td><td>${(+h.q.toFixed(4)).toLocaleString('en-US')}</td><td>${usd(h.avg)}</td><td>${usd(h.px)}</td>
      <td class="${cl(h.dayP)}">${pct(h.dayP, 2)}</td><td><b>${usd0(h.val)}</b></td><td>${h.w != null ? h.w.toFixed(1) + '%' : '—'}</td><td class="${cl(h.un)}">${usd0(h.un)}</td><td class="${cl(h.unP)}">${pct(h.unP)}</td>
      <td>${h.px != null ? `<span class="${cl(h.unLT)}">${usd0(h.unLT)}</span> / <span class="${cl(h.unST)}">${usd0(h.unST)}</span><br><small>${(+h.ltQ.toFixed(2))} of ${(+h.q.toFixed(2))} shares held 1 year+</small>` : '—'}</td>
      <td>${sc ? `<span class="mp-sc" style="background:${sc[0]};color:${sc[1]}">${s.ws}/10</span>` : '—'}</td><td class="${cl(up)}">${pct(up)}</td>
      <td>${s.earn && s.earn.next && de != null && de >= 0 ? `<span class="${de <= 14 ? 'mp-er' : ''}">${esc(erOf(s))}</span>` : '—'}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="mp-note">Prices are the last close. Long-term = shares held more than one year (oldest shares count as sold first). Analyst Upside = average analyst price target vs the last close. Yellow = earnings within 14 days.</p></div>`; }

function alloc(R, wl) { const by = (f) => { const o = {}; R.open.forEach(h => { if (h.w == null) return; const k = f(h) || 'Other'; o[k] = (o[k] || 0) + h.w; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const cz = L => { if (R.cash && R.tot) { L.push(['Cash', R.cash / R.tot * 100]); L.sort((a, b) => b[1] - a[1]); } return L; }, sec = cz(by(h => (h.s || {}).sec)), th = cz(by(h => (h.s || {}).th)), W = [];
  if (!wl) R.open.filter(h => h.w > 20).forEach(h => W.push(`<b>${esc(h.t)}</b> is ${h.w.toFixed(0)}% of the portfolio: one stock this large can swing your whole result.`));
  sec.filter(x => x[1] > 40 && x[0] !== 'Cash').forEach(x => W.push(`${x[1].toFixed(0)}% is in <b>${esc(x[0])}</b>: a slump in that sector would hit hard.`));
  if (!wl && R.open.length && R.open.length < 5) W.push(`Only ${R.open.length} holding${R.open.length === 1 ? '' : 's'}: consider whether you're diversified enough.`);
  const bars = L => `<div class="mp-al">${L.slice(0, 8).map(([k, v]) => `<div><span>${esc(k)}</span><i style="width:${Math.max(2, v)}%"></i><em>${v.toFixed(1)}%</em></div>`).join('')}</div>`;
  return `<div class="mp-bar" style="margin-bottom:10px"><span class="mp-seg" id="mp-alt"><button type="button" class="on b" data-a="sec">Sector</button><button type="button" class="b" data-a="th">Theme</button></span></div>
    <div id="mp-al-sec">${bars(sec)}</div><div id="mp-al-th" hidden>${bars(th)}</div>
    ${W.length ? `<div class="mp-att" style="margin-top:12px">${W.map(w => `<div><span>⚠️</span><span>${w}</span></div>`).join('')}</div>` : `<p class="mp-note">✅ ${wl ? 'No sector is over 40% of your list.' : 'No single stock over 20% and no sector over 40%.'}</p>`}`; }

function txTable(P) { const T = P.tx.slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
  return `<div class="mp-tw"><table class="mp-t mp-tx" style="min-width:640px"><thead><tr><th>Stock</th><th>Type</th><th>Date</th><th>Shares</th><th>Price</th><th>Fees</th><th>Total</th><th></th></tr></thead><tbody>${T.map(x => `<tr><td><b>${esc(x.t)}</b></td><td class="${x.k === 'b' ? 'up' : 'dn'}">${x.k === 'b' ? 'Buy' : 'Sell'}</td><td>${fmtD(x.d)}</td><td>${(P.lock ? +(+x.q).toFixed(3) : +x.q).toLocaleString('en-US')}</td><td>${usd(+x.p)}</td><td>${usd(+x.f || 0)}</td><td>${usd(+x.q * +x.p + (x.k === 'b' ? 1 : -1) * (+x.f || 0))}</td><td>${P.lock ? '' : `<button class="mp-x" data-dt="${esc(x.id)}" title="Delete this trade" aria-label="Delete trade">✕</button>`}</td></tr>`).join('')}</tbody></table></div>`; }

function closedTable(R) { return `<div class="mp-tw"><table class="mp-t mp-sm" style="min-width:520px"><thead><tr><th>Stock</th><th>Shares Sold</th><th>Realized Gain</th><th>Long-Term</th><th>Short-Term</th></tr></thead><tbody>${R.closed.map(h => `<tr><td><b>${esc(h.t)}</b></td><td>${(+h.sold.toFixed(4)).toLocaleString('en-US')}</td><td class="${cl(h.real)}">${usd0(h.real)}</td><td class="${cl(h.realLT)}">${usd0(h.realLT)}</td><td class="${cl(h.realST)}">${usd0(h.realST)}</td></tr>`).join('')}</tbody></table></div>`; }

function divBlock(P) { const D = P.div.slice().sort((a, b) => a.d < b.d ? 1 : -1);
  return `<label class="d5-sw"><input type="checkbox" id="d5-auto"${P.noAuto ? '' : ' checked'}> Add my dividends automatically</label><p style="margin:0 0 10px;font-size:14px;line-height:1.55">They count in your Total Return, and you can see them under Holdings. Type one in only if you got a different amount, or for a stock we don't follow. Yours replaces ours, so nothing is counted twice.</p>
    <div class="mp-f"><label>Stock<input id="mp-dt" list="mp-dl" placeholder="Ticker" autocapitalize="characters"></label><label>Date Paid<input id="mp-dd" type="date" max="${today()}" value="${today()}"></label><label>Amount Received $<input id="mp-da" type="number" min="0" step="any" placeholder="e.g. 42.50"></label><button class="mp-btn g" id="mp-dadd" type="button">Add Dividend</button></div>
    ${D.length ? `<div class="mp-tw" style="margin-top:12px"><table class="mp-t mp-sm" style="min-width:420px"><thead><tr><th>Stock</th><th>Date</th><th>Amount</th><th></th></tr></thead><tbody>${D.map(d => `<tr><td><b>${esc(d.t)}</b></td><td>${fmtD(d.d)}</td><td>${usd(+d.a)}</td><td><button class="mp-x" data-dd="${esc(d.id)}" aria-label="Delete dividend">✕</button></td></tr>`).join('')}</tbody></table></div>` : ''}`; }

function importBlock() { return `<p style="margin:0 0 10px;font-size:14px;line-height:1.55">Download your transactions or positions as a CSV from your broker, open it, copy everything and paste it here. We read Schwab, Fidelity and Robinhood exports, or simple lines like <code>NVDA, 10, 120.50, 2024-03-01</code> (ticker, shares, price, date; a minus sign before the shares means a sell). Nothing is uploaded: it's read right here in your browser.</p>
  <textarea class="mp-ta" id="mp-csv" rows="6" style="width:100%;box-sizing:border-box" placeholder="Paste your broker's CSV here"></textarea>
  <div class="mp-bar" style="margin-top:10px"><button class="mp-btn" id="mp-prev" type="button">Read It</button><span id="mp-imsg" class="mp-note" style="margin:0"></span></div><div id="mp-iprev"></div>`; }

/* ---------- import parser ---------- */
const CSVL = line => { const o = []; let c = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"') { if (line[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',' || ch === '\t') { o.push(c.trim()); c = ''; } else c += ch; } o.push(c.trim()); return o; };
const num = s => { if (s == null) return null; const t = String(s).replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1'); const v = parseFloat(t); return isFinite(v) ? v : null; };
const pdate = s => { s = String(s || '').trim().split(/\s+as of\s+/i).pop().split(' ')[0]; let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0'); } return null; };
function parseImport(txt) {
  const lines = String(txt || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean), out = [], skip = [];
  let hi = -1, H = [];
  for (let i = 0; i < Math.min(lines.length, 15); i++) { const c = CSVL(lines[i]).map(x => x.toLowerCase()); if (c.some(x => /^(symbol|ticker|instrument)$/.test(x))) { hi = i; H = c; break; } }
  if (hi < 0) { /* simple lines: T, shares, price, date */
    lines.forEach(l => { const c = l.split(/[\s,;\t]+/).filter(Boolean); const t = (c[0] || '').toUpperCase().replace(/^\$/, ''), q = num(c[1]), p = num(c[2]), d = pdate(c[3]) || today();
      if (/^[A-Z][A-Z.\-]{0,7}$/.test(t) && q && p) out.push({ t, k: q < 0 ? 's' : 'b', q: Math.abs(q), p, f: 0, d }); else skip.push(l); });
    return { out, skip, kind: 'lines' }; }
  const col = (...re) => { for (const r of re) { const i = H.findIndex(h => r.test(h)); if (i >= 0) return i; } return -1; };
  const iS = col(/^(symbol|ticker|instrument)$/), iQ = col(/^(quantity|qty|shares)$/, /quantity/), iP = col(/^price( \(\$\))?$/, /^price/), iD = col(/^(date|trade date|run date|activity date|transaction date)$/, /date/),
    iA = col(/^(action|trans code|transaction type)$/, /action|trans code/, /^type$/), iF = col(/fees|commission/), iF2 = H.findIndex(h => /^fees/.test(h)), iC = col(/cost basis( total)?$/, /^cost basis/), iAvg = col(/average cost|avg cost|price paid|cost\/share|cost per share/);
  const positions = iA < 0 && iD < 0; /* a positions export: one holding per row, no trade dates */
  lines.slice(hi + 1).forEach(l => { const c = CSVL(l), t = (c[iS] || '').toUpperCase().replace(/^\$/, '').trim();
    if (!/^[A-Z][A-Z.\-]{0,7}$/.test(t) || /^(CASH|TOTAL|PENDING|ACCOUNT)/.test(t)) { if (l.length > 3) skip.push(l); return; }
    let q = num(c[iQ]); if (!q) { skip.push(l); return; }
    if (positions) { const avg = num(c[iAvg]) || (num(c[iC]) && q ? num(c[iC]) / q : null); if (!avg) { skip.push(l); return; } out.push({ t, k: 'b', q: Math.abs(q), p: avg, f: 0, d: today(), noDate: 1 }); return; }
    const a = (c[iA] || '').toLowerCase(); let k = null;
    if (/\b(buy|bought|bto|reinvest)/.test(a) || a === 'buy') k = 'b'; else if (/\b(sell|sold|stc)/.test(a)) k = 's'; else if (!a && q) k = q < 0 ? 's' : 'b';
    if (!k) { skip.push(l); return; }
    const p = num(c[iP]); if (!p) { skip.push(l); return; }
    out.push({ t, k, q: Math.abs(q), p: Math.abs(p), f: Math.abs(num(c[iF]) || 0) + (iF2 >= 0 && iF2 !== iF ? Math.abs(num(c[iF2]) || 0) : 0), d: pdate(c[iD]) || today() }); });
  return { out, skip, kind: positions ? 'positions' : 'trades' }; }

/* ---------- actions ---------- */
function canAdd(st, t) { if (allTickers(st).includes(t)) return true; const lim = LIM(); if (allTickers(st).length < lim) return true; pop('portfolio', lim); return false; }
function wire(st, P, R) {
  const rerender = () => { const a = $('.mp-tw'), b = $('#mp-hold .ft-w'), la = a ? a.scrollLeft : 0, lb = b ? b.scrollLeft : 0, y = window.scrollY; page(); const a2 = $('.mp-tw'), b2 = $('#mp-hold .ft-w'); if (a2) a2.scrollLeft = la; if (b2) b2.scrollLeft = lb; window.scrollTo(window.scrollX, y); };
  if (!P.lock) {
  $('#mp-sel').onchange = e => { st.cur = e.target.value; save(st); rerender(); };
  $('#mp-new').onclick = () => { if (!paid()) { pop('portfolios'); return; } const n = prompt('Name the new portfolio (e.g. IRA, Taxable, Kids):'); if (!n) return; const id = 'p' + uid(); st.list.push({ id, name: n.slice(0, 40), tx: [], div: [] }); st.cur = id; save(st); rerender(); };
  $('#mp-ren').onclick = () => { const n = prompt('Rename this portfolio:', P.name); if (!n) return; P.name = n.slice(0, 40); save(st); rerender(); };
  const del = $('#mp-del'); if (del) del.onclick = () => { if (!confirm('Delete "' + P.name + '" and all its trades? This cannot be undone.')) return; st.list = st.list.filter(x => x.id !== P.id); st.cur = st.list[0].id; save(st); rerender(); };
  const su = $('#mp-su'); if (su) su.onclick = e => { e.preventDefault(); const b = $('[data-login="up"]'); if (b) b.click(); else pop('portfolio', LIM()); };
  $$('.mp-seg [data-k]').forEach(b => b.onclick = () => { FORM.k = b.dataset.k; FORM.t = $('#mp-t').value; FORM.d = $('#mp-d').value; rerender(); });
  const fillPx = () => { const t = $('#mp-t').value.trim().toUpperCase(), d = $('#mp-d').value; if (!t || !d || !BY[t]) return; const c = closeOn(t, dnum(d)); if (c && !$('#mp-p').dataset.typed) $('#mp-p').value = (+c.c).toFixed(2); };
  $('#mp-t').addEventListener('change', fillPx); $('#mp-d').addEventListener('change', fillPx); $('#mp-p').addEventListener('input', e => { e.target.dataset.typed = 1; });
  $('#mp-add').onclick = () => { const t = $('#mp-t').value.trim().toUpperCase().replace(/^\$/, ''), d = $('#mp-d').value, q = +$('#mp-q').value, p = +$('#mp-p').value, f = +$('#mp-f').value || 0, k = FORM.k, msg = $('#mp-msg');
    const bad = s => { msg.innerHTML = '⚠️ ' + s; msg.style.color = '#B91C1C'; };
    if (!/^[A-Z][A-Z.\-]{0,7}$/.test(t)) return bad('Enter a valid ticker.'); if (!d || d > today()) return bad('Pick a date that is today or earlier.');
    if (!(q > 0)) return bad('Enter how many shares.'); if (!(p > 0)) return bad('Enter the price per share.');
    if (k === 's' && sharesOn(P, t, d) < q - 1e-9) return bad(`You held ${(+sharesOn(P, t, d).toFixed(4))} shares of ${esc(t)} on that date, so you can't sell ${q}.`);
    if (k === 'b' && !canAdd(st, t)) return;
    P.tx.push({ id: uid(), t, k, d, q, p, f }); save(st); FORM = { k }; rerender(); };
  $$('[data-dt]').forEach(b => b.onclick = () => { if (!confirm('Delete this trade?')) return; P.tx = P.tx.filter(x => x.id !== b.dataset.dt); save(st); rerender(); });
  $$('[data-dd]').forEach(b => b.onclick = () => { P.div = P.div.filter(x => x.id !== b.dataset.dd); save(st); rerender(); });
  $('#mp-dadd').onclick = () => { const t = $('#mp-dt').value.trim().toUpperCase(), d = $('#mp-dd').value, a = +$('#mp-da').value; if (!t || !d || !(a > 0)) { alert('Enter the stock, date and amount.'); return; } P.div.push({ id: uid(), t, d, a }); save(st); rerender(); };
  }
  const ss = $('#mp-sortsel'); if (ss) ss.onchange = () => { const k = ss.value; SORT = [k, k === 't' || k === 'er' ? 1 : -1]; rerender(); };
  $$('.mp-t th[data-s]').forEach(th => th.onclick = () => { const k = th.dataset.s; SORT = SORT[0] === k ? [k, -SORT[1]] : [k, k === 't' ? 1 : -1]; rerender(); });
  $$('#mp-alt [data-a]').forEach(b => b.onclick = () => { $$('#mp-alt button').forEach(x => x.classList.toggle('on', x === b)); $('#mp-al-sec').hidden = b.dataset.a !== 'sec'; $('#mp-al-th').hidden = b.dataset.a !== 'th'; });
  const imp2 = $('#mp-imp2'); if (imp2) imp2.onclick = () => { $('#mp-impc').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#mp-csv').focus(), 400); };
  if (!P.lock) $('#mp-prev').onclick = () => { const r = parseImport($('#mp-csv').value), box = $('#mp-iprev'), m = $('#mp-imsg');
    if (!r.out.length) { m.textContent = 'No trades or positions found. Make sure the header row (with "Symbol") is included.'; box.innerHTML = ''; return; }
    const newT = [...new Set(r.out.map(x => x.t))].filter(t => !allTickers(st).includes(t)), room = LIM() - allTickers(st).length;
    m.textContent = `Found ${r.out.length} ${r.kind === 'positions' ? 'positions' : 'trades'}${r.skip.length ? ', skipped ' + r.skip.length + ' other lines (cash, dividends, transfers, totals)' : ''}.`;
    box.innerHTML = `${r.kind === 'positions' ? '<p class="mp-note"><b>This file has no buying dates.</b> It is a list of what you own, not of your trades. So every stock is added as if you bought it today, at your average cost. <b>Right:</b> what you own, what you paid and your gain on each stock. <b>Only counted from today:</b> how far your portfolio is below its high, your portfolio against the S&P 500, dividends, and long-term or short-term gains. To fix that, import a <b>transactions</b> file from your broker instead, or add the real dates afterwards on the Summary tab.</p>' : ''}
      ${newT.length > room ? `<p class="mp-note" style="color:#B91C1C">This adds ${newT.length} new stocks but you have room for ${Math.max(0, room)}. ${member() ? 'Upgrade for unlimited stocks.' : 'Create a free account to track up to 100.'}</p>` : ''}
      <div class="mp-tw" style="margin-top:10px;max-height:260px;overflow:auto"><table class="mp-t mp-sm" style="min-width:480px"><thead><tr><th>Stock</th><th>Type</th><th>Date</th><th>Shares</th><th>Price</th></tr></thead><tbody>${r.out.slice(0, 200).map(x => `<tr><td><b>${esc(x.t)}</b></td><td class="${x.k === 'b' ? 'up' : 'dn'}">${x.k === 'b' ? 'Buy' : 'Sell'}</td><td>${x.noDate ? 'Today (no date in file)' : fmtD(x.d)}</td><td>${x.q}</td><td>${usd(x.p)}</td></tr>`).join('')}</tbody></table></div>
      <div class="mp-bar" style="margin-top:10px"><button class="mp-btn" id="mp-doimp" type="button">Add ${r.out.length} to ${esc(P.name)}</button></div>`;
    $('#mp-doimp').onclick = () => { if (newT.length > room) { pop('portfolio', LIM()); return; } r.out.forEach(x => P.tx.push({ id: uid(), t: x.t, k: x.k, d: x.d, q: x.q, p: x.p, f: x.f || 0 })); save(st); rerender(); }; };
  const toCheck = (go) => { const rows = R.open.map(h => [h.t, +h.q.toFixed(6)]); if (!rows.length) return;
    try { localStorage.setItem('tw_xray', JSON.stringify(rows.map(r => r[0] + ' ' + r[1]).join('\n'))); const rk = jget('tw_riskpf', {}) || {}; jset('tw_riskpf', Object.assign({ goal: 'growth', hz: 'long', cash: '' }, rk, { rows, ran: true })); } catch (e) {}
    location.hash = go; if (go === '#/xray') { let n = 0; const t = setInterval(() => { const b = $('#xr-go'); if (b) { clearInterval(t); b.click(); } else if (n++ > 40) clearInterval(t); }, 120); } };
  const xr = $('#mp-xr'); if (xr) xr.onclick = () => toCheck('#/xray'); const rs = $('#mp-rs'); if (rs) rs.onclick = () => toCheck('#/risk-scan'); const ct = $('#mp-ct'); if (ct) ct.onclick = () => toCheck('#/crashtest');
  const sh = $('#mp-share'); if (sh) sh.onclick = () => { const txt = 'My portfolio mix (Tickerwise):\n' + R.open.filter(h => h.w != null).map(h => h.t + ' ' + h.w.toFixed(1) + '%').join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { sh.textContent = '✓ Copied'; }, () => prompt('Copy this:', txt)); };
}

/* ---------- portfolio vs S&P 500 ---------- */
let BR = 'all', BM = '$';
function bench(P) { const box = $('#mp-bench'); if (!box) return; const spy = ser('SPY'); if (!spy.length) { box.innerHTML = '<p class="muted">S&P 500 prices are not available right now.</p>'; return; }
  if (P.lock && P.r.C.length < 2) { box.innerHTML = '<p class="muted">⏳ The chart starts with the next closing prices.</p>'; return; }
  const tx = P.tx.filter(x => ser(x.t).length).slice().sort((a, b) => a.d < b.d ? -1 : 1); if (!tx.length) { box.innerHTML = '<p class="muted">None of these stocks have price history on Tickerwise yet.</p>'; return; }
  const d0 = dnum(tx[0].d), days = P.lock ? [0, 1] : spy.filter(p => p.d >= d0 - 1).map(p => p.d); if (days.length < 2) { box.innerHTML = '<p class="muted">The chart starts once there is more than one trading day since your first trade.</p>'; return; }
  const sh = {}; let spyQ = 0, j = 0, inv = 0; const pts = P.lock ? P.r.C.map(c => [c[0], P.m * (1 + c[1] / 100), P.m * (1 + c[3] / 100), P.m, P.m * (1 + c[2] / 100)]) : []; /* locked: you, the S&P 500, money in, the calculator */
  if (!P.lock) days.forEach(d => { while (j < tx.length && dnum(tx[j].d) <= d) { const x = tx[j++], c = closeOn('SPY', dnum(x.d)), amt = +x.q * +x.p + (x.k === 'b' ? 1 : -1) * (+x.f || 0);
      sh[x.t] = (sh[x.t] || 0) + (x.k === 'b' ? +x.q : -x.q); if (c) spyQ += (x.k === 'b' ? 1 : -1) * amt / c.c; inv += x.k === 'b' ? amt : -amt; }
    let v = 0; Object.entries(sh).forEach(([t, q]) => { if (q > 1e-9) { const c = closeOn(t, d); if (c) v += q * c.c; } }); const s = closeOn('SPY', d); pts.push([d, v, s ? Math.max(0, spyQ) * s.c : null, inv]); });
  /* Rule for everyone (Zev, December 29th, 2026): a portfolio starts at the first amount of money that was in it, never at 0, so both lines start together at that amount and use the full height. A first amount far from the first close is an imported old cost, not a deposit of that day: then the line starts at the first close. */
  while (pts.length && !(pts[0][1] > 0)) { const n = pts[1]; if (n && n[1] > 0) { const m = n[3]; if (m > 0 && n[2] != null && Math.abs(n[1] / m - 1) < .15) pts[0] = [pts[0][0], m, m, m]; else pts.shift(); break; } pts.shift(); }
  if (pts.length < 2) { box.innerHTML = '<p class="muted">The chart starts once there is more than one trading day since your first trade.</p>'; return; }
  const cut = { '1m': 31, '3m': 92, 'ytd': (() => { const d = new Date(); return Math.floor((Date.now() - Date.UTC(d.getFullYear(), 0, 1)) / 864e5) + 1; })(), '1y': 366 }[BR], lastD = pts[pts.length - 1][0];
  let P0 = pts.filter(p => p[2] != null && (!cut || p[0] >= lastD - cut)); if (P0.length < 2) P0 = pts.filter(p => p[2] != null);
  if (BM === '%') { const b = P0[0]; let inv0 = b[3], v0 = b[1], s0 = b[2]; P0 = P0.map(p => { const flow = p[3] - inv0; return [p[0], v0 + flow > 0 ? (p[1] / (v0 + flow) - 1) * 100 : 0, s0 + flow > 0 ? (p[2] / (s0 + flow) - 1) * 100 : 0, p[3], p[4] != null ? (p[4] / b[4] - 1) * 100 : null]; }); }
  const P1 = P0, W = Math.max(300, Math.min(760, Math.round(box.clientWidth || 760))), Hh = W < 500 ? 230 : 260, KC = P1[0][4] != null, rawMx = Math.max(...P1.map(p => Math.max(p[1], p[2], KC ? p[4] : p[1]))), rawMn = Math.min(...P1.map(p => Math.min(p[1], p[2], KC ? p[4] : p[1]))), pad = (rawMx - rawMn) * 0.08 || 1, mx = rawMx + pad, mn = BM === '%' ? rawMn - pad : Math.max(0, rawMn - pad), fv = v => BM === '%' ? pct(v) : usd0(v);
  const xs = d => (d - P1[0][0]) / Math.max(1, P1[P1.length - 1][0] - P1[0][0]) * (W - 70) + 4, ys = v => Hh - 26 - (v - mn) / Math.max(1, mx - mn) * (Hh - 40);
  const path = k => P1.map((p, i) => (i ? 'L' : 'M') + xs(p[0]).toFixed(1) + ' ' + ys(p[k]).toFixed(1)).join('');
  const L = P1[P1.length - 1], diff = L[1] - L[2], ticks = [0, .25, .5, .75, 1].map(f => { const v = mn + (mx - mn) * f; return `<line x1="0" x2="${W - 64}" y1="${ys(v)}" y2="${ys(v)}" stroke="#EEF2F7"/><text x="${W - 60}" y="${ys(v) + 4}" font-size="11" fill="#94A3B8">${BM === '%' ? pct(v, 0) : v >= 1e4 ? '$' + (v / 1000).toFixed(mx - mn < 8e3 ? 1 : 0) + 'K' : usd0(v)}</text>`; }).join('');
  const lab = [[P1[0], 'start'], [P1[Math.floor(P1.length / 2)], 'middle'], [L, 'end']].map(([p, a]) => `<text x="${xs(p[0])}" y="${Hh - 6}" font-size="11" fill="#94A3B8" text-anchor="${a}">${fmtD(dstr(p[0]))}</text>`).join('');
  const ctl = `<div class="mp-bar" style="margin-bottom:8px;justify-content:space-between"><span class="mp-seg" id="mp-br">${[['1m', '1M'], ['3m', '3M'], ['ytd', 'YTD'], ['1y', '1Y'], ['all', 'All']].map(([k, n]) => `<button type="button" class="b${BR === k ? ' on' : ''}" data-br="${k}" style="padding:7px 10px;font-size:12.5px">${n}</button>`).join('')}</span><span class="mp-seg" id="mp-bm">${['$', '%'].map(k => `<button type="button" class="b${BM === k ? ' on' : ''}" data-bm="${k}" style="padding:7px 12px;font-size:12.5px">${k === '$' ? 'Value' : 'Return %'}</button>`).join('')}</span></div>`;
  box.innerHTML = ctl + `<svg class="mp-ch" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Portfolio value vs the S&P 500">${ticks}${lab}${KC ? `<path d="${path(4)}" fill="none" stroke="#059669" stroke-width="2.4"/><circle cx="${xs(L[0])}" cy="${ys(L[4])}" r="4.5" fill="#059669"/>` : ''}<path d="${path(2)}" fill="none" stroke="#94A3B8" stroke-width="2.2" stroke-dasharray="5 4"/><path d="${path(1)}" fill="none" stroke="#2F6FDE" stroke-width="2.6"/><circle cx="${xs(L[0])}" cy="${ys(L[1])}" r="4.5" fill="#2F6FDE"/><circle cx="${xs(L[0])}" cy="${ys(L[2])}" r="4.5" fill="#94A3B8"/><line id="mp-hv" y1="10" y2="${Hh - 26}" stroke="#CBD5E1" opacity="0"/></svg>
    <div class="mp-lg"><span><i style="background:#2F6FDE"></i>Your portfolio <b>${fv(L[1])}</b></span>${KC ? `<span><i style="background:#059669"></i>The calculator’s <b>${fv(L[4])}</b></span>` : ''}<span><i style="background:#94A3B8"></i>Same money in the S&amp;P 500 <b>${fv(L[2])}</b></span></div>
    <p style="margin:10px 0 0;font-size:14.5px"><b class="${cl(diff)}">${diff >= 0 ? 'Ahead of' : 'Behind'} the S&amp;P 500 by ${BM === '%' ? Math.abs(diff).toFixed(1) + ' points' : usd0(Math.abs(diff))}</b>${BM === '%' ? '' : ` <span class="muted">(${pct(L[2] ? (L[1] / L[2] - 1) * 100 : null)})</span>`} <span class="muted">· ${{ '1m': 'past month', '3m': 'past 3 months', ytd: 'this year', '1y': 'past year', all: P.lock ? 'since the first day' : 'since your first trade' }[BR]}</span></p><div id="mp-bt" class="mp-note"></div>
    ${KC ? `<p style="margin:4px 0 0;font-size:14.5px"><b class="${Math.abs(L[1] - L[4]) < .005 ? '' : cl(L[1] - L[4])}">${Math.abs(L[1] - L[4]) < .005 ? (P.s === 100 ? 'You kept the calculator’s version, so the two move together' : 'Level with the calculator’s version') : `${L[1] > L[4] ? 'Ahead of' : 'Behind'} the calculator’s version by ${BM === '%' ? Math.abs(L[1] - L[4]).toFixed(1) + ' points' : usd0(Math.abs(L[1] - L[4]))}`}</b></p><p class="mp-note">All three start with the same pretend money on the same day and are never touched again. Dividends are not included in any of them.</p>` : ''}<p class="mp-note"${KC ? ' hidden' : ''}>Each buy is matched by buying the S&amp;P 500 (SPY) with the same dollars on the same day, and each sale by selling the same dollars. Stocks Tickerwise doesn't cover are left out of both lines. Dividends are not included in either line.</p>`;
  const svg = $('svg', box), hv = $('#mp-hv', box), bt = $('#mp-bt', box);
  $$('[data-br]', box).forEach(b => b.onclick = () => { BR = b.dataset.br; bench(P); }); $$('[data-bm]', box).forEach(b => b.onclick = () => { BM = b.dataset.bm; bench(P); });
  svg.style.touchAction = 'pan-y'; const hov = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; let best = P1[0]; P1.forEach(p => { if (Math.abs(xs(p[0]) - x) < Math.abs(xs(best[0]) - x)) best = p; });
    hv.setAttribute('x1', xs(best[0])); hv.setAttribute('x2', xs(best[0])); hv.setAttribute('opacity', 1); bt.innerHTML = `<b>${fmtD(dstr(best[0]))}</b>: your portfolio ${fv(best[1])}${KC ? ' · the calculator’s ' + fv(best[4]) : ''} · S&amp;P 500 ${fv(best[2])}`; }; svg.addEventListener('pointermove', hov); svg.addEventListener('pointerdown', hov);
  svg.addEventListener('pointerleave', e2 => { if (e2.pointerType === 'mouse') { hv.setAttribute('opacity', 0); bt.innerHTML = ''; } }); }

/* score drops over the last week (for Needs Attention) */
function scoreDrops() { if (!window.TWA || !window.TWA.hist || window.__mpDrop) return; window.__mpDrop = []; window.TWA.hist().then(H => { if (!H || !H.d || H.d.length < 2) return; const n = H.d.length - 1, k = Math.max(0, n - 5);
  window.__mpDrop = Object.entries(H.T || {}).map(([t, r]) => [t, r[k] && r[k][0], r[n] && r[n][0]]).filter(x => x[1] != null && x[2] != null && x[2] < x[1]); if (/^#\/myportfolio/.test(location.hash)) page(); }).catch(() => {}); }

/* "Use My Portfolio" on X-Ray and Risk Scan */
function useBtn() { const st = load(), R = calc(cur(st)); if (!R.open.length) return; const p = location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0];
  if (p === 'xray' && $('#xr-go') && !$('#mp-use')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'mp-use'; b.className = 'tt-btn g'; b.textContent = '💼 Use My Portfolio'; b.onclick = () => { $('#xr-in').value = R.open.map(h => h.t + ' ' + (+h.q.toFixed(6))).join('\n'); $('#xr-go').click(); }; $('#xr-go').after(b); }
  if (p === 'risk-scan' && $('#r6-pp') && !$('#mp-use')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'mp-use'; b.className = 'btn ghost'; b.textContent = '💼 Use My Portfolio'; b.onclick = () => { const rk = jget('tw_riskpf', {}) || {}; jset('tw_riskpf', Object.assign({ goal: 'growth', hz: 'long', cash: '' }, rk, { rows: R.open.map(h => [h.t, +h.q.toFixed(6)]), ran: true })); location.reload(); }; $('#r6-pp').after(b); } }

function route() { const p = location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0];
  if (p === 'myportfolio') { scoreDrops(); page(); window.scrollTo(0, 0); return; }
  if (p === 'xray' || p === 'risk-scan') { let n = 0; const t = setInterval(() => { useBtn(); if ($('#mp-use') || n++ > 30) clearInterval(t); }, 150); } }
window.addEventListener('hashchange', () => setTimeout(route, 60));
route();
/* Watchlist summary (Zev, Dec 3, 2026): average analyst upside, score and risk across the watchlist, each stock counted equally */
function wlSum() { if ((location.hash || '').split('?')[0] !== '#/watchlist') return; const k = document.querySelector('#dl-ws .dl-k'); if (!k || k.querySelector('[data-twx]')) return;
  let W = []; try { W = JSON.parse(localStorage.getItem('tw-watchlist') || '[]') || []; } catch (e) {} if (!W.length) return;
  const avg = f => { const v = W.map(f).filter(x => x != null && isFinite(x)); return v.length ? { v: v.reduce((a, b) => a + b, 0) / v.length, n: v.length } : null; };
  const BY = (window.TWX || {}).BY || {};
  const up = avg(t => { const A = (TW.AN || {})[t], l = last(t); return A && nz(A[0]) && l && l.c ? (A[0] / l.c - 1) * 100 : null; });
  const rk = avg(t => riskOf({ s: BY[t] || {} }));
  if (!document.getElementById('tw-wlk-css')) { const c = document.createElement('style'); c.id = 'tw-wlk-css'; c.textContent = '@media(min-width:720px){#dl-ws .dl-k{grid-template-columns:repeat(4,minmax(0,1fr))!important}}@media(min-width:1100px){#dl-ws .dl-k{grid-template-columns:repeat(8,minmax(0,1fr))!important;gap:10px!important}#dl-ws .dl-k>div{padding:12px!important;min-width:0}#dl-ws .dl-k>div>span{font:600 12px Inter,sans-serif!important;letter-spacing:0!important;text-transform:none!important}#dl-ws .dl-k>div>b{font-size:18px!important;overflow-wrap:anywhere}#dl-ws .dl-k>div>small{font-size:11.5px!important;line-height:1.35;white-space:normal!important;overflow:visible!important}}' /* all 8 boxes on one row on computers (Zev, December 27th, 2026) */; document.head.appendChild(c); }
  const m = window.TWA && TWA.member && TWA.member(); if (m) { const ph = [...document.querySelectorAll('#app .page-h p')].find(x => /saved in this browser/i.test(x.textContent)); if (ph) ph.textContent = W.length + ' stock' + (W.length === 1 ? '' : 's') + ' saved to your account, on every device.'; }
  k.insertAdjacentHTML('beforeend', `<div data-twx="up" title="Average upside to the average analyst price target across your watchlist, each stock counted equally."><span>Analyst Upside</span><b class="${cl(up && up.v)}">${up ? pct(up.v) : '—'}</b><small>${up ? up.n + ' of ' + W.length + ' have targets' : 'no analyst targets yet'}</small></div><div data-twx="rk" title="Average exposure to the 12 risks on each stock's risk radar (1 = low, 10 = high), each stock counted equally."><span>Average Risk</span><b style="color:${riskCol(rk && rk.v)}">${rk ? rk.v.toFixed(1) + '/10' : '—'}</b><small>${rk ? riskLab(rk.v) + ' · 12-risk radar' : ''}</small></div>`); }
function wlViews() { if ((location.hash || '').split('?')[0] !== '#/watchlist') return; const app = $('#app'); if (!app || $('.ft-vb[data-vk="tw_wl_view"]', app)) return;
  let W = []; try { W = JSON.parse(localStorage.getItem('tw-watchlist') || '[]') || []; } catch (e) {} if (!W.length) return;
  const tb = [...app.querySelectorAll('table')].find(t => !t.classList.contains('ft') && /Zev Score/i.test((t.tHead || {}).textContent || '')); if (!tb) return;
  const wrap = tb.closest('.tbl-wrap') || tb.parentElement, host = wrap.parentElement; if (!host) return;
  const BY = X.BY || {}; FT.wl = { rows: W.filter(t => BY[t]).map(t => ({ t, s: BY[t] })), sort: (FT.wl && FT.wl.sort) || ['ws', -1] }; const V = getView('tw_wl_view');
  const cardsH = FT.wl.rows.slice().sort((a, b) => (b.s.ws || 0) - (a.s.ws || 0)).map(r => { const s = r.s, up = anUp(r.t), d = daysTo((s.earn || {}).next), rk = riskOf({ s }), A = (TW.AN || {})[r.t] || [], sc = nz(s.ws) ? scCol(s.ws) : null;
    return `<a href="#/stock/${esc(r.t)}"><div class="r1"><b>${esc(r.t)}</b><span>${usd(lastPx(r.t))} ${sgn(dayPx(r.t), 2)}</span></div><div class="nm">${esc(s.n || '')} · ${esc(s.th || '')}</div><div class="g">
      <div><em>Score</em>${sc ? `<b class="mp-sc" style="background:${sc[0]};color:${sc[1]}">${s.ws}/10</b>` : '<b>—</b>'}</div><div><em>Upside</em><b>${sgn(up)}</b></div>
      <div><em>Analysts</em><b>${esc(A[7] || '—')}</b></div><div><em>1M</em><b>${sgn((s.ret || {}).r1m)}</b></div>
      <div><em>1Y</em><b>${sgn((s.ret || {}).r1y)}</b></div><div><em>Off high</em><b>${sgn((s.tech || {}).off)}</b></div>
      <div><em>Fwd P/E</em><b>${(s.val || {}).fpe > 0 ? s.val.fpe.toFixed(1) : 'n/m'}</b></div><div title="${esc(twFP2.tip(s.t))}"><em>Fwd P/E 2Y</em><b>${twFP2.txt(s.t).replace('x', '')}</b></div><div><em>Risk</em><b style="color:${riskCol(rk)}">${rk == null ? '—' : rk.toFixed(1) + '/10'}</b></div>
      <div style="grid-column:1/-1"><em>Next earnings</em><b class="${d != null && d >= 0 && d <= 14 ? 'mp-er' : ''}">${d != null && d >= 0 ? esc(erOf(s)) : '—'}</b></div></div></a>`; }).join('');
  wrap.classList.add('wl-orig'); host.setAttribute('data-view', V);
  wrap.insertAdjacentHTML('beforebegin', viewBar('tw_wl_view', V) + `<div class="ft-cards">${cardsH}</div><div class="ft-host">${ftable('wl')}</div>`); }
window.addEventListener('hashchange', () => { [200, 700, 1500].forEach(ms => setTimeout(() => { wlSum(); wlViews(); }, ms)); });
[500, 1300, 2600].forEach(ms => setTimeout(wlViews, ms));
[400, 1200, 2500].forEach(ms => setTimeout(wlSum, ms));
/* Market strip on My Watchlist too (Zev, Dec 7, 2026) */
function wlStrip() { if ((location.hash || '').split('?')[0] !== '#/watchlist') return; const ph = document.querySelector('#app > section.page-h'); if (!ph) return; const ex = document.getElementById('mp-strip'); if (ex) { const w = ex.parentElement; if (ph.nextElementSibling !== w) ph.after(w); return; } ph.insertAdjacentHTML('afterend', '<div class="wrap" style="margin-top:16px"><div id="mp-strip"></div></div>'); mkStrip(); }
{ const ap = document.getElementById('app'); if (ap) new MutationObserver(() => { if ((location.hash || '').split('?')[0] === '#/watchlist') { if (!document.querySelector('#dl-ws [data-twx]')) setTimeout(wlSum, 50); if (!document.querySelector('.ft-vb[data-vk="tw_wl_view"]')) setTimeout(wlViews, 60); setTimeout(wlStrip, 40); } }).observe(ap, { childList: true, subtree: true }); }
/* My Portfolio ⇄ My Watchlist tabs (Zev, Dec 4, 2026): two tabs at the top of both pages, and both pages named "My …". */
{ const css = document.createElement('style'); css.textContent = '@media(max-width:760px){.pw-l{display:none}}.pw-tabs{display:flex;gap:6px;margin:14px 0 2px;flex-wrap:wrap}.pw-tabs a{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:999px;border:1.5px solid var(--line,#E2E8F0);background:#fff;color:#0F172A;font-weight:700;font-size:14px;text-decoration:none}.pw-tabs a.on{background:#0B1B3F;border-color:#0B1B3F;color:#fff}.pw-tabs a:not(.on):hover{border-color:#2F6BFF;color:#2F6BFF}.pw-tabs button.pw-al{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 18px;border-radius:999px;border:0;background:#2F6BFF;color:#fff;font:700 14px/1.3 Inter,sans-serif;cursor:pointer;white-space:nowrap}.pw-tabs button.pw-al:hover{background:#1E54DB}@media(min-width:761px){#app.mqd .pw-tabs{flex:1 1 auto}}@media(max-width:760px){#app .pw-tabs.pw-tabs{flex-wrap:wrap!important}#app .pw-tabs.pw-tabs a{flex:1 1 auto;justify-content:center;padding-left:8px;padding-right:8px}#app .pw-tabs.pw-tabs button.pw-al{flex:1 0 100%!important;margin:0;padding:9px 12px!important;font-size:.95rem!important}}'; document.head.appendChild(css); }
/* the three lists of a member: owned, followed, built (Zev, December 29th, 2026). app104 draws the same row on My Built Portfolios */
window.TWPWT = k => `<div class="pw-tabs" data-k="${k}" role="tablist">${[['pf', '#/myportfolio', '💼', 'Portfolio'], ['wl', '#/watchlist', '⭐', 'Watchlist'], ['bt', '#/build-my-portfolio/saved', '🏗️', 'Built<span class="pw-l"> Portfolios</span>']].map(x => `<a href="${x[1]}" role="tab" class="${k === x[0] ? 'on' : ''}" aria-selected="${k === x[0]}">${x[2]} <span><span class="pw-l">My </span>${x[3]}</span></a>`).join('')}<button type="button" class="pw-al" data-alopen="${{ pf: '@port', wl: '@wl', bt: '@built' }[k]}">🔔 Add Alert</button></div>`;
function pwTabs() { const h = (location.hash || '').split('?')[0], k = h === '#/watchlist' ? 'wl' : h === '#/myportfolio' ? 'pf' : ''; if (!k) return;
  const ph = document.querySelector('#app section.page-h .wrap'); if (!ph) return;
  if (k === 'wl') { const h1 = ph.querySelector('h1'); if (h1 && h1.textContent !== 'My Watchlist') h1.textContent = 'My Watchlist'; if (document.title !== 'My Watchlist — Tickerwise') document.title = 'My Watchlist — Tickerwise';
    const e = document.querySelector('#app .empty-state h3'); if (e && /^Your watchlist/i.test(e.textContent)) e.textContent = e.textContent.replace(/^Your watchlist/i, 'My Watchlist'); }
  const cur = ph.querySelector('.pw-tabs'); if (cur && cur.dataset.k === k) return; if (cur) cur.remove();
  const h1 = ph.querySelector('h1'), t = window.TWPWT(k);
  if (h1) h1.insertAdjacentHTML('beforebegin', t); else ph.insertAdjacentHTML('afterbegin', t); }
{ const ap = document.getElementById('app'); if (ap) new MutationObserver(pwTabs).observe(ap, { childList: true, subtree: false }); window.addEventListener('hashchange', () => [80, 400, 1200].forEach(ms => setTimeout(pwTabs, ms))); [300, 1200].forEach(ms => setTimeout(pwTabs, ms)); }
window.TWDVS = save; window.TWMPAPI = { calc, load, parseImport, page };
window.TWWLH = { alloc, attention, ser, last, closeOn, usd, pct, cl, mpSpark, lastPx, dayPx, anUp, riskOf, riskLab, scCol, erOf, daysTo }; /* used by app80, My Watchlist on phones */
})();
