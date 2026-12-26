"""Crashes & Recoveries, every night (Zev, December 26th, 2026: "I want to refresh daily").
Adds each new daily close to dd.json from prices the run has already read (px.json; the S&P 500 from mk2.json), so it needs no extra pull.
The full 12-year pull (pullDD in nx.js) stays weekly as a check, and must run after a stock split. Same rules as pullDD. Running it twice changes nothing.
  python3 ddup.py <repo>     run.sh, after rets.py post and mk2.py"""
import json, os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); R = sys.argv[1]; sys.argv = ['ddup', 'none', R]
import rets
E0 = datetime.date(1970, 1, 1); J = lambda f: json.load(open(os.path.join(R, f)))

def step(e, new):
    """e = [first day, [[peak day, drop % x 10, days to bottom, days to recovery]], [peak day, peak close, bottom day or 0, bottom close, last day read]]"""
    pd, pc, ld, lc, last = e[2]
    for d, c in new:
        if d <= last: continue
        if c >= pc:
            f = (1 - lc / pc) * 100 if ld else 0
            if f >= 4.95: e[1].append([pd, int(f * 10 + .5), ld - pd, d - pd])
            pd, pc, ld, lc = d, float(f'{c:.7g}'), 0, 0
        elif not ld or c < lc: ld, lc = d, float(f'{c:.7g}')
        last = d
    e[2] = [pd, pc, ld, lc, last]

def main():
    px, dd, bad, n = J('px.json'), J('dd.json'), [], 0
    for t, e in dd['T'].items():
        if t == '^GSPC' or t not in px['T']: continue
        c = rets.closes(px, t); pd, pc = e[2][0], e[2][1]
        if pd in c and abs(c[pd] / pc - 1) > .03: bad.append(t); continue   # a split: needs pullDD
        b = e[2][4]; step(e, sorted(c.items())); n += e[2][4] > b
    g = dd['T'].get('^GSPC'); L = json.dumps(J('mk2.json')); k = '"GSPC": {"name"'
    if g and k in L:
        o = json.JSONDecoder().raw_decode(L[L.index(k) + 8:])[0]['last']; day = (datetime.date.fromisoformat(o['d']) - E0).days
        spy = rets.closes(px, 'SPY'); w = [d for d in sorted(spy) if g[2][4] < d < day]   # nights that were missed: the S&P 500 fund's move, scaled to the index
        step(g, [(d, spy[d] * o['c'] / spy[day]) for d in w if day in spy] + [(day, o['c'])])
    last = max(e[2][4] for e in dd['T'].values()); dd['upd'] = (E0 + datetime.timedelta(days=last)).isoformat()
    json.dump(dd, open(os.path.join(R, 'dd.json'), 'w'), separators=(',', ':'))
    print('dd: through', dd['upd'], '|', n, 'stocks moved on |', 'S&P 500 through', (E0 + datetime.timedelta(days=g[2][4])).isoformat() if g else 'none', '| run pullDD for', bad)
if __name__ == '__main__': main()
