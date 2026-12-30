"""phq.json: one point per quarter since 2009 for the "Over Time" charts (Zev, December 30th, 2026: "lines with a circle, for each quarter ... I want there to be 10 years as well, and all time"). Used by site/app100.js (My Portfolio, My Watchlist) and site/app119.js (Compare).
Usage: python3 kit/fq.py <repo>     nightly, run.sh, before ph.py. No download: new quarters come from fin/<T>.json. The past was read once from SEC EDGAR (kit/fq.js -> kit/fq_raw.txt; a NEW stock on the site needs that pull once, else it starts with fin/).
fq_raw.txt: T|days since the row before, sales, gross profit, net income (last 12 months, $M, as filed), diluted shares (M, as filed), days until the filing;...   fc_raw.txt: T|days, cash from operations, spending on buildings and machines (last 12 months, $M);...
Every calendar quarter end is one column; a company's quarter goes to the nearest one (Nvidia's October quarter = September). fin/ wins where both have a number; a fiscal year where the two disagree is left out, never guessed.
q = quarter ends (days). T[t] = [first column, [price], [P/E], [sales growth], [profit growth], [gross margin], [net margin], [free cash flow margin]]; B = the S&P 500: today's members we cover, weighted by size on that day, same formulas."""
import json, os, sys, math, bisect, datetime, collections
R = sys.argv[1].rstrip('/') + '/'; E0 = datetime.date(1970, 1, 1); day = lambda s: (datetime.date.fromisoformat(s[:10]) - E0).days; iso = lambda d: (E0 + datetime.timedelta(d)).isoformat()
L = lambda n: json.load(open(R + n)); nz = lambda v: isinstance(v, (int, float)) and v == v
sys.argv = [sys.argv[0], R] + sys.argv[2:]
src = open(R + 'kit/max.py').read().split('def main():')[0]; ns = {}; exec(src, ns); dec = ns['dec']
px, SPL = L('px.json'), L('kit/splits.json')['T']; cd, cw = px['cd'], px['cw']; today = cd[-1]
Q = []; y, m = 2009, 12
while True:
    d = (datetime.date(y + (m == 12), m % 12 + 1, 1) - E0).days - 1
    if d > today + 2: break
    Q.append(d); m += 3
    if m > 12: y, m = y + 1, 3
col = lambda e: min(range(len(Q)), key=lambda i: abs(Q[i] - e))
def prices(t):
    a = px['T'][t]; o = {}
    if isinstance(a[1], int) and a[1] and len(a[2]) == a[1]:
        c = 0
        for d, g in zip(cw[len(cw) - a[1]:], a[2]): c += g; o[d] = c * 10 ** a[0]
    c = 0
    for d, g in zip(cd[len(cd) - a[3]:], a[4]): c += g; o[d] = c * 10 ** a[0]
    f = R + 'max/' + t + '.txt'
    if os.path.exists(f) and o:
        P = dec(open(f).read()); f0 = min(o); near = [(abs(d - x), d, l, x) for d, l in P[-60:] for x in [min(o, key=lambda k: abs(k - d))] if abs(d - x) < 4]
        if near:
            _, d, l, x = min(near, key=lambda z: (z[0], -z[1])); r = o[x] / math.exp(l / 5000)
            for d, l in P:
                if d < f0: o[d] = math.exp(l / 5000) * r
    return o
raw = {}
for l in open(R + 'kit/fq_raw.txt'):
    t, _, b = l.strip().partition('|'); e = 0; o = []
    for x in b.split(';') if b else []:
        x = [float(z) if z else None for z in x.split(',')]; e += int(x[0]); o.append([e] + x[1:5] + [int(x[5])])
    raw[t] = o
for l in open(R + 'kit/fc_raw.txt'):
    t, _, b = l.strip().partition('|'); e = 0; m = {x[0]: x for x in raw.get(t) or []}
    for x in b.split(';') if b else []:
        x = [float(z) if z else None for z in x.split(',')]; e += int(x[0]); k = next((k for k in m if abs(k - e) <= 12), None)
        if k is not None and x[1] is not None and x[2] is not None and len(m[k]) == 6: m[k].append(x[1] - x[2])
