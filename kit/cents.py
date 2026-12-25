"""Exact closes (Zev, December 25th, 2026). The nightly Yahoo price file rounds to 4 digits (NVDA $141.8 for $141.83). hi.json has the exact last price and the
intraday block has the exact previous close, so put both back into px.json and pub.json.gz. A price is only replaced when the difference is rounding (0.06%),
never when it is a different day's price. run.sh runs it before dow.py/ts.js. Usage: python3 cents.py <repo>"""
import json, gzip, os, sys
R = sys.argv[1]; J = lambda f: json.load(open(os.path.join(R, f)))
px = J('px.json'); H = J('hi.json')['H']; P = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(P).read()); n = m = 0; off = []
near = lambda a, b: abs(a - b) <= .0006 * abs(b) + .0051
for t, a in px['T'].items():
    if a[0] > -2: f = 10 ** (a[0] + 2); a[2] = [d * f for d in a[2]]; a[4] = [d * f for d in a[4]]; a[0] = -2
    u = 10 ** a[0]; q = []; s = 0
    for d in a[4]: s += d; q.append(s)
    x = (H.get(t) or [None])[0]; i = a[6] if len(a) > 6 else None; p = i[5] if i and i[0] == px['cd'][-1] else None
    if x and near(x, q[-1] * u): q[-1] = round(x / u); n += 1
    elif x: off.append(t)
    if p and len(q) > 1 and near(p, q[-2] * u): q[-2] = round(p / u); m += 1
    a[4] = [q[0]] + [y - z for z, y in zip(q, q[1:])]
assert set(pub['PX']['T']) == set(px['T']) and pub['PX']['cd'] == px['cd']
pub['PX']['T'] = px['T']; json.dump(px, open(os.path.join(R, 'px.json'), 'w'), separators=(',', ':'))
open(P, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
print(f'cents: {n} closes and {m} previous closes exact; left alone (other day or missing) {off}')
