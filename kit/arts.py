"""Article archive (December 30th, 2026): write each dated Insights article from the browser dump into arts/<id>.json and keep arts/index.json.
Usage: python3 kit/arts.py RAW.json REPO   (RAW = the kit/arts.js dump). Never deletes an archived article; rewrites one only if the same id comes again."""
import json, os, re, sys
raw, repo = sys.argv[1], sys.argv[2]
d = json.load(open(raw)); A = d.get('a') or []
out = os.path.join(repo, 'arts'); os.makedirs(out, exist_ok=True)
ix_p = os.path.join(out, 'index.json')
ix = json.load(open(ix_p)) if os.path.exists(ix_p) else []
have = {r['id']: r for r in ix}
n = 0
for a in A:
    if not re.fullmatch(r'[a-z0-9-]+-\d{4}-\d\d-\d\d', a.get('id', '')): continue
    if re.search(r'Zacks|TipRanks|Smart Score|Zev Score', json.dumps(a)): print('skip (names a removed source):', a['id']); continue
    json.dump(a, open(os.path.join(out, a['id'] + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    have[a['id']] = {'id': a['id'], 'kind': a.get('kind'), 'date': a.get('date'), 'title': a.get('title')}; n += 1
ix = sorted(have.values(), key=lambda r: (r.get('date') or '', r['id']), reverse=True)
json.dump(ix, open(ix_p, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'arts: {n} saved, {len(ix)} in the archive')
