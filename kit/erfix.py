"""Earnings reports with a wrong date or listed twice (Zev, December 30th, 2026: "fix the 11 report dates", then 19 more the same day).
TipRanks' earnings history sometimes repeats another quarter's date, gives the last day of the quarter as the report date,
lists one report twice, or misses the newest one.
The right dates, each checked against the company's own press release, live in kit/erfix.json:
  date: [ticker, quarter, EPS, right date, "pre" (reported before the market opened) or "post"]
  drop: [ticker, quarter, EPS]                       the copy with the official (GAAP) profit
  add:  [ticker, quarter, date, EPS, estimate, revenue $M, estimate $M, "pre"/"post"]   the 8th report the copy had pushed out
  python3 erfix.py pre <repo>   run.sh, first step: data/erscore.json and data/wishx.json (k 't' rows: q8, mv8, l4, l8)
  python3 erfix.py pub <repo>   the same on pub.json.gz (between runs, or by hand)
Price reactions are worked out again from px.json. Both modes print "erfix CHECK" for any other stock with two reports on one date. Safe to repeat."""
import json, gzip, os, sys, datetime, re
MODE, R = sys.argv[1], sys.argv[2]; D = os.environ.get('TW_DATA', '/home/claude/tw2/data/'); J = lambda p: json.load(open(p))
FX = J(os.path.join(R, 'kit/erfix.json')); D0 = datetime.date(1970, 1, 1); PX = J(os.path.join(R, 'px.json')); num = lambda d: (datetime.date.fromisoformat(d) - D0).days
def ser(t):
    a = PX['T'].get(t)
    if not a: return [], []
    s = 0; K = PX['cd'][len(PX['cd']) - a[3]:]; V = []
    for x in a[4]: s += x; V.append(s * 10 ** a[0])
    return K, V
def react(t, d, when):
    """[7 trading days before, the day the market could react, 30 calendar days after], all from the close before the report"""
    K, V = ser(t); k = num(d); i = next((j for j, z in enumerate(K) if (z >= k if when == 'pre' else z > k)), None)
    if not i: return [None] * 3
    p = lambda a, b: round((b / a - 1) * 100, 1); e = [j for j, z in enumerate(K) if z <= K[i - 1] + 30]
    return [p(V[i - 8], V[i - 1]) if i >= 8 else None, p(V[i - 1], V[i]), p(V[i - 1], V[e[-1]]) if K[-1] >= K[i - 1] + 30 else None]
T = {x[0] for k in ('date', 'drop', 'add') for x in FX[k]}
def core(t, H, M):
    """H = reports {q, d, e, ee, ra, re (USD millions)}; M = reactions [date, 7 days, day, 30 days]. Returns both, newest report first / oldest reaction first."""
    same = lambda h, q, e: h['q'] == q and h['e'] is not None and abs(h['e'] - e) < .006; bad = set()
    for x in FX['drop']:
        if x[0] == t: H = [h for h in H if not same(h, x[1], x[2])]
    for x in FX['date']:
        if x[0] == t:
            for h in H:
                if same(h, x[1], x[2]) and h['d'] != x[3]: h.update(d=x[3], mv=react(t, x[3], x[4])[1])
    for x in FX['add']:
        if x[0] == t and not any(h['q'] == x[1] for h in H): H.append(dict(q=x[1], d=x[2], e=x[3], ee=x[4], ra=x[5], re=x[6], mv=react(t, x[2], x[7])[1], new=1))
    H = sorted(H, key=lambda h: h['d'], reverse=True)[:8]; W = {x[3]: x[4] for x in FX['date'] if x[0] == t} | {x[2]: x[7] for x in FX['add'] if x[0] == t}
    if M: old = {m[0]: m for m in M if m[0] not in W}; M = [([h['d']] + react(t, h['d'], W[h['d']])) if h['d'] in W else old[h['d']] for h in reversed(H) if h['d'] in W or h['d'] in old]
    return H, M
def won(h, tie): return None if h['e'] is None or h['ee'] is None else h['e'] > h['ee'] or (h['e'] == h['ee'] and tie)
def ties(H, l8):
    """The estimates are rounded, so 0.08 against 0.08 can be a small beat or a small miss. Use the answer that gives the old beat rate."""
    return next((t for t in (True, False) if l8 is not None and abs((pc([won(h, t) for h in H[:8]]) or 0) - l8) <= 1), True)
def pc(v): v = [x for x in v if x is not None]; return int(sum(v) / len(v) * 100 + .5) if len(v) > 1 else None
def rates(old, H, get):
    """New values only for what the changed list of reports really changes. get(name) = the old value"""
    key = lambda L, n: sorted((h['e'] or 0, h['ra'] or 0) for h in L[:n]); t = ties(old, get('l8')); E = [won(h, t) for h in H]
    S = [h['ra'] >= h['re'] if h['ra'] is not None and h['re'] else None for h in H]; o = {}
    if key(old, 4) != key(H, 4): o.update(l4=pc(E[:4]), rl4=pc(S[:4]))
    if key(old, 8) != key(H, 8): o.update(l8=pc(E), rl8=pc(S), cb=pc(E + S), r8=pc(S), bp=pc([a and b for a, b in zip(E, S) if a is not None and b is not None]))
    h = H[0]
    if h.get('new'):
        e, v = E[0], S[0]; n = next((k for k, z in enumerate(E) if not z), len(E))
        o.update(last='Beat' if e else 'Miss', streak=n, div='Beat Both' if e and v else 'EPS Beat / Rev Miss' if e else 'Rev Beat / EPS Miss' if v else 'Missed Both')
    return o
