"""Write SEC EDGAR / Zacks numbers (sec.json from kit/sec.py) into the report datasets, for holdings and wish list alike (REPORT = WEBSITE: Tickerwise
reads the same datasets). HANDOVER.md "SEC switch" (Zev, Dec 26, 2026: "lean on SEC EDGAR data as much as possible because that's free"; "I want EPS
estimates to come from Zacks").

usage: python3 kit/secwx.py DATADIR [--sec sec.json] [--only T1,T2] [--report check.json]
DATADIR holds the dataset files: fincharts.json, wishx.json (joined: kit/wxparts.py join), goodwill.json, fiscal.json, capital.json, erscore.json.
They are rewritten in place (wishx.json stays joined; split it with kit/wxparts.py before publishing).

What changes, per stock that has rows already (new stocks get theirs when their build batch writes the wishx t/ta rows and runs this script):
- quarterly A rows (fincharts for holdings, wishx k:'fc' for the wish list): last 9 SEC quarters {p, k:'A', rev, ni, op, fcf, gm, npm, yoy};
  holdings keep Fiscal.ai's forward P/E and P/S per quarter-end (fpe/fps, matched by label), the only source with that history.
- E rows: EPS from Wall Street consensus via Nasdaq.com, ni = EPS x latest SEC diluted shares; revenue = the existing Fiscal.ai estimate for that
  quarter where present, else Yahoo's estimate (current and next quarter only); holdings keep Fiscal.ai's operating profit / FCF estimates.
- fs rows (wish list): op / net / fcf / gross margin of the last 4 SEC quarters. zx rows (wishx) and erscore k:'zx' (holdings): employees from Yahoo.
- goodwill dataset: balances, trends, growth, deal cash (4 quarters), write-downs (8 quarters) and the score from SEC; flag and note are kept when
  the numbers did not move, otherwise rebuilt from the same rules as the Nov 15, 2026 build.
- fiscal (holdings) shares block and capital / wishx cap rows: share counts and YoY / QoQ change from SEC cover-page shares outstanding.
Kept on Fiscal.ai / TipRanks: foreign filers (no us-gaap quarters: sec.json miss, FOREIGN below) and stocks whose latest SEC quarter is stale."""
import json, sys, os, re, argparse, datetime
a = argparse.ArgumentParser(); a.add_argument('dir'); a.add_argument('--sec', default='/home/claude/tw2/data/sec.json'); a.add_argument('--only'); a.add_argument('--report')
o = a.parse_args(); Dd = o.dir.rstrip('/') + '/'
S = json.load(open(o.sec)); ST = S['T']; READ = S.get('read')
ONLY = set(o.only.split(',')) if o.only else None
FOREIGN = {'NIO', 'XPEV', 'BZUN', 'CCJ', 'SHOP', 'ESLT', 'ANT', 'DPRO'} | {m.split(':')[0] for m in S.get('miss', []) if m.endswith(':nogaap')}
SRC = 'SEC EDGAR filings (10-Q / 10-K XBRL)'
EST = 'Wall Street consensus EPS via Nasdaq.com (net income = EPS x latest SEC diluted shares); revenue: Fiscal.ai estimate where present, else Yahoo (current and next quarter)'
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
L = lambda f: json.load(open(Dd + f)) if os.path.exists(Dd + f) else None
def mi(p):  # "Sep 26" -> month index
    try: return MON.index(p[:3]) + 12 * (2000 + int(p[-2:]))
    except Exception: return None
def match(p, rows, k=None):  # same label, else +-1 month
    m = mi(p); best = None
    for r in rows or []:
        if k and r.get('k') != k: continue
        d = abs((mi(r.get('p', '')) or -99) - m) if m is not None else 99
        if d <= 1 and (best is None or d < best[0]): best = (d, r)
    return best[1] if best else None
r1 = lambda x, n=1: None if x is None else round(x, n)
use = lambda t: t in ST and t not in FOREIGN and not ST[t]['stale'] and (ONLY is None or t in ONLY)
log = {'A': [], 'kept': {}, 'gw': [], 'gw_new': [], 'fs': [], 'emp': [], 'sh': []}


