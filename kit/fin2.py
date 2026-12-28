"""Turns the pictures' JSON (kit/fin2.js + kit/fin2_dec.py) into fin/<T>.json, the file behind Full Statements, Revenue & Margins, Long-Term Quality, Cash & Dilution and Goodwill & Deals.
  python3 kit/fin2.py <repo> OUT.json [--only T,T]
Standard for EVERY company that files 10-K/10-Q (Zev, December 28th, 2026). NVDA, AMD and IONQ keep numbers read by hand where they are better.
Every line the pages use is always there (null when the company doesn't report it). Extra marks: lend = bank, insurer or lender (months of cash makes no sense); build = 1 for REITs and utilities; debt = total borrowings when the
balance sheet lines don't show them (from the debt-to-equity number); past = quarters in which it sold a lot of new shares; list.json = every ticker that has a file."""
import json, gzip, os, re, sys, datetime as D
R = sys.argv[1]; J = lambda f: json.load(open(os.path.join(R, f))); F = json.load(open(sys.argv[2])); only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
SEC = J('sec.json')['T']; IND = J('ind.json')['T']; QS = J('qs.json')['T']; SP = J('kit/splits.json')['T']; pub = json.loads(gzip.open(os.path.join(R, 'pub.json.gz')).read())
NM = {r[0]: r[1] for r in pub['R']}; d = D.date.fromisoformat; today = D.date.today().isoformat()
KEYS = 'rev cogs gp rd sga op pre tax ni eps sh ocf capex icf fin buy div sbc ami acq iss fee gwi cash sti lti ar inv ca ppe gw ia ta ap cl tl ltd std eq'.split()
CAPM = {'GS', 'MS', 'JEF', 'SCHW', 'IBKR', 'HOOD', 'FUTU', 'EVR', 'VIRT'}
def lender(t, i): return i.startswith('Bank') or (i.startswith('Insurance') and 'Broker' not in i) or i in ('Asset Management', 'Mortgage Finance', 'REIT - Mortgage') or (i == 'Credit Services' and t not in ('MA', 'V', 'PYPL')) or t in CAPM
def name(t, n):
    n = NM.get(t) or n; n = re.sub(r'\s*\((The|Class [A-C]|[A-Z]{1,5})\)', '', n)
    for _ in range(3): n = re.sub(r',?\s+(Incorporated|Corporation|Inc\.?|Corp\.?|Co\.?|Company|plc|PLC|Ltd\.?|Limited|N\.?V\.?|S\.?A\.?|L\.?P\.?|LLC|Class [A-C]|Common Stock)$', '', n.strip())
    return n.strip(' ,&') or t
