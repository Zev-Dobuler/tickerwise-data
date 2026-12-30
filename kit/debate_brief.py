"""Everything the nightly debate writer may use, as plain text. Usage: python3 kit/debate_brief.py > /tmp/brief.txt
AMD's fact sheet (debate_facts.py), NVIDIA's for comparison, the latest closes, the biggest one-day moves, and the debate now on the site.
Prints STATUS: SAME (nothing to do) when the site's debate already uses the newest close."""
import json, gzip, itertools, datetime, os, subprocess, tempfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
T = os.environ.get('DEBATE_T', 'AMD').upper()   # any stock since December 30th, 2026: DEBATE_T=MSFT python3 kit/debate_brief.py
def _peer(t):
    if os.environ.get('DEBATE_PEER'): return os.environ['DEBATE_PEER'].upper()
    if t == 'AMD': return 'NVDA'
    d = json.load(gzip.open(R + 'pub.json.gz')); G = {r[0]: (r[2], r[3]) for r in d['R']}; F = d['F']
    mc = lambda k: ((F.get(k) or {}).get('Market Cap') or [0])[0] or 0
    g = G.get(t, (None, None))   # same industry and group first, then same group, then same industry (December 30th, 2026: AAL was compared with NVIDIA)
    for ok in (lambda k: G[k] == g, lambda k: G[k][1] == g[1], lambda k: G[k][0] == g[0]):
        same = sorted([k for k in G if k != t and ok(k) and mc(k)], key=lambda k: -mc(k))
        if same: return same[0]
    return 'AMD' if t == 'NVDA' else 'NVDA'
PEER = _peer(T)
OLD = R + ('debate.json' if T == 'AMD' and not os.path.exists(R + 'debates/AMD.json') else f'debates/{T}.json')
def brief():
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(['python3', R + 'kit/debate_facts.py', td + '/f.json'], check=True, stdout=subprocess.DEVNULL); F = json.load(open(td + '/f.json'))
    P = json.load(gzip.open(R + 'pub.json.gz'))['PX']; x = P['T'][T]; u = 10 ** x[0]; c = [v * u for v in itertools.accumulate(x[4])]
    D = [datetime.date(1970, 1, 1) + datetime.timedelta(k) for k in P['cd'][-len(c):]]; mv = [(D[i], c[i], (c[i] / c[i - 1] - 1) * 100) for i in range(max(1, len(c) - 252), len(c))]
    old = json.load(open(OLD)) if os.path.exists(OLD) else {}
    L = [f"FACTS ON {T} (as of {F['asof']})", F['T'][T]['f'], '', 'LAST 15 CLOSES: ' + '; '.join(f'{d} ${p:.1f} ({m:+.1f}%)' for d, p, m in mv[-15:]),
         'BIGGEST ONE-DAY MOVES, PAST YEAR: ' + '; '.join(f'{d} {m:+.1f}% to ${p:.1f}' for d, p, m in sorted(mv, key=lambda z: -abs(z[2]))[:10]), '', f'FACTS ON {PEER}, FOR COMPARISON ONLY', F['T'][PEER]['f']]
    return F['asof'], '\n'.join(L), old, c[-1]
if __name__ == '__main__':
    a, b, old, p = brief()
    print('STATUS: ' + ('SAME' if old.get('asof') == a else 'NEW')); print(b)
    if old:
        print(f"\nTHE DEBATE NOW ON THE SITE (as of {old['asof']}, close ${old['close']}; change since then {(p / old['close'] - 1) * 100:+.1f}%). Don't reuse its sentences:")
        for k in ('duel', 'team'): print(k.upper() + ': ' + ' | '.join(t['w'] + ': ' + t['t'] for t in old[k]['turns']))
        print('QUESTIONS: ' + ' | '.join(q['q'] for q in old['qa']))
