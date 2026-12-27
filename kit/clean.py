"""Nightly guard (Zev, December 27th, 2026: "that shouldn't happen again"): TipRanks sent the text 'void 0' as the rating of TQQQ and NASA and the site showed it.
Removes broken code words from pub.json.gz and the small data files, so the site shows a dash instead. Runs in run.sh after every other step that writes pub.json.gz and before seo.py.
usage: python3 clean.py <repo>"""
import sys, os, json, gzip, glob
R = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAD = {'void 0', 'undefined', 'nan', '[object object]', 'none%', 'nan%', '$nan', '$undefined', 'undefined%'}
bad = lambda v: isinstance(v, str) and v.strip().lower() in BAD
hits = []
def fix(o, p=''):
    if isinstance(o, dict):
        for k in list(o):
            if bad(o[k]): hits.append(p + '.' + k); del o[k]
            else: fix(o[k], p + '.' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if bad(v): hits.append(f'{p}.{i}'); o[i] = None
            else: fix(v, f'{p}.{i}')
P = os.path.join(R, 'pub.json.gz'); d = json.loads(gzip.open(P).read()); fix(d, 'pub')
for f in (d.get('F') or {}).values():  # a metric whose value was broken is dropped, like any metric a stock does not have
    if isinstance(f, dict):
        for k in [k for k, v in f.items() if isinstance(v, list) and v and v[0] is None and any(h.endswith(f'.{k}.0') for h in hits)]: del f[k]
if hits: open(P, 'wb').write(gzip.compress(json.dumps(d, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
for q in glob.glob(os.path.join(R, '*.json')):
    try: s = open(q, encoding='utf-8').read(); j = json.loads(s)
    except Exception: continue
    n = len(hits); fix(j, os.path.basename(q))
    if len(hits) > n: open(q, 'w', encoding='utf-8').write(json.dumps(j, separators=(',', ':'), ensure_ascii=False))
print('clean.py:', len(hits), 'broken words removed', hits[:20])
