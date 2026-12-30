/* Tickerwise app113: OWNER-ONLY data (Zev, December 30th, 2026). Zacks Rank / Score / Style Scores / Industry Rank, TipRanks Smart Score and
   analyst consensus rating, the Zev Score, CNN Fear & Greed and the AAII survey are seen only by the owner.
   - kit/own.py takes them out of pub.json.gz every night and seals them into own.bin, which only the owner key (tw_key) opens.
   - Owner: open own.bin, put every number back where it always was (TW.F, TW.ZS, TW.AN, TW.MK), redraw the page; add the CNN card on
     Markets > Sentiment and the Market Temperature page, labelled "Only you see this".
   - Everyone else: hide every box, column, button, card and rule that would have shown them (base Wix pages and add-ons alike).
   The full list lives in the prelaunch checklist, section "Owner-only (locked view)". */
(function () {
if (window.TW113) return; window.TW113 = 1;
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
let KEY = null; try { KEY = localStorage.getItem('tw_key'); } catch (e) {}
const TW = window.TW || {}, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* ---------- owner ---------- */
if (KEY) {
  window.TW_OWNER_PENDING = 1;
  const base = window.TW_BASE || 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/';
  const go = () => fetch(base + 'own.bin?h=' + Math.floor(Date.now() / 6e5), { cache: 'no-store' }).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })
    .then(b => window.TW_OPEN(b, KEY)).then(o => { merge(o); window.TW_OWNER = 1; delete window.TW_OWNER_PENDING; document.documentElement.classList.add('tw-owner');
      window.dispatchEvent(new HashChangeEvent('hashchange')); setTimeout(cnnCards, 600); })
    .catch(e => { delete window.TW_OWNER_PENDING; if (window.console) console.warn('owner data not opened', e); });
  if (window.TW_OPEN) go(); else setTimeout(go, 800);
}
function merge(o) { if (!o) return; window.TW_OWN = o; TW.F = TW.F || {};
  Object.entries(o.F || {}).forEach(([t, x]) => { TW.F[t] = Object.assign(TW.F[t] || {}, x); });
  if (o.ZS) { TW.ZS = o.ZS; TW.ZSd = o.ZSd; }
  Object.entries(o.AN || {}).forEach(([t, a]) => { const r = (TW.AN || {})[t]; if (Array.isArray(r)) for (let i = 0; i < 5; i++) r[3 + i] = a[i]; });
  TW.MK = TW.MK || {}; if ((o.MK || {}).aaii) TW.MK.aaii = o.MK.aaii; if ((o.MK || {}).cnn) TW.MK.cnn = o.MK.cnn; }