def arows(t, old_rows, keep_ratio):
    s = ST[t]; out = []
    for q in s['q'][-9:]:
        r = {'p': q['p'], 'k': 'A', 'rev': r1(q['rev'], 2), 'ni': r1(q['ni'], 2), 'op': r1(q['op'], 2), 'fcf': r1(q['fcf'], 2), 'gm': r1(q['gm']), 'npm': r1(q['npm']), 'yoy': r1(q['yoy'])}
        if keep_ratio:
            m = match(q['p'], old_rows, 'A')
            for k in ('fpe', 'fps'):
                if m and m.get(k) is not None: r[k] = m[k]
        out.append(r)
    return out


def erows(t, old_rows, holding):
    s = ST[t]; last = mi(s['q'][-1]['p']); out = []; revA = {x['p']: x['rev'] for x in s['q']}
    oldE = [x for x in (old_rows or []) if x.get('k') == 'E']
    for e in s['e']:
        m = mi(e['p'])
        if m is None or m <= last: continue
        old = match(e['p'], oldE); y = next((x for x in s['ye'] if abs((mi(x['p']) or -99) - m) <= 1), None)
        rev = old['rev'] if old and old.get('rev') is not None and old.get('_fai', True) else (y['rev'] if y else None)
        ya = next((v for p, v in revA.items() if mi(p) is not None and abs(mi(p) - (m - 12)) <= 1), None)
        r = {'p': e['p'], 'k': 'E', 'rev': r1(rev, 2), 'ni': r1(e['ni']), 'eps': e['eps'], 'n': e['n'], 'op': None, 'fcf': None, 'gm': None,
             'npm': r1(100 * e['ni'] / rev) if e['ni'] is not None and rev else None, 'yoy': r1(100 * (rev / ya - 1)) if rev and ya else None}
        if holding and old:
            for k in ('op', 'fcf', 'fpe', 'fps'):
                if old.get(k) is not None: r[k] = old[k]
        out.append(r)
    return out[:5]


# ---- holdings: fincharts
F = L('fincharts.json') or []
for row in F:
    t = row['ticker']
    if not use(t): log['kept'][t] = 'foreign filer' if t in FOREIGN else ('no SEC quarters' if t not in ST else ('stale SEC data' if t in ST and ST[t]['stale'] else 'not selected')); continue
    old = row.get('rows') or []
    row['rows'] = arows(t, old, True) + erows(t, old, True)
    row.update({'source': SRC, 'est_src': EST, 'read': READ, 'units': 'USD millions'}); log['A'].append(t)
json.dump(F, open(Dd + 'fincharts.json', 'w'), separators=(',', ':'))

# ---- wish list: wishx fc / fs / zx / cap rows
W = L('wishx.json') or []
hold = {r['ticker'] for r in F}
by = {}
for r in W:
    if isinstance(r, dict) and r.get('ticker'): by.setdefault(r['ticker'], {})[r.get('k')] = r
