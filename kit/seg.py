import re
"""Merges new SEC segment pulls (kit/sec_seg.js) into fin/seg.json. Keeps every older entry; a company is replaced only when a new pull exists.
Usage: python3 kit/seg.py PULL.json [READ_DATE]     PULL.json = JSON.stringify(window.__S) from the sec.gov tab
       python3 kit/seg.py --acc                       prints {ticker: accession} for secNew()"""
import json, sys, os, datetime

def _ok(t, v):   # same test as site/app86.js segOK: drop a split that does not add up (December 30th, 2026)
    T0 = (v.get('tot') or [None])[0]; f = R + f'fin/{t}.json'
    try: Q = json.load(open(f)).get('Q') or {}
    except Exception: Q = {}
    E, Rv = Q.get('end') or [], (Q.get('r') or {}).get('rev') or []
    ours = 0
    if v.get('end') in E and not (v.get('cur') and v.get('cur') != 'USD'):
        i = E.index(v['end'])
        if v.get('q'): ours = Rv[i] if i < len(Rv) and Rv[i] else 0
        elif i >= 3 and all(Rv[k] for k in range(i - 3, i + 1)): ours = sum(Rv[i - 3:i + 1])
    if ours and T0 and not (.8 <= T0 / ours <= 1.25): v.pop('seg', None); v.pop('prod', None); v.pop('tot', None); v['dropped'] = 'total does not match our sales'
    for k in ('seg', 'prod'):
        z = v.get(k)
        if z and T0 and abs(sum(r[1] or 0 for r in z['r']) / T0 - 1) > .15: v.pop(k); v['dropped'] = 'parts do not add up'
    return v

def _idx(v):   # link the filing's index page, not whichever exhibit the XBRL named (R1.htm, a consulting agreement…); December 30th, 2026
    u, a = v.get('url') or '', v.get('acc') or ''
    m = re.match(r'(https://www\.sec\.gov/Archives/edgar/data/\d+/\d+)/', u)
    if m and a: v['url'] = f'{m.group(1)}/{a}-index.htm'
    return v
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; F = R + 'fin/seg.json'
old = json.load(open(F)) if os.path.exists(F) else {'T': {}}
if sys.argv[1] == '--acc': print(json.dumps({t: v.get('acc') for t, v in old['T'].items()}, separators=(',', ':'))); sys.exit()
new = json.load(open(sys.argv[1])); day = sys.argv[2] if len(sys.argv) > 2 else datetime.date.today().isoformat()
n = 0
for t, v in new.items():
    if not isinstance(v, dict) or not v.get('tot'): continue
    v['read'] = day
    for k in ('href',): v.pop(k, None)
    old['T'][t] = v; n += 1
[_ok(t, _idx(v)) for t, v in old['T'].items()]; old['read'] = day; old['src'] = 'SEC EDGAR XBRL of each company\'s latest 10-Q / 10-K / 20-F / 40-F (kit/sec_seg.js)'
json.dump(old, open(F, 'w'), separators=(',', ':'), ensure_ascii=False)
seg = sum(1 for v in old['T'].values() if v.get('seg')); cus = sum(1 for v in old['T'].values() if v.get('cust'))
print(f'seg.py: {n} updated; {len(old["T"])} companies, {seg} with sales by business, {cus} with big customers')
