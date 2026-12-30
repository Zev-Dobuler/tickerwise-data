"""debates/index.json = {ticker: date written} for every debate file, so the site knows which stocks have a debate (December 30th, 2026)."""
import json, glob, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
I = {}
for f in glob.glob(R + 'debates/*.json'):
    t = os.path.basename(f)[:-5]
    if t in ('index', 'due'): continue
    try: j = json.load(open(f)); I[t] = (j.get('written') or j.get('asof') or '')[:10]
    except Exception: pass
json.dump(dict(sorted(I.items())), open(R + 'debates/index.json', 'w'), separators=(',', ':')); print(len(I), 'debates indexed')
