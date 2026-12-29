"""Strategy Lab (Zev, December 25th, 2026): 23 rule-based strategies racing with $100,000 of paper money each, from the December 31st, 2026 close.
  python3 strat.py inputs <repo>   prints the line of JavaScript that kit/strat.js needs (famous-investor counts, stocks held, first day needed).
  python3 strat.py run <repo>      run.sh: applies /home/claude/tw2/data/strat_raw.json to <repo>/strat.json. Safe to rerun: a day is only ever added once.
strat.json = {v, start, asof, pool, N: {key: stocks that fit the rule}, d: [days], spx: [index value], T: {key: {e: [value], h: holdings, log, n: [closed trades, winners]}}, P: picks waiting, NM: names}
  e and spx start at 1. h = [[ticker, value share now, entry day, gain % since entry, side, reason], ...]; the rest is cash. log = [[day, bought, sold], ...].
How a trade works: picks are chosen from one close and bought at the NEXT close, so every pick is public before it is bought. .05% of every dollar traded is taken off.
Never edit or delete a past value, a loser or a rule: that history is the track record. Dividends are not counted, for the strategies or for the S&P 500."""
import json, os, sys, datetime, gzip
MODE, R = sys.argv[1], sys.argv[2].rstrip('/') + '/'; RAW = os.environ.get('STRAT_RAW', '/home/claude/tw2/data/strat_raw.json'); OUT = os.environ.get('STRAT_OUT', R + 'strat.json')
E0 = datetime.date(1970, 1, 1); START = os.environ.get('STRAT_START', '2026-12-31'); COST = .0005; MAXW = .2
WEEK = ['dip5', 'dip10', 'dip15', 'dip20', 'ls', 'brk', 'aft']; MONTH = ['mom', 'trend', 'fall', 'val', 'gro', 'qua', 'cash', 'ear', 'str', 'ins', 'sma', 'pol', 'ris', 'sho', 'dart']; KEYS = WEEK + MONTH + ['fear']
iso = lambda n: (E0 + datetime.timedelta(days=n)).isoformat(); dn = lambda s: (datetime.date.fromisoformat(s) - E0).days
J = json.load(open(OUT)) if os.path.exists(OUT) else {'v': 1, 'start': START, 'd': [], 'spx': [], 'T': {}, 'P': None}
S0 = dn(START)

def held():
    t = set()
    for x in J['T'].values():
        t |= {p[0] for p in x.get('h') or []}
    for L in ((J.get('P') or {}).get('K') or {}).values(): t |= {p[0] for p in L}
    return sorted(t - {'SPY'})

if MODE == 'inputs':
    d = json.load(gzip.open(R + 'pub.json.gz')); src = open(R + 'site/app12.js', encoding='utf-8').read(); inv = json.JSONDecoder().raw_decode(src[src.index('const D = ') + 10:])[0]['inv']; own = {}
    for m in inv:
        for t in {h[0].replace('.', '-') for h in m['H']}: own[t] = own.get(t, 0) + 1
    own = {t: n for t, n in own.items() if n >= 2}
    J1 = lambda o: json.dumps(o, separators=(',', ':'))
    print(f"window.INV={J1(own)};window.HELD={J1(held())};window.SINCE={J['d'][-1] if J['d'] else (J.get('P') or {}).get('d', 0)};'inputs ready'"); sys.exit()

if not os.path.exists(RAW): print('strat: no pull tonight, nothing changed'); sys.exit()
W = json.load(open(RAW)); PX = {t: dict(map(tuple, L)) for t, L in W['PX'].items()}; K = W['K']
if J['T'] and J.get('raw') == W['d']: print('strat: this day is already in'); sys.exit()
if J.get('raw') and W['d'] < J['raw']: print('strat: the pull is older than strat.json, skipped'); sys.exit()
good = W['fund'] >= .85 and W['pool'] >= 600
if not good: print(f"strat WARNING: thin pull (pool {W['pool']}, fundamentals {W['fund']}); values update, no new picks tonight")

def px(t, d):
    p = PX.get(t, {}); k = [x for x in p if d - 7 <= x <= d]; return p[max(k)] if k else None  # a day Yahoo left blank uses the close before it
def fg():
    try: m = json.load(gzip.open(R + 'pub.json.gz'))['MK']['fg']; return m['s'], m['t']
    except Exception: return None, None
FG, FGD = fg()
miss = set()
def grow(P, a, b):
    """positions: [ticker, dollars put in, growth since entry, side, entry day, reason]"""
    for p in P:
        x, y = px(p[0], a), px(p[0], b)
        if x and y: p[2] *= y / x
        else: miss.add(p[0])
