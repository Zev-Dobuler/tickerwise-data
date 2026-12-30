import re
"""Merges new SEC segment pulls (kit/sec_seg.js) into fin/seg.json. Keeps every older entry; a company is replaced only when a new pull exists.
Usage: python3 kit/seg.py PULL.json [READ_DATE]     PULL.json = JSON.stringify(window.__S) from the sec.gov tab
       python3 kit/seg.py --acc                       prints {ticker: accession} for secNew()"""
import json, sys, os, datetime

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
[_idx(v) for v in old['T'].values()]; old['read'] = day; old['src'] = 'SEC EDGAR XBRL of each company\'s latest 10-Q / 10-K / 20-F / 40-F (kit/sec_seg.js)'
json.dump(old, open(F, 'w'), separators=(',', ':'), ensure_ascii=False)
seg = sum(1 for v in old['T'].values() if v.get('seg')); cus = sum(1 for v in old['T'].values() if v.get('cust'))
print(f'seg.py: {n} updated; {len(old["T"])} companies, {seg} with sales by business, {cus} with big customers')
