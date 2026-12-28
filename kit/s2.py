"""Cash & Dilution Score, Long-Term Quality Score and the TEST of the new Financial Health grade (Zev, December 28th, 2026: approved).
Fixed rules for every company, so 80 always means the same; the place in its own industry comes next to it.
  python3 s2.py <repo>   writes s2.json {T: {ticker: {c: [score, [parts]], q: [score, [parts]], h: [score, [cash, debt, goodwill]], rc/rq: [place, of, group]}}}.
h is NOT used by the site yet: it changes the main score, Zev wants to see the changes first."""
import json, gzip, os, sys, datetime
R = sys.argv[1]; J = lambda f: json.load(open(os.path.join(R, f))); raw = J('s2raw.json')['T']; IND = J('ind.json')['T']; QS = J('qs.json')['T']; pub = json.loads(gzip.open(os.path.join(R, 'pub.json.gz')).read())
GW = {r[0]: (r[12][0] if isinstance(r[12], list) and r[12] else None) for r in pub['R']}
def lin(v, P):
    """straight lines between the points [(x, score), ...]"""
    if v <= P[0][0]: return P[0][1]
    for (a, p), (b, q) in zip(P, P[1:]):
        if v <= b: return p + (q - p) * (v - a) / (b - a)
    return P[-1][1]
CAPM = {'GS', 'MS', 'JEF', 'SCHW', 'IBKR', 'HOOD', 'FUTU', 'EVR', 'VIRT'}
def lender(t, i): return i.startswith('Bank') or (i.startswith('Insurance') and 'Broker' not in i) or i in ('Asset Management', 'Mortgage Finance', 'REIT - Mortgage') or (i == 'Credit Services' and t not in ('MA', 'V', 'PYPL')) or t in CAPM
RUN = [(0, 0), (6, 10), (12, 30), (18, 48), (24, 62), (36, 80), (60, 90)]; DIL = [(-4, 100), (-2, 94), (0, 85), (1, 76), (2, 68), (5, 50), (10, 32), (20, 16), (50, 0)]; FM = [(0, 68), (5, 78), (10, 85), (20, 94), (30, 100)]
NETD = [(0, 100), (1, 88), (2, 75), (3, 62), (4, 48), (5, 35), (7, 15), (10, 0)]; COV = [(1, 0), (2, 25), (3, 45), (5, 70), (8, 85), (15, 100)]
out = {}
for t, (sec, ind) in IND.items():
    if sec == 'ETF': continue
    x = raw.get(t); q = QS.get(t) or {}; o = {}
    late = not x or not x[11] or (datetime.date.today() - datetime.date.fromisoformat(x[11])).days > 330
    ln = lender(t, ind); sh = q.get('sh1'); yrs = x[0] if x else 0
    dil = None if sh is None or (sh > 100 and yrs < 4) else lin(sh, DIL)  # a new listing turns private shares into public ones: not dilution
    cash = months = None
    if not late and not ln:
        have = (x[12] or 0) + (x[13] or 0); f4 = None if x[16] is None else x[16] - (x[17] or 0); fq = x[20]
        if t in ('IONQ',): d = json.load(open(os.path.join(R, 'fin/cash/IONQ.json'))); r = d['Q']['r']; have = (r['cash'][-1] + r['sti'][-1] + r['lti'][-1] + sum(s['v'] for s in d['since'])) / 1e6
        reit = ind.startswith('REIT') or sec == 'Utilities'  # they borrow to build by design: judged on the cash the business brings in
        run = x[16] if reit else f4
        if run is not None:
            if run >= 0: cash = lin(run / x[19] * 100 * (.5 if reit else 1), FM) if x[19] and x[19] > 0 else 85
            elif x[16] is not None and x[16] > 0 and (x[18] or 0) > 0: cash = 60  # the business makes cash, it spends more than that on building
            else:
                pace = max(-run / 12, -(fq or 0) / 3); months = have / pace if pace > 0 else None; cash = lin(months, RUN) if months is not None else None
    if cash is not None and dil is not None: o['c'] = [round(.6 * cash + .4 * dil), [round(cash), round(dil)], None if months is None else round(months), sh]
    # long-term quality
    if x and x[0] >= 5 and x[6] >= 5:
        P = [('Sales Grew', x[1], x[2]), ('Profit Grew', x[3], x[4]), ('Made A Profit', x[5], x[6])]
        if not ln: P.append(('Had Spare Cash', x[7], x[8]))
        S = [a / b * 100 for _, a, b in P if b >= 4]; names = [[n, a, b] for n, a, b in P if b >= 4]
        roc = q.get('roe') if ln else q.get('roic'); rr = None if roc is None else lin(roc, [(0, 0), (5, 35), (10, 65), (15, 85), (20, 100)])
        if x[2] and x[2] < 4: S = S
        if rr is not None: S.append(rr)
        if len(S) >= 4: o['q'] = [round(sum(S) / len(S)), names, None if roc is None else round(roc, 1), 1 if ln else 0]
    # debt
    debt = None
    if not late and not ln:
        eq = x[21]; D = None if x[14] is None and x[15] is None else (x[14] or 0) + (x[15] or 0)
        if x[14] is None: D = q['de'] * eq if q.get('de') is not None and eq and eq > 0 else D
        elif q.get('de') is not None and eq and eq > 0 and D < .5 * q['de'] * eq: D = q['de'] * eq  # part of the debt sits under another label
        if D is None and q.get('de') in (0, None) and q.get('ic') is None: D = 0
        if D is not None:
            net = D - (x[12] or 0) - (x[13] or 0); ic = q.get('ic')
            if net <= 0: debt = 100
            elif x[16] is None: debt = None if ic is None else lin(ic, COV)
            elif x[16] <= 0: debt = 5
            else: a = lin(net / x[16], NETD); debt = a if ic is None else (a + lin(ic, COV)) / 2
    g = GW.get(t); parts = [o['c'][0] if 'c' in o else dil if ln else None, debt, g]; use = [v for v in parts if isinstance(v, (int, float))]
    if len(use) >= 2: o['h'] = [round(min(sum(use) / len(use), use[0] + 30 if parts[0] is not None else 100)),  # little cash left weighs more than the other two
 [None if v is None else round(v) for v in parts]]
    if o: out[t] = o
grp = {t: v[0] for t, v in IND.items()}  # too few in the industry: the whole sector
for k, rk in (('c', 'rc'), ('q', 'rq')):
    by = {}
    for t, o in out.items():
        if k in o: by.setdefault(IND[t][1], []).append(t)
    bg = {}
    for t, o in out.items():
        if k in o: bg.setdefault(grp.get(t), []).append(t)
    for t, o in out.items():
        if k not in o: continue
        L, nm = (by[IND[t][1]], IND[t][1]) if len(by[IND[t][1]]) >= 5 else (bg[grp[t]], grp[t])
        if len(L) >= 5: o[rk] = [1 + sum(out[z][k][0] > o[k][0] for z in L), len(L), nm]
json.dump({'read': J('s2raw.json')['read'], 'T': out}, open(os.path.join(R, 's2.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print('s2:', len(out), 'stocks;', *(k + ' ' + str(sum(k in o for o in out.values())) for k in 'cqh'))