def dup(rows):
    o = [t for t, ds in rows if t not in T and len(set(ds)) < len(ds)]
    if o: print('erfix CHECK: two reports on one date, look them up and add them to kit/erfix.json:', o)
if MODE == 'pre':
    n = []; seen = []
    for f in ('erscore', 'wishx'):
        p = D + f + '.json'
        if not os.path.exists(p): continue
        d = J(p)
        for r in d:
            if r.get('k') != 't' or not r.get('q8'): continue
            t = r['ticker']; seen.append((t, [q['d'] for q in r['q8'] if q.get('d')]))
            if t not in T: continue
            mm = lambda v: None if v is None else v / 1e6; keep = {(q.get('fp'), q.get('fy'), q.get('eps')): q for q in r['q8']}
            H = [dict(q=f"Q{q.get('fp')} {q.get('fy')}", d=q['d'], e=q.get('eps'), ee=q.get('est'), ra=mm(q.get('rev')), re=mm(q.get('rest')), mv=None, o=q) for q in r['q8'] if q.get('d')]
            mq = {q['d']: q for q in ((r.get('mv8') or {}).get('q') or []) if q and q.get('d')}
            old = [dict(h) for h in sorted(H, key=lambda h: h['d'], reverse=True)]; H, M = core(t, H, [[q['d'], q.get('m7'), q.get('m'), q.get('m30')] for q in mq.values()])
            new = []
            for h in reversed(H):
                a, b = re.match(r'Q(\d) (\d+)', h['q']).groups(); o = h.get('o') or {'eps': h['e'], 'est': h['ee'], 'rev': h['ra'] and h['ra'] * 1e6, 'rest': h['re'] and h['re'] * 1e6}
                num_ = lambda v, like: type(like)(v) if like is not None else int(v)
                l = next((q for q in r['q8'] if q.get('fp') is not None), {}); new.append({**o, 'fp': num_(a, l.get('fp')), 'fy': num_(b, l.get('fy')), 'd': h['d']})
            r['q8'] = new
            if mq: r['mv8']['q'] = [{**mq.get(m[0], {}), 'd': m[0], 'm7': m[1], 'm': m[2], 'm30': m[3]} for m in M]
            for k, v in rates(old, H, r.get).items():
                k = {'cb': 'comb', 'r8': 'rev8', 'bp': 'bothp'}.get(k, k)
                if k not in ('rl4', 'rl8') and (r.get(k) is not None or k in ('last', 'streak', 'div')): r[k] = v
            n.append(t)
        json.dump(d, open(p, 'w'), separators=(',', ':'), ensure_ascii=False)
    dup(seen); print('erfix pre:', sorted(set(n)))
else:
    P = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(P).read()); seen = []
    for r in pub['R']:
        e = r[7]
        if not (isinstance(e, list) and len(e) > 14 and e[11]): continue
        t = r[0]; seen.append((t, [h[1] for h in e[11] if h[1]]))
        if t not in T: continue
        before = json.dumps(e); x = e[14] if isinstance(e[14], dict) else {}
        old = [dict(q=h[0], d=h[1], e=h[2], ee=h[3], mv=h[7], ra=h[8], re=h[9]) for h in e[11] if h[1]]; H, M = core(t, [dict(h) for h in old], x.get('mv'))
        ge = lambda a, b: None if a is None or not b else int(a >= b); I = lambda v: None if v is None else int(round(v))
        was = {(h[0], h[2]): h[4:7] for h in e[11]}
        e[11] = [[h['q'], h['d'], h['e'], h['ee'], *(was.get((h['q'], h['e'])) or (ge(h['e'], h['ee']), ge(h['ra'], h['re']), I((h['ra'] / h['re'] - 1) * 100) if h['ra'] is not None and h['re'] else None)), I(h['mv']), h['ra'], h['re']] for h in H]
        l4, l8 = e[0], e[1]; IX = {'l4': 0, 'l8': 1, 'last': 2, 'streak': 3, 'div': 4, 'rl4': 12, 'rl8': 13}
        for k, v in rates(old, H, {'l4': l4, 'l8': l8}.get).items():
            if k in IX: e[IX[k]] = v
            elif k in x: x[k] = v
        if M: x['mv'] = M
        if 'le' in x: x['le'] = H[0]['e']
        if (l4, l8) != (e[0], e[1]) and isinstance(r[15], list):  # the Earnings part of the score, same formula as b1.py
            adj = {'Accelerating': 10, 'Decelerating': -10}.get(e[6], 0) + {'Improving': 8, 'Deteriorating': -8}.get(e[5], 0); c = lambda v: max(0, min(100, v))
            o = r[15][1]; r[15][1] = round(c(.5 * e[1] + .5 * e[0] + adj)); s = r[16]; r[16] = max(1, min(10, round(sum(r[15]) * .02)))
            print(f"  {t}: beat rate {l4}/{l8} -> {e[0]}/{e[1]}, Earnings part {o} -> {r[15][1]}, score {s} -> {r[16]}")
        print(' ', t, 'changed' if json.dumps(e) != before else 'already right', [(h[0], h[1], h[7]) for h in e[11][:6]])
    dup(seen); open(P, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
