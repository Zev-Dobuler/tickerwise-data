"""Builds company numbers from SEC EDGAR (sec_raw.json from kit/sec.js buildSEC) and Zacks EPS estimates via Nasdaq (nq_raw.json from pullNQ),
plus Yahoo employees and next-two-quarter revenue estimates (ye_raw.json from pullYE, optional).
Output /home/claude/tw2/data/sec.json = {read, src, T: {ticker: {
   q:  last 13 reported quarters [{p:"Sep 26", end, rev, ni, op, fcf, gp, gm, npm, opm, fcfm, yoy}] (USD millions, margins in %); the report shows the last 9,
   e:  EPS estimate quarters [{p:"Dec 26", eps, n, ni}] (Zacks consensus via Nasdaq; ni = eps x latest diluted shares),
   ye: Yahoo revenue estimates [{p, end, rev, n}] for the current and next quarter, emp: Yahoo full-time employees,
   ttm: {rev, ni, op, fcf, gp, gm, npm, opm, fcfm, q} last 4 quarters,
   bs: {end, goodwill, intangibles, assets, cash, ltdebt, equity, gw_pct (goodwill+intangibles as % of assets), gw_yoy (%)},
   gw_t / ia_t / as_t / eq_t: [[label, value], ...] last 9 quarter-end balances, deals_4q, writedowns_8q, acq_q, wd_q (USD millions),
   shares_m (latest cover-page count), sh_t, sh_yoy, sh_qoq (%), dil_m (latest diluted), dil_t, dil_yoy, stale (latest quarter older than 150 days at the read date),
   tags: {rev, ni}, fill}}, miss}.
Labels: the month that holds most of the quarter's days ("Sep 26"; a quarter ending Jan 2 or Apr 3 is Dec / Mar), the same convention as Fiscal.ai and
Nasdaq's estimate quarters. This file is the SEC/Zacks source for quarters, margins, balance sheet, goodwill, shares and EPS estimates (HANDOVER.md "SEC switch");
kit/secwx.py writes it into the report datasets. Usage: python3 kit/sec.py [sec_raw] [nq_raw] [out] [ye_raw]"""
import json, sys, os, datetime
D = '/home/claude/tw2/data/'
A = sys.argv[1:] + [None] * 4
raw = json.load(open(A[0] or D + 'sec_raw.json'))
nqp = A[1] or D + 'nq_raw.json'; nq = json.load(open(nqp)) if os.path.exists(nqp) else {'T': {}}
OUT = A[2] or D + 'sec.json'
yep = A[3] or D + 'ye_raw.json'; ye = json.load(open(yep)) if os.path.exists(yep) else {'T': {}}
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
iso = datetime.date.fromisoformat


def lab(e):
    d = iso(e)
    if d.day <= 7: d = d.replace(day=1) - datetime.timedelta(days=1)
    return MON[d.month - 1] + ' ' + str(d.year)[2:]


def qlab(e):  # balance-sheet label in the goodwill dataset's style: "Sep '26"
    l = lab(e); return l[:3] + " '" + l[4:]


def near(series, end, days=20):
    if not series: return None
    d0 = iso(end); best = None
    for e, v in series:
        dd = abs((iso(e) - d0).days)
        if dd <= days and (best is None or dd < best[0]): best = (dd, v)
    return None if best is None else best[1]


