"""Weekly debates for every stock that is NOT on the nightly free list (Zev, December 30th, 2026: "All the 676 should be written up only once a week ...
spread it out 100 a day ... rewritten right after earnings, maybe like 24 hours after").
  python3 kit/debweek.py list [N]     who is due now: first every stock with a new earnings report in our data, then everything 7 days old, then the oldest up to N (default 97, but always at least a seventh of all debates, so each is rewritten within 7 days)
  python3 kit/debweek.py done         after writing: remembers the newest quarter each debate knows (debates/due.json) and rebuilds debates/index.json
A stock written because of earnings goes to the back of the line, so nobody is written twice in a week without a report."""
import json, gzip, glob, os, re, sys, datetime, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
FREE = set(json.load(open(R + 'kit/featured.json'))['all']); P = json.load(gzip.open(R + 'pub.json.gz')); ROW = {r[0]: r for r in P['R']}
DUE = R + 'debates/due.json'; S = json.load(open(DUE)) if os.path.exists(DUE) else {}
def newest(t):
    """newest reported quarter as a number (Q3 2026 -> 20263), and the newest report date. The label is what counts: some report dates in our data are off"""
    h = [e for e in (ROW[t][7][11] or []) if e and e[0]] if t in ROW and len(ROW[t][7]) > 11 else []; q = [int(m[2]) * 10 + int(m[1]) for m in (re.match(r'Q(\d) (?:FY)?(\d{4})', e[0]) for e in h) if m]
    return max(q, default=0), max((e[1] for e in h if e[1]), default='')
D = {}
for f in glob.glob(R + 'debates/*.json'):
    t = os.path.basename(f)[:-5]
    if t in ('index', 'due') or t in FREE: continue
    j = json.load(open(f)); D[t] = ((j.get('written') or j['asof'])[:10], j['asof'])
if sys.argv[1:2] == ['done']:
    n = 0
    for t, (w, a) in D.items():
        o = S.get(t) or {}
        if o.get('w') != w or 'e' not in o: S[t] = {'w': w, 'q': newest(t)[0], 'e': newest(t)[1]}; n += 1
    S = {t: v for t, v in S.items() if t in D}; json.dump(dict(sorted(S.items())), open(DUE, 'w'), separators=(',', ':')); print(n, 'remembered'); subprocess.run(['python3', R + 'kit/debidx.py'], check=True); sys.exit()
N = max(int(sys.argv[2]) if len(sys.argv) > 2 else 97, -(-len(D) // 7));   # never fewer than a seventh of them, so everybody is rewritten within 7 days (January 2nd, 2027)
now = datetime.date.fromisoformat(os.environ['DEB_TODAY']) if os.environ.get('DEB_TODAY') else datetime.date.today(); age = lambda t: (now - datetime.date.fromisoformat(D[t][0])).days
live = [t for t in D if t in ROW and D[t][1] != P['asof']]   # written from the closes we still have: nothing new to say
E = sorted(t for t in live if t in S and (newest(t)[0] > S[t]['q'] or newest(t)[1] > S[t]['e'])); rest = sorted((t for t in live if t not in E), key=lambda t: (D[t][0], t))
L = E + [t for t in rest if age(t) >= 7]; L += [t for t in rest if t not in L][:max(0, N - len(L))]
print('CLOSES', P['asof']); print('EARNINGS', len(E), ' '.join(E)); print('WRITE', len(L), ' '.join(L)); print('OLDEST', max((age(t) for t in D), default=0), 'days; pool', len(D))
