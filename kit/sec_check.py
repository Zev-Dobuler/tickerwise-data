"""Side-by-side check of SEC EDGAR numbers (sec.json) against the numbers the report stored before the switch (HANDOVER.md "SEC switch": mark an item
LIVE only after its build is checked side by side on every stock). Run it BEFORE kit/secwx.py rewrites the datasets.
usage: python3 kit/sec_check.py DATADIR [--sec sec.json] [--out check.json]
Compares, quarter by quarter (labels matched by month, +-1):
  fincharts (holdings, Fiscal.ai): rev, ni, op, fcf (USD millions) and gm (points)
  wishx k:'fc' A rows (wish list; TipRanks earnings history): rev, ni
  wishx k:'fs' (Fiscal.ai last-12-month statistics): op, net, fcf, gross margin (points)
  goodwill (Fiscal.ai balance sheets): goodwill, intangibles, total assets, equity at the row's quarter
A value matches when it is within 1% (USD fields; at least $0.5M) or 1 point (margins). Prints match % per field and, per stock, every
mismatch with the standing reason when one applies (banks, net income definition, free cash flow definition, gross margin cost basis)."""
import json, os, sys, argparse, collections
a = argparse.ArgumentParser(); a.add_argument('dir'); a.add_argument('--sec', default='/home/claude/tw2/data/sec.json'); a.add_argument('--out')
o = a.parse_args(); Dd = o.dir.rstrip('/') + '/'
S = json.load(open(o.sec))['T']
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
def mi(p):
    try: return MON.index(p[:3]) + 12 * (2000 + int(p[-2:]))
    except Exception: return None
def qlab(p): return p.replace(" '", ' ')  # goodwill labels "Sep '26"
BANK = {'JPM', 'BAC', 'C', 'WFC', 'GS', 'MS', 'SCHW', 'IBKR', 'SOFI', 'USB', 'PNC', 'TFC', 'BNY', 'STT', 'NTRS', 'FITB', 'MTB', 'HBAN', 'RF', 'KEY', 'CFG', 'SYF', 'COF', 'AXP',
        'RJF', 'HOOD', 'RKT', 'BLK', 'TROW', 'BEN', 'IVZ', 'AMP', 'ALLY', 'EWBC', 'PNFP', 'FCNCA', 'CG', 'EVR', 'VIRT', 'SEIC', 'NU', 'COIN', 'APO', 'KKR', 'BX', 'ARES', 'OWL', 'TPG',
        'NDAQ', 'ICE', 'CME', 'CBOE'}
REASON = {'rev_bank': 'bank / broker: revenue after interest costs (RevenuesNetOfInterestExpense, or net interest income + noninterest income), the basis estimates use; the stored figure is before interest costs',
          'ni': 'net income = NetIncomeLoss (attributable to the company); the stored figure is net income to common shareholders (after preferred dividends) or includes minority interests',
          'fcf': 'free cash flow = operating cash flow minus purchases of property and equipment as tagged in the filing; Fiscal.ai subtracts its own capex line (can include software, leases or other investments)',
          'gm': 'gross margin from GrossProfit (or revenue minus CostOfRevenue) as filed; Fiscal.ai rebuilds cost of revenue (often moving depreciation or other costs)',
          'op': 'operating income = OperatingIncomeLoss as filed; Fiscal.ai\'s Operating Profit can exclude items the filing keeps in operating income',
          'rev_tr': 'TipRanks revenue basis (totalRevenue) differs from the filing\'s revenue line',
          'stale': 'SEC companyfacts has no facts after the date shown for this company (all tags); it stays on the old source until SEC catches up',
          'bal': 'balance from the SEC filing as of the same quarter-end; Fiscal.ai standardizes some lines (e.g. intangibles incl. or excl. software, equity incl. minority interests)'}
ok = lambda x, y, pct: x is not None and y is not None and (abs(x - y) <= 1.0 if pct else abs(x - y) <= max(0.01 * abs(y), 0.5))
stat = collections.defaultdict(lambda: [0, 0]); per = collections.defaultdict(list); compared = set()
def cmp(src, t, field, label, new, old, pct=False):
    if old is None or new is None: return
    k = src + ':' + field; stat[k][1] += 1; compared.add(t)
    if ok(new, old, pct): stat[k][0] += 1
    else: per[t].append((src, field, label, new, old))
def secq(t, p):
    m = mi(p)
    for q in S[t]['q']:
        if m is not None and abs((mi(q['p']) or -99) - m) <= 1: return q