pct = lambda a, b: round(100 * a / b, 1) if a is not None and b else None
chg = lambda a, b: round(100 * (a / b - 1), 2) if a is not None and b else None
read = iso(raw.get('read') or datetime.date.today().isoformat())
out = {}
for t, r in raw.get('T', {}).items():
    Q = r.get('Q') or {}; I = r.get('I') or {}; rev = Q.get('rev') or []
    if not rev: continue
    rows = []
    for end, rv in rev[-13:]:
        ni = near(Q.get('ni'), end); op = near(Q.get('op'), end); cfo = near(Q.get('cfo'), end); cap = near(Q.get('cap'), end)
        gp = near(Q.get('gp'), end); cor = near(Q.get('cor'), end)
        if gp is None and cor is not None: gp = round(rv - cor, 2)
        fcf = near(Q.get('fcf'), end) if Q.get('fcf') else (round(cfo - cap, 2) if cfo is not None and cap is not None else None)  # compact export carries fcf directly
        ya = near(rev, (iso(end) - datetime.timedelta(364)).isoformat(), 25)
        rows.append({'p': lab(end), 'end': end, 'rev': rv, 'ni': ni, 'op': op, 'fcf': fcf, 'gp': gp, 'gm': pct(gp, rv), 'npm': pct(ni, rv), 'opm': pct(op, rv), 'fcfm': pct(fcf, rv),
                     'yoy': round(100 * (rv / ya - 1), 1) if ya else None})
    last4 = rows[-4:]
    s = lambda k: round(sum(x[k] for x in last4), 2) if len(last4) == 4 and all(x[k] is not None for x in last4) else None
    ttm = {'rev': s('rev'), 'ni': s('ni'), 'op': s('op'), 'fcf': s('fcf'), 'gp': s('gp'), 'q': [last4[0]['p'], last4[-1]['p']] if len(last4) == 4 else None}
    ttm.update({'gm': pct(ttm['gp'], ttm['rev']), 'npm': pct(ttm['ni'], ttm['rev']), 'opm': pct(ttm['op'], ttm['rev']), 'fcfm': pct(ttm['fcf'], ttm['rev'])})
    asx = (I.get('as') or [[None, None]])[-1]; bs_end = asx[0]
    at = lambda k, e, d=5: near(I.get(k), e, d) if e else None
    gwv, iav = at('gw', bs_end), at('ia', bs_end)
    gw_prev = near(I.get('gw'), (iso(bs_end) - datetime.timedelta(365)).isoformat(), 40) if bs_end and gwv is not None else None
    bs = {'end': bs_end, 'goodwill': gwv, 'intangibles': iav, 'assets': asx[1], 'cash': at('cash', bs_end), 'ltdebt': at('ltd', bs_end), 'equity': at('eq', bs_end),
          'gw_pct': pct((gwv or 0) + (iav or 0), asx[1]) if asx[1] else None, 'gw_yoy': round(100 * (gwv / gw_prev - 1), 1) if gwv and gw_prev else None}
    ends = [e for e, v in (I.get('as') or [])][-9:]
    trend = lambda k: [[qlab(e), at(k, e)] for e in ends]
    q_ends = [x['end'] for x in rows]
    inq = lambda ser, n: [[e, v] for e, v in (ser or []) if any(abs((iso(e) - iso(x)).days) <= 20 for x in q_ends[-n:])]
    acq = inq(Q.get('acq'), 4)
    wdm = {}
    for e, v in inq(Q.get('gwi'), 8) + inq(Q.get('iai'), 8): wdm[e] = wdm.get(e, 0) + v
    dil_t = Q.get('dil') or []; dil = dil_t[-1][1] if dil_t else None
    sh_t = r.get('sh') or []; shl = sh_t[-1] if sh_t else [None, None]
    sh_ya = near(sh_t, (iso(shl[0]) - datetime.timedelta(365)).isoformat(), 45) if shl[0] else None
    sh_qa = near(sh_t, (iso(shl[0]) - datetime.timedelta(91)).isoformat(), 30) if shl[0] else None
    dil_ya = near(dil_t, (iso(dil_t[-1][0]) - datetime.timedelta(364)).isoformat(), 25) if dil_t else None
    est = []; drop = []
    E = [f for f in (nq.get('T', {}).get(t) or []) if f and f[1] is not None]
    for f in E:  # a quarter 4x the median of the others (and over $1) is a feed error (e.g. BSX Jun 27 13.32 among 0.7-0.8): left out, named in eps_drop
        others = sorted(abs(x[1]) for x in E if x is not f); med = others[len(others) // 2] if others else None
        if med and abs(f[1]) > 1 and abs(f[1]) > 4 * med: drop.append(f[0]); continue
        est.append({'p': f[0][:3] + ' ' + f[0][-2:], 'eps': f[1], 'n': f[2], 'ni': round(f[1] * dil, 1) if dil else None})
    y = ye.get('T', {}).get(t) or [None, []]
    yrev = [{'p': lab(x[0]), 'end': x[0], 'rev': x[1], 'n': x[2]} for x in (y[1] or []) if x and x[1]]
    out[t] = {'name': r.get('name'), 'cik': r.get('cik'), 'q': rows, 'e': est, 'ye': yrev, 'emp': y[0], 'ttm': ttm, 'bs': bs,
              'gw_t': trend('gw'), 'ia_t': trend('ia'), 'as_t': trend('as'), 'eq_t': trend('eq'),
              'deals_4q': round(sum(v for e, v in acq), 2) if acq else None, 'acq_q': acq,
              'writedowns_8q': round(sum(wdm.values()), 2) if wdm else None, 'wd_q': sorted(wdm.items()),
              'shares_m': shl[1], 'sh_end': shl[0], 'sh_t': sh_t[-9:], 'sh_yoy': chg(shl[1], sh_ya), 'sh_qoq': chg(shl[1], sh_qa),
              'dil_m': dil, 'dil_t': dil_t[-9:], 'dil_yoy': chg(dil, dil_ya),
              'stale': (read - iso(rows[-1]['end'])).days > 150, 'eps_drop': drop, 'tags': {'rev': r.get('rt'), 'ni': r.get('nt')}, 'fill': r.get('fill', 0)}
json.dump({'read': raw.get('read'), 'src': raw.get('src') + ' + ' + nq.get('src', 'Wall Street consensus via Nasdaq.com') + (' + ' + ye['src'] if ye.get('src') else ''),
           'T': out, 'miss': raw.get('miss', [])}, open(OUT, 'w'), separators=(',', ':'))
print('sec:', len(out), 'companies,', sum(1 for v in out.values() if v['e']), 'with Zacks EPS estimates,', sum(1 for v in out.values() if v['stale']), 'stale:',
      ' '.join(t for t, v in out.items() if v['stale']), '| not on SEC XBRL:', ' '.join(raw.get('miss', [])) or 'none')