def near(E, e): return next((i for i, x in enumerate(E) if abs((d(x) - d(e)).days) <= 10), None)
MON = 'January February March April May June July August September October November December'.split()
made = []; cut = []; gaps = []
for t, o in F.items():
    if only and t not in only: continue
    if IND.get(t, [''])[0] == 'ETF': continue
    u = o['u']; ind = IND.get(t, ['', ''])[1] or ''; sec = IND.get(t, ['', ''])[0] or ''; x = {'t': t, 'name': name(t, o['n']), 'cik': str(o['c']).zfill(10), 'read': today, 'src': 'SEC EDGAR company facts (10-K and 10-Q XBRL)'}
    if SP.get(t): x['splits'] = [s for s in SP[t] if s[0] >= '2016-01-01']
    for P in 'AQ':
        p = o[P]; n = len(p['end']); r = {}
        for k in KEYS:
            a = p['r'].get(k) or [None] * n; m = 1 if k == 'eps' else 1000 if k == 'sh' else u; r[k] = [None if v is None else round(v, 2) if k == 'eps' else v * m for v in a]
        r['e4'] = p['r'].get('e4', []); f = lambda a: a and f'{a[:10]}-{a[10:12]}-{a[12:]}'
        x[P] = {'end': p['end'], 'r': r, 'acc': [f(a) for a in p['acc']], 'pr': [v * u for v in p.get('pr', [])]}
        if P == 'Q': x[P]['form'] = ['10-K' if v else '10-Q' for v in p['form']]
    Q = x['Q']; r = Q['r']; i = len(Q['end']) - 1
    for q in (SEC.get(t) or {}).get('q', []):  # the numbers the rest of the site shows
        j = near(Q['end'], q['end'])
        if j is None: continue
        for k in ('rev', 'ni', 'op', 'gp'):
            if q.get(k) is not None and (r[k][j] is None or t not in ('AMP', 'ARES') and k != 'gp' and abs(r[k][j] / 1e6 - q[k]) > max(1, .01 * abs(q[k]))): r[k][j] = round(q[k] * 1e6)
        if q.get('fcf') is not None and r['ocf'][j] is not None:
            c = r['ocf'][j] - round(q['fcf'] * 1e6)
            if c >= 0 and (r['capex'][j] is None or c > r['capex'][j] * 1.02 + 1e6): r['capex'][j] = c
        if r['rev'][j] is not None and r['cogs'][j] is None and r['gp'][j] is not None: r['cogs'][j] = r['rev'][j] - r['gp'][j]
    GA = {'HCA': [9945, 9967, 9963, 9982, 10093, 10237, 10273, 10275, 10293, 10504, 10662, 11199], 'ASTS': [None, None, None, None, 0, None, None, 213.766, 245.093, 267.693, 298.724, 321.737]}  # read on December 28th, 2026, before kit/fin2.js had the gwa line
    ga = (o['Q']['r'].get('gwa') and [None if v is None else v * u for v in o['Q']['r']['gwa']]) or ([None if v is None else round(v * 1e6) for v in GA[t]] if t in GA else None)
    if ga and all(v is None for v in r['gw']) and all(v is None for v in x['A']['r']['gw']) and len(ga) == len(r['gw']): r['gw'] = ga; x['gwall'] = 1  # it reports goodwill and other intangibles as one number
    for P in 'AQ':  # a company that never lists capital spending has none worth listing
        z = x[P]['r']
        if not lender(t, ind) and all(v is None for v in z['capex']): z['capex'] = [None if v is None else 0 for v in z['ocf']]
        elif not lender(t, ind): z['capex'] = [0 if v is None and z['ocf'][k] is not None and sum(w is not None for w in z['capex']) >= .6 * len(z['capex']) and P == 'Q' else v for k, v in enumerate(z['capex'])]
    if lender(t, ind): x['lend'] = 1
    ends = Q['end']; g = next((j for j in range(1, len(ends)) if (d(ends[j]) - d(ends[j - 1])).days > 130), None)
    while g:  # a quarter SEC's file doesn't have: an empty column keeps every "a year ago" right
        ends.insert(g, (d(ends[g - 1]) + D.timedelta(91)).isoformat()); Q['acc'].insert(g, None); Q['form'].insert(g, '10-Q'); r['e4'] = [v + (v >= g) for v in r['e4']]
        for k in KEYS: r[k].insert(g, None)
        g = next((j for j in range(1, len(ends)) if (d(ends[j]) - d(ends[j - 1])).days > 130), None)
    KK = ['ni'] if x.get('lend') else ['ni', 'ocf']; bad = lambda n: any(r[k][n - 1] is None or sum(r[k][j] is None for j in range(max(0, n - 4), n)) > 1 for k in KK); n = len(ends); c = next((m for m in range(n, max(6, n - 4), -1) if not bad(m)), n)
    if c < n:  # one of the last four quarters may be missing (the pages then use the average of the other three and say so), but not the newest
        Q['end'] = ends = ends[:c]; Q['acc'] = Q['acc'][:c]; Q['form'] = Q['form'][:c]; r['e4'] = [v for v in r['e4'] if v < c]; cut.append((t, ends[-1]))
        for k in KEYS: r[k] = r[k][:c]
    elif bad(n): cut.append((t, 'GAP'))
    i = len(Q['end']) - 1
    if ind.startswith('REIT') or sec == 'Utilities': x['build'] = 1
    if any(r[k][j] is None for k in KK for j in range(max(0, len(Q['end']) - 4), len(Q['end']))): x['gap'] = 1; gaps.append(t)
    if o.get('so'): x['so'] = o['so']
    q = QS.get(t) or {}; eq = r['eq'][i]; D0 = None if r['ltd'][i] is None and r['std'][i] is None else (r['ltd'][i] or 0) + (r['std'][i] or 0)
    if q.get('de') is not None and eq and eq > 0 and (D0 is None or D0 < .5 * q['de'] * eq): x['debt'] = round(q['de'] * eq)
    elif D0 is None and q.get('ic') is None and q.get('de') is None and not any(v for v in x['A']['r']['ltd'][-2:]) : x['debt'] = 0 if r['tl'][i] is not None and r['cl'][i] is not None and r['tl'][i] - r['cl'][i] < .25 * (r['ta'][i] or 1) else None
    if any(v is not None for v in r['iss']):  # new shares sold: at least a tenth of the cash it had, and not just staff options
        past = []
        for j in range(max(1, i - 7), i + 1):
            c = sum(r[k][j - 1] or 0 for k in ('cash', 'sti', 'lti')); v = r['iss'][j] or 0
            if v >= 5e6 and v >= .1 * c and v >= .015 * (r['ta'][j] or 0): past.append({'l': MON[int(Q['end'][j][5:7]) - 1] + ' ' + Q['end'][j][:4], 'v': v, 'q': j - 1, 'qe': Q['end'][j]})
        so = o.get('so'); grew = so and so[1][1] > so[0][1] * 1.05 or not so and r['sh'][i] and i >= 8 and r['sh'][i - 8] and r['sh'][i] > r['sh'][i - 8] * 1.05
        if past or not grew: x['past'] = past  # shares grew but no sale found: we don't know, so the page says nothing
    p = os.path.join(R, 'fin', t + '.json')
    if t in ('NVDA', 'AMD') and os.path.exists(p):  # hand-checked: only add the lines they lack
        h = json.load(open(p))
        for P in 'AQ':
            if h[P]['end'] == x[P]['end']:
                for k, v in x[P]['r'].items():
                    if k not in h[P]['r']: h[P]['r'][k] = v
                x[P] = {**x[P], **h[P]}
        x = {**x, **{k: v for k, v in h.items() if k not in ('A', 'Q', 'read')}}
    json.dump(x, open(p, 'w'), separators=(',', ':'), ensure_ascii=False); made.append(t)
L = sorted(f[:-5] for f in os.listdir(os.path.join(R, 'fin')) if f.endswith('.json') and f not in ('extra.json', 'list.json')); json.dump(L, open(os.path.join(R, 'fin/list.json'), 'w'), separators=(',', ':')); print('cut', cut, 'gap', gaps); print(len(made), 'files;', len(L), 'in list.json')
