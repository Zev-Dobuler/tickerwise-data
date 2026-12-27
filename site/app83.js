/* Tickerwise app83: every negative number on the site is red (Zev, December 27th, 2026: "any number that's a negative always needs to be red throughout the entire website").
   Tables, cards, number boxes and text. A number that is alone in its element gets the class tw-neg; inside a sentence only the number is wrapped. New pages and new columns are covered by themselves.
   Dark cards get a light red. Left alone: numbers already red, colored tiles (heat maps, where red text would vanish on a red tile), chart drawings, form fields. ON = false turns it off. */
(function () {
const ON = true; if (!ON || window.TWNEG) return; window.TWNEG = 1;
const css = document.createElement('style'); css.textContent = 'html body .tw-neg.tw-neg.tw-neg{color:#C81E1E!important}html body .tw-neg.tw-neg.tw-neg.d{color:#FCA5A5!important}.tw-neg *:not(svg):not(svg *):not(.tw-neg){color:inherit!important}'; document.head.appendChild(css);
const U = '(?:\\s?(?:%|x|K|M|B|T|bn|pts?|points?|bps|pp)(?![A-Za-z]))?', N = '\\$?(?:\\d[\\d,]*(?:\\.\\d+)?|\\.\\d+)' + U;
const ALONE = new RegExp('^[\\u2212\\u2013-]\\s?' + N + '$'), PAREN = new RegExp('^\\(' + N + '\\)$'), IN = new RegExp('(^|[\\s(\\[:/·|,~≈])(\\u2212\\s?' + N + '|-(?=\\$|[\\d,.]+\\s?%)' + N + ')', 'g'), HAS = /[\u2212\u2013-]\s?\$?\.?\d|^\s*\(\$?\d/;
const SKIP = 'svg,script,style,noscript,input,textarea,select,option,button,code,pre,[contenteditable],.tw-neg,.twpc,header.nav';
const rgb = c => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
const red = c => c && c[0] > 130 && c[0] - c[1] > 70 && c[0] - c[2] > 50;
/* 0 = light background, 1 = dark navy or gray, 2 = colored tile: leave its text alone */
function ground(el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); let c = rgb(s.backgroundColor); if (!c || c[3] < .35) { c = s.backgroundImage !== 'none' ? rgb(s.backgroundImage) : null; if (!c || c[3] < .35) continue; } const l = .299 * c[0] + .587 * c[1] + .114 * c[2]; if (l > 185) return 0; if (c[2] >= c[0] && c[2] >= c[1] - 8 && l < 110) return 1; return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) < 40 && l < 110 ? 1 : 2; } return 0; }
/* on a colored tile only white text stays as it is; dark or green text on a light tint turns red too */
const base = ground, tile = el => { const g = base(el); if (g !== 2) return g; const c = rgb(getComputedStyle(el).color); return c && .299 * c[0] + .587 * c[1] + .114 * c[2] > 190 ? 2 : 0; };
function mark(el) { const g = tile(el); if (g === 2) return; el.classList.add('tw-neg'); el.classList.toggle('d', g === 1); }
function text(n) { const p = n.parentElement; if (!p) return; if (p.classList.contains('tw-neg')) { if (!HAS.test(p.textContent)) p.classList.remove('tw-neg', 'd'); return; } const s = n.nodeValue; if (!s || !HAS.test(s) || p.closest(SKIP)) return; const t = s.trim();
  if (ALONE.test(t) || (PAREN.test(t) && p.closest('td') && p.closest('td').textContent.trim() === t)) { if (red(rgb(getComputedStyle(p).color))) return; if (p.textContent.trim() === t) return mark(p); const w = document.createElement('span'); w.textContent = s; const g = tile(p); if (g === 2) return; w.className = 'tw-neg' + (g ? ' d' : ''); n.replaceWith(w); return; }
  IN.lastIndex = 0; if (!IN.test(s) || red(rgb(getComputedStyle(p).color))) return; const g = tile(p); if (g === 2) return; const f = document.createDocumentFragment(); let at = 0, m; IN.lastIndex = 0;
  while ((m = IN.exec(s))) { const a = m.index + m[1].length; if (a > at) f.append(s.slice(at, a)); const w = document.createElement('span'); w.className = 'tw-neg' + (g ? ' d' : ''); w.textContent = m[2]; f.append(w); at = a + m[2].length; } if (at < s.length) f.append(s.slice(at)); n.replaceWith(f); }
function scan(r) { if (!r.isConnected) return; if (r.nodeType === 3) return text(r); if (r.nodeType !== 1 || r.closest('svg,script,style,header.nav')) return; const W = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), L = []; while (W.nextNode()) if (HAS.test(W.currentNode.nodeValue) || W.currentNode.parentElement.classList.contains('tw-neg')) L.push(W.currentNode); L.forEach(text); }
let S = new Set(), q = 0; const run = () => { q = 0; const L = [...S]; S = new Set(); L.forEach(r => { try { scan(r); } catch (e) {} }); };
new MutationObserver(M => { M.forEach(m => { if (m.type === 'characterData') S.add(m.target); else m.addedNodes.forEach(n => { if (n.nodeType === 3 || n.nodeType === 1) S.add(n); }); }); if (S.size && !q) q = setTimeout(run, 30); }).observe(document.body, { childList: true, subtree: true, characterData: true }); scan(document.body);
})();
