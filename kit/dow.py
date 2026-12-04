"""Best Days & Months data (Dec 4, 2026): appends new daily closes to the repo's dow.json.
Input: /home/claude/tw2/data/dow_raw.json = {"SPX": [[day, close, open], ...], "NDX": ..., "DJI": ..., "RUT": ...}
       (day = days since 1970-01-01, New York date; last month of daily bars from Yahoo, made by pullDOW in kit/nx.js on a finance.yahoo.com tab;
        drop today's bar if the US market has not closed yet).
dow.json per index: d0 = first day, g = 1 char per later day (days since the previous bar), r = 2 chars per day (move vs previous close, basis points),
o0 = index of the first open-gap value, o = 2 chars per day (open vs previous close, basis points), last = latest close.
Usage: python3 kit/dow.py [repoDir]"""
import json, os, sys, datetime
R = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = '/home/claude/tw2/data/dow_raw.json'
if not os.path.exists(RAW): print('dow: no dow_raw.json, dow.json unchanged'); sys.exit(0)
AL = ''.join(c for c in map(chr, range(33, 127)) if c not in '~|"\\,`\'<>&'); B = len(AL); OFF = B * B // 2
e2 = lambda v: (lambda x: AL[x // B] + AL[x % B])(max(0, min(B * B - 1, round(v) + OFF)))
P = os.path.join(R, 'dow.json'); O = json.load(open(P)); N = json.load(open(RAW)); added = {}
for k, v in O['I'].items():
    last_day = v['d0'] + sum(AL.index(c) for c in v['g']); prev = v['last']; n = 0
    for day, c, o in sorted(N.get(k) or []):
        if day <= last_day or not c: continue
        gap = day - last_day
        if gap > 10: print('dow:', k, 'gap of', gap, 'days, stopping'); break
        v['g'] += AL[min(B - 1, gap)]; v['r'] += e2((c / prev - 1) * 1e4); v['o'] += e2((o / prev - 1) * 1e4) if o else AL[OFF // B] + AL[OFF % B]
        prev = c; last_day = day; n += 1
    v['last'] = round(prev, 2); added[k] = n
    O['asof'] = max(O.get('asof', ''), (datetime.date(1970, 1, 1) + datetime.timedelta(last_day)).isoformat())
json.dump(O, open(P, 'w'), separators=(',', ':')); print('dow: added', added, 'asof', O['asof'])
