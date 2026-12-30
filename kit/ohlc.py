"""Full chart data for one stock (candles, 5 days). In a Yahoo tab run the pull in kit/ohlc.js, save its text as data/ohlc_raw.json, then: python3 kit/ohlc.py RAW REPO
ohlc/<T>.json = {d: last day, prev: close before the last session, p5: close before the 5-day window, D: [[day step, o, h, l, c, vol k]...] cents, B: [[minute, o,h,l,c,vol k]] 5-minute with pre/after market, C: [[day index, minute, o,h,l,c,vol k]] 15-minute}"""
import json, sys, os
def build(t, D, x, repo):
    acc = lambda R: [[s := r[0] if not i else s + r[0]] + r[1:] for i, r in enumerate(R)] if 0 else None
    def ab(R):
        s = 0; o = []
        for r in R: s += r[0]; o.append([s] + r[1:])
        return o
    off = x['off']; loc = lambda s: ((s + off) // 86400, ((s + off) % 86400) // 60)
    b = ab(x['b']); last = loc(b[0][0])[0] if b else None
    B = [] if not b else [[loc(r[0])[1]] + r[1:] for r in b if loc(r[0])[0] == last and None not in r and '' not in r and (r[0] - b[0][0]) % 300 == 0]
    c = [r for r in ab(x['c']) if '' not in r]; days = sorted({loc(r[0])[0] for r in c}); C = [[days.index(loc(r[0])[0]), loc(r[0])[1]] + r[1:] for r in c if 570 <= loc(r[0])[1] < 960]
    d0 = sum(r[0] for r in D)
    if last is not None and last != d0: B = []   # pulled before the next session closed (pre-market stub): hide 1D rather than show a few dots
    os.makedirs(repo + '/ohlc', exist_ok=True)
    json.dump({'d': d0, 'prev': x['pb'], 'p5': x['pc'], 'days': days, 'D': D, 'B': B, 'C': C}, open(f'{repo}/ohlc/{t}.json', 'w'), separators=(',', ':'))
if __name__ == '__main__':
    R = json.load(open(sys.argv[1])); bad = []
    for t, z in R.items():
        try:
            if not z['D']: raise ValueError('no daily prices')
            build(t, z['D'], z['x'], sys.argv[2])
        except Exception as e: bad.append(f'{t}: {e}')
    print('ohlc:', len(R) - len(bad), 'stocks written;', len(bad), 'skipped', bad[:10])
