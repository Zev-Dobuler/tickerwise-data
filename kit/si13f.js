/* Famous Investors 13F pull (Dataroma, public pages). Run in Chrome on a www.dataroma.com tab with javascript_tool:
   1) window.__SIC = [manager codes, exactly the keys of kit/si_meta.py META, in order]; window.__SI = null; 1
   2) the exact contents of this file (not awaited), then poll `window.__SI ? window.__SI.length : (window.__sidone||0)`
   3) put window.__SI into the page as text and read it with get_page_text in slices of at most 45,000 characters;
      save the joined text to /home/claude/tw2/data/si13f.txt. kit/build_si.py turns it into site/app12.js.
   Line format: "#|CODE|name|q|date|n|val", "H|ticker|name|pct|activity|shares|reportedPrice|currentPrice",
   "A|quarter|ticker|activity|shares|pctChangeToPortfolio" (latest two quarters, at most 25 rows each). */
(async () => {
  const sl = ms => new Promise(r => setTimeout(r, ms));
  const get = async u => { for (let k = 0; k < 3; k++) { try { const r = await fetch(u); if (r.ok) return new DOMParser().parseFromString(await r.text(), 'text/html'); } catch (e) {} await sl(1500); } return null; };
  const num = s => (s || '').replace(/[$,%\s]/g, '');
  const clean = s => (s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  const L = []; window.__sidone = 0;
  for (const code of window.__SIC) {
    const d = await get('/m/holdings.php?m=' + encodeURIComponent(code));
    if (!d || !d.querySelector('#grid')) { L.push('!|' + code + '|holdings not read'); window.__sidone++; continue; }
    const p2 = (d.querySelector('#p2') || {}).innerText || (d.querySelector('#p2') || {}).textContent || '';
    const f = re => ((p2.match(re) || [])[1] || '').trim();
    const q = f(/Period:\s*([^\n]+?)\s*(?:Portfolio date|$)/), date = f(/Portfolio date:\s*([0-9]{1,2} \w{3} [0-9]{4})/), n = num(f(/No\. of stocks:\s*([\d,]+)/)), val = num(f(/Portfolio value:\s*\$([\d,]+)/));
    L.push(['#', code, clean((d.querySelector('#f_name') || {}).textContent).slice(0, 80), q, date, n, val].join('|'));
    [...d.querySelector('#grid').rows].slice(1).forEach(r => { const c = [...r.cells].map(x => clean(x.textContent)); if (c.length < 9) return;
      const s = c[1], i = s.indexOf(' - '); const t = i > 0 ? s.slice(0, i) : s, nm = i > 0 ? s.slice(i + 3) : '';
      L.push(['H', t, nm, num(c[2]), c[3], num(c[4]), num(c[5]), num(c[8])].join('|')); });
    await sl(900);
    const Q = {}, order = [];
    for (let pg = 1; pg <= 3; pg++) {
      const a = await get('/m/m_activity.php?m=' + encodeURIComponent(code) + '&typ=a' + (pg > 1 ? '&L=' + pg + '&o=a' : ''));
      if (!a || !a.querySelector('#grid')) break; let cur = null;
      [...a.querySelector('#grid').rows].slice(1).forEach(r => { const c = [...r.cells].map(x => clean(x.textContent));
        if (r.className.includes('q_chg') || c.length === 1) { cur = c[0].replace(/\s+/g, ' '); if (!Q[cur]) { Q[cur] = []; order.push(cur); } return; }
        if (!cur || c.length < 5) return; const s = c[1], i = s.indexOf(' - ');
        Q[cur].push(['A', cur, i > 0 ? s.slice(0, i) : s, c[2], num(c[3]), num(c[4])].join('|')); });
      await sl(900);
      if (order.length > 2) break;
    }
    order.slice(0, 2).forEach(k => Q[k].slice(0, 25).forEach(x => L.push(x)));
    window.__sidone++;
  }
  window.__SI = L.join('\n');
})();