for t, K in by.items():
    if not use(t):
        if t not in log['kept']: log['kept'][t] = 'foreign filer' if t in FOREIGN else ('no SEC quarters' if t not in ST else ('stale SEC data' if t in ST and ST[t]['stale'] else 'not selected'))
        continue
    s = ST[t]; fc = K.get('fc')
    if fc is not None:
        old = fc.get('rows') or []
        fai = 'Fiscal.ai' in (fc.get('est_src') or '')
        for x in old: x['_fai'] = fai
        fc['rows'] = arows(t, old, False) + erows(t, old, False)
        for x in old: x.pop('_fai', None)
        fc.update({'source': SRC, 'est_src': EST, 'as_of': READ}); fc.pop('notes', None); log['A'].append(t)
    tt = s['ttm']
    if tt['rev']:
        fs = K.get('fs')
        if fs is None and 't' in K:
            fs = {'k': 'fs', 'ticker': t}; W.append(fs)
        if fs is not None:
            new = {'op': tt['opm'], 'net': tt['npm'], 'fcf': tt['fcfm'], 'gross': tt['gm']}
            # a margin the filings do not give (insurers tag no capital spending, so no FCF) keeps its Fiscal.ai value, named in src
            kept = [k for k, v in new.items() if v is None and fs.get(k) is not None and 'SEC' not in str(fs.get('src', ''))]
            for k in kept: new[k] = fs[k]
            NM = {'op': 'operating', 'net': 'net', 'fcf': 'free-cash-flow', 'gross': 'gross'}
            fs.update(dict(new, read=READ, src='SEC EDGAR filings, last 4 quarters (' + ' to '.join(tt['q'] or []) + ')' + ('; ' + ', '.join(NM[k] for k in kept) + ' margin from Fiscal.ai company statistics' if kept else '')))
            log['fs'].append(t)
    zx = K.get('zx')
    if zx is not None and s.get('emp'):
        zx.update({'emp': s['emp'], 'emp_src': 'Yahoo Finance', 'read': READ}); log['emp'].append(t)
    cap = K.get('cap')
    if cap is not None and s.get('sh_yoy') is not None:
        cap.update({'shares_yoy_pct': s['sh_yoy'], 'shares_qoq_pct': s['sh_qoq'], 'shares_m': s['shares_m'], 'shares_src': 'SEC EDGAR (cover-page shares outstanding, ' + str(s['sh_end']) + ')'}); log['sh'].append(t)
json.dump(W, open(Dd + 'wishx.json', 'w'), separators=(',', ':'))

# ---- holdings: employees in erscore k:'zx', shares in fiscal and capital
E = L('erscore.json')
if E:
    for r in E:
        t = r.get('ticker')
        if r.get('k') == 'zx' and use(t) and ST[t].get('emp'):
            r.update({'emp': ST[t]['emp'], 'emp_src': 'Yahoo Finance', 'read': READ}); log['emp'].append(t)
    json.dump(E, open(Dd + 'erscore.json', 'w'), separators=(',', ':'))
FI = L('fiscal.json')
if FI:
    for r in FI:
        t = r['ticker']
        if not use(t) or not ST[t].get('sh_t'): continue
        s = ST[t]; sh = s['sh_t'][-8:]
        dl = {}
        for e, v in s['dil_t']: dl[e] = v
        r['shares'] = {'periods': [MON[int(e[5:7]) - 1] + " '" + e[2:4] for e, v in sh], 'diluted_m': [(lambda x: None if x is None else round(x))(next((v for e2, v in (s['dil_t'] or []) if abs((datetime.date.fromisoformat(e2) - datetime.date.fromisoformat(e)).days) <= 45), None)) for e, v in sh],
                       'outstanding_m': [round(v) for e, v in sh], 'yoy_pct': s['sh_yoy'], 'qoq_pct': s['sh_qoq'], 'basis': 'shares outstanding (SEC cover page)', 'src': 'SEC EDGAR'}
        log['sh'].append(t)
    json.dump(FI, open(Dd + 'fiscal.json', 'w'), separators=(',', ':'))
CA = L('capital.json')
if CA:
    pat = re.compile(r'Share-change % from stockanalysis\.com \(read [^)]*\): [+\-−]?[\d.]+% YoY / [+\-−]?[\d.]+% QoQ')
    for r in CA:
        t = r.get('ticker')
        if not use(t) or ST[t].get('sh_yoy') is None: continue
        s = ST[t]; frag = 'Share change from SEC filings (cover page, ' + str(s['sh_end']) + '): ' + '%+.2f%% YoY / %+.2f%% QoQ' % (s['sh_yoy'], s['sh_qoq'] or 0)
        r.update({'shares_yoy_pct': s['sh_yoy'], 'shares_qoq_pct': s['sh_qoq'], 'shares_src': 'SEC EDGAR (cover-page shares outstanding)'})
        r['note'] = pat.sub(frag, r.get('note') or '', count=1) if pat.search(r.get('note') or '') else frag + '. ' + (r.get('note') or '')
    json.dump(CA, open(Dd + 'capital.json', 'w'), separators=(',', ':'))