def fin(t):
    try: f = L('fin/' + t + '.json')
    except Exception: return [], {}, {}
    if not isinstance(f, dict): return [], {}, {}
    A, B = f.get('A') or {}, f.get('Q') or {}; out = {}; FY = {}
    g = lambda S, k, i: ((S.get('r') or {}).get(k) or [None] * 99)[i] if 0 <= i < len((S.get('r') or {}).get(k) or []) else None
    for i, e in enumerate(A.get('end') or []):
        if nz(g(A, 'rev', i)): FY[day(e)] = out[day(e)] = [g(A, 'rev', i) / 1e6, *[v / 1e6 if nz(v) else None for v in (g(A, 'gp', i), g(A, 'ni', i))], g(A, 'eps', i) if nz(g(A, 'eps', i)) and abs(g(A, 'eps', i)) < 5000 else None, (g(A, 'ocf', i) - abs(g(A, 'capex', i))) / 1e6 if nz(g(A, 'ocf', i)) and nz(g(A, 'capex', i)) else None]
    e = B.get('end') or []
    for i in range(3, len(e)):
        if not 250 < day(e[i]) - day(e[i - 3]) < 300: continue
        s = lambda k: (lambda v: sum(v) if all(nz(x) for x in v) else None)([g(B, k, j) for j in range(i - 3, i + 1)])
        r = s('rev')
        if nz(r): z = out.get(day(e[i])) or [None] * 5; v = [r / 1e6, *[x / 1e6 if nz(x) else None for x in (s('gp'), s('ni'))], (lambda x: x if nz(x) and abs(x) < 5000 else None)(s('eps')), (s('ocf') - abs(s('capex'))) / 1e6 if nz(s('ocf')) and nz(s('capex')) else None]; out[day(e[i])] = [b if b is not None else a for a, b in zip(z, v)]
    sh = {day(x): g(S, 'sh', i) for S in (A, B) for i, x in enumerate(S.get('end') or []) if nz(g(S, 'sh', i)) and g(S, 'sh', i) > 1e6}
    return out, FY, sh
