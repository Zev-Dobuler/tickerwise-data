"""Fact sheets for the live Debate Room (private Claude page): one plain-text sheet per stock, from the public nightly data only.
Usage: python3 kit/debate_facts.py OUT.json   (reads pub.json.gz and hi.json in the repo root). TipRanks/Zacks scores are left out."""
import json, gzip, itertools, statistics, math, datetime, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
d = json.load(gzip.open(R + 'pub.json.gz')); P = d['PX']; hi = json.load(open(R + 'hi.json'))['H']
day = lambda k: datetime.date(1970, 1, 1) + datetime.timedelta(k)
num = lambda v: isinstance(v, (int, float))
f = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
out = {}
for r in d['R']:
    t = r[0]; x = P['T'].get(t)
    if not x: continue
    u = 10 ** x[0]; c = [v * u for v in itertools.accumulate(x[4])]; D = [day(k) for k in P['cd'][-len(c):]]; n = len(c)
    last = c[-1]  # same daily close the site shows (4 significant digits)
    F = d['F'].get(t, {}); g = lambda k: (F.get(k) or [None])[0]
    L = [f"Company: {r[1]}. Industry: {r[2]}. Sector: {r[3]}. Beta {r[4]}."]
    y = c[-252:]; DD = D[-252:]; s = f"Price: close ${f(last)} on {D[-1]}"
    if n >= 200: s += f"; 50-day average ${sum(c[-50:]) / 50:,.1f}; 200-day average ${sum(c[-200:]) / 200:,.1f}"
    s += f"; 1-year closing high ${max(y):,.1f} on {DD[y.index(max(y))]}, low ${min(y):,.1f} on {DD[y.index(min(y))]}"
    if n > 61: s += f"; 60-day annualized volatility {statistics.stdev([c[i] / c[i - 1] - 1 for i in range(n - 60, n)]) * math.sqrt(252) * 100:.0f}%"
    if num(r[5][5]): s += f"; RSI {r[5][5]}"
    L.append(s + '.'); L.append('Returns: ' + ', '.join(f"{a} {b}%" for a, b in zip(['1M', '3M', '6M', 'YTD', '1Y'], r[6]) if num(b)) + '.')
    if t in hi: L.append(f"All-time high ${max(hi[t][1] or 0, hi[t][2] or 0):,.2f}.")
    v = [f"{k} {f(g(k))}{z}" for k, z in [('Forward P/E', 'x'), ('P/E', 'x'), ('PEG Ratio', ''), ('P/S', 'x'), ('Y/Y Revenue Growth', '%'), ('Gross Margin', '%'), ('Operating Margin', '%'), ('Net Profit Margin', '%'), ('Free Cash Flow Margin', '%')] if num(g(k))]
    if num(g('Market Cap')): v.append(f"Market cap ${g('Market Cap') / 1e9:,.1f}B")
    fp = d['FP2'].get(t)
    if fp and num(fp[0]) and fp[0] > 0: v.append(f"Forward P/E two years out {fp[0]}x ({fp[5]}/{fp[6]})")
    if v: L.append('Valuation and business: ' + '; '.join(v) + '.')
    q = d['QS'].get(t) or {}; z = [f"{a} {q[k]}" for a, k in [('ROIC %', 'roic'), ('ROE %', 'roe'), ('Debt/equity', 'de'), ('Current ratio', 'cr'), ('Price/free cash flow', 'pfcf'), ('Share count change 1Y %', 'sh1')] if num(q.get(k))]
    if z: L.append('Quality: ' + '; '.join(z) + '.')
    h = d['QH'].get(t) or {}; z = [f"{a} {b}" for a, b in zip(h.get('k') or [], h.get('fcf') or []) if num(b)]
    if z: L.append('Quarterly free cash flow margin %: ' + ', '.join(z) + '.')
    E = r[7] or []
    if len(E) > 11 and E[11]: L.append('Earnings, newest first (quarter, report date, EPS vs estimate, revenue $M vs estimate): ' + '; '.join(f"{a[0]} {a[1]} EPS {a[2]} vs {a[3]}, rev {a[8]} vs {a[9]}" for a in E[11][:8]) + f". Next report {E[10]}.")
    e = E[14] if len(E) > 14 and isinstance(E[14], dict) else {}
    if e.get('gdd'): L.append('Guidance: ' + e['gdd'] + '.')
    if num(e.get('rvp')): L.append(f"Current-year EPS estimate changed {e['rvp']}% in 90 days.")
    a = d['AN'].get(t)
    if a and a[3]: L.append(f"Analysts: {a[3]} total, {a[4]} buy, {a[5]} hold, {a[6]} sell; average target ${a[0]} (high ${a[1]}, low ${a[2]}).")
    X = (d['X'].get(t) or {}).get('i')
    if X and len(X) > 8 and isinstance(X[8], dict): L.append(f"Insiders, past year: {X[8]['b'][0]} buys, {X[8]['s'][0]} sales. Latest: " + '; '.join(f"{i[0]} ({i[1]}) {'sold' if i[2] == 'S' else 'bought'} {i[3] * 1000:,.0f} shares on {i[4]} at ${i[5]}" for i in (X[5] or [])[:3]) + '.')
    B = d['BB'].get(t)
    if B: L.append('Points in the bull case: ' + ' '.join(b[1] for b in B['b']) + ' Points in the bear case: ' + ' '.join(b[1] for b in B['r']))
    W = d['WH'].get(t)
    if W and W.get('s'): L.append('Recent: ' + W['s'])
    out[t] = {'n': r[1], 'p': round(last, 2), 'c': round((last / c[-2] - 1) * 100, 2), 'f': '\n'.join(L)}
json.dump({'asof': d['asof'], 'T': out}, open(sys.argv[1], 'w'), ensure_ascii=False)
print(len(out), 'stocks', os.path.getsize(sys.argv[1]), 'bytes')