# ---- goodwill dataset (Nov 15, 2026 method; weights A 30, B 20, C 20, D 15, E 15)
G = L('goodwill.json') or []
gby = {g['t']: g for g in G}
EXCL = {'BMNR', 'NFLX'}  # intangibles are ETH holdings / the content library: kept as built by hand
cap_rows = {r['ticker']: r for r in (CA or [])}
def lin(x, good, bad):
    if x is None: return None
    if good < bad: return 100 if x <= good else 0 if x >= bad else 100 * (bad - x) / (bad - good)
    return 100 if x >= good else 0 if x <= bad else 100 * (x - bad) / (good - bad)
def base(sc):
    Wt = {'A': 30, 'B': 20, 'C': 20, 'D': 15, 'E': 15}; n = sum(Wt[k] * v for k, v in sc.items() if v is not None); d = sum(Wt[k] for k, v in sc.items() if v is not None)
    return n / d if d else None
def flag(g):
    if g['gia_ta'] is not None and g['gia_ta'] < 10: return 'Not material'
    if g['imp'] and g['gw'] and g['imp'] >= 0.01 * g['gw']: return 'Write-down taken'
    if g['gw_4q'] is not None and g['gw_4q'] >= 30 and (g['gw_ta'] or 0) >= 5: return 'Big new deal'
    if g['tbv'] is not None and g['tbv'] < 0: return 'Negative tangible book'
    if g['gia_ta'] is not None and g['gia_ta'] >= 50: return 'Goodwill-heavy'
    return 'Low' if (g['gia_ta'] or 0) < 25 else 'Moderate'
M = lambda v: '—' if v is None else ('$%.2fB' % (v / 1000) if abs(v) >= 1000 else '$%dM' % round(v))
def note(g):
    s = 'Goodwill %s and intangibles %s are %s%% of assets (goodwill alone %s%%).' % (M(g['gw']), M(g['ia']), g['gia_ta'], g['gw_ta'])
    if g['gw_new']: s += ' Goodwill is new in the last 4 quarters.'
    elif g['gw_4q'] is not None: s += ' Goodwill changed %+.1f%% in 4 quarters' % g['gw_4q'] + (', revenue %+.1f%%.' % g['rev_4q'] if g['rev_4q'] is not None else '.')
    if g['cash_acq']: s += ' %s cash paid for acquisitions in the last 4 quarters.' % M(g['cash_acq'])
    if g['imp']: s += ' %s of goodwill/intangible write-downs in the last 8 quarters.' % M(g['imp'])
    if g['tbv'] is not None and g['tbv'] < 0: s += ' Tangible book value is negative (%s).' % M(g['tbv'])
    return s + ' Source: SEC EDGAR filings.'