/* CNN Fear & Greed, owner only: a card on Markets > Sentiment and on the Market Temperature page */
function cnnCard(c) { const z = v => v < 25 ? ['Extreme Fear', '#DC2626'] : v < 45 ? ['Fear', '#F97316'] : v <= 55 ? ['Neutral', '#64748B'] : v <= 75 ? ['Greed', '#16A34A'] : ['Extreme Greed', '#15803D'];
  const ch = (n, v) => v == null ? '' : `<div class="mt-chip"><span>${n}</span><b style="color:${z(v)[1]}">${v}</b><small>${z(v)[0]}</small></div>`;
  const N = { market_momentum_sp500: 'Market Momentum', stock_price_strength: 'Stock Price Strength', stock_price_breadth: 'Stock Price Breadth', put_call_options: 'Put And Call Options', market_volatility_vix: 'Market Volatility', junk_bond_demand: 'Junk Bond Demand', safe_haven_demand: 'Safe Haven Demand' };
  return `<div class="card" id="own-cnn" style="border:2px dashed #6D28D9"><div class="card-h"><h3>CNN Fear &amp; Greed Index</h3><span>🔒 Only you see this · reading of ${esc(c.t)}</span></div>
  <div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center"><p style="margin:0;font:800 56px/1 'Space Grotesk',Inter,sans-serif;color:${z(c.s)[1]}">${c.s} <span style="font-size:24px">${z(c.s)[0]}</span></p>
  <div class="mt-chips" style="flex:1 1 320px">${ch('Previous Close', c.pc)}${ch('1 Week Ago', c.pw)}${ch('1 Month Ago', c.pm)}${ch('1 Year Ago', c.py)}</div></div>
  ${(c.comp || []).length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:14px">${c.comp.map(([k, v]) => `<div style="border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px"><span style="font:600 12.5px Inter,sans-serif;color:#475569">${N[k] || esc(k)}</span><br><b style="color:${z(v)[1]}">${v}</b> <small>${z(v)[0]}</small></div>`).join('')}</div>` : ''}
  <p style="margin:10px 0 0;font:13px Inter,sans-serif;color:#64748B">0 = extreme fear, 100 = extreme greed. Visitors see only the Tickerwise Market Temperature.</p></div>`; }
function cnnCards() { const c = (TW.MK || {}).cnn; if (!window.TW_OWNER || !c || document.getElementById('own-cnn')) return;
  const h = location.hash; let at = null;
  if (/^#\/market-temperature/.test(h)) { const cs = $$('#app .sec .wrap > .card'); at = cs[0]; }
  else if (/^#\/markets\/sentiment/.test(h)) { const hh = $$('#app .card-h h3').find(x => /^Market Temperature History/.test(x.textContent)); at = hh && hh.closest('.card'); if (!at) { const m = $$('#app .card-h h3').find(x => /^Market Temperature$/.test(x.textContent.trim())); at = m && m.closest('.card'); } }
  if (at) at.insertAdjacentHTML('afterend', cnnCard(c)); }
/* ---------- everyone else: hide ---------- */
const LAB = /^(zev score( change)?|zacks( rank| score)?|zacks rank \(.*\)|smart score|tipranks smart score|zacks style( scores?)?( \(vgm\))?|zacks (value|growth|momentum|vgm) score|zacks (value|growth|momentum) grade|(zacks )?industry rank|analyst consensus|vgm)\b/i;
const CARD = /^(zacks style scores|aaii investor survey|analyst consensus)/i;
const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
function hide(root) {
  $$('table', root).forEach(t => { const hr = t.tHead ? t.tHead.rows[t.tHead.rows.length - 1] : t.rows[0]; if (!hr) return; const idx = [];
    [...hr.cells].forEach((c, i) => { if (LAB.test(txt(c)) && !c.dataset.own) idx.push(i); }); if (!idx.length) return;
    [...t.rows].forEach(r => { if (r.cells.length !== hr.cells.length) return; idx.forEach(i => { const c = r.cells[i]; if (c) { c.style.display = 'none'; c.dataset.own = 1; } }); }); });
  $$('tr', root).forEach(r => { const c = r.cells && r.cells[0]; if (c && r.cells.length > 1 && LAB.test(txt(c)) && txt(c).length < 40) r.style.display = 'none'; });
  $$('.card-h h3, .card h3, h2, h3', root).forEach(h => { if (CARD.test(txt(h))) { const c = h.closest('.card') || h.parentElement; if (c && c.id !== 'own-cnn') c.style.display = 'none'; } });
  $$('button, option, label, a.chip, .chip, .pill, summary, li, th', root).forEach(b => { const s = txt(b); if (s.length < 40 && LAB.test(s) && b.style.display !== 'none') b.style.display = 'none'; });
  $$('dt', root).forEach(d => { if (!LAB.test(txt(d))) return; const p = d.parentElement; if (p && p.tagName !== 'DL') p.style.display = 'none'; else { d.style.display = 'none'; const n = d.nextElementSibling; if (n && n.tagName === 'DD') n.style.display = 'none'; } });
  $$('.page-h p', root).forEach(p => { if (/AAII/.test(p.textContent)) p.textContent = p.textContent.replace(/,? the AAII survey/, ''); });
  /* stat tiles and number boxes: a short label leaf inside a small box */
  $$('span, small, p, div, em, b, dt', root).forEach(e => { if (e.children.length > 1) return; const s = txt(e); if (s.length > 40 || !LAB.test(s)) return; let box = e.parentElement; for (let k = 0; k < 3 && box && txt(box).length < 90; k++) { if (txt(box.parentElement || box).length >= 90) break; box = box.parentElement; } if (box && txt(box).length < 120 && box !== document.body && !box.matches('#app, main, section, .wrap')) box.style.display = 'none'; });
}
/* ---------- no other company's name in any sentence, for everyone (Zev, December 30th, 2026) ---------- the base page on Wix still writes a few ("informative trade · TipRanks"); links to articles stay */
const NAME = '(?:tip ?ranks|zacks|marketbeat|dataroma|quiver quantitative|quiverquant|quiver quant)(?:\\.com)?(?:[’\']s?)?', NS = NAME + '(?:\\s*(?:,|and|&|or)\\s*' + NAME + ')*', ANY = /tip ?ranks|zacks|marketbeat|dataroma|quiver ?quant/i, RX = [new RegExp('\\s*\\(\\s*(?:source:?\\s*|from |via |by )?' + NS + '\\s*\\)', 'gi'), new RegExp('\\s*[·|,–—-]\\s*(?:source:?\\s*|from |via |by )?' + NS + '(?=\\s*(?:$|[·|,.;)]))', 'gi'), new RegExp('\\s*\\b(?:source:?|from|via|by|at|on)\\s+' + NS + '(?=\\s*(?:$|[·|,.;)]))', 'gi'), new RegExp(NS + '\\s*', 'gi')];
const clean = t => { let o = t; RX.forEach(r => { o = o.replace(r, ''); }); if (/^[\s.·,]*$/.test(o)) return ''; if (/^\s*[a-z]/.test(o) && /^\s*[A-Z]/.test(t)) o = o.replace(/[a-z]/, c => c.toUpperCase()); return o; };
function names(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!ANY.test(n.data)) continue; const p = n.parentElement; if (!p || p.closest('script,style,textarea,[contenteditable]') || (KEY && LAB.test(txt(p)))) continue; const v = clean(n.data); if (v !== n.data) n.data = v; }
  $$('[title],[aria-label]', root).forEach(e => ['title', 'aria-label'].forEach(k => { const v = e.getAttribute(k); if (v && ANY.test(v)) e.setAttribute(k, clean(v).trim()); })); }
if (!KEY) {
  const st = document.createElement('style'); st.textContent = '.zs-g,.zs-rk,.mi-pv{display:none!important}'; document.head.appendChild(st);
  /* a page with a moving picture (Compare) changes all the time: never push the clean-up back, run it at most every 0.3 seconds (Zev, December 30th, 2026) */
  let tt = 0, was = 0; const run = () => { if (tt) return; tt = setTimeout(() => { tt = 0; was = Date.now(); const R = document.getElementById('app') || document.body; try { hide(R); names(R); } catch (e) { if (window.console) console.error(e); } }, Math.max(40, 300 - (Date.now() - was))); };
  const still = m => !(m.target.closest && m.target.closest('svg, canvas'));
  new MutationObserver(M => { if (M.some(still)) run(); }).observe(document.body, { childList: true, subtree: true }); window.addEventListener('hashchange', run); run();
} else {
  /* Zev, December 30th, 2026: no Zacks / TipRanks / Zev Score columns in any screener or table, even for the owner.
     The owner keeps them only on stock pages (#/stock/...) and the CNN card. */
  let tt, th = 0; const ownRun = () => { if (th) return; th = setTimeout(() => { th = 0; try { names(document.getElementById('app') || document.body); } catch (e) {} if (/^#\/stock\//.test(location.hash)) return; try { hide(document.getElementById('app') || document.body); } catch (e) {} }, 150); };
  new MutationObserver(M => { if (!M.some(m => !(m.target.closest && m.target.closest('svg, canvas')))) return; clearTimeout(tt); tt = setTimeout(cnnCards, 150); ownRun(); }).observe(document.body, { childList: true, subtree: true }); window.addEventListener('hashchange', ownRun); ownRun();
}
window.TWOWN = { clean, hide, merge, cnnCards };
})();
