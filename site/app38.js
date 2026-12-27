/* Tickerwise app38 (Zev, Dec 6, 2026):
   1) Forward P/E 2Y in the parts of the site that live in the Wix base files: the stock page Valuation & Growth tile and the
      Financials "Valuation Multiples" box, the theme / base screener tables, the Compare table and the Themes "Sort By" box.
      (The add-on tables, sorts and filters carry it in their own code: app28, app31, app19, app25, app32.)
   2) Every chart pop-up: a positive percentage shows green and bold, a negative one red and bold. */
(function () {
'use strict';
const TW = window.TW || {}, S = TW.stocks || [], BY = {}; S.forEach(s => { BY[s.t] = s; });
const FP = window.twFP2 || { v: () => null, txt: () => '—', tip: () => '' };
const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
const app = $('#app'); if (!app) return;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = el => (el && el.textContent || '').replace(/\s+/g, ' ').trim();
const curT = () => { const m = /^#\/stock\/([^/?]+)/.exec(location.hash); return m ? decodeURIComponent(m[1]).toUpperCase() : null; };
const v2 = t => { const v = FP.v(t); return v == null ? null : v; };

/* ---------- 1. Forward P/E 2Y ---------- */
function tiles() {
  const t = curT(); if (!t) return;
  /* Valuation & Growth tile (app3) */
  $$('.tw-tile.ov-t').forEach(el => { if (txt($('span', el)) !== 'Forward P/E' || (el.nextElementSibling && el.nextElementSibling.dataset.fp2)) return;
    const d = document.createElement('div'); d.className = 'tw-tile ov-t'; d.dataset.fp2 = '1'; d.title = FP.tip(t);
    d.innerHTML = `<span>Forward P/E 2Y</span><b>${esc(FP.txt(t))}</b><small>earnings 13 to 24 months out</small>`; el.after(d); });
  /* Financials tab, Valuation Multiples */
  $$('.stat').forEach(el => { if (txt($('span', el)) !== 'Forward P/E' || (el.nextElementSibling && el.nextElementSibling.dataset.fp2)) return;
    const d = document.createElement('div'); d.className = 'stat'; d.dataset.fp2 = '1'; d.title = FP.tip(t);
    d.innerHTML = `<span>Forward P/E 2Y</span><b>${esc(FP.txt(t))}</b><small>price ÷ earnings 13 to 24 months out</small>`; el.after(d); });
}
/* base screener table (theme pages and any other page that uses it): new column right of "Fwd P/E", sortable */
const BT = { dir: 1, pe: 1 }, BY5 = t => ((window.TWX || {}).BY || {})[t];
function sortPE(tb) { const b = $('tbody', tb), k = r => twPE.v(BY5(r.dataset.t)); $$('tr[data-t]', b).sort((x, y) => { const p = k(x), q = k(y); return p == null ? (q == null ? 0 : 1) : q == null ? -1 : (p - q) * BT.pe; }).forEach(r => b.appendChild(r)); $$('thead th .ar', tb).forEach(a => { a.textContent = ''; }); $('th[data-k="pe0"] .ar', tb).textContent = BT.pe > 0 ? '▲' : '▼'; }
function baseTable() {
  $$('table.tw').forEach(tb => {
    const hr = $('thead tr', tb); if (!hr) return; const ths = $$('th', hr), i = ths.findIndex(th => th.dataset.k === 'fpe'); if (i < 0) return;
    /* P/E left of Fwd P/E, sortable (Zev, December 27th, 2026) */
    let th0 = $('th[data-k="pe0"]', hr); const had = !!th0;
    if (!th0) { th0 = document.createElement('th'); th0.dataset.k = 'pe0'; th0.className = ths[i].className; th0.innerHTML = 'P/E <span class="ar"></span>'; ths[i].before(th0); th0.onclick = e => { e.stopPropagation(); BT.pe = th0.dataset.on ? -BT.pe : 1; th0.dataset.on = '1'; sortPE(tb); }; }
    const at = had ? i - 1 : i; $$('tbody tr[data-t]', tb).forEach(tr => { if ($('td.pe0', tr)) return; const td = tr.children[at]; if (!td) return; const c = document.createElement('td'); c.className = td.className + ' pe0'; c.textContent = twPE.txt(BY5(tr.dataset.t)); td.before(c); });
    let th2 = $('th[data-k="fpe2"]', hr);
    if (!th2) { th2 = document.createElement('th'); th2.dataset.k = 'fpe2'; th2.className = ths[i].className; th2.title = 'Price ÷ expected earnings 13 to 24 months out'; th2.innerHTML = 'Fwd P/E 2Y <span class="ar"></span>'; ths[i].after(th2);
      th2.onclick = e => { e.stopPropagation(); BT.dir = th2.dataset.on ? -BT.dir : 1; th2.dataset.on = '1'; sortRows(tb); }; }
    $$('tbody tr[data-t]', tb).forEach(tr => { if ($('td.fp2', tr)) return; const td = tr.children[at + 1]; if (!td) return; const t = tr.dataset.t, c = document.createElement('td');
      c.className = td.className + ' fp2'; c.title = FP.tip(t); const v = v2(t); c.textContent = v == null ? '—' : v > 0 ? v.toFixed(1) : 'n/m'; td.after(c); });
  });
}
const key = tr => { const v = v2(tr.dataset.t); return v > 0 ? v : null; };
const cmp = (a, b) => { const x = key(a), y = key(b); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (x - y) * BT.dir; };
function sortRows(tb) { const body = $('tbody', tb); $$('tr[data-t]', body).sort(cmp).forEach(r => body.appendChild(r));
  $$('thead th .ar', tb).forEach(a => { a.textContent = ''; }); $('th[data-k="fpe2"] .ar', tb).textContent = BT.dir > 0 ? '▲' : '▼'; }
/* Compare table (base): a "Forward P/E 2Y" row under "Forward P/E", the cheapest marked best */
function compareRow() {
  $$('table.tw').forEach(tb => { const rows = $$('tbody tr, tr', tb); const r = rows.find(x => x.children.length > 1 && txt(x.children[0]) === 'Forward P/E'); if (!r || (r.nextElementSibling && r.nextElementSibling.dataset.fp2)) return;
    const L = $$('thead th a[href^="#/stock/"]', tb).map(a => decodeURIComponent(a.getAttribute('href').split('/').pop())); if (!L.length) return;
    const V = L.map(t => { const v = v2(t); return v > 0 ? v : null; }), ok = V.filter(v => v != null), lo = ok.length > 1 ? Math.min(...ok) : null;
    const n = document.createElement('tr'); n.dataset.fp2 = '1';
    n.innerHTML = `<td class="${r.children[0].className}" style="${r.children[0].getAttribute('style') || ''}" title="Price ÷ expected earnings 13 to 24 months out">Forward P/E 2Y</td>` + L.map((t, i) => `<td${V[i] != null && V[i] === lo ? ' class="cmp-best"' : ''} title="${esc(FP.tip(t))}">${V[i] != null ? V[i].toFixed(1) + 'x' : v2(t) != null ? 'n/m' : '—'}</td>`).join('');
    r.after(n); });
}
/* Themes page "Sort By": Forward P/E 2Y (Cheapest), median of each theme's stocks, like the Forward P/E sort */
const TS2 = { on: false, dir: 1 };
const med = a => { a = a.filter(v => v != null).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
function themeVal(name) { const L = S.filter(s => s.th === name); if (!L.length) return { v: null, neg: false };
  const pos = L.map(s => { const v = v2(s.t); return v > 0 && v < 400 ? v : null; }), neg = L.filter(s => v2(s.t) != null && v2(s.t) <= 0).length > L.length / 3;
  return { v: pos.filter(v => v != null).length >= L.length / 2 ? med(pos) : null, neg }; }
function themeSort() {
  const sel = $('#thsort'); if (!sel) return;
  if (!$('option[value="fpe2"]', sel)) { const o = $('option[value="fpe"]', sel); if (!o) return; const n = document.createElement('option'); n.value = 'fpe2'; n.textContent = 'Forward P/E 2Y (Cheapest)'; o.after(n); }
  if (!TS2.on) return;
  if (sel.value !== 'fpe2') sel.value = 'fpe2';
  const grid = $('#thgrid'); if (!grid || grid.dataset.fp2busy) return; grid.dataset.fp2busy = '1';
  const cards = $$('a.card.scard', grid).map(a => { const name = decodeURIComponent((a.getAttribute('href') || '').replace('#/theme/', '')); return { a, name, x: themeVal(name) }; });
  cards.sort((p, q) => { const x = p.x.v, y = q.x.v; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (x - y) * TS2.dir; });
  cards.forEach(c => { let row = $('.sc-row[data-fp2]', c.a);
    if (!row) { $$('.sc-row.th-hl', c.a).forEach(r => { if (!/^Avg /.test(txt($('span', r)))) r.remove(); }); row = document.createElement('div'); row.className = 'sc-row th-hl'; row.dataset.fp2 = '1'; const tags = $('.th-tags', c.a); (tags || $('.sc-top', c.a)).after(row); }
    row.innerHTML = `<span>Forward P/E 2Y (Cheapest)</span><b>${c.x.v != null ? c.x.v.toFixed(1) + 'x' : c.x.neg ? 'n/m (mostly unprofitable)' : 'Not available'}</b>`; grid.appendChild(c.a); });
  const d = $('#thdir'); if (d) d.textContent = TS2.dir < 0 ? '↓ High → Low' : '↑ Low → High';
  setTimeout(() => { delete grid.dataset.fp2busy; }, 0);
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'thsort') { if (e.target.value === 'fpe2') { e.stopImmediatePropagation(); TS2.on = true; TS2.dir = 1; themeSort(); } else TS2.on = false; } }, true);
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('#thdir'); if (b && TS2.on) { e.stopImmediatePropagation(); e.preventDefault(); TS2.dir = -TS2.dir; themeSort(); }
  if (e.target && e.target.closest && e.target.closest('#thper button, #threset')) TS2.on = false; }, true);
