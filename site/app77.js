/* Tickerwise app77: every chart answers to a finger (Zev, December 26th, 2026: "any chart, any table, any graph needs to have a pop-up or the line moving with it where it shows the data").
   The charts already had mouse pop-ups; this turns a finger into that mouse, on every chart at once:
   1. charts drawn in columns (elements with data-tip): dashed line + rings on the nearest column, the numbers in a pop-up just above the chart;
   2. all other charts: the finger is passed on as a mouse, so each chart's own line and pop-up follow it.
   Sliding sideways moves the line, sliding up or down still scrolls the page. The pop-up stays after the finger lifts, until a scroll or a tap elsewhere.
   Also: small column charts are drawn taller on phones with readable labels (tall()). The phone price chart (.ph-ch, app72) has its own code and is left alone. */
(function () {
if (window.TWTC) return; window.TWTC = 1;
const app = document.getElementById('app'); if (!app) return; const $$ = (s, r) => [...(r || document).querySelectorAll(s)], NS = 'http://www.w3.org/2000/svg', phone = () => innerWidth <= 760;
const css = document.createElement('style'); css.textContent = `@media(pointer:coarse){#app svg.tc,#app canvas{touch-action:pan-y}}.tc-l{pointer-events:none}@media(max-width:760px){.tw-tip{max-width:calc(100vw - 24px)!important}}`; document.head.appendChild(css);
const big = s => { const b = s.getBoundingClientRect(); return b.width > 120 && b.height > 38; }, slides = s => { for (let p = s.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) if (p.scrollWidth > p.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
const tips = s => $$('[data-tip]', s).filter(e => e.getBoundingClientRect().width);
const mid = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
/* columns side by side, or points spread around (radar, map)? */
const cols = T => { const x = T.map(e => mid(e)[0]).sort((a, b) => a - b); let same = 0; for (let i = 1; i < x.length; i++) if (x[i] - x[i - 1] < 2) same++; return T.length > 1 && same < T.length * .3; };
let cur = null;
function wipe() { if (!cur) return; $$('.tc-l', cur).forEach(e => e.remove()); cur = null; }
function mark(svg, el) { $$('.tc-l', svg).forEach(e => e.remove()); const m = svg.getScreenCTM(); if (!m || !m.a) return; const vb = svg.viewBox.baseVal, H = (vb && vb.height) || svg.clientHeight, X = (mid(el)[0] - m.e) / m.a, sx = Math.abs(m.a), sy = Math.abs(m.d), g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'tc-l');
  const b = el.getBoundingClientRect(), r = svg.getBoundingClientRect(), y1 = b.height > r.height * .5 ? (b.top - m.f) / m.d : 0, y2 = b.height > r.height * .5 ? (b.bottom - m.f) / m.d : H;
  let h = `<line x1="${X}" x2="${X}" y1="${y1}" y2="${y2}" stroke="#0B1B3F" stroke-width="1.4" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`;
  $$('circle', svg).forEach(c => { const p = c.getBoundingClientRect(); if (p.width && p.width < 16 && Math.abs(p.left + p.width / 2 - mid(el)[0]) < 2.5) h += `<ellipse cx="${(p.left + p.width / 2 - m.e) / m.a}" cy="${(p.top + p.height / 2 - m.f) / m.d}" rx="${5 / sx}" ry="${5 / sy}" fill="${c.getAttribute('fill') || '#2F6BFF'}" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`; });
  g.innerHTML = h; svg.appendChild(g); }
/* pop-up just above the chart (or below it when there's no room), so the finger never covers it */
function lift(svg, x) { const t = document.querySelector('.tw-tip'); if (!t || getComputedStyle(t).display === 'none') return; const b = t.getBoundingClientRect(), r = svg.getBoundingClientRect(), hd = document.querySelector('header'), top0 = hd ? hd.getBoundingClientRect().bottom + 4 : 4, z = parseFloat(getComputedStyle(t).zoom) || 1;
  let y = r.top - b.height - 6; if (y < top0) y = r.bottom + 6 + b.height < innerHeight - 70 ? r.bottom + 6 : top0; t.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, x - b.width / 2)) / z + 'px'; t.style.top = y / z + 'px'; }
function at(box, cx, cy) { const r = box.getBoundingClientRect(), x = Math.max(r.left + 1, Math.min(r.right - 1, cx)), y = Math.max(r.top + 1, Math.min(r.bottom - 1, cy)); if (cur && cur !== box) wipe(); cur = box;
  const fire = (el, px, py) => ['mouseover', 'mousemove'].forEach(n => { const e = new MouseEvent(n, { bubbles: true, cancelable: true, view: window, clientX: px, clientY: py }); e.tc = 1; el.dispatchEvent(e); });
  const T = box.tagName === 'CANVAS' ? [] : tips(box);
  if (T.length) { const c = cols(T); let best = T[0], bd = 1e9; T.forEach(e => { const m = mid(e), d = c ? Math.abs(m[0] - x) : Math.hypot(m[0] - x, m[1] - y); if (d < bd) { bd = d; best = e; } }); const m = mid(best); fire(best, m[0], m[1]); if (c) mark(box, best); else $$('.tc-l', box).forEach(e => e.remove()); lift(box, m[0]); return; }
  let el = document.elementFromPoint(x, y); if (!el || !(el === box || box.contains(el))) el = box; fire(el, x, y); lift(box, x); }
const chartOf = e => { const t = e.target && e.target.closest && e.target.closest('#app svg, #app canvas'); let s = t; while (s && s.ownerSVGElement) s = s.ownerSVGElement; return s && !s.closest('.ph-ch,a,button,#mkb,.r3-ad') && big(s) ? s : null; };
let down = null, touch = 0;
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; touch = Date.now(); const s = chartOf(e); down = s; if (s) at(s, e.clientX, e.clientY); else if (cur) { wipe(); if (window.twTip) window.twTip.hide(); } }, { passive: true });
document.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || !down || !down.isConnected) return; touch = Date.now(); at(down, e.clientX, e.clientY); }, { passive: true });
document.addEventListener('pointerup', () => { down = null; }, { passive: true }); document.addEventListener('pointercancel', () => { down = null; wipe(); if (window.twTip) window.twTip.hide(); }, { passive: true });
/* after a tap the browser sends its own mouse move and click, which would move the pop-up under the finger: put it back */
window.addEventListener('click', e => { if (e.tc || Date.now() - touch > 1200) return; const s = chartOf(e); if (s) at(s, e.clientX, e.clientY); });
window.addEventListener('scroll', wipe, { passive: true }); window.addEventListener('hashchange', () => { cur = null; down = null; });

