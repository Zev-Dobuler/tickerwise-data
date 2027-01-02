"""After kit/addnew.py and the post steps of run.sh: puts every number of the EARLIER stocks back exactly as committed (git HEAD), so adding stocks changes nothing else.
Only the grades (a curve over all stocks), the places inside an industry (s2.json) and the lists over all stocks move. usage: python3 kit/addnew_keep.py <repo>"""
import gzip, json, os, subprocess, sys
R = os.path.abspath(sys.argv[1]); sh = lambda f: subprocess.run(['git', 'show', 'HEAD:' + f], cwd=R, capture_output=True, check=True).stdout
W = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False)
a = json.loads(gzip.decompress(sh('pub.json.gz'))); P = R + '/pub.json.gz'; b = json.loads(gzip.open(P).read()); A = {r[0]: r for r in a['R']}
b['R'] = [A.get(r[0], r) for r in b['R']]; assert set(A) <= {r[0] for r in b['R']}
for k in ('F', 'X', 'FP2', 'AN', 'QS', 'QH', 'BB', 'WH'):
    for t, v in (a.get(k) or {}).items():
        if t not in A: continue
        if k == 'X': g = (b[k].get(t) or {}).get('gr'); b[k][t] = {**v, **({'gr': g} if g else {})}
        else: b[k][t] = v
for k, v in a['MK'].items():
    if k != 'grd': b['MK'][k] = v
b['NX']['TOP'] = a['NX'].get('TOP')
open(P, 'wb').write(gzip.compress(W(b).encode(), mtime=0))
o = json.loads(sh('ts.json')); n = json.load(open(R + '/ts.json')); n['T'].update({t: v for t, v in o['T'].items() if t in A}); open(R + '/ts.json', 'w').write(W(n))
subprocess.run('git ls-files -m tsd | xargs -r git checkout -q --', shell=True, cwd=R, check=True)
print('addnew_keep: kept', len(A), 'of', len(b['R']))
