"""One-time switch to the new Financial Health grade (Zev, December 28th, 2026: "Should the new Financial Health grade go live? Yes"). Cash, debt and goodwill, from s2.json (kit/s2.py); b1.py uses it every night from now on.
  python3 health.py <repo>   puts it into today's pub.json.gz and writes scores_hist.json 'adj': how much each stock moved only because the method changed. The site (app14 hist()) adds it to the older days, so no page says
  "score went up" when nothing happened at the company. The saved days themselves are never edited: they are the Score Record's proof."""
import json, gzip, os, sys
R = sys.argv[1]; P = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(P).read()); T = json.load(open(os.path.join(R, 's2.json')))['T']; adj = {}; up = dn = 0
for r in pub['R']:
    h = (T.get(r[0]) or {}).get('h')
    if not h or not isinstance(r[15], list) or r[16] is None: continue
    p = r[15]; old = [r[16], p[4]]; a, b = round(sum(p) / 50), round((sum(p[:4]) + h[0]) / 50); p[4] = h[0]; r[16] = max(1, min(10, old[0] + (b - a)))
    if r[16] != old[0] or p[4] != old[1]: adj[r[0]] = [r[16] - old[0], p[4] - old[1]]
    up += r[16] > old[0]; dn += r[16] < old[0]
H = json.load(open(os.path.join(R, 'scores_hist.json'))); assert 'adj' not in H, 'already done'
H['adj'] = {'to': H['d'][-1], 'T': adj}; json.dump(H, open(os.path.join(R, 'scores_hist.json'), 'w'), separators=(',', ':'))
raw = json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(); f = open(P, 'wb'); g = gzip.GzipFile('', 'wb', 9, f, mtime=0); g.write(raw); g.close(); f.close(); print(len(adj), 'grades changed; scores up', up, 'down', dn)
