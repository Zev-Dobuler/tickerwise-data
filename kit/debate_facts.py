"""Fact sheets for the live Debate Room (private Claude page): one plain-text sheet per stock, from the public nightly data only.
Usage: python3 kit/debate_facts.py OUT.json   (reads pub.json.gz and hi.json in the repo root). TipRanks/Zacks scores are left out."""
import json, gzip, itertools, statistics, math, datetime, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
sys.path.insert(0, R + 'kit'); import fact_checks   # December 30th, 2026: the written lines are checked against the numbers before they go in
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
    if t in hi and num(hi[t][1]) and hi[t][1] > max(y) * 1.001: s += f"; 1-year intraday high ${f'{hi[t][1]:,.3f}'.rstrip('0').rstrip('.')} (news lines and the site's 52-week high quote this one)"
    if n > 61: s += f"; 60-day annualized volatility {statistics.stdev([c[i] / c[i - 1] - 1 for i in range(n - 60, n)]) * math.sqrt(252) * 100:.0f}%"
    if num(r[5][5]): s += f"; RSI {r[5][5]}"
    L.append(s + '.'); L.append('Returns: ' + ', '.join(f"{a} {b}%" for a, b in zip(['1M', '3M', '6M', 'YTD', '1Y'], r[6]) if num(b)) + '.')
    if t in hi: L.append(f"All-time intraday high ${max(hi[t][1] or 0, hi[t][2] or 0):,.2f}" + (f" (in {hi[t][3]}, adjusted for splits)." if hi[t][2] and hi[t][2] >= (hi[t][1] or 0) and hi[t][3] else "."))
    v = [f"{k} {f(g(k))}{z}" for k, z in [('Forward P/E', 'x'), ('P/E', 'x'), ('PEG Ratio', ''), ('P/S', 'x'), ('Y/Y Revenue Growth', '%'), ('Gross Margin', '%'), ('Operating Margin', '%'), ('Net Profit Margin', '%'), ('Free Cash Flow Margin', '%')] if num(g(k))]
    if num(g('Market Cap')): v.append(f"Market cap ${g('Market Cap') / 1e9:,.1f}B")
    fp = d['FP2'].get(t)
    if fp and num(fp[0]) and fp[0] > 0: v.append(f"Forward P/E two years out {fp[0]}x ({fp[5]}/{fp[6]})")
    if v: L.append('Valuation and business: ' + '; '.join(v) + '.')
    q = d['QS'].get(t) or {}; z = [f"{a} {q[k]}" for a, k in [('ROIC %', 'roic'), ('ROE %', 'roe'), ('Debt/equity', 'de'), ('Current ratio', 'cr'), ('Price/free cash flow', 'pfcf')] if num(q.get(k))]
    # stockanalysis.com 'Shares Change (YoY)'. Within about a year of a listing or SPAC merger it compares with the few shares before it (INFQ 688.65%,
    # listed 2026): left out then. Over 100% otherwise (BMNR, ONDS) it is usually real dilution, kept with a caution.
    sh1 = q.get('sh1') if num(q.get('sh1')) else None; sh1bad = sh1 is not None and sh1 > 100 and n < 300
    if sh1 is not None: z.append(f"Share count change 1Y left out (the {sh1}% on file compares with the few shares before the stock listed {D[0]:%b %Y})" if sh1bad else f"Share count change 1Y % {sh1} (stockanalysis.com" + ("; over 100% can also come from a merger or share-class change, so check before quoting" if sh1 > 100 else '') + "; news lines may quote shares outstanding on another date)")
    if z: L.append('Quality: ' + '; '.join(z) + '.')
    h = d['QH'].get(t) or {}; z = [f"{a} {b}" for a, b in zip(h.get('k') or [], h.get('fcf') or []) if num(b)]
    if z: L.append('Quarterly free cash flow margin %: ' + ', '.join(z) + '.')
    E = r[7] or []; Q = (E[11] if len(E) > 11 else None) or []
    # Revenue vs estimate: some sources count revenue before interest costs (banks, lenders: SOFI 1.43x the estimate every quarter), some fold in
    # investment gains (COIN 0.39x to 1.88x), some estimates use another definition (AFRM 'misses' 8 of 8 by 1-7% while EPS beats 8 of 8).
    rq = [a for a in Q[:8] if num(a[8]) and num(a[9]) and a[8] > 0 and a[9] > 0]; rr = [a[8] / a[9] for a in rq]; eb = sum(1 for a in rq if num(a[2]) and num(a[3]) and a[2] >= a[3])
    basis = None
    if len(rr) >= 6 and min(rr) > 1.15 and max(rr) / min(rr) < 1.35: basis = 'gross'
    elif len(rr) >= 6 and min(rr) < .6 and max(rr) > 1.4: basis = 'erratic'   # misses AND beats far off the estimate (not JOBY-style early revenue that only beats)
    elif len(rr) >= 6 and max(rr) < .99 and max(rr) - min(rr) < .08 and eb >= len(rr) - 1: basis = 'def'
    revnote = None if not basis else {'gross': f"the revenue here counts revenue before interest costs ({min(rr):.2f} to {max(rr):.2f} times the estimate in every quarter), so it is larger than the company's headline net revenue and doesn't compare with the estimates: don't call these beats, and quote the company's own figure for its headline revenue",
               'erratic': f"the quarterly revenue here swings from {min(rr):.2f} to {max(rr):.2f} times the estimate, so it likely folds in investment gains or losses or uses another definition: quote the company's reported revenue, not these figures",
               'def': f"revenue came in under the estimate in all {len(rr)} quarters by a steady {(1 - max(rr)) * 100:.0f}-{(1 - min(rr)) * 100:.0f}% while EPS beat in {eb}, so the estimates likely use a different revenue definition: don't describe these as revenue misses"}.get(basis)
    if Q: L.append('Earnings, newest first (quarter, report date, EPS vs estimate, revenue $M' + (' vs estimate' if basis != 'gross' else '') + '): ' + '; '.join(f"{a[0]} {a[1]} EPS {a[2]} vs {a[3]}, rev {a[8]}" + (f" vs {a[9]}" if basis != 'gross' else '') for a in Q[:8]) + f". Next report {E[10]}." + (f" Revenue caution: {revnote}." if revnote else ''))
    qyoy = qname = None
    if Q and num(Q[0][8]) and isinstance(Q[0][0], str) and ' ' in Q[0][0]:
        qq, yy = Q[0][0].split(' ', 1); old = next((a for a in Q if a[0] == f"{qq} {int(yy) - 1}" if yy.isdigit()), None)
        if old and num(old[8]) and old[8] > 0: qyoy, qname = (Q[0][8] / old[8] - 1) * 100, Q[0][0]
    e = E[14] if len(E) > 14 and isinstance(E[14], dict) else {}
    if e.get('gdd'): L.append('Guidance: ' + e['gdd'] + '.')
    if num(e.get('rvp')): L.append(f"Current-year EPS estimate changed {e['rvp']}% in 90 days.")
    a = d['AN'].get(t)
    if a and a[3]: L.append(f"Analysts: {a[3]} total, {a[4]} buy, {a[5]} hold, {a[6]} sell; average target ${a[0]} (high ${a[1]}, low ${a[2]}).")
    X = (d['X'].get(t) or {}).get('i')
    if X and len(X) > 8 and isinstance(X[8], dict): L.append(f"Insiders, past year: {X[8]['b'][0]} buys, {X[8]['s'][0]} sales. Latest: " + '; '.join(f"{i[0]} ({i[1]}) {'sold' if i[2] == 'S' else 'bought'} {i[3] * 1000:,.0f} shares on {i[4]} at ${i[5]}" for i in (X[5] or [])[:3]) + '.')
    # owners from own/<T>.json (kit/roll.py). Holder percentages that add up past what all institutions hold are not shown (QUBT: BlackRock '59%').
    try: o = json.load(open(R + f'own/{t}.json'))
    except Exception: o = None
    if o and o.get('p'):
        p = o['p']; s = f"Owners (Yahoo Finance, filings to {o.get('asof')}): institutions {p.get('inst')}%, insiders {p.get('ins')}%"
        bg = o.get('big') or []
        if bg and sum(z[1] for z in bg) <= min(100, p.get('inst', 0) * 1.25) + 2: s += '; biggest: ' + ', '.join(f"{z[0]} {z[1]}%" for z in bg[:5])
        elif bg: s += '; the biggest holders\' percentages on file add up past that total, so they are left out'
        L.append(s + '.')
    # dividend from div/<T>.json (kit/roll.py), so the yield matches the latest close
    yld = dv = None
    try: o = json.load(open(R + f'div/{t}.json'))
    except Exception: o = {}
    if o.get('h') and num(o.get('r')) and o['r'] > 0 and not o.get('stop') and not o.get('x'):
        dv = o['r']; yld = dv / last * 100; L.append(f"Dividend: ${dv:.2f} a year ({o.get('f')} payments a year{', amounts vary' if o.get('v') else ''}), a {yld:.2f}% yield at the latest close.")
    try: nxd = datetime.date.fromisoformat(str(E[10])[:10])
    except Exception: nxd = None
    oh = {}
    try:
        k = 0
        for z in json.load(open(R + f'ohlc/{t}.json'))['D']: k += z[0]; oh[day(k)] = (z[3] / 100, z[2] / 100)
    except Exception: pass
    S = {'t': t, 'name': r[1] + ' ' + t + ' It Its Shares The Stock Stocks', 'D': D, 'c': c, 'ohlc': oh, 'yield': yld, 'div': dv, 'next': nxd, 'sh1': sh1, 'sh1bad': sh1bad, 'qyoy': qyoy, 'qname': qname, 'revnote': revnote}
    def tag(x):   # the written lines are re-written nightly but often still quote an older close
        a = fact_checks.asof(x, S)
        return f" (the prices in these lines are from {a:%b} {a.day}; the latest close is ${f(last)} on {D[-1]:%b} {D[-1].day}, {(last / c[D.index(a)] - 1) * 100:+.1f}% since)" if a and a < D[-1] else ''
    N = []
    B = d['BB'].get(t)
    if B:
        bu, n1 = fact_checks.check(' '.join(b[1] for b in B['b']), S); be, n2 = fact_checks.check(' '.join(b[1] for b in B['r']), S); N += n1 + n2
        L.append(f'Points in the bull case{tag(bu + " " + be)}: ' + bu + ' Points in the bear case: ' + be)
    W = d['WH'].get(t)
    if W and W.get('s'):
        w, n3 = fact_checks.check(W['s'], S); N += n3
        if w: L.append(f'Recent{tag(w)}: ' + w)
    if N: L.append('Checked against the numbers on file: ' + '; '.join(dict.fromkeys(N)) + '.')
    out[t] = {'n': r[1], 'p': round(last, 2), 'c': round((last / c[-2] - 1) * 100, 2), 'f': '\n'.join(L)}
json.dump({'asof': d['asof'], 'T': out}, open(sys.argv[1], 'w'), ensure_ascii=False)
print(len(out), 'stocks', os.path.getsize(sys.argv[1]), 'bytes')
