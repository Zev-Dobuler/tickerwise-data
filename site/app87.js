/* Tickerwise app87: repeats merged into one card (Zev, December 28th, 2026: "merge them ... make sure that what you're taking away doesn't take away anything"). Nvidia first (window.TWNV).
   Overview: "Bull Case Vs Bear Case" (from the news) + "Bull Vs Bear Debate" (from our numbers, with the vote) = one card with both, and the vote. Earnings: app17 reactOne() draws the merged card, the old one is hidden here. Seasonality: app5 + app24. */
(function () {
if (window.TW87) return; window.TW87 = 1;
const app = document.getElementById('app'); if (!app) return;
const css = document.createElement('style'); css.textContent = `#app .m87-off{display:none!important}.m87 .bb-c h5{margin:14px 0 6px;font:700 14px 'Space Grotesk',Inter,sans-serif;color:#334155;display:flex;gap:7px;align-items:center}.m87 .bb-c h4+h5{margin-top:8px}.m87-v{margin-top:16px;padding-top:14px;border-top:1.5px solid #E2E8F0}`; document.head.appendChild(css);
const h3 = c => ((c.querySelector('.card-h h3') || c.querySelector('h3') || {}).textContent || '').trim(), cards = () => [...app.querySelectorAll('.sp-body .card')];
function go() { const m = location.hash.match(/^#\/stock\/([^/?#]+)(?:\/([a-z]+))?/i); if (!m || !window.TWNV || !window.TWNV(decodeURIComponent(m[1]).toUpperCase())) return; const pg = (m[2] || '').toLowerCase();
  if (pg === 'earnings') { const rx = document.getElementById('r2-rx'); if (!rx || !rx.querySelector('.rx-t')) return; cards().forEach(c => { if (c !== rx && !c.id && /^How The Stock Reacts To Earnings$/i.test(h3(c))) c.classList.add('m87-off'); }); return; }
  const D = document.getElementById('r2-deb'), A = cards().find(c => c !== D && /^Bull Case Vs Bear Case$/i.test(h3(c))); if (!D || !A || A.classList.contains('m87')) return; const U = D.querySelectorAll('.r2-2 ul'), V = D.querySelector('#r2-dv'), C = [A.querySelector('.bb-c.bull'), A.querySelector('.bb-c.bear')]; if (U.length < 2 || !V || !C[0] || !C[1]) return;
  A.classList.add('m87'); const s = A.querySelector('.card-h span'); if (s) s.textContent = s.textContent.replace(/^written from the data/i, 'the news and the numbers');
  C.forEach((c, i) => { const h = c.querySelector('h4'), a = document.createElement('h5'), b = document.createElement('h5'), u = document.createElement('ul'); a.textContent = '📰 In The News'; b.textContent = '🔢 In The Numbers'; if (h) h.after(a); u.innerHTML = U[i].innerHTML; c.append(b, u); });
  const w = document.createElement('div'); w.className = 'm87-v'; w.appendChild(V); A.appendChild(w); D.classList.add('m87-off'); }
let q = 0; new MutationObserver(() => { if (!q) q = setTimeout(() => { q = 0; go(); }, 70); }).observe(app, { childList: true, subtree: true }); window.addEventListener('hashchange', () => setTimeout(go, 90)); go();
})();
