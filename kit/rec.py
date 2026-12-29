"""Score Record (Zev, December 26th, 2026): does a high Tickerwise Score lead to better returns?
  python3 rec.py <repo>   run.sh, after rets.py post: reads scores_hist.json and px.json, updates <repo>/rec.json. Safe to rerun: a day is only ever added once.
The rule (Zev): a stock counts toward a score only on the days it has that score. A 9 that becomes an 8 stops counting as a 9 and starts counting as an 8.
The score is published after a close, so it earns from that close to the next one; never the day that already happened. Every stock in a group weighs the same, every day.
The OFFICIAL record starts at the December 31st, 2026 close and is shown as "as of January 1st, 2027". The days from November 20th, 2026 are the "early weeks", shown apart.
rec.json = {v, start, d: [day numbers, d[0] = first base close], spy: [% a day], r: {group: [% a day or null]}, n: {group: [stocks]}, gap: [closes whose score wasn't saved; the last saved one is used],
  now: {score: [tickers]}, st: [[ticker, score, first day, last day or null while it still has it, gain % while it had it], ...] scores 8 to 10 only}. d[i] carries the return from d[i-1] to d[i].
Never edit or delete a past day, good or bad: this history is the proof."""
import json, sys, os, datetime
R = sys.argv[1].rstrip('/') + '/'; E0 = datetime.date(1970, 1, 1); iso = lambda n: (E0 + datetime.timedelta(days=n)).isoformat(); FIRST, START = '2026-11-20', '2026-12-31'
H = json.load(open(R + 'scores_hist.json')); P = json.load(open(R + 'px.json')); cd = P['cd']; px = {}
FUND = set(((json.loads(__import__('gzip').open(R + 'pub.json.gz').read()).get('NX') or {}).get('EF') or {}).get('T') or {})  # funds are graded by their holdings (kit/etf.py), so they stay apart from companies (Zev, December 29th, 2026). Days saved before that keep them, as published
assert len(FUND) >= 20, 'rec ERROR: the list of funds is missing (kit/etf.py), nothing written'
for t in FUND: H['T'].pop(t, None)
for t in list(H['T']) + ['SPY']:
    a = P['T'].get(t)
    if not a: continue
    c = 0; o = px[t] = {}
    for d, x in zip(cd[len(cd) - a[3]:], a[4]): c += x; o[d] = c * 10 ** a[0]
ix = {d: i for i, d in enumerate(H['d'])}; days = [d for d in cd if iso(d) >= FIRST]
f = R + 'rec.json'; J = json.load(open(f)) if os.path.exists(f) else {'v': 1, 'start': START, 'd': [days[0]], 'spy': [None], 'r': {}, 'n': {}, 'gap': []}
G = [str(k) for k in range(10, 0, -1)] + ['hi', 'mid', 'lo', 'all']
for k in G: J['r'].setdefault(k, [None]); J['n'].setdefault(k, [0])
def at(day):
    """scores in force after this close: the snapshot of that day, or the last one before it"""
    o = {}
    for t, v in H['T'].items():
        for i in range(len(H['d']) - 1, -1, -1):
            if H['d'][i] <= iso(day) and i < len(v) and v[i] and v[i][0] is not None: o[t] = v[i][0]; break
            if H['d'][i] <= iso(day) and i < len(v) and v[i] is None: break
    return o
grp = lambda s: 'hi' if s >= 8 else 'mid' if s >= 5 else 'lo'
last = J['d'][-1]; new = [d for d in days if d > last]
if last not in days: sys.exit(f'rec ERROR: {iso(last)} is not in px.json any more; the record would have a hole. Nothing written')
for d in new:
    p = J['d'][-1]; S = at(p); B = {k: [] for k in G}; miss = 0
    if iso(p) not in ix: J['gap'].append(p)
    for t, s in S.items():
        a, b = px.get(t, {}).get(p), px.get(t, {}).get(d)
        if not a or not b: miss += 1; continue
        r = (b / a - 1) * 100
        for k in (str(s), grp(s), 'all'): B[k].append(r)
    if len(B['all']) < .9 * len(S) or not px['SPY'].get(p) or not px['SPY'].get(d): sys.exit(f'rec ERROR: prices missing for {miss} of {len(S)} stocks on {iso(d)}; nothing written')
    J['d'].append(d); J['spy'].append(round((px['SPY'][d] / px['SPY'][p] - 1) * 100, 4))
    for k in G: J['r'][k].append(round(sum(B[k]) / len(B[k]), 4) if B[k] else None); J['n'][k].append(len(B[k]))
cur = at(J['d'][-1]); J['now'] = {k: sorted(t for t, s in cur.items() if str(s) == k) for k in G[:10]}
# every stay at 8, 9 or 10, cut at the official start so each part is counted once
st, D = [], J['d']; seg = [d for d in D if iso(d) >= START]; seg0 = seg[0] if seg else None
S = {d: at(d) for d in D}
for t in H['T']:
    run = None
    for i, d in enumerate(D):
        s = S[d].get(t)
        if run and (s != run[0] or d == seg0):
            if d > run[1]: st.append([t, run[0], run[1], d, round((px[t][d] / px[t][run[1]] - 1) * 100, 2)])
            run = None
        if run is None and s is not None and s >= 8 and px.get(t, {}).get(d): run = [s, d]
    if run: st.append([t, run[0], run[1], None, round((px[t][D[-1]] / px[t][run[1]] - 1) * 100, 2)])
J['st'] = st
json.dump(J, open(f, 'w'), separators=(',', ':'))
def tot(k, a, b):
    x = 1
    for v in (J['spy'] if k == 'spy' else J['r'][k])[a:b]: x *= 1 + (v or 0) / 100
    return round((x - 1) * 100, 1)
o = next((i for i, d in enumerate(D) if iso(d) >= START), None)
print('rec:', len(new), 'new day(s), through', iso(D[-1]), '| early weeks 8-10', tot('hi', 1, o and o + 1), '5-7', tot('mid', 1, o and o + 1), '1-4', tot('lo', 1, o and o + 1), 'SPY', tot('spy', 1, o and o + 1), '| official', 'not started' if o is None or o == len(D) - 1 else [tot(k, o + 1, None) for k in ('hi', 'mid', 'lo', 'spy')])
