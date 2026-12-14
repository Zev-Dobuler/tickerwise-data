/* Tickerwise app60 (Dec 14, 2026, Zev approved): Ownership Signals split into two pages.
   - #/insider-trading — Insider Trading: Buying / Selling, ranked by Dollars, Insiders or Trades (last 12 months, SEC Form 4), plus Most Institutional.
   - #/short-interest — Short Interest: Most Shorted (% of float, days to cover, change since the last report), plus Shortest Cash Runway.
   Both pages: Market Cap and Tickerwise Score filters (tick any mix, default all) and Show Top 20 / 50 / 100. Ranking rules are the same as the old page (app59).
   - Strongest Vs Nasdaq moved to Technical Breakouts (#/breakouts), bottom of the page.
   - #/markets/ownership forwards to #/insider-trading; the Markets tabs and header menu link to the two pages. Restore: delete 60 from kit/bundle.sh and revert the app30 menu links. */
(function () {
  if (window.TW_APP60) return; window.TW_APP60 = 1;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const app = document.getElementById('app');
  const nz = v => v != null && isFinite(v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = m => { if (!nz(m)) return '—'; const a = Math.abs(m), s = m < 0 ? '−$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(a >= 10000 ? 0 : 1) + 'B' : a >= 1 ? s + (a >= 10 ? a.toFixed(0) : a.toFixed(1)) + 'M' : s + Math.round(a * 1000) + 'K'; }; /* $ millions in */
  const pc = (v, d = 0) => !nz(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
  const sg = (v, d = 0) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
  const capOf = t => { try { const c = window.TWX && TWX.cap ? TWX.cap(t) : null; return c && c > 0 ? c : null; } catch (e) { return null; } };
  const capF = c => !c ? '—' : c >= 1e12 ? '$' + (c / 1e12).toFixed(2) + 'T' : c >= 1e9 ? '$' + (c >= 1e11 ? Math.round(c / 1e9) : (c / 1e9).toFixed(1)) + 'B' : '$' + Math.round(c / 1e6) + 'M';
  const dfmt = d => { try { return window.TWX && TWX.dfmt ? TWX.dfmt(d) : d; } catch (e) { return d; } };
  const scol = w => w >= 8 ? '#00B86B' : w >= 6 ? '#2F6BFF' : w >= 4 ? '#F5A524' : '#F0324F';

  /* filters (same buckets as app59) */
  const CAPB = [['mega', 'Mega Cap', '$200B+', 2e11, Infinity], ['large', 'Large Cap', '$10B–$200B', 1e10, 2e11], ['mid', 'Mid Cap', '$2B–$10B', 2e9, 1e10], ['small', 'Small Cap', '$300M–$2B', 3e8, 2e9], ['micro', 'Micro Cap', 'under $300M', 0, 3e8]];
  const WSB = [['s9', '9–10', 'top rated', 9, 10], ['s7', '7–8', 'strong', 7, 8], ['s5', '5–6', 'middle', 5, 6], ['s3', '3–4', 'weak', 3, 4], ['s1', '1–2', 'lowest rated', 1, 2]];
  const ST = { cap: CAPB.map(x => x[0]), ws: WSB.map(x => x[0]), n: 20, side: 'b', open: '', sort: { ins: { k: 'net', dir: 'desc' }, inst: { k: 'h', dir: 'desc' }, sh: { k: 'p', dir: 'desc' }, run: { k: 'm', dir: 'asc' }, rs: { k: 'q', dir: 'desc' } } };
  const capK = s => { const c = capOf(s.t); if (!c) return null; const b = CAPB.find(x => c >= x[3] && c < x[4]); return b ? b[0] : null; };
  const wsK = s => { const w = s.ws; if (!nz(w)) return null; const r = Math.round(w), b = WSB.find(x => r >= x[3] && r <= x[4]); return b ? b[0] : null; };
  const pass = s => (ST.cap.length === CAPB.length || ST.cap.includes(capK(s))) && (ST.ws.length === WSB.length || ST.ws.includes(wsK(s)));
  const stocks = () => ((window.TW || {}).stocks || []);
  const dd = (id, lab, B) => { const cnt = {}; stocks().forEach(s => { const k = id === 'cap' ? capK(s) : wsK(s); if (k) cnt[k] = (cnt[k] || 0) + 1; });
    const sel = ST[id], all = sel.length === B.length, txt = all ? 'All' : !sel.length ? 'None' : sel.length <= 2 ? sel.map(k => B.find(x => x[0] === k)[1].replace(' Cap', '')).join(' + ') : sel.length + ' Picked';
    return `<div class="iv-dd${ST.open === id ? ' open' : ''}" data-ivdd="${id}"><button type="button" class="iv-ddb${all ? '' : ' on'}" aria-haspopup="true" aria-expanded="${ST.open === id}">${lab}: <b>${txt}</b> <span>▾</span></button>${ST.open === id ? `<div class="iv-ddp"><label class="iv-ddr iv-dda"><input type="checkbox" data-ivall="${id}" ${all ? 'checked' : ''}><span>All</span></label>${B.map(x => `<label class="iv-ddr"><input type="checkbox" data-ivck="${id}:${x[0]}" ${sel.includes(x[0]) ? 'checked' : ''}><span>${x[1]} <small>${x[2]}</small></span><em>${cnt[x[0]] || 0}</em></label>`).join('')}</div>` : ''}</div>`; };
  const seg = (k, opts) => `<div class="iv-seg" role="group">${opts.map(o => `<button type="button" data-iv="${k}:${o[0]}" class="${String(ST[k]) === String(o[0]) ? 'on' : ''}" aria-pressed="${String(ST[k]) === String(o[0])}">${o[1]}</button>`).join('')}</div>`;
  const bar = () => { const S = stocks(), n = S.filter(pass).length, all = ST.cap.length === CAPB.length && ST.ws.length === WSB.length;
    return `<div class="iv-bar">${dd('cap', 'Market Cap', CAPB)}${dd('ws', 'Tickerwise Score', WSB)}<span class="iv-lab">Show</span>${seg('n', [[20, 'Top 20'], [50, 'Top 50'], [100, 'Top 100'], [200, 'Top 200']])}<span class="iv-cnt">${all ? `All <b>${S.length.toLocaleString('en-US')}</b> stocks` : `<b>${n.toLocaleString('en-US')}</b> of ${S.length.toLocaleString('en-US')} stocks match`}</span></div>`; };

  const CSS = `.iv-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.iv-lab{font:700 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B;margin-left:6px}.iv-cnt{margin-left:auto;font-size:13px;color:#64748B}.iv-cnt b{color:#0B1B3F}
.iv-dd{position:relative;display:inline-block}.iv-ddb{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 13px;border:1.5px solid #E2E8F0;border-radius:12px;background:#fff;font:600 13.5px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.iv-ddb b{font-weight:800}.iv-ddb span{font-size:11px;color:#64748B}.iv-ddb:hover{border-color:#94A3B8}.iv-ddb.on{border-color:#6D4AFF;background:#F5F3FF;color:#4C1D95}
.iv-ddp{position:absolute;z-index:60;top:calc(100% + 6px);left:0;min-width:240px;background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;box-shadow:0 12px 30px rgba(15,23,42,.14);padding:6px}.iv-ddr{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;cursor:pointer;font:600 14px Inter,sans-serif;color:#0F172A}.iv-ddr:hover{background:#F1F5F9}.iv-ddr input{width:17px;height:17px;accent-color:#6D4AFF;margin:0;cursor:pointer}.iv-ddr small{display:block;font-weight:500;font-size:12px;color:#64748B}.iv-ddr em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;border-radius:999px;padding:2px 8px}.iv-dda{border-bottom:1px solid #EEF2F7;margin-bottom:2px}
.iv-seg{display:inline-flex;background:#EEF2F8;border-radius:12px;padding:3px;gap:2px;max-width:100%;overflow-x:auto}.iv-seg button{border:0;background:none;padding:7px 13px;border-radius:9px;font:600 13.5px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.iv-seg button.on{background:#fff;color:#0B1B3F;box-shadow:0 1px 3px rgba(15,23,42,.12)}
.iv-grp{display:inline-flex;align-items:center;gap:6px}.iv-sym{color:#64748B;font:800 16px Inter,sans-serif;padding:0 2px}.iv-grp+.iv-grp{margin-left:22px}.iv-tabs{display:flex;gap:10px;column-gap:18px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
.iv-tw{overflow-x:auto;border:1.5px solid var(--line,#E5EAF3);border-radius:12px;background:#fff}
.iv-t{border-collapse:collapse;width:100%;font-size:13.5px;table-layout:fixed}.iv-t col.iv-c0{width:46px}.iv-t col.iv-c1{width:24%}.iv-t td.l{overflow:hidden}.iv-t td{overflow-wrap:anywhere}.iv-t th{font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B;background:#F8FAFC;padding:9px 8px;text-align:center;white-space:normal;line-height:1.25;border-bottom:1px solid #E5EAF3;vertical-align:middle}.iv-t th.l,.iv-t td.l{text-align:left}
.iv-t td{padding:8px 8px;border-bottom:1px solid #EEF2F7;text-align:center;vertical-align:middle;white-space:nowrap}.iv-t tbody tr:nth-child(even) td{background:#F8FAFD}.iv-t tbody tr:hover td{background:#EAF1FF}.iv-t tbody tr{cursor:pointer}.iv-t th[data-ivsort]{cursor:pointer;user-select:none}.iv-t th[data-ivsort]:hover{color:#0B1B3F;background:#EEF3FB}.iv-t th.on{color:#0B1B3F;background:#EAF1FF}.iv-ar{font-style:normal;font-size:9px;margin-left:4px}.iv-dir{margin-left:0;border:1.5px solid #E2E8F0;background:#fff;border-radius:10px;padding:7px 12px;font:700 13px Inter,sans-serif;color:#334155;cursor:pointer;white-space:nowrap}.iv-dir:hover{border-color:#94A3B8}
.iv-rk{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:7px;background:#EEF2F7;font:700 12px Inter,sans-serif;color:#334155}
.iv-st{display:flex;align-items:center;gap:9px;min-width:0;text-decoration:none;color:inherit}.iv-st b{color:#0B1B3F;font-weight:800}.iv-st .iv-nm{color:#64748B;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1 1 auto;white-space:nowrap;display:block;vertical-align:bottom}
.iv-lg{flex:none;width:30px;height:30px;border-radius:9px;overflow:hidden;display:grid;place-items:center;color:#fff;font:800 10px Inter,sans-serif;background:linear-gradient(135deg,#2F6BFF,#00B3C7)}.iv-lg img{width:100%;height:100%;object-fit:contain;background:#fff}
.iv-sc{display:inline-block;min-width:44px;padding:3px 8px;border-radius:999px;font:800 12.5px Inter,sans-serif}.iv-up{color:#047857;font-weight:800}.iv-dn{color:#B91C1C;font-weight:800}
.iv-t td.dt{white-space:normal;overflow-wrap:normal;word-break:normal;hyphens:none;font-size:12.5px;line-height:1.25}.iv-note{margin:10px 2px 0;font-size:12.5px;color:#64748B}
@media(max-width:700px){.iv-t{table-layout:auto}.iv-t col.iv-c1{width:auto}.iv-t col.iv-ch{display:none}.iv-cnt{margin-left:0;width:100%}.iv-st .iv-nm{display:none}.iv-t .hm{display:none}}`;
  const css = () => { if (!$('#iv-css')) { const s = document.createElement('style'); s.id = 'iv-css'; s.textContent = CSS; document.head.appendChild(s); } };
  const stk = s => { const t = s.t; return `<a class="iv-st" href="#/stock/${esc(t)}"><span class="iv-lg"><img alt="" src="https://financialmodelingprep.com/image-stock/${esc(t)}.png" onerror="this.remove()">${esc(t.slice(0, 4))}</span><b>${esc(t)}</b><span class="iv-nm">${esc(s.n || '')}</span></a>`; };
  const scB = w => nz(w) ? `<span class="iv-sc" style="background:${scol(w)}1A;color:${scol(w)}">${w}/10</span>` : '—';
  /* sortable table (Zev, Dec 14, 2026): click a header to sort by it (click again to flip), or use the High ⇄ Low button. The Top N cut follows the sort.
     cols = [key, label, cls, render(row), value(row)]; the first three columns (Stock, Tickerwise Score, Market Cap) sort too. */
  const BASE = [['stk', 'Stock', 'l', null, r => r.s.t], ['ws', 'Tickerwise Score', '', null, r => r.s.ws], ['cap', 'Market Cap', 'hm', null, r => capOf(r.s.t)]];
  const sortRows = (rows, cols, so) => { const c = [...BASE, ...cols].find(x => x[0] === so.k) || cols[0], f = c[4], dir = so.dir;
    return rows.slice().sort((a, b) => { const x = f(a), y = f(b), nx = x == null || (typeof x === 'number' && !isFinite(x)), ny = y == null || (typeof y === 'number' && !isFinite(y)); if (nx || ny) return nx && ny ? 0 : nx ? 1 : -1;
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * (dir === 'asc' ? 1 : -1); }); };
  const dirBtn = id => `<button type="button" class="iv-dir" data-ivdir="${id}" title="Flip the sort order">${ST.sort[id].dir === 'asc' ? '↑ Low To High' : '↓ High To Low'}</button>`;
  const table = (id, cols, rows, tab) => { const so = ST.sort[id], R = sortRows(rows, cols, so).slice(0, ST.n), arrow = k => k === so.k ? `<i class="iv-ar">${so.dir === 'asc' ? '▲' : '▼'}</i>` : '';
    const th = c => `<th class="${c[2] || ''}${c[0] === so.k ? ' on' : ''}" data-ivsort="${id}:${c[0]}" role="button" tabindex="0" aria-sort="${c[0] === so.k ? (so.dir === 'asc' ? 'ascending' : 'descending') : 'none'}">${c[1]}${arrow(c[0])}</th>`;
    return `<div class="iv-tw"><table class="iv-t"><colgroup><col class="iv-c0"><col class="iv-c1">${[...BASE.slice(1), ...cols].map(c => `<col class="${(c[2] || '').includes('hm') ? 'iv-ch' : ''}">`).join('')}</colgroup><thead><tr><th>#</th>${BASE.map(th).join('')}${cols.map(th).join('')}</tr></thead><tbody>${R.length ? R.map((r, i) => `<tr data-go="#/stock/${esc(r.s.t)}${tab ? '/' + tab : ''}"><td><span class="iv-rk">${i + 1}</span></td><td class="l">${stk(r.s)}</td><td>${scB(r.s.ws)}</td><td class="hm">${capF(capOf(r.s.t))}</td>${cols.map(c => `<td class="${c[2] || ''}">${c[3](r)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${4 + cols.length}" style="padding:22px;color:#64748B">No stocks match these filters.</td></tr>`}</tbody></table></div>`; };
  const card = (title, sub, body) => `<div class="card"><div class="card-h"><h3>${title}</h3><span>${sub}</span></div>${body}</div>`;

  /* All-time highs (nightly hi.json: [price, 52-week high, all-time high, month of the high]; Yahoo split-adjusted monthly highs, kit/ix.js) */
  let HI = null, HIL = null;
  const hiLoad = () => { if (HI || HIL) return; HIL = fetch('https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/hi.json?h=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { HI = (j && j.H) || {}; if (PG[key()]) paint(key(), true); }).catch(() => { HI = {}; }); };
  const offAth = t => { if (!HI) return null; const a = HI[t] || HI[t.replace('-', '.')]; if (!a || !(a[2] > 0) || !(a[0] > 0)) return null; return Math.min(0, (a[0] / a[2] - 1) * 100); };
  /* ---------- data ---------- */
  const X = () => ((window.TW || {}).X || {});
  const cut = () => new Date(Date.parse(((window.TW || {}).asof || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z') - 365 * 864e5).toISOString().slice(0, 10);
  function insiders() { const c = cut(); return stocks().filter(pass).map(s => { const I = (X()[s.t] || {}).i; if (!I) return null;
      const agg = R => { if (!R) return null; R = R.filter(r => (r[4] || '') >= c); if (!R.length) return null; const last = R.slice().sort((a, b) => (b[4] || '').localeCompare(a[4] || ''))[0];
        return { usd: R.reduce((x, r) => x + (+r[3] || 0), 0), n: R.length, ppl: new Set(R.map(r => String(r[0] || '').toLowerCase())).size, last: last[4], lastPx: last[5] }; };
      /* full 12-month totals from the nightly scrape (i[9], kit/bx.py) beat the newest-30 rows when present */
      const T = I[9], t12 = x => x ? { n: x[0], usd: x[1], ppl: x[2], last: x[3], lastPx: x[4] } : null;
      if (T) return { s, b: T.b && T.b[0] ? t12(T.b) : null, sl: T.s && T.s[0] ? t12(T.s) : null };
      return { s, b: agg(I[7] || []), sl: I[8] ? agg(I[8]) : (I[2] ? { usd: +I[4] || 0, n: I[2], ppl: null, last: null } : null) }; }).filter(Boolean); }
  /* Buying and Selling side by side (Zev, Dec 14, 2026): one row per stock; Net = dollars bought minus dollars sold (last 12 months).
     Only trades the Form 4 feed marks as a buy or a sell count; option exercises, tax withholding, gifts and grants are left out (kit/bx.py side "O"). */
  const v0 = (r, k0, k) => r[k0] ? r[k0][k] : null;
  const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], sd = d => { const x = new Date(String(d).slice(0, 10) + 'T00:00:00Z'); if (isNaN(x)) return esc(d); const cy = +String((window.TW || {}).asof || new Date().toISOString()).slice(0, 4); return MS[x.getUTCMonth()] + ' ' + x.getUTCDate() + (x.getUTCFullYear() === cy ? '' : ', ' + x.getUTCFullYear()); }; /* the site date rule (Dec 12) writes these as "August 26th"; current-year dates drop the year */
  const INS_COLS = () => [['net', 'Net', '', r => { const v = r.net; return !nz(v) ? '—' : `<span class="${v > 0 ? 'iv-up' : v < 0 ? 'iv-dn' : ''}">${v > 0 ? '+' : ''}${money(v)}</span>`; }, r => r.net],
    ['bu', 'Bought', '', r => r.b ? `<span class="iv-up">${money(r.b.usd)}</span>` : '—', r => v0(r, 'b', 'usd')], ['su', 'Sold', '', r => r.sl ? `<span class="iv-dn">${money(r.sl.usd)}</span>` : '—', r => v0(r, 'sl', 'usd')],
    ['bp', 'Buyers', 'hm', r => v0(r, 'b', 'ppl') ?? '—', r => v0(r, 'b', 'ppl')], ['sp', 'Sellers', 'hm', r => v0(r, 'sl', 'ppl') ?? '—', r => v0(r, 'sl', 'ppl')],
    ['bn', 'Purchases', 'hm', r => v0(r, 'b', 'n') ?? '—', r => v0(r, 'b', 'n')], ['sn', 'Sales', 'hm', r => v0(r, 'sl', 'n') ?? '—', r => v0(r, 'sl', 'n')],
    ['lb', 'Last Purchase', 'hm dt', r => r.b && r.b.last ? sd(r.b.last) : '—', r => v0(r, 'b', 'last')], ['ls', 'Last Sale', 'hm dt', r => r.sl && r.sl.last ? sd(r.sl.last) : '—', r => v0(r, 'sl', 'last')], ['px', 'Latest Price', 'hm', r => nz(r.lastPx) ? '$' + (+r.lastPx).toFixed(2) : '—', r => r.lastPx]];

  /* ---------- pages ---------- */
  const PG = {
    'insider-trading': { t: 'Insider Trading', sub: 'Executives and directors buying and selling their own company’s stock over the last 12 months, from SEC Form 4 filings, side by side. Insiders sell for many reasons, but they buy for one.',
      body: () => { const so = ST.sort.ins;
        const rows = insiders().filter(x => (x.b && x.b.n > 0) || (x.sl && x.sl.n > 0)).map(x => { const L = [x.b, x.sl].filter(Boolean).sort((a, b) => String(b.last || '').localeCompare(String(a.last || '')))[0] || {};
          return Object.assign(x, { net: (x.b ? x.b.usd : 0) - (x.sl ? x.sl.usd : 0), last: L.last || null, lastPx: L.lastPx }); });
        const cols = INS_COLS().filter(c => c[0] !== 'px' || rows.some(r => nz(r.lastPx)));
        const inst = stocks().filter(pass).map(s => ({ s, h: (X()[s.t] || {}).h })).filter(r => r.h && nz(r.h[0]));
        const QS = [['net', 'desc', 'Net Buying'], ['bu', 'desc', 'Most Bought'], ['su', 'desc', 'Most Sold'], ['net', 'asc', 'Net Selling']], QN = [['bp', 'desc', 'Most Buyers'], ['sp', 'desc', 'Most Sellers'], ['bn', 'desc', 'Most Purchases'], ['sn', 'desc', 'Most Sales']];
        const grp = (sym, L, tip) => `<div class="iv-grp"><span class="iv-sym" title="${tip}">${sym}</span><div class="iv-seg" role="group" aria-label="${tip}">${L.map(q => { const on = so.k === q[0] && so.dir === q[1]; return `<button type="button" data-ivq="${q[0]}:${q[1]}" class="${on ? 'on' : ''}" aria-pressed="${on}">${q[2]}</button>`; }).join('')}</div></div>`;
        const lab = { net: 'net buying', bu: 'dollars bought', su: 'dollars sold', bp: 'buyers', sp: 'sellers', bn: 'purchases', sn: 'sales', ws: 'Tickerwise Score', cap: 'market cap', stk: 'ticker', lb: 'last purchase', ls: 'last sale', px: 'latest price' }[so.k] || 'net';
        return bar() + card('Insider Buying And Selling', `${Math.min(rows.length, ST.n)} of ${rows.length} stocks with insider trades · last 12 months · sorted by ${lab}${so.k === 'net' && so.dir === 'asc' ? ' (most net selling first)' : ''}`,
            `<div class="iv-tabs">${grp('$', QS, 'Ranked by dollars')}${grp('#', QN, 'Ranked by number of insiders or trades')}${dirBtn('ins')}</div>${table('ins', cols, rows, 'insiders')}<p class="iv-note">Net = dollars bought minus dollars sold. Most stocks show net selling because insiders often sell on a schedule set months ahead or to pay taxes on stock pay; net buying is the rarer, stronger signal. Only open-market buys and sells count (no option exercises, tax withholding, gifts or grants). Click any column header to sort; click again to flip. Click a row for every trade. Source: SEC Form 4 filings.</p>`)
          + card('Most Institutional', 'share of the company held by funds and institutions', `<div class="iv-tabs">${dirBtn('inst')}</div>` + table('inst', [['h', 'Held By Institutions', '', r => r.h[0] > 100 ? '100%+' : pc(r.h[0], 0), r => r.h[0]]], inst, 'institutions') + '<p class="iv-note">Above 100% can happen when shares are lent out and counted twice; see the stock page.</p>'); } },
    'short-interest': { t: 'Short Interest', sub: 'The stocks investors are betting against the most: short interest as a share of the shares that trade (the float), how many days of normal volume it would take to buy them back, and the change since the last report.',
      body: () => { hiLoad(); const S = stocks().filter(pass);
        const sh = S.map(s => ({ s, x: (X()[s.t] || {}).sh })).filter(r => r.x && nz(r.x[0]));
        const run = S.map(s => ({ s, x: (X()[s.t] || {}).rw })).filter(r => r.x && r.x[0] !== 1 && nz(r.x[1]) && r.x[1] < 120);
        return bar() + card('Most Shorted', `${Math.min(sh.length, ST.n)} of ${sh.length} stocks`, `<div class="iv-tabs">${dirBtn('sh')}</div>` + table('sh', [['p', '% Of Float Shorted', '', r => `<span class="iv-dn">${pc(r.x[0], 1)}</span>`, r => r.x[0]], ['d', 'Days To Cover', '', r => nz(r.x[1]) ? r.x[1].toFixed(1) : '—', r => r.x[1]], ['c', 'Change Since Last Report', 'hm', r => nz(r.x[2]) ? `<span class="${r.x[2] > 0 ? 'iv-dn' : 'iv-up'}">${sg(r.x[2], 0)}</span>` : '—', r => r.x[2]], ['ath', 'Down From All-Time High', '', r => { const v = offAth(r.s.t); return v == null ? (HI ? '—' : '…') : `<span class="iv-dn">${v < -0.05 ? '−' + Math.min(99.9, Math.abs(v)).toFixed(1) : '0.0'}%</span>`; }, r => offAth(r.s.t)]], sh, 'short') + '<p class="iv-note">Click any column header to sort by it; click again to flip. Days to cover = shares sold short ÷ average daily volume. A high short interest can mean a crowded bet against the company, and fuel a squeeze if the stock rises. Source: exchange short interest reports (twice a month).</p>')
          + card('Shortest Cash Runway', 'money-losing companies, months of cash left at the current burn', `<div class="iv-tabs">${dirBtn('run')}</div>` + table('run', [['m', 'Months Of Cash', '', r => `<span class="${r.x[1] < 12 ? 'iv-dn' : ''}">${Math.round(r.x[1])} mo</span>`, r => r.x[1]], ['b', 'Burn Per Quarter', '', r => money(r.x[3]), r => nz(r.x[3]) ? Math.abs(r.x[3]) : null], ['c', 'Cash', 'hm', r => money(r.x[2]), r => r.x[2]], ['debt', 'Debt', 'hm', r => money(r.x[4]), r => r.x[4]]], run, 'cash') + '<p class="iv-note">Runway = cash ÷ quarterly cash burn × 3. Companies that need to raise money soon often sell new shares, which dilutes existing holders.</p>'); } } };

  const key = () => location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0];
  function paint(k, keepScroll) { const P = PG[k]; if (!P) return; css(); const y = scrollY; document.title = P.t + ' — Tickerwise';
    let body; try { body = P.body(); } catch (e) { body = '<div class="card"><p style="margin:0">Loading…</p></div>'; if (window.console) console.error(e); }
    app.innerHTML = `<section class="page-h"><div class="wrap"><h1>${P.t}</h1><p>${P.sub}</p></div></section><section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${body}</div></section>`;
    if (window.TW35nav) try { window.TW35nav(k); } catch (e) {} tabs(); if (keepScroll) scrollTo(0, y); }
  const ready = () => (window.TW || {}).stocks && (window.TW || {}).X;
  function route() { const h = location.hash; if (/^#\/markets\/ownership/.test(h)) { location.replace('#/insider-trading'); return; }
    const k = key(); if (!PG[k]) return; if (ready()) { paint(k); scrollTo(0, 0); } else { let n = 0; const iv = setInterval(() => { if (ready() || n++ > 60) { clearInterval(iv); if (key() === k) paint(k); } }, 200); } }
  const sortClick = (id, k) => { const so = ST.sort[id]; if (so.k === k) so.dir = so.dir === 'asc' ? 'desc' : 'asc'; else { so.k = k; so.dir = (k === 'stk' || (id === 'run' && k === 'm')) ? 'asc' : 'desc'; } ST.open = ''; rer(id); };
  const rer = id => { if (id === 'rs') { const y = scrollY, c = document.getElementById('iv-rs'); if (c) c.remove(); rsCard(); scrollTo(0, y); } else paint(key(), true); };
  app.addEventListener('keydown', e => { const th = e.target.closest && e.target.closest('[data-ivsort]'); if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const [id, k] = th.dataset.ivsort.split(':'); sortClick(id, k); } });
  app.addEventListener('click', e => { const th = e.target.closest('[data-ivsort]'); if (th) { const [id, k] = th.dataset.ivsort.split(':'); sortClick(id, k); return; }
    const qq = e.target.closest('[data-ivq]'); if (qq) { const [k, d] = qq.dataset.ivq.split(':'); ST.sort.ins = { k, dir: d }; ST.open = ''; paint(key(), true); return; }
    const dr = e.target.closest('[data-ivdir]'); if (dr) { const so = ST.sort[dr.dataset.ivdir]; so.dir = so.dir === 'asc' ? 'desc' : 'asc'; ST.open = ''; rer(dr.dataset.ivdir); return; }
    const b = e.target.closest('[data-iv]'); if (b) { const [k, v] = b.dataset.iv.split(':'); ST[k] = k === 'n' ? +v : v; ST.open = ''; paint(key(), true); return; }
    const d = e.target.closest('.iv-dd'); if (d && e.target.closest('.iv-ddb')) { ST.open = ST.open === d.dataset.ivdd ? '' : d.dataset.ivdd; paint(key(), true); return; }
    if (!d && ST.open && PG[key()]) { ST.open = ''; paint(key(), true); }
    const tr = e.target.closest('tr[data-go]'); if (tr && !e.target.closest('a')) location.hash = tr.dataset.go; });
  app.addEventListener('change', e => { const x = e.target; if (!x.closest || !x.closest('.iv-dd')) return; const id = x.dataset.ivall || (x.dataset.ivck || '').split(':')[0], B = id === 'cap' ? CAPB : WSB;
    if (x.dataset.ivall) ST[id] = ST[id].length === B.length ? [] : B.map(b => b[0]); else { const k = x.dataset.ivck.split(':')[1]; ST[id] = ST[id].includes(k) ? ST[id].filter(v => v !== k) : B.map(b => b[0]).filter(v => v === k || ST[id].includes(v)); }
    ST.open = id; paint(key(), true); });
  window.addEventListener('hashchange', route); route();

  /* Markets tabs: the "Ownership Signals" tab becomes two tabs, Insider Trading and Short Interest, on every page that shows the Markets tabs */
  function tabs() { $$('.subnav').forEach(n => { const a = n.querySelector('a[href="#/markets/ownership"]'); if (a) a.outerHTML = '<a href="#/insider-trading" data-k="insider-trading">Insider Trading</a><a href="#/short-interest" data-k="short-interest">Short Interest</a>';
      $$('a[href="#/insider-trading"],a[href="#/short-interest"]', n).forEach(x => { const on = x.getAttribute('href') === '#/' + key(); x.classList.toggle('on', on); if (on) $$('a.on', n).forEach(o => { if (o !== x) o.classList.remove('on'); }); }); }); }

  /* Strongest Vs Nasdaq, now at the bottom of Technical Breakouts */
  function rsCard() { if (key() !== 'breakouts' || $('#iv-rs')) return; const w = $$('#app section.sec > .wrap').filter(e => e.offsetParent !== null).pop(); if (!w || !ready() || !$('#app .card', w)) return; css();
    const R = stocks().map(s => ({ s, q: ((X()[s.t] || {}).rs || [])[1] })).filter(r => r.q && nz(r.q[1]));
    const d = document.createElement('div'); d.id = 'iv-rs'; d.innerHTML = card('Strongest Vs Nasdaq', 'beating the Nasdaq the most over the last 3 months · click a header to sort', `<div class="iv-tabs">${dirBtn('rs')}</div>` + table('rs', [['q', 'Vs Nasdaq, 3 Months', '', r => `<span class="${r.q[1] >= 0 ? 'iv-up' : 'iv-dn'}">${sg(r.q[1], 0)}</span>`, r => r.q[1]]], R, 'strength'));
    w.appendChild(d); }
  let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; tabs(); rsCard(); }, 300); }).observe(app, { childList: true, subtree: true });
})();