near = lambda D, e, w=12: next((D[k] for k in sorted(D, key=lambda k: abs(k - e)) if abs(k - e) <= w), None)
stat = collections.Counter(); BANK = {t for t, v in L('nx.json')['IX']['T'].items() if v[1] == 'Financials'}; T = {}; EPS = {}; RAWQ = {}
ph_old = L('ph.json') if os.path.exists(R + 'ph.json') else {}
for t in px['T']:
    F, FY, sh = fin(t); S = raw.get(t) or []; spl = [(day(a), f) for a, f in SPL.get(t, [])]
    if not F and not S:   # funds: only their price, for the weights in My Portfolio
        P = prices(t); pk = sorted(P); V = [(lambda i: float('%.4g' % P[pk[i]]) if i >= 0 and d - pk[i] < 40 else None)(bisect.bisect_right(pk, d) - 1) for d in Q]; f0 = next((i for i, v in enumerate(V) if v), None)
        if f0 is not None: T[t] = [f0, V[f0:]]
        continue
    # share counts: as filed -> today's shares; a slip of the unit (thousands) or a missing split is dropped
    rows = {}
    for e, rev, gp, ni, s, lag, *fc in S:
        k = 1
        for d, f in spl:
            if d > e + lag: k *= f
        rows[e] = {'rev': rev, 'gp': gp, 'ni': ni, 'sh': s * k if s else None, 'lag': lag, 'fc': fc[0] if fc else None}
    ks = sorted(rows)
    for i, e in enumerate(ks):
        v = rows[e]['sh']; nb = sorted(x for x in (rows[k]['sh'] for k in ks[max(0, i - 4):i + 5]) if x)
        if v and nb and not .4 < v / nb[len(nb) // 2] < 2.5: rows[e]['sh'] = None; stat['share slip'] += 1
    # every number is worked out twice, from the SEC history and from fin/ (checked, on the site). An SEC quarter counts only when the fiscal years around it give the same number in both
    def met(D, e):
        x = D[e]; p = near({k: D[k] for k in D if 330 < e - k < 400}, e - 365, 20); rv, ni = x['rev'], x['ni']; o = [None] * 5
        if rv and rv > 0:
            if p and p['rev'] and p['rev'] > 0: o[0] = (rv / p['rev'] - 1) * 100
            if x['gp'] is not None and -1 < x['gp'] / rv <= 1: o[2] = x['gp'] / rv * 100
            if ni is not None: o[3] = ni / rv * 100
            if x.get('fc') is not None and t not in BANK: o[4] = x['fc'] / rv * 100
        if ni is not None and p and p['ni'] and p['ni'] > 0: o[1] = (ni / p['ni'] - 1) * 100
        return o
    FD = {e: dict(zip(('rev', 'gp', 'ni', 'eps', 'fc'), v)) for e, v in F.items()}; MS = {e: met(rows, e) for e in rows}; MF = {e: met(FD, e) for e in FD}; fy = sorted(FY)
    for q in range(5):
        good = {}
        for e in fy:
            a, b = near(MS, e), MF[e][q]
            if a and a[q] is not None and b is not None: good[e] = abs(a[q] - b) <= max(4 if q != 1 else 10, abs(b) * (.12 if q < 2 else .06))
        for e in MS:
            if MS[e][q] is None or not good: continue
            nx1 = next((good[k] for k in sorted(good) if k >= e - 12), None); pv = next((good[k] for k in sorted(good, reverse=True) if k <= e + 12), None)
            if False in (nx1, pv): MS[e][q] = None; stat['left out'] += 1
    for e, v in F.items():
        k = next((x for x in rows if abs(x - e) <= 12), None); o = rows.pop(k) if k is not None else {'sh': None, 'lag': 40, 'ni': None}; m = MS.pop(k) if k is not None else [None] * 5; MS[e] = [b if b is not None else a for a, b in zip(m, MF[e])]
        rows[e] = {'rev': v[0], 'gp': v[1], 'ni': v[2] if v[2] is not None else o['ni'], 'eps': v[3], 'sh': o['sh'] or ((near(sh, e) or 0) / 1e6 or None), 'lag': max(15, min(100, o['lag'])), 'fin': 1}
    ks = sorted(rows)
    for i in range(1, len(ks) - 1):   # one quarter far off both neighbors is a slip
        a, b, c = (rows[ks[j]]['rev'] for j in (i - 1, i, i + 1))
        if a and b and c and 'fin' not in rows[ks[i]] and ks[i + 1] - ks[i - 1] < 220 and abs(c / a - 1) < .3 and not .72 < b / ((a + c) / 2) < 1.38: MS[ks[i]] = [None] * 5; stat['sales slip'] += 1
    P = prices(t); pk = sorted(P); at = lambda d: (lambda i: P[pk[i]] if i >= 0 and d - pk[i] < 40 else None)(bisect.bisect_right(pk, d) - 1)
    n = len(Q); A = [[None] * n for _ in range(7)]; E = []
    for e in ks:
        x = rows[e]; c = col(e)
        if abs(Q[c] - e) > 50: continue
        ni = x['ni']
        for q, v in enumerate(MS[e]):
            if v is not None: A[q + 2][c] = math.floor(round(max(-999, min(999, v)), 1) + .5)
        eps = x.get('eps') if x.get('eps') is not None else ni / x['sh'] if ni is not None and x['sh'] else None
        if eps is not None: E.append((e + x['lag'], eps))
    E.sort(); ek = [a for a, _ in E]
    for i, d in enumerate(Q):
        p = at(d)
        if p: A[0][i] = float('%.4g' % p)
        j = bisect.bisect_right(ek, d) - 1
        if p and j >= 0 and d - ek[j] < 135 and E[j][1] > 0 and p / E[j][1] < 1000: A[1][i] = round(p / E[j][1], 1)
    f0 = next((i for i in range(n) if any(a[i] is not None for a in A)), None)
    if f0 is None: continue
    if t in ph_old.get('T', {}) and (ph_old['T'][t].get('q') or []) and all(r[5] is None for r in ph_old['T'][t].get('q') or []): A[1] = [None] * n   # P/E left out by ph.py (another kind of earnings)
    T[t] = [f0] + [a[f0:] for a in A]; stat['stocks'] += 1; stat['quarters'] += sum(v is not None for v in A[2])
nx = L('nx.json'); MEM = {t: v[2] for t, v in nx['IX']['T'].items() if v[3] & 1 and t in T}
B = [[] for _ in range(6)]
for i in range(len(Q)):
    acc = [[0, 0] for _ in range(6)]; tot = 0
    for t, mc in MEM.items():
        z = T[t]; k = i - z[0]
        if k < 0 or z[1][k] is None: continue
        w = mc * z[1][k] / next(v for v in reversed(z[1]) if v); tot += w
        for q in range(6 if len(z) > 3 else 0):
            v = next((z[q + 2][j] for j in range(k, max(-1, k - 2), -1) if z[q + 2][j] is not None), None) if q else z[2][k]   # not reported yet: the quarter before
            if v is None or (q == 0 and not 0 < v < 400): continue
            if q == 0: acc[0][0] += w / v
            else: acc[q][0] += w * max(-100, min(200 if q in (1, 2) else 100, v))
            acc[q][1] += w
    for q in range(6): s, w = acc[q]; B[q].append(None if not w or w < tot * .5 else round(w / s, 1) if q == 0 else round(s / w, 1))
json.dump({'q': Q, 'T': T, 'B': B, 'n': len(MEM)}, open(R + 'phq.json', 'w'), separators=(',', ':'))
print('fq:', dict(stat), 'S&P members', len(MEM), 'size', os.path.getsize(R + 'phq.json') // 1024, 'KB; | no SEC history (new stock? kit/fq.js):', len([t for t in T if not raw.get(t)]))
if '-v' in sys.argv:
    for t in ('NVDA', 'AMD', 'KO', 'JPM', 'GE'): print(t, iso(Q[T[t][0]]), [T[t][k][-44:] for k in (3, 7)])
    print([round(x) if x is not None else x for x in B[1]], B[0]); print(sorted(((sum(v is not None for v in z[3]), t) for t, z in T.items() if len(z) > 3))[:60])
