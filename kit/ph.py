"""ph.json: history behind "Your Portfolio Over Time" on My Portfolio (Zev, December 29th, 2026: "turn these into charts ... my portfolio and the S&P 500 ... 1 day to 5 years").
Usage: python3 kit/ph.py <repo> [--backfill]   run.sh, after fpe2.py. Same file for every visitor: all stocks we cover, no portfolio in it. The browser multiplies it with the visitor's own holdings (site/app100.js).
T[t].q  [day known, gross margin, net margin, sales growth, profit growth, EPS], last 12 months each time: fin/<T>.json fiscal years and quarters. "Day known" = period end + 40 days.
T[t].f  [day, forward P/E] at each quarter end (qh.json).  T[t].u [day, average price target] month ends (nx.json TH).  T[t].b [report day, beat EPS 1/0, beat sales 1/0] (pub.json.gz R).
S       values nobody publishes a history of: saved here every night from December 24th, 2026 on: forward P/E 2Y, PEG, Earnings Signal, guidance above (1/0), rated Buy (share of the analyst ratings, from December 29th, 2026). Never fill older days in.
B       the S&P 500: the members we cover, weighted by company size, with the same formulas. P/E and forward P/E of the index itself come from the site (TW.MK.val)."""
import json, gzip, os, sys, datetime, subprocess, bisect
R = sys.argv[1].rstrip('/') + '/'; E0 = datetime.date(1970, 1, 1)
day = lambda s: (datetime.date.fromisoformat(s[:10]) - E0).days
L = lambda n: json.load(open(R + n)); nz = lambda v: isinstance(v, (int, float)) and v == v
px, qh, nx, yv, sh = L('px.json'), L('qh.json')['T'], L('nx.json'), L('yv.json')['T'], L('scores_hist.json')
pub = lambda raw: json.loads(gzip.decompress(raw)); P = pub(open(R + 'pub.json.gz', 'rb').read())
cd, cw = px['cd'], px['cw']; r1 = lambda v, n=1: None if v is None else round(v, n)
def price(t):
    a = px['T'].get(t); o = {}
    if not a: return o
    def run(C, n, g, e):
        c = 0
        for d, x in zip(C[len(C) - n:], g): c += x; o[d] = c * 10 ** e
    if isinstance(a[1], int): run(cw, a[1], a[2], a[0]) if len(a[2]) == a[1] else None
    run(cd, a[3], a[4], a[0]); return o