worth = lambda p: p[1] * (p[2] if p[3] > 0 else max(0, 2 - p[2]))
def trade(A, want, d, mx=MAXW, cost=COST):
    """A = {cash, P}. Sells what left the list, buys what joined and evens everything out, at day d's close."""
    tot = A['c'] + sum(map(worth, A['P'])); want = [w for w in want if px(w[0], d)]; n = len(want); tgt = min(tot / n, tot * mx) if n else 0
    was = {(p[0], p[3]): p for p in A['P']}; new = {(w[0], w[2] if len(w) > 2 else 1): w for w in want}
    vol = sum(abs((tgt if k in new else 0) - (worth(was[k]) if k in was else 0)) for k in set(was) | set(new)); tot2 = tot - vol * cost; tgt = min(tot2 / n, tot2 * mx) if n else 0; done = []; P = []
    for k, p in was.items():
        if k not in new: done.append([k[0], round((worth(p) / p[1] - 1) * 100, 1)])
    for k, w in new.items():
        o = was.get(k)
        if o:  # keep the entry day and the growth so far, only the size changes
            g = o[2] if k[1] > 0 else max(1e-6, 2 - o[2]); P.append([k[0], tgt / g, o[2], k[1], o[4], w[1]])
        else: P.append([k[0], tgt, 1.0, k[1], d, w[1]])
    A['P'] = P; A['c'] = tot2 - sum(map(worth, P)); return [w[0] for k, w in new.items() if k not in was], done

def due(k, d, last):
    if d <= last: return False
    a, b = E0 + datetime.timedelta(days=d), E0 + datetime.timedelta(days=last)
    return a.isocalendar()[:2] != b.isocalendar()[:2] if k in WEEK else (a.year, a.month) != (b.year, b.month)

days = [d for d in W['days'] if d >= S0 and (not J['d'] or d > J['d'][-1])]; Q = J.get('P')
for d in days:
    if not J['d']:
        if d != S0: print('strat ERROR: the start day is missing from the pull'); sys.exit(1)
        if not Q or not Q.get('K'): print('strat ERROR: no picks were saved before the start day'); sys.exit(1)
        for k in KEYS:
            J['T'][k] = {'A': {'c': 1.0, 'P': []}, 'e': [], 'log': [], 'n': [0, 0], 'l': d}
    prev = J['d'][-1] if J['d'] else None
    for k, x in J['T'].items():
        if prev: grow(x['A']['P'], prev, d)
        if Q and Q.get('d') is not None and Q['d'] < d and k in Q['due']:
            b, s = trade(x['A'], Q['K'].get(k, []), d, 1 if k == 'fear' else MAXW, COST if prev else 0)
            if b or s: x['log'].append([d, b, s]); x['n'][0] += len(s); x['n'][1] += sum(1 for z in s if z[1] > 0)
            x['l'] = Q['d'] if prev else dn(START[:4] + '-12-31') + 1 if k in MONTH else d  # the start counts as January's round
        x['e'].append(round(x['A']['c'] + sum(map(worth, x['A']['P'])), 5))
    if Q and Q.get('d') is not None and Q['d'] < d: Q = None  # carried out
    if 'b0' not in J: J['b0'] = 1.0
    J['b0'] *= px('SPY', d) / px('SPY', prev) if prev else 1; J['d'].append(d); J['spx'].append(round(J['b0'], 5))

last = W['d']
if J['T']:
    if good:  # tonight's decisions, carried out at the next close
        dl = [k for k in WEEK + MONTH if due(k, last, J['T'][k]['l'])]
        if FG is not None and FGD == iso(last):
            inn = bool(J['T']['fear']['A']['P'])
            if not inn and FG < 20: K['fear'] = [['SPY', f'Market Temperature fell to {FG:.0f}°']]; dl.append('fear')
            if inn and FG > 60: K['fear'] = []; dl.append('fear')
        if Q: dl = sorted(set(dl) | set(Q['due'])); K = {**Q['K'], **K}
        if dl: Q = {'d': last, 'due': dl, 'K': {q: v for q, v in K.items() if q in dl}}
elif good and last < S0:
    K['fear'] = [['SPY', f'Market Temperature is at {FG:.0f}°']] if FG is not None and FG < 20 else []; Q = {'d': last, 'due': KEYS, 'K': K}
J['P'] = Q; J['raw'] = last; J['asof'] = iso(last); J['pool'] = W['pool']; J['fg'] = FG
if good: J['N'] = W['N']
for x in J['T'].values():
    tot = x['A']['c'] + sum(map(worth, x['A']['P'])); x['h'] = [[p[0], round(worth(p) / tot, 4), p[4], round(((p[2] if p[3] > 0 else max(0, 2 - p[2])) - 1) * 100, 1), p[3], p[5]] for p in x['A']['P']]
use = set(held()) | {t for x in J['T'].values() for L in x['log'] for t in L[1] + [z[0] for z in L[2]]}; nm = J.get('NM', {}); nm.update(W['NM']); J['NM'] = {t: n for t, n in nm.items() if t in use}
json.dump(J, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f"strat: {iso(last)}, {len(J['d'])} days in the race, {len(days)} added; next trades: {(Q or {}).get('due') if J['T'] else 'all, at the start'}" + (f'; WARNING no price for {sorted(miss)}' if miss else ''))
