/* Tickerwise app53 (Dec 13, 2026): Trending Stocks (#/trending), in the Research menu.
   Zev: build a trending stocks page, then explain how and why. Definition used: a stock is trending when it is getting unusual attention right now.
   We measure attention with what we already have for every stock, every trading day:
     40%  Volume surge: shares traded vs the stock's own normal (today vs the prior 20 sessions; this week vs the prior 50)
     30%  Unusual move: the price move vs the stock's own typical daily move (60-session volatility), so a 3% move in a calm stock counts more than in a wild one
     20%  Activity: analyst actions, insider trades and mentions in news headlines in the window
     10%  Events: a new 52-week high or low, or an earnings report just out or due within days
   Once Tickerwise has users, what people view, search and add to watchlists can be added as a fifth ingredient. */
(function () {
if (window.TWP53) return; window.TWP53 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, TW = window.TW || {}, BY = X.BY || {}, app = $('#app'); if (!app || !X.pxSeries) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const ROUTES = ['trending', 'trending-stocks'];
const SHA = (() => { try { const u = (performance.getEntriesByType('resource').map(e => e.name).concat([...document.scripts].map(x => x.src)).find(n => /tickerwise-data\/[0-9a-f]{40}\/site\/bundle\.js/.test(n)) || ''); return (u.match(/tickerwise-data\/([0-9a-f]{40})\//) || [])[1]; } catch (e) { return null; } })();
const RAW = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/' + (SHA || 'main') + '/';
let TS = null; const tsReady = (window.TWTSJ = window.TWTSJ || fetch(RAW + 'ts.json').then(r => r.ok ? r.json() : null).catch(() => null)).then(j => { TS = j; });
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MOL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const dLong = s => { const d = new Date(String(s).slice(0, 10) + 'T00:00:00Z'); return isNaN(d) ? '' : `${MOL[d.getUTCMonth()]} ${ord(d.getUTCDate())}, ${d.getUTCFullYear()}`; };
const dShort = s => { const d = new Date(String(s).slice(0, 10) + 'T00:00:00Z'); return isNaN(d) ? '' : `${MO[d.getUTCMonth()]} ${ord(d.getUTCDate())}, ${d.getUTCFullYear()}`; };
const pct = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const sd = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)) : null; };
const ASOF = TW.asof || new Date().toISOString().slice(0, 10), T0 = Date.parse(ASOF + 'T23:59:59Z');
const SKIP = new Set(['inc', 'corp', 'corporation', 'company', 'holdings', 'group', 'technologies', 'technology', 'the', 'international', 'global', 'systems', 'energy', 'capital', 'financial', 'american', 'united', 'first', 'general', 'national', 'power', 'data', 'micro', 'digital', 'quantum', 'space', 'networks']);
const shortName = n => { const w = String(n || '').replace(/[,.]/g, ' ').split(/\s+/).filter(Boolean); const f = w[0] || ''; return f.length >= 4 && !SKIP.has(f.toLowerCase()) ? f : null; };
let NEWS = null; const news = () => { if (NEWS) return NEWS; NEWS = []; const N = (TW.NX || {}).NEWS || {}; Object.values(N).forEach(arr => (Array.isArray(arr) ? arr : []).forEach(x => { if (x && x[0] && x[3]) NEWS.push([String(x[0]), +x[3] * 1000]); })); return NEWS; };
function compute(per) {
  const days = per === 'week' ? 7 : 3, since = T0 - days * 864e5, R = [];
  const N = news().filter(n => n[1] >= since);
  Object.values(BY).forEach(s => { const t = s.t; const P = (X.pxSeries(t) || []).filter(p => p.c > 0); if (P.length < 70) return;
    const c = P.map(p => p.c), v = P.map(p => +p.v || 0), L = P.length;
    const rets = []; for (let i = L - 61; i < L - 1; i++) if (i > 0) rets.push(c[i] / c[i - 1] - 1); const vol = sd(rets);
    let ret, vr, z;
    if (per === 'week') { ret = c[L - 1] / c[L - 6] - 1; const a = mean(v.slice(L - 55, L - 5).filter(x => x > 0)), b = mean(v.slice(L - 5).filter(x => x > 0)); vr = a && b ? b / a : null; z = vol ? Math.abs(ret) / (vol * Math.sqrt(5)) : null; }
    else { ret = c[L - 1] / c[L - 2] - 1; const a = mean(v.slice(L - 21, L - 1).filter(x => x > 0)); vr = a && v[L - 1] ? v[L - 1] / a : null; z = vol ? Math.abs(ret) / vol : null; }
    /* activity */
    const A = ((TW.AN || {})[t] || [])[10] || [], an = A.filter(r => r && r[5] && Date.parse(r[5] + 'T12:00:00Z') >= since);
    const up = an.filter(r => /upgrade/i.test(r[3] || '')).length, dn = an.filter(r => /downgrade/i.test(r[3] || '')).length;
    const I = ((TW.X || {})[t] || {}).i, ins = I && Array.isArray(I[5]) ? I[5].filter(r => r && r[4] && Date.parse(r[4] + 'T12:00:00Z') >= T0 - (days + 7) * 864e5) : [];
    const sn = shortName(s.n), re = new RegExp('(^|[^A-Za-z])(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')([^A-Za-z]|$)'), re2 = sn ? new RegExp('\\b' + sn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i') : null;
    const nm = N.filter(n => (t.length >= 2 && re.test(n[0])) || (re2 && re2.test(n[0]))).length;
    /* events */
    const z2 = TS && TS.T ? TS.T[t] : null, hl = z2 && z2.hl, win = per === 'week' ? 5 : 1;
    const hi = hl && hl.h && hl.h[2] < win, lo = hl && hl.l && hl.l[2] < win;
    const nx = s.earn && s.earn.next ? String(s.earn.next).slice(0, 10) : null, nxd = nx ? (Date.parse(nx + 'T00:00:00Z') - Date.parse(ASOF + 'T00:00:00Z')) / 864e5 : null;
    const last = s.earn && s.earn.h && s.earn.h[0] && s.earn.h[0].d ? String(s.earn.h[0].d).slice(0, 10) : null, lastAgo = last ? (Date.parse(ASOF + 'T00:00:00Z') - Date.parse(last + 'T00:00:00Z')) / 864e5 : null;
    const erSoon = nxd != null && nxd >= 0 && nxd <= (per === 'week' ? 7 : 3), erJust = lastAgo != null && lastAgo >= 0 && lastAgo <= days;
    const volS = vr ? clamp((vr - 1) / 2, 0, 1) : 0, moveS = z ? clamp((z - .5) / 2.5, 0, 1) : 0, act = an.length + ins.length * .5 + nm, actS = clamp(act / 4, 0, 1), evS = (hi || lo || erSoon || erJust) ? 1 : 0;
    const score = Math.round(100 * (.40 * volS + .30 * moveS + .20 * actS + .10 * evS));
    const why = [];
    if (vr && vr >= 1.3) why.push(['vol', `Volume ${vr.toFixed(1)}× normal`]);
    if (z && z >= 1.5) why.push(['mv', `${z.toFixed(1)}× its usual move`]);
    if (an.length) why.push(['an', up || dn ? `${up ? up + ' upgrade' + (up > 1 ? 's' : '') : ''}${up && dn ? ', ' : ''}${dn ? dn + ' downgrade' + (dn > 1 ? 's' : '') : ''}` : `${an.length} analyst note${an.length > 1 ? 's' : ''}`]);
    if (ins.length) why.push(['in', `${ins.length} insider trade${ins.length > 1 ? 's' : ''}`]);
    if (nm) why.push(['nw', `In ${nm} headline${nm > 1 ? 's' : ''}`]);
    if (hi) why.push(['hi', 'New 52-week high']); if (lo) why.push(['lo', 'New 52-week low']);
    if (erJust) why.push(['er', 'Just reported earnings']); else if (erSoon) why.push(['er', 'Reports ' + dShort(nx)]);
    R.push({ s, t, ret: ret * 100, vr, z, score, why, an: an.length, ins: ins.length, nm, p: c[L - 1], spark: c.slice(-30) });
  });
  return R.sort((a, b) => b.score - a.score || (b.vr || 0) - (a.vr || 0));
}
let PER = 'today', DIR = 'all';
/* Market cap and Tickerwise Score drop-downs (Zev, December 14th, 2026): tick any mix, default all. Sortable table columns. */
const CAPB = [['mega', 'Mega Cap', '$200B+', 2e11, Infinity], ['large', 'Large Cap', '$10B–$200B', 1e10, 2e11], ['mid', 'Mid Cap', '$2B–$10B', 2e9, 1e10], ['small', 'Small Cap', '$300M–$2B', 3e8, 2e9], ['micro', 'Micro Cap', 'under $300M', 0, 3e8]];
const WSB = [['s9', '9–10', 'top rated', 9, 10], ['s7', '7–8', 'strong', 7, 8], ['s5', '5–6', 'middle', 5, 6], ['s3', '3–4', 'weak', 3, 4], ['s1', '1–2', 'lowest rated', 1, 2]];
const FL = { cap: CAPB.map(x => x[0]), ws: WSB.map(x => x[0]) }; let OPEN = '', SORT = { k: 'rank', d: 1 };
const capOf = r => { const c = window.TWX && TWX.cap ? TWX.cap(r.t) : null; return c && c > 0 ? c : null; };
const capK = r => { const c = capOf(r); if (!c) return null; const b = CAPB.find(x => c >= x[3] && c < x[4]); return b ? b[0] : null; };
const wsK = r => { const w = r.s && r.s.ws; if (w == null || !isFinite(w)) return null; const b = WSB.find(x => Math.round(w) >= x[3] && Math.round(w) <= x[4]); return b ? b[0] : null; };
const capFmt = c => !c ? '—' : c >= 1e12 ? '$' + (c / 1e12).toFixed(2) + 'T' : c >= 1e9 ? '$' + (c / 1e9).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'B' : '$' + Math.round(c / 1e6).toLocaleString('en-US') + 'M';
const ddHtml = (id, lab, B, cnt) => { const sel = FL[id], all = sel.length === B.length, txt = all ? 'All' : !sel.length ? 'None' : sel.length <= 2 ? sel.map(k => B.find(x => x[0] === k)[1].replace(' Cap', '')).join(' + ') : sel.length + ' Picked';
  return `<div class="tr-dd${OPEN === id ? ' open' : ''}" data-dd="${id}"><button type="button" class="tr-ddb${all ? '' : ' on'}">${lab}: <b>${txt}</b> <span>▾</span></button>${OPEN === id ? `<div class="tr-ddp"><label class="tr-ddr tr-dda"><input type="checkbox" data-all="${id}" ${all ? 'checked' : ''}><span>All</span></label>${B.map(x => `<label class="tr-ddr"><input type="checkbox" data-ck="${id}:${x[0]}" ${sel.includes(x[0]) ? 'checked' : ''}><span>${x[1]} <small>${x[2]}</small></span><em>${cnt[x[0]] || 0}</em></label>`).join('')}</div>` : ''}</div>`; };
try { PER = localStorage.getItem('tw-tr-per') || 'today'; DIR = localStorage.getItem('tw-tr-dir') || 'all'; } catch (e) {}
const css = `.tr-hero{background:radial-gradient(900px 300px at 90% -20%,rgba(255,122,24,.25),transparent 60%),linear-gradient(135deg,#0B1B3F,#1B2D63);color:#fff;padding:46px 0 52px}.tr-hero h1{margin:8px 0 10px;font:800 clamp(30px,4.6vw,46px)/1.08 'Space Grotesk',Inter,sans-serif;color:#fff;letter-spacing:-.02em}
.tr-hero p{margin:0;max-width:700px;color:#C9D6F2;font-size:17px;line-height:1.6}.tr-tag{display:inline-flex;gap:8px;align-items:center;padding:5px 12px;border-radius:999px;background:rgba(255,122,24,.16);border:1px solid rgba(255,160,90,.45);color:#FFC08A;font:800 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.tr-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:-24px 0 18px;position:relative;z-index:2;background:#fff;border:1px solid #E6EBF3;border-radius:16px;padding:12px 14px;box-shadow:0 14px 32px -18px rgba(11,27,63,.35)}
.tr-dd{position:relative;display:inline-block}.tr-ddb{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 13px;border:1.5px solid #E2E8F0;border-radius:12px;background:#fff;font:600 13.5px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.tr-ddb b{font-weight:800}.tr-ddb span{font-size:11px;color:#64748B}.tr-ddb:hover{border-color:#94A3B8}.tr-ddb.on{border-color:#6D4AFF;background:#F5F3FF;color:#4C1D95}
.tr-ddp{position:absolute;z-index:60;top:calc(100% + 6px);left:0;min-width:240px;background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;box-shadow:0 12px 30px rgba(15,23,42,.14);padding:6px}.tr-ddr{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;cursor:pointer;font:600 14px Inter,sans-serif;color:#0F172A}.tr-ddr:hover{background:#F1F5F9}.tr-ddr input{width:17px;height:17px;accent-color:#6D4AFF;margin:0;cursor:pointer}.tr-ddr small{display:block;font-weight:500;font-size:12px;color:#64748B}.tr-ddr em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;border-radius:999px;padding:2px 8px}.tr-dda{border-bottom:1px solid #EEF2F7;border-radius:9px 9px 0 0;margin-bottom:2px}
.tr-t th[data-sk]{cursor:pointer;user-select:none;white-space:nowrap}.tr-t th[data-sk]:hover{color:#2F6BFF}.tr-t th .ar{font-size:10px;margin-left:3px;color:#2F6BFF}.tr-wsb{display:inline-grid;place-items:center;min-width:28px;height:24px;border-radius:7px;font:800 12.5px Inter,sans-serif;color:#fff}
@media(max-width:620px){.tr-ddp{left:auto;right:0;min-width:220px}}
.tr-seg{display:inline-flex;background:#F1F5F9;border-radius:12px;padding:3px;gap:2px}.tr-seg button{border:0;background:none;padding:8px 14px;border-radius:9px;font:700 13.5px Inter,sans-serif;color:#475569;cursor:pointer}.tr-seg button.on{background:#fff;color:#0B1B3F;box-shadow:0 1px 4px rgba(11,27,63,.12)}
.tr-asof{font:600 13px Inter,sans-serif;color:#64748B}
.tr-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}.tr-tc{position:relative;display:block;background:#fff;border:1px solid #E6EBF3;border-radius:18px;padding:16px;text-decoration:none;color:inherit;box-shadow:0 6px 18px -12px rgba(11,27,63,.25);min-width:0;transition:transform .15s,box-shadow .15s}.tr-tc:hover{transform:translateY(-2px);box-shadow:0 14px 28px -14px rgba(11,27,63,.35)}
.tr-rank{position:absolute;top:12px;right:14px;font:800 30px 'Space Grotesk',Inter,sans-serif;color:#E2E8F0}.tr-st{display:flex;gap:10px;align-items:center;min-width:0}.tr-st .logo{width:36px;height:36px;border-radius:10px;flex:none;display:inline-grid;place-items:center;font:800 10px Inter,sans-serif;background:#0B1B3F;color:#fff;overflow:hidden}
.tr-st b{display:block;font:800 17px Inter,sans-serif;color:#0B1B3F}.tr-st small{display:block;font-size:12.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tr-st>div{min-width:0}
.tr-sc{display:flex;align-items:center;gap:10px;margin:12px 0 10px}.tr-sc .rg{flex:1;height:8px;border-radius:5px;background:#EEF2F7;overflow:hidden}.tr-sc .rg i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#FFB547,#FF6A1A)}.tr-sc b{font:800 15px Inter,sans-serif;color:#C2410C;min-width:46px;text-align:right}
.tr-px{display:flex;justify-content:space-between;align-items:baseline;font:700 14px Inter,sans-serif;color:#0B1B3F}.tr-px .up{color:#059669}.tr-px .dn{color:#DC2626}
.tr-why{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.tr-why span{padding:3px 8px;border-radius:999px;font:700 11.5px Inter,sans-serif;background:#F1F5F9;color:#334155}.tr-why .vol{background:#FFF1E6;color:#9A3412}.tr-why .mv{background:#EEF2FF;color:#3730A3}.tr-why .an{background:#ECFDF5;color:#065F46}.tr-why .nw{background:#F0F9FF;color:#075985}.tr-why .hi{background:#DCFCE7;color:#166534}.tr-why .lo{background:#FEE2E2;color:#991B1B}.tr-why .er{background:#FEF9C3;color:#854D0E}.tr-why .in{background:#FAF5FF;color:#6B21A8}
.tr-t th{white-space:normal!important;line-height:1.25}.tr-t td.tr-wc{text-align:left}@media(min-width:901px){.tr-t{width:100%;table-layout:fixed}.tr-t th:nth-child(1){width:44px}.tr-t th:nth-child(2){width:21%}.tr-t th:nth-child(3){width:12%}.tr-t th:nth-child(4){width:9%}.tr-t th:nth-child(5),.tr-t th:nth-child(6){width:9%}.tr-t th:nth-child(7){width:10%}.tr-t th:nth-child(8){width:auto}.tr-t td{overflow-wrap:anywhere}}@media(max-width:900px){.tr-t thead{display:none}.tr-t,.tr-t tbody{display:block;width:100%}.tr-t tr{display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;gap:6px 10px;align-items:center;padding:10px 12px;border-bottom:1px solid #EEF2F7}.tr-t td{display:block;border:0!important;padding:0!important;text-align:left;min-width:0}.tr-t td.hide-m{display:none}.tr-t td.tr-wc{grid-column:2/-1}.tr-t .sb{min-width:0}.tr-t .sb i{display:none!important}.tr-t .sb{gap:0;min-width:0!important}.tr-t td:nth-child(2),.tr-t td:nth-child(2)>*{min-width:0;overflow:hidden}.tr-st .logo{width:30px;height:30px}}.tr-t td.tr-wc .tr-why{margin-top:0;justify-content:flex-start;flex-wrap:wrap!important;max-width:100%}.tr-tw{overflow-x:auto;background:#fff;border:1px solid #E6EBF3;border-radius:16px}.tr-t{width:100%;border-collapse:collapse;font:500 13.5px Inter,sans-serif}.tr-t th{background:#F8FAFC;font:700 12px Inter,sans-serif;color:#475569;padding:10px 8px;text-align:center;border-bottom:1px solid #E2E8F0;white-space:nowrap}.tr-t td{padding:9px 8px;border-bottom:1px solid #EEF2F7;text-align:center;vertical-align:middle}.tr-t th:nth-child(2),.tr-t td:nth-child(2),.tr-t td:last-child,.tr-t th:last-child{text-align:left}.tr-t tr:hover td{background:#FBFCFE}
.tr-t td:nth-child(2) a{display:flex;gap:9px;align-items:center;text-decoration:none;color:inherit;min-width:150px}.tr-t td:nth-child(2) .logo{width:28px;height:28px;border-radius:8px;flex:none;display:inline-grid;place-items:center;font:800 8px Inter,sans-serif;background:#0B1B3F;color:#fff;overflow:hidden}.tr-t td:nth-child(2) b{display:block;font-weight:800;color:#0B1B3F}.tr-t td:nth-child(2) small{display:block;color:#64748B;font-size:11.5px;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-t .up{color:#059669;font-weight:700}.tr-t .dn{color:#DC2626;font-weight:700}.tr-t .sb{display:flex;align-items:center;gap:6px;min-width:96px}.tr-t .sb i{display:block;height:7px;border-radius:4px;background:linear-gradient(90deg,#FFB547,#FF6A1A)}.tr-t .sb b{font-weight:800;color:#C2410C}.tr-t .tr-why{margin:0;flex-wrap:nowrap}.tr-t .tr-why span{white-space:nowrap}
.tr-how{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:6px}.tr-how>div{background:#F8FAFC;border:1px solid #EEF2F7;border-radius:14px;padding:14px;min-width:0}.tr-how b{display:block;font:800 22px 'Space Grotesk',Inter,sans-serif;color:#C2410C}.tr-how h4{margin:4px 0;font:800 14.5px Inter,sans-serif;color:#0B1B3F}.tr-how p{margin:0;font-size:13.5px;color:#475569;line-height:1.55}
.tr-empty{padding:30px;text-align:center;color:#64748B}
@media(max-width:900px){.tr-top{grid-template-columns:minmax(0,1fr)}.tr-how{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.tr-how{grid-template-columns:minmax(0,1fr)}.tr-bar{margin-top:-20px}.tr-t .hide-m{display:none}.tr-hero p{font-size:15.5px}}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const logo = t => `<span class="logo">${esc(t)}</span>`;
function draw() {
  const box = $('#tr-box'); if (!box) return;
  let R = compute(PER); const all = Object.keys(BY).length || R.length; /* same count as the rest of the site (Zev, Dec 13, 2026) */
  if (DIR === 'up') R = R.filter(r => r.ret > 0); else if (DIR === 'down') R = R.filter(r => r.ret < 0);
  R = R.filter(r => r.score > 0); R.forEach((r, i) => r.rk0 = i);
  const cc = {}, wc = {}; R.forEach(r => { const a = capK(r), b = wsK(r); if (a) cc[a] = (cc[a] || 0) + 1; if (b) wc[b] = (wc[b] || 0) + 1; });
  const ddb = $('#tr-dds'); if (ddb) ddb.innerHTML = ddHtml('cap', 'Market Cap', CAPB, cc) + ddHtml('ws', 'Tickerwise Score', WSB, wc);
  { const p = $('.tr-ddp'); if (p) { const r = p.getBoundingClientRect(), W = document.documentElement.clientWidth; const dx = r.left < 8 ? 8 - r.left : r.right > W - 8 ? W - 8 - r.right : 0; if (dx) p.style.transform = `translateX(${dx}px)`; } }
  if (FL.cap.length < CAPB.length) R = R.filter(r => FL.cap.includes(capK(r)));
  if (FL.ws.length < WSB.length) R = R.filter(r => FL.ws.includes(wsK(r)));
  R = R.slice(0, 30); R.forEach((r, i) => r.rk = i + 1);
  const lab = PER === 'week' ? 'this week' : 'today', moveLab = PER === 'week' ? 'Past 5 Sessions' : 'Today';
  if (!R.length) { box.innerHTML = `<div class="card tr-empty">${FL.cap.length < CAPB.length || FL.ws.length < WSB.length ? 'No trending stocks match those filters. <a href="javascript:void 0" id="tr-clr">Clear the filters</a>' : 'No stocks stand out in this view right now.'}</div>`; const c = $('#tr-clr'); if (c) c.onclick = () => { FL.cap = CAPB.map(x => x[0]); FL.ws = WSB.map(x => x[0]); draw(); }; return; }
  const SV = { rank: r => r.rk, stock: r => r.t, score: r => r.score, ws: r => r.s && r.s.ws, cap: r => capOf(r), ret: r => r.ret, vr: r => r.vr, z: r => r.z, act: r => r.an + r.ins + r.nm };
  const T = R.slice().sort((a, b) => { const x = SV[SORT.k](a), y = SV[SORT.k](b); if (x == null && y == null) return a.rk - b.rk; if (x == null) return 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * SORT.d || a.rk - b.rk; });
  const wsCol = w => w == null ? '#94A3B8' : w >= 8 ? '#059669' : w >= 6 ? '#65A30D' : w >= 4 ? '#D97706' : '#DC2626';
  const th = (k, lab, cls) => `<th data-sk="${k}" aria-sort="${SORT.k === k ? (SORT.d > 0 ? 'ascending' : 'descending') : 'none'}"${cls ? ` class="${cls}"` : ''}>${lab}${SORT.k === k ? `<span class="ar">${SORT.d > 0 ? '▲' : '▼'}</span>` : ''}</th>`;
  const top = R.slice(0, 3).map((r, i) => `<a class="tr-tc" href="#/stock/${encodeURIComponent(r.t)}"><span class="tr-rank">#${i + 1}</span><div class="tr-st">${logo(r.t)}<div><b>${esc(r.t)}</b><small>${esc(r.s.n || '')}</small></div></div>
      <div class="tr-sc"><span class="rg"><i style="width:${r.score}%"></i></span><b>${r.score}/100</b></div>
      <div class="tr-px"><span>$${r.p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><span class="${r.ret >= 0 ? 'up' : 'dn'}">${pct(r.ret)} ${lab}</span></div>
      <div class="tr-why">${r.why.slice(0, 4).map(w => `<span class="${w[0]}">${esc(w[1])}</span>`).join('')}</div></a>`).join('');
  const rows = T.map(r => `<tr><td><b>${r.rk}</b></td><td><a href="#/stock/${encodeURIComponent(r.t)}">${logo(r.t)}<div><b>${esc(r.t)}</b><small>${esc(r.s.n || '')}</small></div></a></td>
      <td><div class="sb"><i style="width:${Math.max(4, r.score * .6)}px"></i><b>${r.score}</b></div></td><td><span class="tr-wsb" style="background:${wsCol(r.s && r.s.ws)}">${r.s && r.s.ws != null ? r.s.ws : '—'}</span></td><td class="hide-m">${capFmt(capOf(r))}</td><td class="${r.ret >= 0 ? 'up' : 'dn'}">${pct(r.ret)}</td>
      <td class="hide-m">${r.vr ? r.vr.toFixed(1) + '×' : '—'}</td><td class="hide-m">${r.z ? r.z.toFixed(1) + '×' : '—'}</td><td class="hide-m">${r.an + r.ins + r.nm || '—'}</td>
      <td class="tr-wc"><div class="tr-why">${r.why.slice(0, 3).map(w => `<span class="${w[0]}">${esc(w[1])}</span>`).join('') || '<span>Steady</span>'}</div></td></tr>`).join('');
  box.innerHTML = `<div class="tr-top">${top}</div>
    <div class="card" style="padding:0;overflow:hidden"><div class="card-h" style="padding:16px 18px 0"><h3>Top ${R.length} Trending ${PER === 'week' ? 'This Week' : 'Today'}</h3><span>out of ${all.toLocaleString('en-US')} stocks we track</span></div>
    <div class="tr-tw" style="border:0;border-radius:0;margin-top:10px"><table class="tr-t"><thead><tr>${th('rank', '#')}${th('stock', 'Stock')}${th('score', 'Trending Score')}${th('ws', 'Tickerwise Score')}${th('cap', 'Market Cap', 'hide-m')}${th('ret', 'Move ' + moveLab)}${th('vr', 'Volume Vs Normal', 'hide-m')}${th('z', 'Move Vs Normal', 'hide-m')}${th('act', 'Analyst, Insider &amp; News Items', 'hide-m')}<th>Why It’s Trending</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  $$('.tr-t th[data-sk]', box).forEach(h => h.onclick = () => { const k = h.dataset.sk; if (SORT.k === k) SORT.d = -SORT.d; else SORT = { k, d: k === 'rank' || k === 'stock' ? 1 : -1 }; const y = scrollY; draw(); scrollTo(0, y); }); }
function render() {
  document.title = 'Trending Stocks — Tickerwise';
  app.innerHTML = `<section class="tr-hero"><div class="wrap"><span class="tr-tag">🔥 Trending Stocks</span><h1>What’s Getting Attention Right Now</h1><p>The stocks drawing unusual attention: trading far more shares than usual, moving more than they normally do, and showing up in analyst notes, insider filings and the news. Ranked by our Trending Score, 0 to 100.</p></div></section>
    <section><div class="wrap"><div class="tr-bar"><div style="display:flex;gap:10px;flex-wrap:wrap"><div class="tr-seg" id="tr-per"><button data-v="today">Today</button><button data-v="week">This Week</button></div><div class="tr-seg" id="tr-dir"><button data-v="all">All</button><button data-v="up">▲ Trending Up</button><button data-v="down">▼ Trending Down</button></div><div id="tr-dds" style="display:flex;gap:10px;flex-wrap:wrap"></div></div><span class="tr-asof">Data as of ${esc(dLong(ASOF))}</span></div>
    <div id="tr-box"><div class="card tr-empty">Loading…</div></div>
    <div class="card" style="margin:18px 0 40px"><div class="card-h"><h3>How We Decide What’s Trending</h3><span>updated every trading day</span></div>
      <p style="margin:0 0 12px;color:#475569;line-height:1.6;font-size:14.5px">“Trending” means a stock is getting <b>unusual attention</b> compared with its own normal. Each stock is measured against itself, so a quiet stock that suddenly wakes up can outrank a giant that’s always busy.</p>
      <div class="tr-how"><div><b>40%</b><h4>Volume Surge</h4><p>Shares traded vs its own normal: ${PER === 'week' ? 'the last 5 sessions vs the 50 before' : 'today vs the prior 20 sessions'}.</p></div><div><b>30%</b><h4>Unusual Move</h4><p>The price move vs the stock’s typical daily move over the last 60 sessions.</p></div><div><b>20%</b><h4>Activity</h4><p>Analyst upgrades, downgrades and notes, insider trades, and mentions in news headlines.</p></div><div><b>10%</b><h4>Events</h4><p>A new 52-week high or low, or an earnings report just out or due within days.</p></div></div>
      <p style="margin:12px 0 0;font-size:12.5px;color:#94A3B8">Trending is about attention, not a recommendation: stocks trend on bad news as well as good. Not investment advice.</p></div></div></section>`;
  const sync = () => { $$('#tr-per button').forEach(b => b.classList.toggle('on', b.dataset.v === PER)); $$('#tr-dir button').forEach(b => b.classList.toggle('on', b.dataset.v === DIR)); };
  $$('#tr-per button').forEach(b => b.onclick = () => { PER = b.dataset.v; try { localStorage.setItem('tw-tr-per', PER); } catch (e) {} sync(); render(); });
  $$('#tr-dir button').forEach(b => b.onclick = () => { DIR = b.dataset.v; try { localStorage.setItem('tw-tr-dir', DIR); } catch (e) {} sync(); draw(); });
  sync(); tsReady.then(() => { if (on()) draw(); }); }
document.addEventListener('click', e => { const dd = e.target.closest && e.target.closest('.tr-dd'); if (!dd) { if (OPEN) { OPEN = ''; draw(); } return; }
  if (e.target.closest('.tr-ddb')) { OPEN = OPEN === dd.dataset.dd ? '' : dd.dataset.dd; draw(); } });
document.addEventListener('change', e => { const x = e.target; if (!x.closest || !x.closest('.tr-dd')) return; const id = x.dataset.all || (x.dataset.ck || '').split(':')[0], B = id === 'cap' ? CAPB : WSB;
  if (x.dataset.all) FL[id] = FL[id].length === B.length ? [] : B.map(b => b[0]); else { const k = x.dataset.ck.split(':')[1]; FL[id] = FL[id].includes(k) ? FL[id].filter(v => v !== k) : B.map(b => b[0]).filter(v => v === k || FL[id].includes(v)); } draw(); });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
window.TWTREND = { compute };
})();
