"""Exact price history and returns (Zev, December 25th, 2026: "Add and fix the returns"). One place that calculates every return on the site AND on the report.
What was wrong: wish-list returns ended two sessions early, holdings' returns started one session early, and November 23rd and 24th were missing from the price history
of about 115 stocks (bp.py fills a missing day with the day before, so nothing looked broken).

  python3 rets.py pre  <repo>   run.sh, right after bp.py: repairs the last ~45 sessions of prices from Yahoo's exact closes (data/closes_raw.json, made by pullCL in
                                kit/nx.js), then writes the right returns into data/analytics.json, wish.json and wishx.json (so the score, pages and BENCH use them)
                                and data/rets.json (the report's 'rets' dataset; upload it, see nx.js step 0g).
  python3 rets.py post <repo>   run.sh, after cents.py: writes the same numbers into pub.json.gz (1 decimal) as the last word.

Rules (price only, official closes): 1M / 3M / 6M = 21 / 63 / 126 sessions back; YTD = from the last close of last year; 1Y = from the last close on or before the same
date one year ago. A stock without that much history is blank. beta_qqq, corr, vol, beta_spy = last 126 daily returns. qqq.json holds the Nasdaq 100 fund (QQQ)."""
import json, gzip, os, sys, datetime, math, bisect
MODE, R = sys.argv[1], sys.argv[2]; D = '/home/claude/tw2/data/'; E0 = datetime.date(1970, 1, 1)
J = lambda f: json.load(open(f)); W = lambda f, o: json.dump(o, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
iso = lambda d: (E0 + datetime.timedelta(days=d)).isoformat(); dnum = lambda d: (d - E0).days
KEYS = ['r1m', 'r3m', 'r6m', 'rytd', 'r1y']; PX = os.path.join(R, 'px.json'); QF = os.path.join(R, 'qqq.json')

def cents(a):
    if a[0] > -2: f = 10 ** (a[0] + 2); a[2] = [round(d * f) for d in a[2]]; a[4] = [round(d * f) for d in a[4]]; a[0] = -2
def closes(px, t):
    a = px['T'][t]; u = 10 ** a[0]; s = 0; o = []
    for d in a[4]: s += d; o.append(round(s * u, 6))
    return dict(zip(px['cd'][len(px['cd']) - len(o):], o))
def pack(a, v):
    u = 10 ** a[0]; q = [round(x / u) for x in v]; a[4] = [q[0]] + [y - z for z, y in zip(q, q[1:])]

def repair(px, raw):
    """raw = {t: [[day, close], ...]} (Yahoo). Replaces every close that differs; a split since the last run rescales the older prices."""
    n = 0; tk = set(); sp = []
    for t, L in raw.items():
        if t not in px['T'] or len(L) < 5: continue
        a = px['T'][t]; cents(a); old = closes(px, t); y = {int(d): c for d, c in L if c and c > 0}; v = dict(old); first = min(y)
        both = [d for d in y if d in old][:-1]
        if len(both) >= 10:
            q = sorted(y[d] / old[d] for d in both[:len(both) // 2 + 1]); m = q[len(q) // 2]
            if abs(m - 1) > .15 and abs(q[len(q) // 4] / q[3 * len(q) // 4] - 1) < .03:
                sp.append((t, round(m, 4)))
                for d in v:
                    if d < first: v[d] *= m
                a[2] = [round(x * m) for x in a[2]]
        for d in v:
            if d in y and abs(y[d] - v[d]) > .004: v[d] = y[d]; n += 1; tk.add(t)
        pack(a, [v[d] for d in sorted(v)])
    print(f'closes: {n} repaired in {len(tk)} stocks; splits {sp}')
    return px

def returns(c):
    """c = {day: close}, whole sessions only."""
    ds = sorted(c); v = [c[d] for d in ds]; n = len(v) - 1; L = E0 + datetime.timedelta(days=ds[-1])
    def back(k): return (v[-1] / v[n - k] - 1) * 100 if n >= k else None
    def since(day):
        i = bisect.bisect_right(ds, dnum(day)) - 1
        return (v[-1] / v[i] - 1) * 100 if i >= 0 and dnum(day) - ds[i] <= 7 else None
    yr = datetime.date(L.year - 1, 12, 31); ago = datetime.date(L.year - 1, L.month, min(L.day, 28) if L.month == 2 else L.day)
    return dict(zip(KEYS, [None if x is None else round(x, 6) for x in (back(21), back(63), back(126), since(yr), since(ago))]))

def risk(c, b, n=126):
    ds = [d for d in sorted(c) if d in b]; ds = ds[-(n + 1):]
    if len(ds) < 60: return None
    x = [c[q] / c[p] - 1 for p, q in zip(ds, ds[1:])]; y = [b[q] / b[p] - 1 for p, q in zip(ds, ds[1:])]; k = len(x); mx, my = sum(x) / k, sum(y) / k
    xy = sum((i - mx) * (j - my) for i, j in zip(x, y)); xx = sum((i - mx) ** 2 for i in x); yy = sum((j - my) ** 2 for j in y)
    return round(xy / yy, 2), round(xy / math.sqrt(xx * yy), 2) if xx else None, round(math.sqrt(xx / (k - 1) * 252) * 100)

def nasdaq(px, raw):
    """QQQ closes: qqq.json plus tonight's pull. If the pull is missing, a day is estimated from TQQQ (a third of its move) and replaced at the next pull."""
    Q = {int(d): c for d, c in J(QF)['c']} if os.path.exists(QF) else {}
    for d, c in raw or []:
        if c: Q[int(d)] = round(c, 2)
    est = []; tq = closes(px, 'TQQQ') if 'TQQQ' in px['T'] else {}
    for p, d in zip(px['cd'], px['cd'][1:]):
        if d not in Q and p in Q and p in tq and d in tq: Q[d] = round(Q[p] * (1 + (tq[d] / tq[p] - 1) / 3), 2); est.append(iso(d))
    # qw.json = older weekly closes for the 3 and 5-year rows (Relative Strength); days leaving the daily window move there
    wf = os.path.join(R, 'qw.json')
    if os.path.exists(wf):
        o = dict(J(wf)['c']); n = len(o); o.update({d: Q[d] for d in px['cw'] if d not in o and d in Q}); keep = [[d, o[d]] for d in sorted(o)]
        if len(o) != n: W(wf, {'c': keep})
    Q = {d: c for d, c in Q.items() if d >= px['cd'][0] and d <= px['cd'][-1]}
    if px['cd'][-1] not in Q: raise SystemExit('rets: no Nasdaq 100 close for ' + iso(px['cd'][-1]))
    if est: print('rets: Nasdaq 100 estimated for', est)
    W(QF, {'c': [[d, Q[d]] for d in sorted(Q) if iso(d) not in est]}); return Q

def build(px, Q):
    S = closes(px, 'SPY'); bench = {'SPY': returns(S), 'QQQ': returns(Q)}; out = {}
    for t in px['T']:
        c = closes(px, t); r = returns(c); o = dict(r)
        for k in KEYS: o[k + '_vs_qqq'] = None if r[k] is None or bench['QQQ'][k] is None else round(r[k] - bench['QQQ'][k], 1)
        q, s = risk(c, Q), risk(c, S)
        if q and s: o.update(beta_qqq=q[0], corr_qqq=q[1], vol_ann=q[2], b6=q[0], beta_spy=s[0], corr_spy=s[1])
        out[t] = o
    flat = {}
    for t in px['T']:
        c = closes(px, t); ds = sorted(c)[-30:]
        for p, d in zip(ds, ds[1:]): flat[d] = flat.get(d, 0) + (c[p] == c[d])
    bad = [f'{iso(d)} ({n} stocks)' for d, n in flat.items() if n > 12]
    if bad: print('rets: WARNING, a missing day filled with the day before:', bad)
    return out, bench, iso(px['cd'][-1]), risk(Q, S)

def main():
    px = J(PX); raw = {}
    if MODE == 'pre' and os.path.exists(D + 'closes_raw.json'): r0 = J(D + 'closes_raw.json'); raw = {t: [[d, c] for d, c in zip(r0['d'], L) if c] for t, L in (r0.get('T') or {}).items()}
    if raw:
        repair(px, raw); W(PX, px)
        if os.path.exists(D + 'twpx.json'): W(D + 'twpx.json', px)
    elif MODE == 'pre': print('rets: no closes_raw.json, prices not repaired tonight')
    out, bench, asof, qs = build(px, nasdaq(px, raw.get('QQQ')))
    if MODE == 'pre':
        r2 = lambda o: {k: round(v, 2) if k in KEYS and v is not None else v for k, v in o.items()}
        out = {t: r2(o) for t, o in out.items()}; bench = {k: r2(v) for k, v in bench.items()}
        W(D + 'rets.json', [{'k': 'meta', 'as_of': asof, 'bench': bench, 'qqq_beta_spy': qs[0]}] + [dict(k='r', ticker=t, **o) for t, o in out.items()])
        f = D + 'analytics.json'
        if os.path.exists(f):
            A = J(f)
            for a in A:
                if a['ticker'] == '_meta': a.update(as_of=asof, bench=bench, qqq_beta_spy=qs[0])
                elif a['ticker'] in out: a.update(out[a['ticker']])
            W(f, A)
        f = D + 'wish.json'
        if os.path.exists(f):
            A = J(f)
            for a in A if isinstance(A, list) else A['rows']:
                if a.get('t') in out: a.update({k: out[a['t']][k] for k in ('r1m', 'r3m', 'r1y')})
            W(f, A)
        f = D + 'wishx.json'
        if os.path.exists(f):
            A = J(f)
            for a in A:
                if a.get('k') == 'an' and a.get('ticker') in out: a.update(out[a['ticker']], as_of=asof)
                if a.get('k') == 'anmeta': a.update(as_of=asof, bench=bench)
            W(f, A)
    else:
        P = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(P).read()); r1 = lambda v, d=1: None if v is None else round(v, d); ch = 0
        for r in pub['R']:
            o = out.get(r[0])
            if not o: continue
            n = [r1(o[k]) for k in KEYS] + [r1(o['r1y_vs_qqq'])]; ch += n != r[6]; r[6] = n
            x = pub['X'].setdefault(r[0], {}); b = x.get('rs') or [None] * 5
            x['rs'] = [n[:5], [r1(o[k + '_vs_qqq']) for k in KEYS], o.get('beta_qqq', b[2]), o.get('corr_qqq', b[3]), o.get('vol_ann', b[4])]
        pub['BENCH'] = {k: {i: r1(j, 2) for i, j in v.items()} for k, v in bench.items()}; pub['PX']['cd'], pub['PX']['cw'], pub['PX']['T'] = px['cd'], px['cw'], px['T']
        open(P, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0)); print('pub:', ch, 'of', len(pub['R']), 'stocks changed')
    print('rets', MODE, asof, 'NVDA', out.get('NVDA', {}).get('r1m'), 'QQQ', bench['QQQ'])
if __name__ == '__main__': main()