L = lambda f: json.load(open(Dd + f)) if os.path.exists(Dd + f) else []
for r in L('fincharts.json'):
    t = r['ticker']
    if t not in S or S[t]['stale']: continue
    for x in r.get('rows') or []:
        if x.get('k') != 'A': continue
        q = secq(t, x['p'])
        if not q: continue
        for f in ('rev', 'ni', 'op', 'fcf'): cmp('fincharts', t, f, x['p'], q[f], x.get(f))
        cmp('fincharts', t, 'gm', x['p'], q['gm'], x.get('gm'), True)
W = L('wishx.json')
for r in W:
    t = r.get('ticker')
    if t not in S or S[t]['stale']: continue
    if r.get('k') == 'fc':
        for x in r.get('rows') or []:
            if x.get('k') != 'A': continue
            q = secq(t, x['p'])
            if q:
                for f in ('rev', 'ni'): cmp('wishx_fc', t, f, x['p'], q[f], x.get(f))
    elif r.get('k') == 'fs':
        # Fiscal.ai statistics were read on r['read']: compare with the SEC 12 months that were reported by then (quarters ending 25+ days before the read)
        import datetime
        rd = r.get('read') or '2099-12-31'; cut = (datetime.date.fromisoformat(rd[:10]) - datetime.timedelta(25)).isoformat()
        Q4 = [q for q in S[t]['q'] if q['end'] <= cut][-4:]
        if len(Q4) < 4: continue
        sm = lambda k: sum(q[k] for q in Q4) if all(q[k] is not None for q in Q4) else None
        rv = sm('rev'); pc = lambda k: round(100 * sm(k) / rv, 1) if rv and sm(k) is not None else None
        lab = Q4[0]['p'] + '-' + Q4[-1]['p']
        for f, g in (('op', 'op'), ('net', 'ni'), ('fcf', 'fcf'), ('gross', 'gp')): cmp('fs', t, f, lab, pc(g), r.get(f), True)
for g in L('goodwill.json'):
    t = g['t']
    if t not in S or S[t]['stale'] or not g.get('asof'): continue
    s = S[t]; lab = qlab(g['asof'])
    for key, fld in (('gw', 'gw_t'), ('ia', 'ia_t'), ('ta', 'as_t'), ('eq', 'eq_t')):
        v = next((val for l, val in s[fld] if qlab(l) == lab), None)
        cmp('goodwill', t, key, lab, v, g.get(key))
def why(t, src, f):
    if t in BANK and f == 'rev': return 'rev_bank'
    if f in ('ni', 'net'): return 'ni'
    if f in ('fcf',): return 'fcf'
    if f in ('gm', 'gross'): return 'gm'
    if f in ('op',): return 'op'
    if src == 'wishx_fc' and f == 'rev': return 'rev_tr'
    if src == 'goodwill': return 'bal'
    return None
res = {'fields': {k: {'match': v[0], 'n': v[1], 'pct': round(100 * v[0] / v[1], 1) if v[1] else None} for k, v in sorted(stat.items())},
       'stocks': len(compared), 'all_match': sorted(t for t in compared if not per.get(t)), 'mismatch': {}, 'reasons': REASON,
       'stale': sorted(t for t, v in S.items() if v['stale'])}
for t, L2 in sorted(per.items()):
    res['mismatch'][t] = [{'src': s, 'field': f, 'q': l, 'sec': n, 'old': ol, 'diff_pct': round(100 * (n / ol - 1), 1) if ol else None, 'reason': why(t, s, f)} for s, f, l, n, ol in L2]
tot = [sum(v[0] for v in stat.values()), sum(v[1] for v in stat.values())]
res['total'] = {'match': tot[0], 'n': tot[1], 'pct': round(100 * tot[0] / tot[1], 1) if tot[1] else None}
print('compared', len(compared), 'stocks,', tot[1], 'numbers:', res['total']['pct'], '% within 1%')
for k, v in res['fields'].items(): print('  %-18s %5s%% (%d of %d)' % (k, v['pct'], v['match'], v['n']))
nor = sorted(t for t, L2 in res['mismatch'].items() if any(x['reason'] is None for x in L2))
print('stocks fully matching:', len(res['all_match']), '| with mismatches:', len(res['mismatch']), '| mismatches without a standing reason:', len(nor), ' '.join(nor))
if o.out: json.dump(res, open(o.out, 'w'), indent=1)