/* column charts on phones: taller, with labels in a readable size (they were drawn for 900 px and shrunk to a third) */
function tall(svg) { if (svg.dataset.tall || !phone() || svg.closest('.ph-ch')) return; const vb = svg.viewBox.baseVal; if (!vb || vb.width < 560 || vb.height < 90 || slides(svg)) return; const w = svg.clientWidth || svg.getBoundingClientRect().width; if (w < 180 || svg.getBoundingClientRect().height > 150) return; const T = tips(svg); if (T.length < 3 || !cols(T)) return;
  svg.dataset.tall = 1; const small = vb.height < 200, H = small ? 120 : 200, sx = w / vb.width, sy = H / vb.height; svg.setAttribute('preserveAspectRatio', 'none'); svg.style.setProperty('height', H + 'px', 'important'); svg.style.setProperty('max-height', 'none', 'important'); svg.style.overflow = 'visible';
  $$('text', svg).forEach(t => { if (t.getAttribute('transform')) return; const x = +t.getAttribute('x') || 0, y = +t.getAttribute('y') || 0, fs = parseFloat(getComputedStyle(t).fontSize) || 11, px = 10.5; t.setAttribute('transform', `translate(${x} ${y}) scale(${(px / fs / sx).toFixed(3)} ${(px / fs / sy).toFixed(3)}) translate(${-x} ${-y})`); });
  $$('circle', svg).forEach(c => { if (c.getAttribute('transform')) return; const x = +c.getAttribute('cx') || 0, y = +c.getAttribute('cy') || 0, k = 3 / (+c.getAttribute('r') || 3); c.setAttribute('transform', `translate(${x} ${y}) scale(${(k / sx).toFixed(3)} ${(k / sy).toFixed(3)}) translate(${-x} ${-y})`); });
  $$('polyline,path,line', svg).forEach(p => { p.setAttribute('vector-effect', 'non-scaling-stroke'); if (p.tagName !== 'line') p.setAttribute('stroke-width', '2'); });
  /* bottom labels that would touch each other: keep every second or third one */
  const by = {}; $$('text', svg).forEach(t => { const b = t.getBoundingClientRect(); if (b.width) (by[Math.round(b.top / 3)] = by[Math.round(b.top / 3)] || []).push([b, t]); });
  Object.values(by).forEach(L => { if (L.length < 4) return; L.sort((a, b) => a[0].left - b[0].left); for (let s = 1; s < 5; s++) { let ok = 1, e = -1e9; L.forEach((q, i) => { if ((L.length - 1 - i) % s) return; if (q[0].left < e + 3) ok = 0; e = q[0].right; }); if (ok) { L.forEach((q, i) => { if ((L.length - 1 - i) % s) q[1].style.display = 'none'; }); return; } } }); }
/* "hover" is a computer word */
function words() { if (!matchMedia('(pointer:coarse)').matches && !phone()) return; $$('#app p.muted,#app .mp-note,#app .p5-note,#app .card-h span').forEach(p => { if (p.dataset.tw || !/hover/i.test(p.textContent)) return; p.dataset.tw = 1; const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/\bHover over\b/g, 'Touch').replace(/\bhover over\b/g, 'touch').replace(/\bHover\b/g, 'Touch').replace(/\bhover\b/g, 'touch'); }); }
function run() { $$('#app svg').forEach(s => { if (s.ownerSVGElement || !big(s)) return; if (!slides(s) && !s.classList.contains('tc')) s.classList.add('tc'); try { tall(s); } catch (e) {} }); words(); }
let q = 0; const go = () => { if (q) return; q = setTimeout(() => { q = 0; run(); }, 200); }; new MutationObserver(go).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open', 'hidden'] }); go();
})();
