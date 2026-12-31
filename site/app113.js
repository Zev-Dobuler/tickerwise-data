/* Tickerwise app113 (Zev, December 31st, 2026): no outside data company or competitor is named or linked anywhere on the site, for anyone.
   The owner-only view (own.bin: Zacks, TipRanks, Zev Score, CNN, AAII) is gone. What is left here is a safety net:
   - hides any leftover box, column, button or card of the old paid scores (base pages on Wix still draw a few)
   - links and pictures that point at a listed site are taken off; source names are taken out of sentences
   The lists are base64 so the page source does not spell the names out (plain list: project doc claude/tickerwise-outside-names.md).
   The data is cleaned at the source by kit/scrub.py every night; anything this net catches is listed in window.__twLeft. */
(function () {
if (window.TW113) return; window.TW113 = 1;
const $$ = (s, r) => [...(r || document).querySelectorAll(s)], D = s => { try { return decodeURIComponent(escape(atob(s))); } catch (e) { return ''; } };
const NM = D('WWFob28gRmluYW5jZXxZYWhvbyF8WWFob298WmFja3MgSW52ZXN0bWVudCBSZXNlYXJjaHxaYWNrc3xUaXAgP1JhbmtzfEZpc2NhbFwuP1xzP2FpfFNlZWtpbmcgP0FscGhhfE1hcmtldEJlYXR8U3RvY2sgP0FuYWx5c2lzKD86XC5jb20pP3xGaW52aXp8U2ltcGx5IFdhbGwgU3RcLj98KD86VGhlICk/TW90bGV5IEZvb2x8Rm9vbFwuY29tfFRJS1J8R3VydUZvY3VzfEJhcmNoYXJ0fEJlbnppbmdhfEludmVzdGluZ1wuY29tfE1hY3JvYXhpc3xUcmVmaXN8UXVpdmVyKD86IFF1YW50aXRhdGl2ZSk/fFVudXN1YWwgV2hhbGVzfFN0b2NrU3Rvcnl8U3RvY2sgP1RpdGFufDI0LzcgV2FsbCBTdFwuP3xJbnNpZGVyIE1vbmtleXxLYWxraW5lfFN0b2NrdHdpdHN8RWFybmluZ3MgP1doaXNwZXJzfEtveWZpbnxRdWFydHJ8TWFya2V0U2NyZWVuZXJ8VHJhZGluZyA/RWNvbm9taWNzfEFBSUl8RmFjdFNldCg/OiBFYXJuaW5ncyBJbnNpZ2h0KT98RGF0YXJvbWF8RmluYW5jaWFsIE1vZGVsaW5nIFByZXB8TmFzZGFxXC5jb218Q05OIEZlYXIgKD86JnwmYW1wO3xhbmQpIEdyZWVkKD86IEluZGV4KT98Q05OIEJ1c2luZXNzfFRoZVN0cmVldHxXYWxsU3RyZWV0WmVufEZpbnRlbHxBSW52ZXN0fE1hcmtldFdhdGNofEJhcnJvbic/c3xJbnZlc3RvcidzIEJ1c2luZXNzIERhaWx5fERlZmVuc2UgV29ybGR8VHJhZGluZ1ZpZXd8UlRUTmV3c3xNYWNyb3RyZW5kc3xQYW5hYmVlfFN3aW5nVHJhZGVCb3R8U2FobXxMb25nYnJpZGdlfFdlYnVsbCBOZXdzfEZpbmFuY2lhbENvbnRlbnR8U2VjdXJpdGllc1wuaW98SW52ZXN0aW5nTmV3c3xIREZDIFNreQ=='), HS = D('eWFob28uY29tfHlhaG9vLm5ldHx6ZW5mcy5jb218emFja3MuY29tfHRpcHJhbmtzLmNvbXxmaXNjYWwuYWl8c2Vla2luZ2FscGhhLmNvbXxtYXJrZXRiZWF0LmNvbXxzdG9ja2FuYWx5c2lzLmNvbXxmaW52aXouY29tfHNpbXBseXdhbGwuc3R8Zm9vbC5jb218bW9ybmluZ3N0YXIuY29tfHRpa3IuY29tfGd1cnVmb2N1cy5jb218YmFyY2hhcnQuY29tfGJlbnppbmdhLmNvbXxpbnZlc3RpbmcuY29tfG1hY3JvYXhpcy5jb218dHJlZmlzLmNvbXxxdWl2ZXJxdWFudC5jb218dW51c3VhbHdoYWxlcy5jb218c3RvY2tzdG9yeS5vcmd8c3RvY2t0aXRhbi5uZXR8MjQ3d2FsbHN0LmNvbXxpbnNpZGVybW9ua2V5LmNvbXxrYWxraW5lLmNvbXxrYWxraW5lLmNvbS5hdXxrYWxraW5lLmNhfHN0b2NrdHdpdHMuY29tfGVhcm5pbmdzd2hpc3BlcnMuY29tfGtveWZpbi5jb218cXVhcnRyLmNvbXxtYXJrZXRzY3JlZW5lci5jb218dHJhZGluZ2Vjb25vbWljcy5jb218YWFpaS5jb218ZmFjdHNldC5jb218a2Fsc2hpLmNvbXxwb2x5bWFya2V0LmNvbXxkYXRhcm9tYS5jb218ZmluYW5jaWFsbW9kZWxpbmdwcmVwLmNvbXxuYXNkYXEuY29tfGNubi5jb218dGhlc3RyZWV0LmNvbXx3YWxsc3RyZWV0emVuLmNvbXxmaW50ZWwuaW98YWludmVzdC5jb218bWFya2V0d2F0Y2guY29tfGJhcnJvbnMuY29tfGludmVzdG9ycy5jb218ZGVmZW5zZXdvcmxkLm5ldHx0cmFkaW5ndmlldy5jb218cnR0bmV3cy5jb218bWFjcm90cmVuZHMubmV0fHBhbmFiZWUuY29tfHN3aW5ndHJhZGVib3QuY29tfHNhaG1jYXBpdGFsLmNvbXxsb25nYnJpZGdlLmNvbXx3ZWJ1bGwuY29tfGZpbmFuY2lhbGNvbnRlbnQuY29tfHNlY3VyaXRpZXMuaW98aW52ZXN0aW5nbmV3cy5jb218aGRmY3NreS5jb218dGhlY2VyYmF0Z2VtLmNvbXxkYWlseXBvbGl0aWNhbC5jb218dGhlc3RvY2tvYnNlcnZlci5jb218am91cm5hbGFydGEuY29tfHRpY2tlcnJlcG9ydC5jb218ZmluYW5jZWNoYXJ0cy5jb218Y2hhcnRtaWxsLmNvbXxhbHBoYXNwcmVhZC5jb218ZmluZXh1cy5uZXR8YWQtaG9jLW5ld3MuZGV8YWt0aWVuY2hlY2suZGV8Z29sZGVzZWwuZGV8a3IuYmVuemluZ2EuY29t').split('|'), LAB = new RegExp(D('Xih6ZXYgc2NvcmUoIGNoYW5nZSk/fHphY2tzKCByYW5rfCBzY29yZSk/fHphY2tzIHJhbmsgXCguKlwpfHNtYXJ0IHNjb3JlfHRpcHJhbmtzIHNtYXJ0IHNjb3JlfHphY2tzIHN0eWxlKCBzY29yZXM/KT8oIFwodmdtXCkpP3x6YWNrcyAodmFsdWV8Z3Jvd3RofG1vbWVudHVtfHZnbSkgc2NvcmV8emFja3MgKHZhbHVlfGdyb3d0aHxtb21lbnR1bSkgZ3JhZGV8KHphY2tzICk/aW5kdXN0cnkgcmFua3xhbmFseXN0IGNvbnNlbnN1c3x2Z218cmV0aXJlZCggXHcrKSopXGI='), 'i'), CARD = new RegExp(D('Xih6YWNrcyBzdHlsZSBzY29yZXN8YWFpaSBpbnZlc3RvciBzdXJ2ZXl8YW5hbHlzdCBjb25zZW5zdXN8Y25uIGZlYXJ8cmV0aXJlZCk='), 'i');
const host = u => { try { return new URL(u, location.href).hostname.toLowerCase(); } catch (e) { return ''; } };
const bad = u => { const h = host(u); return !!h && h !== location.hostname && HS.some(x => h === x || h.endsWith('.' + x)); };
const ANY = new RegExp('(?:^|[^\\w.])(?:' + NM + ')(?![\\w])', 'i'), N = '(?:' + NM + ')';
window.TWBAD = u => /^https?:/i.test(u || '') && bad(u);
window.TWBADN = s => ANY.test(' ' + (s || ''));
const LEFT = window.__twLeft = [];
const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
function hide(root) {
  $$('table', root).forEach(t => { const hr = t.tHead ? t.tHead.rows[t.tHead.rows.length - 1] : t.rows[0]; if (!hr) return; const idx = [];
    [...hr.cells].forEach((c, i) => { if (LAB.test(txt(c)) && !c.dataset.own) idx.push(i); }); if (!idx.length) return;
    [...t.rows].forEach(r => { if (r.cells.length !== hr.cells.length) return; idx.forEach(i => { const c = r.cells[i]; if (c) { c.style.display = 'none'; c.dataset.own = 1; } }); }); });
  $$('tr', root).forEach(r => { const c = r.cells && r.cells[0]; if (c && r.cells.length > 1 && LAB.test(txt(c)) && txt(c).length < 40) r.style.display = 'none'; });
  $$('.card-h h3, .card h3, h2, h3', root).forEach(h => { if (CARD.test(txt(h))) { const c = h.closest('.card') || h.parentElement; if (c) c.style.display = 'none'; } });
  $$('button, option, label, a.chip, .chip, .pill, summary, li, th', root).forEach(b => { const s = txt(b); if (s.length < 40 && LAB.test(s) && b.style.display !== 'none') b.style.display = 'none'; });
  $$('dt', root).forEach(d => { if (!LAB.test(txt(d))) return; const p = d.parentElement; if (p && p.tagName !== 'DL') p.style.display = 'none'; else { d.style.display = 'none'; const n = d.nextElementSibling; if (n && n.tagName === 'DD') n.style.display = 'none'; } });
  $$('span, small, p, div, em, b, dt', root).forEach(e => { if (e.children.length > 1) return; const s = txt(e); if (s.length > 40 || !LAB.test(s)) return; let box = e.parentElement; for (let k = 0; k < 3 && box && txt(box).length < 90; k++) { if (txt(box.parentElement || box).length >= 90) break; box = box.parentElement; } if (box && txt(box).length < 120 && box !== document.body && !box.matches('#app, main, section, .wrap')) box.style.display = 'none'; });
}
/* sentences: "(Name, Dec 20)" -> "(Dec 20)", "from Name" -> "", "· Name" -> "" ; fund names (Name ... ETF) stay */
const FUND = new RegExp(N + '[\\w\\s&.\']{0,40}\\b(ETF|Fund|Portfolio|Factor|Index|Trust|Analyst|Income|Dividend|Value|Growth|Capital|100|Inc\\.?|Corp)', 'i');
const RX = [
  [new RegExp('\\(\\s*(?:source:?\\s*|sources:?\\s*|from |via |per |by )?' + N + '(?:[’\']s)?\\s*(?:,\\s*|;\\s*|/\\s*)?', 'gi'), '('],
  [new RegExp('\\s*\\b(?:according to|source:?|sources:?|from|via|per|by|at|on|citing)\\s+(?:the\\s+)?' + N + '(?:[’\']s)?(?:\\s+(?:data|estimates|consensus|figures))?(?=\\s*(?:$|[·|,.;:)]))', 'gi'), ''],
  [new RegExp('\\s*[·|,–—-]\\s*' + N + '(?=\\s*(?:$|[·|,.;)]))', 'gi'), ''],
  [new RegExp('^\\s*' + N + '\\s*(?:[·|:–—-]\\s*)', 'i'), ''],
  [new RegExp('\\b(?:a|an)\\s+' + N + '\\s+(item|report|article|story|note|post)', 'gi'), 'a news $1'],
  [new RegExp('(^|[^\\w.])' + N + '(?:[’\']s)?(?![\\w])', 'gi'), '$1']];
const clean = t => { if (FUND.test(t)) return t; let o = t; RX.forEach(([r, w]) => { o = o.replace(r, w); }); o = o.replace(/\(\s*\)/g, '').replace(/\(\s*,\s*/g, '(').replace(/\s+([,.;:)])/g, '$1').replace(/ {2,}/g, ' ');
  if (/^[\s.·,|:;-]*$/.test(o)) return ''; if (/^\s*[a-z]/.test(o) && /^\s*[A-Z]/.test(t)) o = o.replace(/[a-z]/, c => c.toUpperCase()); return o; };
function names(root) {
  $$('a[href]', root).forEach(a => { const h = a.getAttribute('href'); if (!/^https?:/i.test(h) || !bad(h)) return; LEFT.push([location.hash, 'link', host(h)]); const s = document.createElement('span'); s.className = a.className; s.innerHTML = a.innerHTML; if (!clean(txt(a)) || /^(read|open|source|link)\b/i.test(txt(a))) s.textContent = clean(txt(a)).replace(/^(read|open|source|link)\b.*$/i, ''); a.replaceWith(s); });
  $$('img[src]', root).forEach(i => { const s = i.getAttribute('src'); if (/^https?:/i.test(s) && bad(s) && !/financialmodelingprep\.com\/image-stock\//.test(s)) i.remove(); });
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const L = [];
  while ((n = w.nextNode())) { if (!ANY.test(' ' + n.data)) continue; const p = n.parentElement; if (!p || p.closest('script,style,textarea,input,[contenteditable],a[href^="#/stock/"],[data-keep]')) continue; L.push(n); }
  L.forEach(n => { const v = clean(n.data); if (v !== n.data) { LEFT.push([location.hash, n.data.slice(0, 100)]); n.data = v; } });
  $$('[title],[aria-label],[alt],[placeholder],[data-tip]', root).forEach(e => ['title', 'aria-label', 'alt', 'placeholder', 'data-tip'].forEach(k => { const v = e.getAttribute(k); if (v && ANY.test(' ' + v) && !FUND.test(v)) e.setAttribute(k, clean(v).trim()); })); }
const st = document.createElement('style'); st.textContent = '.zs-g,.zs-rk,.mi-pv{display:none!important}'; document.head.appendChild(st);
/* a page with a moving picture (Compare) changes all the time: run at most every 0.3 seconds */
let tt = 0, was = 0; const run = () => { if (tt) return; tt = setTimeout(() => { tt = 0; was = Date.now(); const R = document.getElementById('app') || document.body; try { hide(R); names(R); const h = document.querySelector('header'); if (h) names(h); } catch (e) { if (window.console) console.error(e); } }, Math.max(40, 300 - (Date.now() - was))); };
const still = m => !(m.target.closest && m.target.closest('svg, canvas'));
new MutationObserver(M => { if (M.some(still)) run(); }).observe(document.body, { childList: true, subtree: true }); window.addEventListener('hashchange', run); run();
window.TWOWN = { clean, hide };
})();
