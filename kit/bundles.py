import os
"""Split the skill's published data into a sibling-safe public bundle and a private (portfolio) bundle."""
import json, glob, os, sys
B = '/home/claude/tw2/'; D = B + 'data/'; W = B + 'work/'
OUT = sys.argv[1] if len(sys.argv) > 1 else B + 'prev/'
L = lambda n: json.load(open(D + n + '.json'))
rows = json.load(open(W + 'rows.json')); meta = json.load(open(W + 'meta.json'))
xj = json.load(open(W + 'x.json')); MK = json.load(open(W + 'mk.json'))
schwab = L('schwab'); H = [r['Tickers'] for r in schwab]; HS = set(H)

# ---- public stock rows: alphabetical, holdings-only fields removed ----
rows.sort(key=lambda r: r[0])
priv_run = {}
for r in rows:
    if r[14]: priv_run[r[0]] = r[14]
    r[14] = 0
# held ETFs: give them the same depth as wish-list ETFs so they don't stand out
_fin = {r['ticker'] for r in L('fincharts')}; _er = {r['ticker'] for r in L('erscore') if r.get('k') == 't' and r.get('ticker')}
HETF = [t for t in H if t not in _fin and t not in _er]
for r in rows:
    if r[0] in HETF:
        r[6][2] = r[6][3] = r[6][5] = None; r[13] = 0
X = xj['X']; priv_x = {}
for t, v in X.items():
    for k in ('nw', 'v', 'bs'):
        if k in v: priv_x.setdefault(t, {})[k] = v.pop(k)
for t in HETF: X.pop(t, None)
X = {t: v for t, v in X.items() if v}

FK = ['Zev Score', 'Zacks Score', 'Smart Score', 'Analyst Consensus', 'Analyst Price Target %', 'PEG Ratio', 'EPS Growth', 'P/E', 'Forward P/E',
      'P/E Growth', 'P/S', 'Forward P/S', 'P/S Growth', 'Revenue 1Y Growth', 'Revenue Forward 1Y CAGR', 'Revenue Fwd 2Y CAGR', 'Y/Y Revenue Growth', 'Accelerating Growth',
      'Operating Margin', 'Net Profit Margin', 'Net Income 1Y Growth', 'Free Cash Flow Margin', 'Total Employees', 'Market Cap', 'Next ER Date']
F = {}
# No Excel (Zev, Nov 22, 2026): the site's card numbers come from the report's own online-sourced accessors (kit/cardov.js), never the Excel sheet.
try: _co = json.load(open(D + 'cardov.json'))['F']
except Exception: _co = {}
_alias = {'P/S Compression': 'P/S Growth'}
for _t, _o in _co.items():
    o = {}
    for k, (v, tx) in _o.items():
        val = v if v is not None else tx
        if val in (None, '', '-', '—'): continue
        o[_alias.get(k, k)] = [val, None, ('#00B050' if isinstance(v, (int, float)) and v > 0 else '#FF0000' if isinstance(v, (int, float)) and v < 0 else None) if k in ('Analyst Price Target %',) else None]
        if k == 'P/S Compression': o['P/S Compression'] = o['P/S Growth']
    if o: F[_t] = o
for q in L('quotes'):
    if q.get('next_earnings') and q['ticker'] in F: F[q['ticker']]['Next ER Date'] = [q['next_earnings'], None, None]
# Revenue Fwd 2Y CAGR (Zev, Nov 24, 2026): yearly growth rate from the last 12 months of sales (Fiscal.ai quarters) to analysts'
# next-fiscal-year revenue estimate (Yahoo), annualised over the real time between the two. A quarter that is less than 60% of the
# other three is treated as a data error and rebuilt from the same quarter a year earlier and its reported Y/Y growth (or, when that one
# is broken too, the middle of the other three quarters).
import datetime as _dt
def _rows(r):
    x = r.get('rows'); return json.loads(x) if isinstance(x, str) else (x or [])
