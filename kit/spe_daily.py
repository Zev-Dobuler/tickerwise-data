"""S&P 500 forward P/E, every trading day (Zev, December 26th, 2026: "I would like this updated on a daily basis").
FactSet publishes its forward 12-month P/E once a week (Earnings Insight). Between reports, today's value =
FactSet's P/E x (latest S&P 500 close / S&P 500 close on FactSet's date): the same forward earnings, today's price.
nx.json SPE keeps FactSet's own numbers as fv / fd (anchor) and gets v / d = today's value and its date.
A new weekly FactSet read (spe_raw.json -> nx.py replaces SPE) resets the anchor. No new pull: closes come from
dow_raw.json (tonight's pullDOW) and the repo's dow.json. Usage: python3 kit/spe_daily.py [repoDir]"""
import json, os, sys, datetime
R = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = '/home/claude/tw2/data/'
P = D + 'nx.json' if os.path.exists(D + 'nx.json') else os.path.join(R, 'nx.json')
N = json.load(open(P)); S = N.get('SPE') or {}
if not S.get('v') or not S.get('d'): print('spe: no FactSet value, unchanged'); sys.exit(0)
if 'fv' not in S:  # a fresh FactSet read (nx.py replaces SPE whole) resets the anchor
    S['fv'], S['fd'], S['fsrc'] = S['v'], S['d'], S.get('src', 'FactSet Earnings Insight')
day = lambda iso: (datetime.date.fromisoformat(iso) - datetime.date(1970, 1, 1)).days
iso = lambda n: (datetime.date(1970, 1, 1) + datetime.timedelta(n)).isoformat()
C = {}
try:  # decode the repo's dow.json SPX series (closes rebuilt backward from 'last' using the basis-point moves)
    AL = ''.join(c for c in map(chr, range(33, 127)) if c not in '~|"\\,`\'<>&'); B = len(AL); OFF = B * B // 2
    v = json.load(open(os.path.join(R, 'dow.json')))['I']['SPX']
    days = [v['d0']]
    for ch in v['g']: days.append(days[-1] + AL.index(ch))
    moves = [AL.index(v['r'][i]) * B + AL.index(v['r'][i + 1]) - OFF for i in range(0, len(v['r']), 2)]
    c = v['last']; C[days[-1]] = c
    for k in range(len(moves) - 1, max(-1, len(moves) - 400), -1):
        c = c / (1 + moves[k] / 1e4); C[days[k]] = c
except Exception as e: print('spe: dow.json not read', e)
try:  # tonight's exact closes win
    for d_, c_, o_ in json.load(open(D + 'dow_raw.json')).get('SPX') or []:
        if c_: C[d_] = c_
except Exception: pass
f = day(S['fd'])
base = C.get(f) or next((C[k] for k in sorted(C, reverse=True) if k <= f), None)
if not C or not base: print('spe: no S&P 500 closes, FactSet value kept'); sys.exit(0)
last = max(C)
if last <= f: S['v'], S['d'] = S['fv'], S['fd']
else: S['v'], S['d'] = round(S['fv'] * C[last] / base, 1), iso(last)
S['src'] = 'S&P 500 close on ' + S['d'] + ' / FactSet forward 12-month earnings (' + S['fsrc'] + ')' if S['d'] != S['fd'] else S['fsrc']
N['SPE'] = S; json.dump(N, open(P, 'w'), separators=(',', ':'))
print('spe:', S['v'], 'on', S['d'], '| FactSet', S['fv'], 'on', S['fd'], '| S&P', round(base, 2), '->', round(C[last], 2))
