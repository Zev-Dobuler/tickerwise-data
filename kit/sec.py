"""Builds company numbers from SEC EDGAR (sec_raw.json from kit/sec.js) and Zacks EPS estimates via Nasdaq (nq_raw.json from pullNQ in kit/sec.js).
Output /home/claude/tw2/data/sec.json = {read, src, T: {ticker: {
   q:  last 9 reported quarters [{p:"Sep 26", end, rev, ni, op, fcf, gm, npm, opm, fcfm, yoy}] (USD millions, margins in %),
   e:  EPS estimate quarters [{p:"Dec 26", eps, n}] (Zacks consensus via Nasdaq; ni for a chart row = eps x latest diluted shares),
   ttm: {rev, ni, op, fcf, gm, npm, opm, fcfm} last 4 quarters,
   bs: {end, goodwill, intangibles, assets, cash, ltdebt, equity, gw_pct (goodwill+intangibles as % of assets), gw_yoy (%)},
   deals_4q, writedowns_8q (USD millions), shares_m (latest), dil_m (latest diluted),
   tags: {rev, ni}}}, miss}.
Labels: the month a quarter ends ("Sep 26"), the same convention as Nasdaq's estimate quarters. This file is the SEC/Zacks source that replaces
Fiscal.ai's quarters, margins, balance sheet and EPS estimates once HANDOVER.md marks those items LIVE. Usage: python3 kit/sec.py [sec_raw] [nq_raw] [out]"""
import json, sys, os, datetime
D = '/home/claude/tw2/data/'
A = sys.argv[1:] + [None] * 3
raw = json.load(open(A[0] or D + 'sec_raw.json'))
nq = json.load(open(A[1] or D + 'nq_raw.json')) if os.path.exists(A[1] or D + 'nq_raw.json') else {'T': {}}
OUT = A[2] or D + 'sec.json'
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
lab = lambda e: (lambda d: MON[d.month - 1] + ' ' + str(d.year)[2:])(datetime.date.fromisoformat(e))
def near(series, end, days=20):
    if not series: return None
    d0 = datetime.date.fromisoformat(end); best = None
    for e, v in series:
        dd = abs((datetime.date.fromisoformat(e) - d0).days)
        if dd <= days and (best is None or dd < best[0]): best = (dd, v)
    return None if best is None else best[1]
pct = lambda a, b: round(100 * a / b, 1) if a is not None and b else None
out = {}
for t, r in raw.get('T', {}).items():
    Q = r.get('Q') or {}; I = r.get('I') or {}; rev = Q.get('rev') or []
    if not rev: continue
    rows = []
    for end, rv in rev[-13:]:
        ni = near(Q.get('ni'), end); op = near(Q.get('op'), end); cfo = near(Q.get('cfo'), end); cap = near(Q.get('cap'), end)
        gp = near(Q.get('gp'), end); cor = near(Q.get('cor'), end)
        if gp is None and cor is not None: gp = round(rv - cor, 2)
        fcf = round(cfo - cap, 2) if cfo is not None and cap is not None else None
        ya = near(rev, (datetime.date.fromisoformat(end) - datetime.timedelta(364)).isoformat(), 25)
        rows.append({'p': lab(end), 'end': end, 'rev': rv, 'ni': ni, 'op': op, 'fcf': fcf, 'gm': pct(gp, rv), 'npm': pct(ni, rv), 'opm': pct(op, rv), 'fcfm': pct(fcf, rv),
                     'yoy': round(100 * (rv / ya - 1), 1) if ya else None})
    rows = rows[-9:]; last4 = rows[-4:]
    s = lambda k: round(sum(x[k] for x in last4), 2) if len(last4) == 4 and all(x[k] is not None for x in last4) else None
    ttm = {'rev': s('rev'), 'ni': s('ni'), 'op': s('op'), 'fcf': s('fcf')}
    gps = [near(Q.get('gp'), x['end']) for x in last4]
    ttm.update({'gm': pct(sum(gps), ttm['rev']) if all(g is not None for g in gps) and ttm['rev'] else None, 'npm': pct(ttm['ni'], ttm['rev']), 'opm': pct(ttm['op'], ttm['rev']), 'fcfm': pct(ttm['fcf'], ttm['rev'])})
    last = lambda k: (I.get(k) or [[None, None]])[-1]
    gw, ia, asx = last('gw'), last('ia'), last('as')
    bs_end = asx[0]
    gwv = near(I.get('gw'), bs_end, 5) if bs_end else None; iav = near(I.get('ia'), bs_end, 5) if bs_end else None
    gw_prev = near(I.get('gw'), (datetime.date.fromisoformat(bs_end) - datetime.timedelta(365)).isoformat(), 40) if bs_end and gwv is not None else None
    bs = {'end': bs_end, 'goodwill': gwv, 'intangibles': iav, 'assets': asx[1], 'cash': near(I.get('cash'), bs_end, 5) if bs_end else None,
          'ltdebt': near(I.get('ltd'), bs_end, 5) if bs_end else None, 'equity': near(I.get('eq'), bs_end, 5) if bs_end else None,
          'gw_pct': pct((gwv or 0) + (iav or 0), asx[1]) if asx[1] else None, 'gw_yoy': round(100 * (gwv / gw_prev - 1), 1) if gwv and gw_prev else None}
    acq = [v for e, v in (Q.get('acq') or [])][-4:]
    wd = [v for e, v in (Q.get('gwi') or [])][-8:] + [v for e, v in (Q.get('iai') or [])][-8:]
    dil = (Q.get('dil') or [[None, None]])[-1][1]
    est = [{'p': f[0][:3] + ' ' + f[0][-2:], 'eps': f[1], 'n': f[2]} for f in (nq.get('T', {}).get(t) or []) if f and f[1] is not None]
    for x in est: x['ni'] = round(x['eps'] * dil, 1) if dil else None
    out[t] = {'q': rows, 'e': est, 'ttm': ttm, 'bs': bs, 'deals_4q': round(sum(acq), 2) if acq else None, 'writedowns_8q': round(sum(wd), 2) if wd else None,
              'shares_m': (r.get('sh') or [[None, None]])[-1][1], 'dil_m': dil, 'tags': {'rev': r.get('rt'), 'ni': r.get('nt')}}
json.dump({'read': raw.get('read'), 'src': raw.get('src') + ' + ' + nq.get('src', 'Zacks consensus via Nasdaq.com'), 'T': out, 'miss': raw.get('miss', [])}, open(OUT, 'w'), separators=(',', ':'))
print('sec:', len(out), 'companies,', sum(1 for v in out.values() if v['e']), 'with Zacks EPS estimates; not on SEC XBRL:', ' '.join(raw.get('miss', [])) or 'none')