_FC = {r['ticker']: _rows(r) for r in L('fincharts') if r.get('ticker')}
for r in L('wishx'):
    if r.get('k') == 'fc' and r.get('ticker') and r['ticker'] not in _FC: _FC[r['ticker']] = _rows(r)
_YV = {r['ticker']: r for r in L('erscore') if r.get('k') == 'yv' and r.get('ticker')}
for r in L('wishx'):
    if r.get('k') == 'yv' and r.get('ticker') and r['ticker'] not in _YV: _YV[r['ticker']] = r
def _ttm(R):
    A = [x for x in R if x.get('k') == 'A' and x.get('rev')]
    if len(A) < 8: A4 = A[-4:]; prev = []
    else: A4 = A[-4:]; prev = A[-8:-4]
    if len(A4) < 4: return None
    out = []
    for i, q in enumerate(A4):
        others = sorted(x['rev'] for j, x in enumerate(A4) if j != i); med = others[1]
        if q['rev'] < 0.6 * med:
            po = sorted(x.get('rev') or 0 for j, x in enumerate(prev) if j != i) if len(prev) == 4 else []
            if prev and prev[i].get('rev') and q.get('yoy') is not None and po and prev[i]['rev'] >= 0.6 * po[1]: out.append(prev[i]['rev'] * (1 + q['yoy'] / 100))
            else: out.append(med)  # the year-ago quarter is broken too (e.g. Costco's May quarter on Fiscal.ai): use the middle of the other three
        else: out.append(q['rev'])
    return sum(out) * 1e6
for _t, _y in _YV.items():
    try:
        if _y.get('fx') or not _y.get('rev1') or not _y.get('fy_end') or not _y.get('mrq'): continue
        tt = _ttm(_FC.get(_t, []))
        if not tt or tt <= 0: continue
        e = _dt.date.fromisoformat(_y['fy_end']); e1 = e.replace(year=e.year + 1) if not (e.month == 2 and e.day == 29) else e.replace(year=e.year + 1, day=28)
        yrs = (e1 - _dt.date.fromisoformat(_y['mrq'])).days / 365.25
        if yrs < 0.75 or yrs > 2.6: continue
        v = ((_y['rev1'] / tt) ** (1 / yrs) - 1) * 100
        F.setdefault(_t, {})['Revenue Fwd 2Y CAGR'] = [round(v, 2), None, None]
    except Exception: pass
for r in L('wish'):  # wish-list parity: the same Next ER Date line for wish-list stocks (Yahoo earnings date)
    if r.get('k') == 's' and r.get('ed') and r['t'] in F and 'Next ER Date' not in F[r['t']]: F[r['t']]['Next ER Date'] = [r['ed'], None, None]
FK = FK + ['Gross Margin', 'P/S Compression']
# Fill gaps for wish-list stocks not in Zev's sheet (Nov 21, 2026): Smart Score, consensus and target from TipRanks, Zacks Rank from Zacks (no Excel colors; Zev Score stays blank).
_px = {r['t']: r.get('px') for r in L('wish') if r.get('k') == 's'}
for r in L('wishx'):
    if r.get('k') == 't' and r.get('px'): _px.setdefault(r['ticker'], r['px'])
for r in L('wishx'):
    t = r.get('ticker'); o = F.get(t, {}); k = r.get('k')
    if k == 'ta':
        if r.get('smart') is not None and 'Smart Score' not in o: o['Smart Score'] = [r['smart'], None, None]
        if r.get('consensus') and 'Analyst Consensus' not in o: o['Analyst Consensus'] = [r['consensus'], None, None]
        if r.get('target') and _px.get(t) and 'Analyst Price Target %' not in o: o['Analyst Price Target %'] = [round((r['target'] / _px[t] - 1) * 100, 2), None, None]
    elif k == 't':
        zr = ((r.get('zk') or {}).get('rank') or '')[:1]
        if zr.isdigit() and 'Zacks Score' not in o: o['Zacks Score'] = [int(zr), None, None]
    if o and t: F[t] = o