_ef = (P.get('NX') or {}).get('EF') or {}; EF, EFD = _ef.get('T') or {}, _ef.get('from') or ''
old = L('ph.json') if os.path.exists(R + 'ph.json') else {'S': {'d': [], 'T': {}}}
MON = dict(zip('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), range(1, 13)))
def mend(k): m, y = k.split(); m = MON[m]; y = 2000 + int(y); n = datetime.date(y + (m == 12), m % 12 + 1, 1); return (n - E0).days - 1
def quarters(t):
    try: f = json.load(open(f'{R}fin/{t}.json'))
    except Exception: return []
    if not isinstance(f, dict): return []
    pts = {}
    def add(e, rev, gp, ni, eps, prev, pni):
        if not nz(rev) or rev <= 0: return
        g = (rev / prev - 1) * 100 if nz(prev) and prev > 0 else None; n = (ni / pni - 1) * 100 if nz(ni) and nz(pni) and pni > 0 else None
        pts[day(e) + 40] = [r1(gp / rev * 100) if nz(gp) else None, r1(max(-999, ni / rev * 100)) if nz(ni) else None, r1(min(g, 999)) if g is not None else None, r1(max(-999, min(n, 999))) if n is not None else None, r1(eps, 3) if nz(eps) else None]
    A, Q = f.get('A') or {}, f.get('Q') or {}
    e, r = A.get('end') or [], A.get('r') or {}; g = lambda k, i: (r.get(k) or [None] * 99)[i] if 0 <= i < len(r.get(k) or []) else None
    def eps(i, tt):
        v, m = g('ni', i), next((g('sh', j) for j in range(i, max(-1, i - 5), -1) if nz(g('sh', j)) and g('sh', j) > 1e6), None) or (yv.get(t) or {}).get('shares')
        return (tt if tt is not None else v) / m if m and (tt is not None or nz(v)) else None
    for i in range(len(e)):
        if day(e[i]) > 18500: add(e[i], g('rev', i), g('gp', i), g('ni', i), g('eps', i) if nz(g('eps', i)) and abs(g('eps', i)) < 5000 else eps(i, None), g('rev', i - 1), g('ni', i - 1))
    e, r = Q.get('end') or [], Q.get('r') or {}
    def ttm(k, i):
        v = [g(k, j) for j in range(i - 3, i + 1)]
        return sum(v) if i >= 3 and all(nz(x) for x in v) and 250 < day(e[i]) - day(e[i - 3]) < 300 else None
    for i in range(3, len(e)): 
        if ttm('rev', i): 
            o = pts.get(day(e[i]) + 40); add(e[i], ttm('rev', i), ttm('gp', i), ttm('ni', i), ttm('eps', i) if ttm('eps', i) is not None and abs(ttm('eps', i)) < 5000 else eps(i, ttm('ni', i)), ttm('rev', i - 4) if i >= 7 else None, ttm('ni', i - 4) if i >= 7 else None)
            n = pts.get(day(e[i]) + 40)
            if o and n: pts[day(e[i]) + 40] = [b if b is not None else a for a, b in zip(o, n)]
    return [[d] + v for d, v in sorted(pts.items())]
Rn = {r[0]: r for r in P['R']}; T = {}; bad = []
for t in px['T']:
    o = {}; q = quarters(t); pr = price(t)
    if q and pr:
        pe, site = None, ((P['F'].get(t) or {}).get('P/E') or [None])[0]; last = pr[max(pr)]
        if q[-1][5] and q[-1][5] > 0: pe = last / q[-1][5]
        if nz(site) and site > 0 and (pe is None or not .7 < pe / site < 1.43) or (pe and not nz(site) and pe < 2):
            bad.append((t, pe and round(pe, 1), site))
            for x in q: x[5] = None
        o['q'] = q
    h = qh.get(t) or {}
    f = sorted([mend(k), v] for k, v in zip(h.get('k') or [], h.get('fpe') or []) if nz(v) and 0 < v < 400)
    if f: o['f'] = f
    u = [[day(x[0]), x[1]] for x in (nx['TH'].get(t) or []) if nz(x[1])]
    now = (P['AN'].get(t) or [None])[0]   # today = the average target shown everywhere else on the site
    if nz(now) and now > 0: kd = max(x for x in cd if x <= day(P['asof'])); u = [x for x in (u or []) if x[0] < kd - 20] + [[kd, round(now, 2)]]
    if u: o['u'] = u
    b = [[day(x[1]), x[4], x[5]] for x in (((Rn.get(t) or [None] * 9)[7] or [None] * 12)[11] or []) if x[1] and x[4] in (0, 1)]
    if b: o['b'] = sorted(b)
    if o: T[t] = o
# nightly values
S = old['S']; 
import re
RULES = [['^(jpm|j ?p ?morgan)', 'jpm'], ['^(rbc|royal bank of canada)', 'rbc'], ['baird', 'baird'], ['cowen|^td( |$)', 'cowen'], ['bernstein', 'bernstein'], ['^key(corp|banc)', 'key'], ['^(bank of america|bofa|merrill)', 'bofa'], ['^(bmo|bank of montreal)', 'bmo'], ['redburn', 'redburn'], ['^(bnp|exane)', 'bnp'], ['evercore', 'evercore'], ['^scotia', 'scotia'], ['^(cibc|canadian imperial)', 'cibc'], ['^b ?riley', 'briley'], ['davidson', 'davidson'], ['^h ?c wainwright', 'wainwright'], ['^citi( |$|group)', 'citi'], ['^citizens', 'citizens'], ['^(kbw|keefe)', 'kbw'], ['^monness', 'monness'], ['^macquarie', 'macquarie'], ['^moffett', 'moffett'], ['^freedom', 'freedom'], ['^loop', 'loop'], ['^roth( |$)', 'roth'], ['^susquehanna', 'susquehanna'], ['^national bank', 'nbf'], ['^yorkville', 'yorkville'], ['^clear st', 'clear street'], ['^stifel', 'stifel'], ['^dz', 'dz']]   # the same as TWRATS in site/app25.js
DROP = set('group|securities|security|financial|capital|markets|company|co|llc|inc|corp|research|partners|ag|holdings|and|ltd|plc|services|investment|bank|associates|lp|sa'.split('|'))
def firm(f):
    s = re.sub(r'^the ', '', re.sub(r'[^a-z0-9]+', ' ', re.sub(r"[.'\\\\]", '', re.sub(r'not rated$', '', str(f or '').lower()))).strip())
    for a, b in RULES:
        if re.search(a, s): return b
    return ' '.join([x for x in s.split(' ') if x not in DROP][:2]) or s
def grp(r): r = str(r or ''); return 'Buy' if re.search(r'outperform|overweight|buy|positive|accumulate|^add', r, re.I) else 'Sell' if re.search(r'sell|underperform|underweight|reduce|negative|cautious', r, re.I) else 'Hold' if r and not re.search('not rated', r, re.I) else ''
def rated(Pb, t):  # share of the analyst ratings that say Buy: the newest of every firm in the last 12 months
    h = ((Pb.get('NX') or {}).get('TH') or nx.get('TH') or {}).get(t) or []; an = Pb['AN'].get(t) or []; A = [(r[5], firm(r[0]), grp(r[2])) for r in (an[10] if len(an) > 10 else None) or [] if r[5]]
    if h and len(h[-1]) > 3: A += [(r[0], firm(r[1]), grp(r[3])) for r in h[-1][3] or [] if r[0]]
    K = {}
    for d, k, g in sorted(A, key=lambda x: x[0], reverse=True):
        if day(Pb['asof']) - day(d) <= 366 and not K.get(k): K[k] = g
    L = [g for g in K.values() if g]; return round(L.count('Buy') / len(L), 3) if L else None
for a in S['T'].values():  # the old yes/no values are another number: never mix them
    for i, v in enumerate(a):
        if v and S['d'][i] < 20816: v[4] = None
def snap(Pb, d):
    if d in S['d']: return
    S['d'].append(d); n = len(S['d'])
    for r in Pb['R']:
        t = r[0]; F = Pb['F'].get(t) or {}; x = ((r[7] or [None] * 15)[14:15] or [None])[0] or {}; g = str(x.get('gd') or ''); an = (Pb['AN'].get(t) or [None] * 8)
        fp = (Pb.get('FP2') or {}).get(t); v = [r1(fp[0], 1) if fp and nz(fp[0]) else None, (F.get('PEG Ratio') or [None])[0], x.get('s'), (1 if 'above' in g.lower() or 'raise' in g.lower() else 0) if g else None, rated(Pb, t)]
        if not nz(v[1]): v[1] = None
        a = S['T'].setdefault(t, []); a += [None] * (n - 1 - len(a)); a.append(v)
    for a in S['T'].values(): a += [None] * (n - len(a))
if '--backfill' in sys.argv:
    seen = {}
    for l in subprocess.run(['git', '-C', R, 'log', '--format=%H %cs', '--', 'pub.json.gz'], capture_output=True, text=True).stdout.split('\n'):
        if l: h, d = l.split(); seen.setdefault(d, h)
    for d, h in sorted(seen.items()):
        Pb = pub(subprocess.run(['git', '-C', R, 'show', h + ':pub.json.gz'], capture_output=True).stdout); k = day(Pb['asof']) if Pb.get('asof') else None
        k = max(x for x in cd if x <= k)
        if k in S['d']: i = S['d'].index(k); S['d'].pop(i); [a.pop(i) for a in S['T'].values()]
        snap(Pb, k)
k = max(x for x in cd if x <= day(P['asof'])); 
if k in S['d'] and S['d'][-1] == k: S['d'].pop(); [a.pop() for a in S['T'].values() if a]
snap(P, k)
drop = [i for i, d in enumerate(S['d']) if d < k - 45 and (d + 3) // 7 == (S['d'][min(i + 1, len(S['d']) - 1)] + 3) // 7 and i < len(S['d']) - 1]
for i in reversed(drop): S['d'].pop(i); [a.pop(i) for a in S['T'].values()]
# the S&P 500 with the same formulas
grid = [d for d in cw if d < cd[0]] + cd; MEM = {t: v[2] for t, v in nx['IX']['T'].items() if v[3] & 1 and t in T and t in px['T']}
W = {}; 
for t, m in MEM.items():
    p = price(t); l = p[max(p)] if p else None
    if l: ks = sorted(p); W[t] = (m / l, p, ks)
def at(rows, d, age=520):
    i = bisect.bisect_right([x[0] for x in rows], d) - 1
    return rows[i] if i >= 0 and d - rows[i][0] <= age else None
QF = {t: {i: [r for r in T[t]['q'] if r[i] is not None] for i in (1, 2, 3, 4)} for t in W if 'q' in T[t]}
clip = lambda v, a, b: None if v is None else max(a, min(b, v))
def lin(rows, d):
    i = bisect.bisect_right([x[0] for x in rows], d) - 1
    if i < 0: return None
    if i == len(rows) - 1: return rows[i][1] if d - rows[i][0] < 60 else None
    a, b = rows[i], rows[i + 1]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0])
ADJ = (sh.get('adj') or {}).get('T') or {}; ADT = day(sh['adj']['to']) if sh.get('adj') else 0; SC = sh['T']; sd = [day(x) for x in sh['d']]
B = {k: [] for k in ('gm', 'nm', 'rg', 'ng', 'be', 'br', 'bb', 'up', 'ws', 'm', 'g', 'p', 'b', 'e', 'fpe2', 'peg', 'sig', 'gd', 'buy')}
for d in grid:
    A = {k: [0, 0] for k in B}
    for t, (n, p, ks) in W.items():
        i = bisect.bisect_right(ks, d) - 1
        if i < 0: continue
        w = n * p[ks[i]]; o = T[t]
        def ad(k, v):
            if v is not None: A[k][0] += w * v; A[k][1] += w
        if 'q' in o:
            for k, z, lo, hi in (('gm', 1, -999, 100), ('nm', 2, -100, 100), ('rg', 3, -100, 200), ('ng', 4, -100, 200)):
                x = at(QF[t][z], d); ad(k, clip(x[z], lo, hi) if x else None)
        b = at(o['b'], d, 130) if 'b' in o else None
        if b: ad('be', b[1] * 100); ad('br', None if b[2] is None else b[2] * 100); ad('bb', 100 if b[1] and b[2] else 0)
        if 'u' in o:
            u = lin(o['u'], d)
            if u: ad('up', (u / p[ks[i]] - 1) * 100)
        if t in SC and d >= sd[0]:
            j = bisect.bisect_right(sd, d) - 1; v = SC[t][j] if j < len(SC[t]) else None
            if v and not (t in EF and sh['d'][j] < EFD):  # older fund scores used another method
                a = ADJ.get(t, [0, 0]) if sd[j] < ADT else [0, 0]
                for k, x in zip(('ws', 'm', 'e', 'g', 'p', 'b'), [clip(v[0] + a[0], 1, 10)] + v[1:5] + [clip(v[5] + a[1], 0, 100)] if all(nz(x) for x in v) else []): ad(k, x)
        if S['d'] and d >= S['d'][0] and t in S['T']:
            v = S['T'][t][bisect.bisect_right(S['d'], d) - 1]
            if v:
                for k, x, z in (('sig', v[2], 1), ('gd', v[3], 100), ('buy', v[4], 100)): ad(k, None if x is None else x * z)
                if v[0] and 0 < v[0] < 400: A['fpe2'][0] += w / v[0]; A['fpe2'][1] += w
                if v[1] and 0 < v[1] < 20: ad('peg', v[1])
    tot = sum(n * p[ks[bisect.bisect_right(ks, d) - 1]] for n, p, ks in W.values() if ks[0] <= d)
    for k in B:
        s, w = A[k]; B[k].append(None if not w or w < tot * .5 else round(w / s, 2) if k == 'fpe2' else round(s / w, 2))
B = {k: v for k, v in B.items() if any(x is not None for x in v)}
out = {'read': P['asof'], 'n': len(W), 'T': T, 'S': S, 'B': {'d': grid, 'v': B}}
json.dump(out, open(R + 'ph.json', 'w'), separators=(',', ':'))
print('ph:', len(T), 'stocks,', len(W), 'S&P members, snapshots', [(E0 + datetime.timedelta(x)).isoformat() for x in S['d']][-3:], 'size', os.path.getsize(R + 'ph.json') // 1024, 'KB; P/E history left out for', len(bad))
if '-v' in sys.argv: print(bad[:60]); print({k: (v[-1], v[-252], v[60]) for k, v in B.items()})
