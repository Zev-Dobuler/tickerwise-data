"""Real sector and industry for every stock (Zev, December 28th, 2026: "we certainly need to have a real industry for every single one of our 800 stocks").
Before: b1.py knew only some theme names, every other stock fell into "Diversified" (328 of 800).
  python3 ind.py <repo>   run.sh, after the site data is written. Reads ind.json {T: {ticker: [sector, industry]}} (Yahoo company profile), gives every stock its real group (AI Infrastructure and Quantum stay as they are)
                          and writes pub.pop('IND', None); pub.setdefault('NX', {})['IND'] = {ticker: industry}. Prints "ind ERROR" with every stock that has no industry yet: get those with kit/ind.js and add them to ind.json."""
import json, gzip, os, sys, collections
R = sys.argv[1]; T = json.load(open(os.path.join(R, 'ind.json')))['T']; P = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(P).read())
BY = {'Industrials': 'Industrials', 'Healthcare': 'Healthcare', 'Energy': 'Energy & Power', 'Utilities': 'Energy & Power', 'Financial Services': 'Financials', 'Consumer Cyclical': 'Consumer', 'Consumer Defensive': 'Consumer',
      'Basic Materials': 'Materials', 'Real Estate': 'Real Estate', 'Communication Services': 'Media & Telecom', 'Technology': 'Tech Hardware', 'ETF': 'ETFs & Funds'}
def group(s, i):
    if i.startswith('Semiconductor'): return 'Semiconductors'
    if i.startswith('Software') or i in ('Internet Content & Information', 'Information Technology Services'): return 'Software & Internet'
    if i == 'Aerospace & Defense': return 'Space & Defense'
    if i == 'Quantum Computing': return 'Quantum'
    return BY.get(s)
miss = []; n = 0
for r in pub['R']:
    x = T.get(r[0])
    if not x or not x[1]: miss.append(r[0]); continue
    g = 'ETFs & Funds' if x[0] == 'ETF' else r[3] if r[3] in ('AI Infrastructure', 'Quantum') else group(*x)  # the two hand-made groups stay
    if g and g != r[3]: r[3] = g; n += 1
pub.pop('IND', None); pub.setdefault('NX', {})['IND'] = {r[0]: T[r[0]][1] for r in pub['R'] if r[0] in T}
open(P, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
print('ind:', n, 'moved;', dict(collections.Counter(r[3] for r in pub['R'])))
if miss: print('ind ERROR: no industry for', miss, '- run kit/ind.js for them and add the rows to ind.json')