window.addEventListener('hashchange', () => { if (!/^#\/themes/.test(location.hash)) TS2.on = false; });

/* Themes page cards: Avg 1 Week, 1 Month, 3 Months and 1 Year on every card (Zev, Dec 6, 2026), same math as the period bar (TWX.chgP average over the theme's stocks).
   Replaces the base card's single "Avg 1-year" row; when the period bar shows one of these four, that row is bolded and the duplicate highlight row is hidden. */
(() => { const st = document.createElement('style'); st.textContent = '.scard .sc-row b.up{color:#00995A!important}.scard .sc-row b.dn{color:#D72B45!important}'; document.head.appendChild(st); })(); /* every positive number on a theme card green, every negative red (Zev, Dec 7, 2026) */
const TAV = [['1W', 'Avg 1 week'], ['1M', 'Avg 1 month'], ['3M', 'Avg 3 months'], ['1Y', 'Avg 1 year']];
const sgn = v => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v).toFixed(Math.abs(v) >= 100 ? 0 : 1) + '%';
function themeAvgs() {
  const grid = $('#thgrid'); if (!grid) return; const CP = (window.TWX || {}).chgP; if (!CP) return;
  const per = txt($('#thper button.on')) || '1M';
  $$('a.card.scard', grid).forEach(a => { if (a.dataset.avg === per) return; a.dataset.avg = per;
    const name = decodeURIComponent((a.getAttribute('href') || '').replace('#/theme/', '')), L = S.filter(x => x.th === name);
    $$('.sc-row[data-av]', a).forEach(r => r.remove());
    const rows = $$('.sc-row', a), y1 = rows.find(r => /^Avg 1-year/.test(txt($('span', r)))), hl = rows.find(r => /^Avg .* change/.test(txt($('span', r))));
    const anchor = y1 || hl || rows[rows.length - 1]; if (!anchor) return;
    const frag = document.createDocumentFragment();
    TAV.forEach(([k, lab]) => { const v = L.map(x => CP(x.t, k)).filter(x => x != null && !Number.isNaN(x)), m = v.length ? v.reduce((p, q) => p + q, 0) / v.length : null;
      const d = document.createElement('div'); d.className = 'sc-row'; d.dataset.av = k; const on = k === per;
      d.innerHTML = `<span>${lab}${v.length && v.length < L.length ? ` <small class="muted">(${v.length} of ${L.length})</small>` : ''}</span><b class="${m > 0 ? 'up' : m < 0 ? 'dn' : ''}"${on ? ' style="font-size:1.15em"' : ''}>${sgn(m)}</b>`; frag.appendChild(d); });
    anchor.after(frag); if (y1) y1.style.display = 'none';
    if (hl) hl.style.display = TAV.some(x => x[0] === per) ? 'none' : ''; });
}

/* ---------- 2. Pop-up percentages: green bold up, red bold down ---------- */
const TIP = '.tw-tip,.r5-tip,.ptl-tip,.tm-tip,.th-tip,.bx-tip,.t36-tip,.tq-tip,.ch-tip,.tip,[class*="-tip "],[class$="-tip"],[class*="tooltip"],[role="tooltip"]';
const UP = '#00995A', DN = '#D72B45', UPd = '#4ADE80', DNd = '#FF8A8A';
/* dark pop-ups get lighter shades so the green and red stay readable */
const dark = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor, m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || '');
  if (m && (m[4] == null || +m[4] > 0.3)) return (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) < 128; } return false; };
