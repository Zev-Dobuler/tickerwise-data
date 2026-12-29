"""Weekly holdings of the funds -> etf_hold.json (read by kit/etf.py every night).
  python3 etf_hold.py <repo> <zacks.txt> [<sa.txt>]
zacks.txt = the full lists (zacks.com/funds/etf/<T>/holding, formatted_data): '#FUND' lines, then SYMBOL|name|shares|weight.
sa.txt = the newer top 25 (stockanalysis.com/etf/<t>/holdings/): '#FUND~Dec 24, 2026' lines, then SYMBOL~name~7.85%. Zacks is up to a month behind, so when sa.txt is given its top 25 replace those
rows and the rest of the Zacks list is scaled to fill what is left. Zacks prints no date: it is worked out as the close whose prices best reproduce the weights.
Saved: d = date of the list, h = [[symbol, weight]] of every stock, x = weight of cash, futures, swaps and anything that is not a stock, no = symbols that belong to another company with the same letters."""
import json, gzip, sys, re, math, statistics, datetime, os
R = sys.argv[1].rstrip('/') + '/'; L = open(sys.argv[2], encoding='utf-8').read().split('\n'); P = json.loads(gzip.open(R + 'pub.json.gz').read()); ROW = {r[0]: r for r in P['R']}
SKIP = {'IAU', 'BITX', 'TQQQ'}; HARD = {('GDX', 'PRU')}  # GDX's PRU is Perseus Mining, not Prudential
NON = re.compile(r'cash|swap|treasury bill|government obligations|fut\b|futures|e-?\s?mini|money market|contra|collateral|us dollar|dec ?\d\d$|mktliq|slbbh|slcmt|margin usd|net current|securities lending|spv exp|agency portfolio|treasury ptf|csh |mgmt-ins|government mm|swp|^[a-z]{3}$', re.I)
FUT = re.compile(r'^[A-Z]{2,3}[HMUZ]\d$')
KEY = {'GOOG': 'GOOGL', 'BRK-A': 'BRK-B', 'HEI-A': 'HEI', 'LEN-B': 'LEN', 'FOX': 'FOXA', 'NWS': 'NWSA', 'BF-A': 'BF-B'}; key = lambda s: KEY.get(re.sub(r'[/.]', '-', s), re.sub(r'[/.]', '-', s))
num = lambda x: float(x.replace(',', '').strip('%')) if re.match(r'^-?[\d.,]+%?$', x) else 0.0
nm = lambda s: re.sub(r'[^a-z]', '', re.sub(r'^the ', '', s.lower()))[:6]
Z = {}
for l in L:
    if l.startswith('#'): k = l[1:].strip(); Z[k] = []
    elif l.strip(): Z[k].append(l.split('|'))
SA, SD = {}, {}
if len(sys.argv) > 3:
    for l in open(sys.argv[3], encoding='utf-8').read().split('\n'):
        a = l.split('~')
        if l.startswith('#'): k = a[0][1:]; SD[k] = datetime.datetime.strptime(a[1], '%b %d, %Y').date().isoformat(); SA[k] = []
        elif len(a) > 2: SA[k].append(a)
cd = P['PX']['cd']; iso = lambda n: (datetime.date(1970, 1, 1) + datetime.timedelta(n)).isoformat()
def closes(t):
    a = P['PX']['T'].get(t); v = []; c = 0
    for d in (a[4] if a else []): c += d; v.append(c * 10 ** a[0])
    return v
def dated(rows):
    big = [(num(r[3]), num(r[2]), closes(r[0].replace('/', '-').replace('.', '-'))) for r in rows if num(r[3]) >= .3 and num(r[2]) > 0 and r[0].replace('/', '-') in ROW]; best = (9, None)
    for b in range(1, 60):
        x = [math.log(w / (s * c[-b])) for w, s, c in big if len(c) >= b]
        if len(x) >= 4: m = statistics.median(x); best = min(best, (statistics.median(abs(v - m) for v in x), iso(cd[-b])))
    return best[1] if best[0] < .01 else None
old = json.load(open(R + 'etf_hold.json'))['T'] if os.path.exists(R + 'etf_hold.json') else {}
out = {}; warn = []
for f, rows in Z.items():
    if f in SKIP: continue
    h, x, no = [], 0.0, []
    for s, n, sh, w in rows:
        w = num(w)
        if s == 'N/A' or FUT.match(s) or (NON.search(n) and key(s) not in ROW) or s in ('NA', 'SPACEX'): x += w; continue
        c = ROW.get(key(s)); bad = (f, s) in HARD
        if c and not bad and f in ('GDX', 'NLR', 'NASA', 'UFO', 'EUV', 'HBMX', 'DRAM', 'CIBR', 'IVEP') and nm(n)[:3] != nm(c[1])[:3]: bad = True; warn.append(f'{f} {s}: {n} / {c[1]}')
        if bad: no.append(s)
        h.append([s, w, n])
    d = dated(rows) or (old.get(f) or {}).get('d')
    if f in SA and SA[f]:
        top = []; ux = 0.0; names = set()
        for s, n, w in SA[f]:
            w = num(w); names.add(nm(n))
            if ':' in s or '.' in s and key(s) not in ROW: q = [r for r in h if nm(r[2]) == nm(n)]; s = q[0][0] if q else s
            if s == 'n/a' or 'TRS' in s or 'United States' in n or NON.search(n) and key(s) not in ROW: ux += w
            else: top.append([s, w, n])
        have = {key(s) for s, _, _ in top}; rest = [r for r in h if key(r[0]) not in have and nm(r[2]) not in names]; left = 100 - ux - sum(r[1] for r in top); rs = sum(r[1] for r in rest) + (0 if ux else x)
        if left > 0 and rs > 0: k = left / rs; h = top + [[s, w * k, n] for s, w, n in rest]; x = ux + (0 if ux else x * k); d = max(SD[f], d or '')
    if not h or not d: warn.append(f'{f}: no list or no date, last week kept'); out[f] = old.get(f); continue
    out[f] = {'d': d, 'x': round(x, 3), 'h': [[s, round(w, 3)] for s, w, _ in h if w]}
    if no: out[f]['no'] = no
miss = [r[0] for r in P['R'] if r[3] == 'ETFs & Funds' and r[0] not in SKIP and not out.get(r[0])]
assert not miss, f'nothing written, funds without holdings: {miss}'
for f, o in out.items():
    if f in old and len(o['h']) < .7 * len(old[f]['h']): sys.exit(f'{f}: {len(o["h"])} holdings, last week {len(old[f]["h"])}. Nothing written, check the page')
json.dump({'read': datetime.date.today().isoformat(), 'T': {f: o for f, o in sorted(out.items()) if o}}, open(R + 'etf_hold.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('etf_hold:', {f: (o['d'], len(o['h'])) for f, o in out.items()}); print('CHECK names:', warn or 'fine')