MARKET = ['rates', 'spx', 'fear', 'gold', 'fedodds', 'since2000', 'bets', 'breadth', 'sectors', 'recess', 'macro', 'midterm', 'crashes', 'updates']
alld = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(D + '*.json')}
dpub = {k: alld[k] for k in MARKET if k in alld}
dpub['options'] = [r for r in alld['options'] if r.get('k') != 'h' or r.get('t') in ('SPY', 'QQQ')]
dpriv = alld

# The site's card formatter treats a percent value between -3 and 3 as a fraction (an old Excel habit) and multiplies it by 100,
# so a 3% net margin showed as 300%. Send those small values as ready-made text instead (same rounding the card uses).
for _t, _o in F.items():
    for _k in ('EPS Growth', 'Revenue 1Y Growth', 'Revenue Forward 1Y CAGR', 'Y/Y Revenue Growth', 'Operating Margin', 'Net Profit Margin', 'Net Income 1Y Growth', 'Free Cash Flow Margin'):
        _a = _o.get(_k)
        if _a and isinstance(_a[0], (int, float)) and abs(_a[0]) <= 3: _a[0] = '%d%%' % round(_a[0])
import bankrev
for _r in rows:  # same rule as b1.py for the card number
    try:
        if _r[3] != 'Financials': continue
        _h = [(int(q[0].split()[1]), q[0].split()[0], q[8]) for q in _r[7][11] if q[0] and q[8]]; _a = (F.get(_r[0]) or {}).get('Y/Y Revenue Growth')
        if _a and isinstance(_a[0], (int, float)) and bankrev.bad(_a[0], _h): F[_r[0]].pop('Y/Y Revenue Growth')
    except Exception as _e: print('bankrev', _r[0], _e)
pub = {'asof': meta['asof'], 'sectors': meta['sectors'], 'RK': meta['RK'], 'R': rows, 'X': X, 'BENCH': xj['BENCH'], 'MK': MK, 'F': F}
# Analyst forecast block (same TipRanks fields for every stock): target range, rating counts, latest actions
_D = '/home/claude/tw2/data/'
_an = {}
def _anrow(a):
    if not a or not a.get('n'): return None
    tx = [[x.get('firm') or '', x.get('name') or '', x.get('pos') or '', x.get('act') or '', x.get('pt'), x.get('date')] for x in (a.get('tx') or [])[:6]]  # 6 = what every stock has today (wish list keeps 6); raise only when all stocks keep more
    return [a.get('avg'), a.get('high'), a.get('low'), a.get('n'), a.get('buy'), a.get('hold'), a.get('sell'), a.get('consensus'), a.get('read'), a.get('total12'), tx]
try:
    for r in json.load(open(_D + 'tipranks_ta.json')):
        v = _anrow(r.get('an'))
        if v: _an[r['ticker']] = v
except Exception: pass
try:
    for r in json.load(open(_D + 'wishx.json')):
        if r.get('k') == 'ta' and r['ticker'] not in _an:
            v = _anrow(r.get('an'))
            if v: _an[r['ticker']] = v
except Exception: pass
_names = {r[0] for r in rows}
pub['AN'] = {k: v for k, v in _an.items() if k in _names}
# Long-run quality stats (stockanalysis.com statistics + annual financials), same fields for every stock
_R = os.environ.get('TW_REPO') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # run.sh sets TW_REPO; the script runs from /home/claude/tw2/build, so __file__ alone points at the wrong folder
_qp = _D + 'qstats.json' if os.path.exists(_D + 'qstats.json') else os.path.join(_R, 'qs.json')
if os.path.exists(_qp):
    _q = json.load(open(_qp)); pub['QS'] = {k: v for k, v in _q.get('T', {}).items() if k in _names}; pub['QSd'] = _q.get('read')
# Bull and bear case written nightly for every stock
_bp = _D + 'bullbear.json' if os.path.exists(_D + 'bullbear.json') else os.path.join(_R, 'bb.json')
if os.path.exists(_bp):
    _b = json.load(open(_bp)); pub['BB'] = {k: v for k, v in _b.get('T', {}).items() if k in _names}; pub['BBd'] = _b.get('read')
