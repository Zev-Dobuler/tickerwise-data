"""One source for every valuation number (Zev, December 26th, 2026: "fix 1", P/E after each earnings report).
What was wrong: the earnings, revenue, analyst-estimate and share-count inputs behind P/E, Forward P/E, P/S, Forward P/S, P/E Compression, P/S Compression,
EPS Growth, PEG, Market Cap and Rev Forward 1Y CAGR were last read from Yahoo on November 18th, 2026. The price moved every day, the inputs never did, so a stock
that reported after that (Micron, Dell, Nvidia, ...) kept last quarter's earnings. Google's share count also held only one of its share classes.
Now kit/yv.js (nx.js step 0i) reads them for all stocks on EVERY run.

  python3 yv.py pre  <repo>   run.sh, before cardov.js: merges data/yv_raw.json into the repo's yv.json, puts the rows into data/erscore.json and data/wishx.json,
                              and writes data/yv.json = the report's `yv` dataset (upload it, see nx.js step 0i).
  python3 yv.py post <repo>   run.sh, after rets.py post: writes the same numbers into pub.json.gz with the exact closes and checks them.
                              It prints "yv ERROR" when something is out of date. A number built on an old quarter is left blank, never shown.

Formulas are the report's own (m.js __valOv / __cardOv); keep the two alike."""
import json, gzip, os, sys, datetime
MODE, R = sys.argv[1], sys.argv[2]; D = os.environ.get('TW_DATA', '/home/claude/tw2/data/'); KEEP = os.path.join(R, 'yv.json')
J = lambda f: json.load(open(f)); W = lambda f, o: json.dump(o, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
day = datetime.date.fromisoformat; E0 = datetime.date(1970, 1, 1); LATE = 98  # a report comes at most ~98 days after its own quarter ended; more = Yahoo still holds the quarter before
OWN = ('P/E', 'P/S', 'Forward P/E', 'Forward P/S', 'P/E Growth', 'EPS Growth', 'P/S Compression', 'Revenue Forward 1Y CAGR')
PUB = lambda: json.loads(gzip.open(os.path.join(R, 'pub.json.gz')).read())
quarters = lambda r: [q for q in (r[7][11] or []) if q and q[1]] if isinstance(r[7], list) and len(r[7]) > 11 else []

# Foreign companies added December 29th, 2026. Yahoo's numbers that don't compare are blanked on every run (a dash, never a mixed-up ratio):
HALF = ('BHP', 'RIO', 'BTI', 'NGG', 'RELX', 'DEO', 'CCEP', 'FER', 'WDS', 'HLN', 'VOD', 'GFI', 'PUK', 'IHG', 'SNN', 'RTO', 'MICC', 'AEG', 'WSE', 'PSO')                                                       # full results twice a year: the adjusted profit of 12 months is the last TWO reports, not four
NOREV = ('HSBC', 'RY', 'MUFG', 'TD', 'SAN', 'HDB', 'SMFG', 'UBS', 'IBN', 'BBVA', 'MFG', 'BMO', 'BNS', 'CM', 'ING', 'ITUB', 'BCS', 'LYG', 'DB', 'NWG', 'KB', 'SHG', 'NMR', 'BAP', 'BBD', 'CIB', 'BCH', 'BSBR', 'WF', 'BSAC', 'KSPI',
         'BN', 'MFC', 'INFY', 'VALE', 'GMAB', 'GFI', 'PUK', 'IHG', 'KOF', 'SBS', 'JBS', 'EMBJ', 'ENLT') # second line (January 2nd, 2027): estimates in another currency or on another basis than the reported sales. First line: banks: analysts count sales before loan losses, Yahoo's own total is after them
NOEPS = ('SMFG', 'HDB', 'JBS')                                                            # one or two old estimates on another share count (company guidance and Zacks say otherwise)
SHFIX = {'JBS': 1071948200}                                                         # Yahoo counts 3.3 billion shares; the company's own reports say 1.07 billion (January 2nd, 2027)
def foreign(y):
    for t, n in SHFIX.items():
        if t in y['T']: y['T'][t]['shares'] = n
    for t in NOREV:
        if t in y['T']: y['T'][t].update(rev0=None, rev1=None, q0r=None, q1r=None)
    for t in NOEPS:
        if t in y['T']: y['T'][t].update(eps0=None, eps1=None, **({'cq_eps': None} if t == 'SMFG' else {}))

def tidy(y, pub):
    """Fills a missing adjusted-EPS sum from the site's own quarters and marks rows whose quarter is older than the latest report."""
    n = []; late = []
    for r in pub['R']:
        x = y['T'].get(r[0]); q = quarters(r)
        if not x: continue
        x.pop('late', None)
        if q and x.get('mrq') and (day(q[0][1]) - day(x['mrq'])).days > LATE: x['late'] = 1; late.append(r[0])
        elif r[0] in HALF:
            if len(q) > 1 and q[0][2] is not None and q[1][2] is not None: x['ttm_adj_eps'] = round(q[0][2] + q[1][2], 4)
        elif r[0] == 'UL': x['ttm_adj_eps'] = None  # profit in dollars, estimates in euros
        elif x.get('ttm_adj_eps') is None and len(q) >= 4 and all(z[2] is not None for z in q[:4]): x['ttm_adj_eps'] = round(sum(z[2] for z in q[:4]), 4); n.append(r[0])
    return n, late

def values(x, px, now):
    """The report's formulas. {field: number or None}; None = not meaningful or not known."""
    g = lambda k: x.get(k); o = {}; pos = lambda v: v if v is not None and v > 0 else None
    div = lambda a, b: a / b if a is not None and b else None
    fe = day(x['fy_end']); w = max(0, min(1, (fe - now).total_seconds() / (365.25 * 86400))) if isinstance(now, datetime.date) and not isinstance(now, datetime.datetime) else max(0, min(1, (datetime.datetime.combine(fe, datetime.time(0), datetime.timezone.utc) - now).total_seconds() / (365.25 * 86400)))
    mix = lambda a, b: w * a + (1 - w) * b if a is not None and b is not None else None
    eN, rN = mix(g('eps0'), g('eps1')), mix(g('rev0'), g('rev1')); mc = px * x['shares'] if g('shares') else None; late, fx = g('late'), g('fx')
    te, tr, ta = (None, None, None) if late else (g('ttm_eps'), g('ttm_rev'), g('ttm_adj_eps'))
    o['P/E'] = None if fx else pos(div(px, te)); o['P/S'] = None if fx else pos(div(mc, tr)); o['Forward P/E'] = None if fx else pos(div(px, eN)); o['Forward P/S'] = None if fx else pos(div(mc, rN))
    o['P/E Growth'] = (eN / ta - 1) * 100 if ta and ta > 0 and eN and eN > 0 else None
    o['P/S Compression'] = (tr / rN - 1) * 100 if rN and rN > 0 and tr and tr > 0 else None
    a, b = g('cq_eps'), g('cq_ya'); o['EPS Growth'] = (a / abs(b) - (-1 if b < 0 else 1)) * 100 if a is not None and b else None
    o['Revenue Forward 1Y CAGR'] = (rN / tr - 1) * 100 if rN is not None and tr and tr > 0 else None
    o['Market Cap'] = mc; return o

if MODE == 'pre':
    pub = PUB(); raw = D + 'yv_raw.json'; y = J(KEEP) if os.path.exists(KEEP) else {'read': '', 'T': {}}; want = {r[0] for r in pub['R']}
    if os.path.exists(raw):
        n = J(raw); T = {t: v for t, v in (n.get('T') or {}).items() if v.get('mrq') and v.get('fy_end')}; need = len([t for t in want if t not in set(n.get('funds') or [])])
        if len(T) >= .85 * need and n.get('read', '') >= y.get('read', ''):
            for t, v in T.items(): v['read'] = n['read']; y['T'][t] = v
            y.update(read=n['read'], src=n.get('src'), funds=n.get('funds') or [])
        else: print(f"yv ERROR: the pull is incomplete ({len(T)} of {need}) or old; the inputs of {y.get('read')} stay")
    else: print(f"yv ERROR: no pull tonight (nx.js step 0i); the inputs of {y.get('read')} stay")
    foreign(y); fill, late = tidy(y, pub); W(KEEP, y)
    # est.json: analysts' sales estimates for the growth chart on Revenue & Margins (Zev, December 28th, 2026). Foreign-currency reporters are left out.
    ep = os.path.join(R, 'est.json'); eo = J(ep) if os.path.exists(ep) else {'T': {}}
    en = {t: [x['cq_label'], x['q0r'], x.get('q0n'), x.get('q1r'), x.get('q1n'), x.get('rev1'), x.get('fy_end'), x.get('rev0')] for t, x in y['T'].items() if x.get('q0r') and x.get('cq_label') and not x.get('fx') and not x.get('late')}
    if en: eo['T'].update(en); eo['read'] = y['read']; W(ep, eo)
    rows = [{'k': 'yv', 'ticker': t, **{k: v for k, v in x.items() if k not in ('late', 'y_eps', 'y_pe')}, **({'ttm_eps': None, 'ttm_rev': None, 'ttm_adj_eps': None} if x.get('late') else {})} for t, x in sorted(y['T'].items())]
    W(D + 'yv.json', [{'k': 'meta', 'read': y['read'], 'src': 'Yahoo Finance'}] + rows); by = {r['ticker']: r for r in rows}
    for f in ('erscore', 'wishx'):
        p = D + f + '.json'
        if not os.path.exists(p): continue
        d = J(p); mine = {r['ticker'] for r in d if r.get('k') in ('t', 'yv') and r.get('ticker')}; W(p, [r for r in d if not (r.get('k') == 'yv' and r.get('ticker') in by)] + [by[t] for t in sorted(mine) if t in by])
    print(f"yv pre: {len(rows)} stocks, read {y['read']}; adjusted EPS from the site's own quarters: {fill}; Yahoo still on the old quarter, blanked: {late}")
else:
    pub = PUB(); y = J(KEEP); px = J(os.path.join(R, 'px.json')); F = pub.setdefault('F', {}); fill, late = tidy(y, pub); W(KEEP, y); off = []; ch = 0
    last = E0 + datetime.timedelta(days=px['cd'][-1]); now = datetime.datetime.combine(last, datetime.time(21), datetime.timezone.utc)
    for t, x in y['T'].items():
        if t not in px['T'] or t not in F: continue
        a = px['T'][t]; p = round(sum(a[4]) * 10 ** a[0], 4); v = values(x, p, now); o = F[t]
        if x.get('y_pe') and v['P/E'] and abs(v['P/E'] / x['y_pe'] - 1) > .02 and y['read'] >= last.isoformat() and abs((day(y['read']) - last).days) <= 3: off.append((t, round(v['P/E'], 1), round(x['y_pe'], 1)))
        f0 = (o.get('Forward P/E') or [None])[0]; g = (o.get('PEG Ratio') or [None])[0]
        for k in OWN + ('Market Cap',):
            n = v[k]
            if n is None: ch += o.pop(k, None) is not None; continue
            n = round(n, 2); old = (o.get(k) or [None])[0]
            if k in ('EPS Growth', 'Revenue Forward 1Y CAGR') and abs(n) <= 3: n = '%d%%' % round(n)  # same small-percent rule as bundles.py
            if old != n: ch += 1
            o[k] = [n, None, None]
        if 'P/S Compression' in o: o['P/S Growth'] = o['P/S Compression']
        else: o.pop('P/S Growth', None)
        if isinstance(g, (int, float)) and isinstance(f0, (int, float)) and f0 > 0 and v['Forward P/E']: o['PEG Ratio'] = [round(g * v['Forward P/E'] / f0, 2), None, None]
    one = lambda t, k: (lambda z: round(z, 1) if isinstance(z, (int, float)) else None)((F.get(t, {}).get(k) or [None])[0])
    for r in pub['R']:
        if r[0] in y['T'] and isinstance(r[10], list) and len(r[10]) == 3: r[10] = [one(r[0], 'Forward P/E'), one(r[0], 'P/S'), one(r[0], 'PEG Ratio')]  # the site's second copy (screener, compare)
    # the quarter chart's "today" = the same Forward P/E and P/S as everywhere else (December 28th, 2026: it showed 9.8x beside 8.9x)
    for t, h in (pub.get('QH') or {}).items():
        a, b = [((F.get(t) or {}).get(k) or [None])[0] for k in ('Forward P/E', 'P/S')]
        if isinstance(h, dict) and isinstance(h.get('c'), list) and len(h['c']) > 1: h['c'] = [a if isinstance(a, (int, float)) else h['c'][0], b if isinstance(b, (int, float)) else h['c'][1]]
    old = (last - day(y['read'])).days
    NX = pub.setdefault('NX', {}); NX['YV'] = {'read': y['read'], 'late': late}
    for w in ('Holdings Value', '% Holdings', 'Purchase Price', 'Shares Owned'): assert w not in json.dumps(pub), w
    open(os.path.join(R, 'pub.json.gz'), 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
    if old > 1: print(f"yv ERROR: the earnings inputs are {old} days older than the prices. Run pullYV (nx.js step 0i) and repeat")
    if off: print('yv ERROR: P/E differs from Yahoo by more than 2%:', off)
    print(f"yv post: {ch} numbers changed on {len(y['T'])} stocks, inputs read {y['read']}, blanked {late}")