const RX = /([+−–-]?\s?\d[\d,]*(?:\.\d+)?\s?%)/g;
const SVGNS = 'http://www.w3.org/2000/svg';
function paint(root) {
  if (!root || root.dataset.pcBusy) return; root.dataset.pcBusy = '1';
  const W = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => !n.nodeValue || n.nodeValue.indexOf('%') < 0 || (n.parentNode && n.parentNode.closest && n.parentNode.closest('.twpc')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const L = []; while (W.nextNode()) L.push(W.currentNode); if (!L.length) { delete root.dataset.pcBusy; return; } const dk = dark(root), cu = dk ? UPd : UP, cd = dk ? DNd : DN;
  L.forEach(n => { const s = n.nodeValue; RX.lastIndex = 0; if (!RX.test(s)) return; RX.lastIndex = 0;
    const svg = n.parentNode && n.parentNode.namespaceURI === SVGNS, f = document.createDocumentFragment(); let at = 0, m, any = false;
    while ((m = RX.exec(s))) { const raw = m[1], num = parseFloat(raw.replace(/[−–]/g, '-').replace(/[^\d.-]/g, '')); const pre = s.slice(at, m.index);
      /* a hyphen glued to a word is a dash in the label ("12-month 5%"), not a minus */
      const neg = /^[−–-]/.test(raw) && !(raw[0] === '-' && /[A-Za-z0-9]$/.test(pre)), v = neg ? -Math.abs(num) : Math.abs(num);
      if (!v) continue; any = true; if (pre) f.appendChild(document.createTextNode(pre));
      let lead = ''; let body = raw; if (raw[0] === '-' && !neg) { lead = '-'; body = raw.slice(1); }
      if (lead) f.appendChild(document.createTextNode(lead));
      const e = svg ? document.createElementNS(SVGNS, 'tspan') : document.createElement('b'); e.setAttribute('class', 'twpc'); e.textContent = body;
      if (svg) { e.setAttribute('fill', v > 0 ? cu : cd); e.setAttribute('font-weight', '700'); } else e.style.cssText = 'color:' + (v > 0 ? cu : cd) + ' !important;font-weight:700 !important';
      f.appendChild(e); at = m.index + raw.length; }
    if (!any) return; if (at < s.length) f.appendChild(document.createTextNode(s.slice(at))); n.parentNode.replaceChild(f, n); });
  delete root.dataset.pcBusy;
}
const tipOf = n => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return el && el.closest ? el.closest(TIP) : null; };

/* ---------- one observer for both ---------- */
let q = null;
const run = () => { q = null; try { tiles(); baseTable(); compareRow(); themeSort(); themeAvgs(); } catch (e) { console.warn('app38', e); } };
new MutationObserver(M => {
  const roots = new Set();
  M.forEach(m => { const r = tipOf(m.target); if (r) roots.add(r); m.addedNodes && m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches(TIP)) roots.add(n); else { const r2 = tipOf(n); if (r2) roots.add(r2); } } }); });
  roots.forEach(paint);
  if (!q && M.some(m => m.type === 'childList' && m.addedNodes.length && app.contains(m.target) && !(m.target.closest && (m.target.closest('svg') || m.target.closest(TIP))))) q = setTimeout(run, 30);
}).observe(document.body, { childList: true, subtree: true, characterData: true });
run(); $$(TIP).forEach(paint);
})();