for t in sorted(set(by) | hold):
    if t in EXCL or not use(t): continue
    s = ST[t]; bs = s['bs']
    if bs.get('assets') is None: continue
    if t not in gby and 't' not in by.get(t, {}) and t not in hold: continue
    old = gby.get(t); gw = bs['goodwill'] or 0; ia = bs['intangibles'] or 0; ta = bs['assets']; eq = bs['equity']
    gwt = s['gw_t']; iat = s['ia_t']
    gw4 = gwt[-5][1] if len(gwt) >= 5 else None; gw1 = gwt[-2][1] if len(gwt) >= 2 else None
    q = s['q']; rv4 = sum(x['rev'] for x in q[-4:]) if len(q) >= 4 else None; rp4 = sum(x['rev'] for x in q[-8:-4]) if len(q) >= 8 else None
    g = {'t': t, 'own': 1 if t in hold else 0, 'asof': gwt[-1][0] if gwt else None, 'gw': round(gw), 'ia': round(ia), 'ta': round(ta), 'eq': r1(eq, 0),
         'gw_t': [[l, r1(v, 0)] for l, v in gwt], 'ia_t': [[l, r1(v, 0)] for l, v in iat],
         'gw_q': r1(100 * (gw / gw1 - 1)) if gw1 else None, 'gw_4q': r1(100 * (gw / gw4 - 1)) if gw4 else None, 'gw_new': 1 if (gw4 in (0, None) and gw > 0 and len(gwt) >= 5) else 0,
         'gw4_from': gwt[-5][0] if len(gwt) >= 5 else None, 'rev_4q': r1(100 * (rv4 / rp4 - 1)) if rv4 and rp4 else None,
         'gia_ta': r1(100 * (gw + ia) / ta), 'gia_eq': r1(100 * (gw + ia) / eq) if eq else None, 'gw_ta': r1(100 * gw / ta),
         'tbv': round(eq - gw - ia) if eq is not None else None, 'sh': r1(s['shares_m'], 0), 'sh_src': 'SEC EDGAR cover-page shares outstanding',
         'imp': r1(s['writedowns_8q'] or 0, 0), 'imp_l': [[e, r1(v, 0)] for e, v in s['wd_q']], 'cash_acq': r1(s['deals_4q'], 0), 'cf': 1, 'read': READ, 'src': 'SEC EDGAR filings'}
    g['tbvps'] = r1(g['tbv'] / s['shares_m'], 2) if g['tbv'] is not None and s['shares_m'] else None
    for k in ('stk', 'mc', 'stk_mc', 'd_tracked', 'crypto', 'gw_na', 'drops'):
        g[k] = old.get(k) if old else ({'stk': 0, 'stk_mc': None, 'd_tracked': 1 if t in hold else 0, 'crypto': 0, 'gw_na': 0, 'drops': []}.get(k))
    if g['mc'] is None and old is None: g['mc'] = None
    sc = {'A': lin(g['gia_ta'], 10, 60), 'B': (0 if g['tbv'] is not None and g['tbv'] <= 0 else lin(100 * g['tbv'] / eq, 80, 0) if g['tbv'] is not None and eq else None),
          'C': (100 if (g['gw_4q'] is not None and g['gw_4q'] < 5) or g['gw_ta'] < 5 else (0 if g['gw_new'] else (lin((g['gw_4q'] or 0) - (g['rev_4q'] or 0), 0, 200)))),
          'D': (lin(g['stk_mc'], 0, 25) if g['d_tracked'] and g['stk_mc'] is not None else None), 'E': lin(100 * g['imp'] / gw if gw else 0, 0, 20)}
    if g['gw_ta'] < 5 and gw == 0: sc['E'] = 100
    b = base(sc); off = 0; g['adj'] = old.get('adj', 0) if old else 0
    if old:
        ob = base(old['sc']); off = (old['score'] - round(ob)) if ob is not None else 0
    g['sc'] = {k: (None if v is None else round(v)) for k, v in sc.items()}
    g['score'] = max(0, min(100, round(b) + off)) if b is not None else None
    moved = (not old) or any(old.get(k) is None or abs((g[k] or 0) - (old.get(k) or 0)) > max(2, 0.02 * abs(old.get(k) or 0)) for k in ('gw', 'ia', 'ta')) or abs((g['gw_4q'] or 0) - (old.get('gw_4q') or 0)) > 5 or abs((g['imp'] or 0) - (old.get('imp') or 0)) > max(5, 0.05 * abs(old.get('imp') or 0)) or abs((g['cash_acq'] or 0) - (old.get('cash_acq') or 0)) > max(5, 0.1 * abs(old.get('cash_acq') or 0))
    if old and not moved: g['flag'], g['note'] = old['flag'], old['note']
    else: g['flag'], g['note'] = flag(g), note(g)
    if old: old.clear(); old.update(g); log['gw'].append(t)
    else: G.append(g); gby[t] = g; log['gw_new'].append(t)
json.dump(G, open(Dd + 'goodwill.json', 'w'), separators=(',', ':'))
print('secwx: quarters', len(log['A']), '| fs', len(log['fs']), '| employees', len(log['emp']), '| shares', len(log['sh']), '| goodwill updated', len(log['gw']), 'new', len(log['gw_new']),
      '| kept on old source:', ', '.join('%s (%s)' % kv for kv in sorted(log['kept'].items())))
if o.report: json.dump(log, open(o.report, 'w'), indent=0)
