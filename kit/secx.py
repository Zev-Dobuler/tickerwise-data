"""Decode the compact text exports of kit/sec.js (exportSEC) and pullNQ / pullYE into the JSON files kit/sec.py reads.
Why: get_page_text returns at most ~45,000 characters a read, and the full buildSEC JSON is ~2.7 MB for 667 companies; the compact export
(window.exportSEC(tickers)) is ~0.9 KB per company. Read it in 45,000-character slices with @@X<i>@@ markers, then:
  python3 kit/secx.py sec  sec_exp.txt  sec_raw.json      (lines: T|revtag|nitag|fill|quarters|balances|cash,ltdebt|acq|gwi|iai|shares|diluted)
  python3 kit/secx.py nq   nq_exp.txt   nq_raw.json       (lines: T|Mon YY,eps,n;...)
  python3 kit/secx.py ye   ye_exp.txt   ye_raw.json       (lines: T|employees|YYMMDD,rev_musd,n;...)
quarters = YYMMDD,rev,ni,op,gp,fcf;...  balances = YYMMDD,goodwill,intangibles,assets,equity;...  others = YYMMDD,value;...  (USD millions, shares millions)"""
import json, sys, datetime
kind, src, dst = sys.argv[1:4]
num = lambda s: None if s in ('', None) else float(s)
d8 = lambda s: '20' + s[:2] + '-' + s[2:4] + '-' + s[4:6]
read = datetime.date.today().isoformat()
if kind == 'sec':
    T = {}
    for line in open(src):
        p = line.rstrip('\n').split('|')
        if len(p) < 12: continue
        t, rt, nt, fill = p[0], p[1], p[2], int(p[3] or 0)
        Q = {k: [] for k in ('rev', 'ni', 'op', 'gp', 'fcf')}
        for r in filter(None, p[4].split(';')):
            f = r.split(',')
            for k, v in zip(('rev', 'ni', 'op', 'gp', 'fcf'), f[1:6]):
                if v != '': Q[k].append([d8(f[0]), num(v)])
        I = {k: [] for k in ('gw', 'ia', 'as', 'eq')}
        for r in filter(None, p[5].split(';')):
            f = r.split(',')
            for k, v in zip(('gw', 'ia', 'as', 'eq'), f[1:5]):
                if v != '': I[k].append([d8(f[0]), num(v)])
        cx = p[6].split(',') if p[6] else ['', '']
        last = I['as'][-1][0] if I['as'] else None
        if last: I['cash'] = [[last, num(cx[0])]] if cx[0] else []; I['ltd'] = [[last, num(cx[1])]] if len(cx) > 1 and cx[1] else []
        pairs = lambda s: [[d8(a), num(b)] for a, b in (x.split(',') for x in filter(None, s.split(';')))]
        Q['acq'], Q['gwi'], Q['iai'] = pairs(p[7]), pairs(p[8]), pairs(p[9]); Q['dil'] = pairs(p[11])
        T[t] = {'rt': rt, 'nt': nt, 'fill': fill, 'Q': {k: (v or None) for k, v in Q.items()}, 'I': {k: (v or None) for k, v in I.items()}, 'sh': pairs(p[10])}
    json.dump({'read': read, 'src': 'SEC EDGAR filings (data.sec.gov XBRL companyfacts)', 'T': T, 'miss': []}, open(dst, 'w'), separators=(',', ':'))
elif kind == 'nq':
    T = {}
    for line in open(src):
        p = line.rstrip('\n').split('|')
        if len(p) < 2 or not p[1]: continue
        T[p[0]] = [[f[0][:3] + ' 20' + f[0][3:], num(f[1]), int(float(f[2])) if f[2] else None] for f in (x.split(',') for x in p[1].split(';')) if len(f) >= 3]
    json.dump({'read': read, 'src': 'Wall Street consensus via Nasdaq.com', 'T': T}, open(dst, 'w'), separators=(',', ':'))
elif kind == 'ye':
    T = {}
    for line in open(src):
        p = line.rstrip('\n').split('|')
        if len(p) < 3: continue
        T[p[0]] = [int(p[1]) if p[1] else None, [[d8(f[0]), num(f[1]), int(float(f[2])) if f[2] else None] for f in (x.split(',') for x in filter(None, p[2].split(';'))) if f[0]]]
    json.dump({'read': read, 'src': 'Yahoo Finance quoteSummary (assetProfile.fullTimeEmployees, earningsTrend 0q/+1q revenue)', 'T': T}, open(dst, 'w'), separators=(',', ':'))
print(kind, len(T), 'tickers ->', dst)