# Zacks Style Scores + Industry Rank (kit/zs.js), same fields for every stock
_zp = _D + 'zstyle.json' if os.path.exists(_D + 'zstyle.json') else os.path.join(_R, 'zs.json')
if os.path.exists(_zp):
    _z = json.load(open(_zp)); pub['ZS'] = {k.replace('.', '-'): v for k, v in _z.get('T', {}).items() if k.replace('.', '-') in _names}; pub['ZSd'] = _z.get('read')
# Quarterly gross margin, FCF margin, forward P/E and P/S history (kit/qgm.js + kit/qh.py), same source for every stock
_hp = _D + 'qhist.json' if os.path.exists(_D + 'qhist.json') else os.path.join(_R, 'qh.json')
if os.path.exists(_hp):
    _h = json.load(open(_hp)); pub['QH'] = {k: v for k, v in _h.get('T', {}).items() if k in _names}; pub['QHd'] = _h.get('read')
# What's Happening: 30-day event log + summary written nightly for every stock (kit/wh.py)
_wp = _D + 'whatsup.json' if os.path.exists(_D + 'whatsup.json') else os.path.join(_R, 'wh.json')
if os.path.exists(_wp):
    _w = json.load(open(_wp)); pub['WH'] = {k: v for k, v in _w.get('T', {}).items() if k in _names}; pub['WHd'] = _w.get('read')
# New features (Nov 22, 2026): seasonality, segments, superinvestors, congress, ETF holders, analyst target history (kit/nx.js + kit/nx.py), same for every stock
_np = _D + 'nx.json' if os.path.exists(_D + 'nx.json') else os.path.join(_R, 'nx.json')
if os.path.exists(_np):
    _n = json.load(open(_np)); _nn = _names | {'^GSPC'}
    pub['NX'] = {k: ({t: v for t, v in _n[k].items() if t in _nn} if isinstance(_n.get(k), dict) and k not in ('d', 'NEWS', 'IX', 'TOP', 'SPE') else _n.get(k)) for k in _n}
# price history for every stock in one identical format (kit/bp.py)
if os.path.exists('/home/claude/tw2/data/twpx.json'):
    _px = json.load(open('/home/claude/tw2/data/twpx.json')); _px['T'] = {k: v for k, v in _px['T'].items() if k in {r[0] for r in rows}}; pub['PX'] = _px
# One analyst-upside number everywhere: TipRanks average target vs the latest close (the same close the site shows),
# so the sheet's "Analyst Price Target %" (read at an earlier price) never disagrees with the Analyst Upside box.
try:
    if pub.get('PX') and pub.get('AN') and pub.get('F'):
        for _t, _a in pub['AN'].items():
            _p = pub['PX']['T'].get(_t)
            if not _p or not _a or not _a[0] or _t not in pub['F']: continue
            _last = sum(_p[4]) * 10 ** _p[0]
            if _last > 0:
                _f = pub['F'][_t].get('Analyst Price Target %') or [None, None, None]
                _v = round((_a[0] / _last - 1) * 100, 2)
                pub['F'][_t]['Analyst Price Target %'] = [_v, _f[1], '#00B050' if _v > 0 else '#FF0000' if _v < 0 else None]
except Exception as _e:
    print('analyst upside sync skipped:', _e)
priv = {'H': H, 'schwab': schwab, 'run': priv_run, 'X': priv_x, 'D': dpriv, 'page': open(B + 'prev/report_inline.html').read()}
for n, o in (('pub', pub), ('priv', priv)):
    s = json.dumps(o, separators=(',', ':'), ensure_ascii=False)
    open(OUT + n + '.json', 'w').write(s); print(n, len(s))
# leak check: no holdings-only marker in public
pubs = json.dumps(pub)
for w in ('Holdings Value', '% Holdings', 'Purchase Price', 'Shares Owned'):
    assert w not in pubs, w
print('public stocks', len(rows), 'holdings', len(H), 'market datasets', sorted(dpub))
