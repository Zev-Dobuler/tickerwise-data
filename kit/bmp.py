"""Build My Portfolio: which stocks may show up, and in which category (Zev, December 29th, 2026). Runs in run.sh after s2.py.
  python3 kit/bmp.py <repo>   writes bmp.json {read, n, T: {ticker: [category, wild 0/1, market cap $B, dividend yield %, yearly swing %, value 0-100, goodwill 0-100|null, cash 0-100|null, quality 0-100|null, beta|null, US 1/0, size of the drop from the high]}}
THE RULES (shown on the page, keep both the same: RULES in site/app104.js)
 core: covered by us; Tickerwise Score 6+; worth $5B+; made money over the past year; Goodwill Score 40+; Cash & Dilution Score 40+; value 15+ (not among the priciest in its category); yearly swing under 65%;
       at least one year of prices; not being bought out (a price that has stopped moving).
 wild: a small or fast-moving company in one of the 8 wild themes; worth $300M+; Tickerwise Score 4+; Cash & Dilution Score 25+; at least 6 months of prices.
 never: funds, leveraged products, stocks without a Tickerwise Score.
The visitor's answers never let a stock in that fails these. They only change the order and the sizes (site/app104.js)."""
import json, gzip, os, sys, datetime, statistics as st, itertools
R = sys.argv[1]; J = lambda f: json.load(open(os.path.join(R, f)))
pub = json.loads(gzip.open(os.path.join(R, 'pub.json.gz')).read()); IND = J('ind.json')['T']; S2 = J('s2.json')['T']; PX = pub['PX']; F = pub['F']; num = lambda v: isinstance(v, (int, float))
f = lambda t, k: (F.get(t, {}).get(k) or [None])[0]
def cap(t):
    v = f(t, 'Market Cap')
    if num(v): return v / 1e9 if v > 1e6 else v
    try: return float(str(v).replace('$', '').replace(',', '')[:-1]) * {'T': 1000, 'B': 1, 'M': .001}[str(v)[-1]]
    except Exception: return None
SEC = {'Healthcare': 'health', 'Financial Services': 'fin', 'Consumer Cyclical': 'shop', 'Consumer Defensive': 'daily', 'Industrials': 'ind', 'Energy': 'energy', 'Utilities': 'util', 'Real Estate': 'home', 'Basic Materials': 'mat', 'Communication Services': 'media', 'Technology': 'tech'}
WILD = {'Drones & Defense': 'w-drones', 'Space': 'w-space', 'Quantum': 'w-quantum', 'eVTOL & Air Mobility': 'w-air', 'Robotics': 'w-robots', 'Fintech & Crypto': 'w-crypto', 'Power, Nuclear & Storage': 'w-power'}
rows = {}; today = PX['cd'][-1]
# how strongly a stock moves with the market when the site has no 5-year beta: weekly moves against SPY, up to two years
def wk(t): a = PX['T'][t]; u = 10 ** a[0]; c = [v * u for v in itertools.accumulate(a[4])][::-1][::5][::-1]; return [y / x - 1 if x > 0 else 0 for x, y in zip(c, c[1:])]
SW = wk('SPY')
def beta2(t):
    a = wk(t); n = min(len(a), len(SW))
    if n < 40: return None
    a, m = a[-n:], SW[-n:]; am, mm = st.mean(a), st.mean(m); return round(sum((x - am) * (y - mm) for x, y in zip(a, m)) / sum((y - mm) ** 2 for y in m), 2)
for r in pub['R']:
    t, nm, th, sec = r[0], r[1], r[2], r[3]
    if sec == 'ETFs & Funds' or t not in IND or t not in PX['T']: continue
    s0, i0 = IND[t]; a = PX['T'][t]; u = 10 ** a[0]; c = [v * u for v in itertools.accumulate(a[4])]; n = len(c); y = c[-253:]
    ch = [b / a_ - 1 for a_, b in zip(y, y[1:]) if a_ > 0]; vol = st.pstdev(ch) * 252 ** .5 * 100 if len(ch) > 60 else None; still = st.pstdev(ch[-40:]) * 252 ** .5 * 100 if len(ch) > 60 else None
    try: q = J(f'div/{t}.json'); d0 = (datetime.date(1970, 1, 1) + datetime.timedelta(today - 400)).isoformat(); L = [x[1] for x in q['h'] if x[0] > d0]; fr = q.get('f') or len(L); dy = st.median(L) * min(fr, max(len(L), 1) if len(L) < fr else fr) / c[-1] * 100 if L else 0  # the usual payment, so one-off specials don't count
    except Exception: dy = 0
    if dy > 14: dy = None  # another currency or a one-off payout: not shown as income
    k = 'def' if i0 == 'Aerospace & Defense' else 'chips' if i0.startswith('Semiconductor') or th == 'AI Infrastructure' else SEC.get(s0)
    z = S2.get(t, {}); gw = r[12][0] if isinstance(r[12], list) and r[12] else None
    rows[t] = dict(k=k, th=th, ind=i0, cap=cap(t), dy=dy, vol=vol, still=still, n=n, ws=r[-1], gw=gw, cash=(z.get('c') or [None])[0], q=(z.get('q') or [None])[0], beta=r[4] if num(r[4]) else beta2(t), net=f(t, 'Net Profit Margin'), fpe=f(t, 'Forward P/E'), fps=f(t, 'Forward P/S') or f(t, 'P/S'), peg=f(t, 'PEG Ratio'), off=r[5][0], nm=nm)
# value: the place inside its own category, 100 = cheapest. Forward P/E first (losses count as the most expensive), then PEG and price to sales
def rank(L, key, bad):
    v = sorted((key(x) if num(key(x)) and key(x) > 0 else bad, x['t']) for x in L); m = {t: 100 - 100 * i / max(1, len(v) - 1) for i, (_, t) in enumerate(v)}; return m
for t, x in rows.items(): x['t'] = t
for k, g in itertools.groupby(sorted(rows.values(), key=lambda x: str(x['k'])), key=lambda x: x['k']):
    g = list(g); A, B, C = rank(g, lambda x: x['fpe'], 1e9), rank(g, lambda x: x['peg'], 1e9), rank(g, lambda x: x['fps'], 1e9)
    for x in g: x['val'] = round(.5 * A[x['t']] + .25 * B[x['t']] + .25 * C[x['t']])
STATES = set('Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming,United States,USA'.split(','))
us = {}
for t in rows:
    try: hm = [a[1].split(', ')[-1] for a in J(f'about/{t}.json')['facts'] if a[0] == 'Home']; us[t] = 1 if not hm or len(hm[0]) == 2 or hm[0] in STATES else 0
    except Exception: us[t] = 1
out = {}; why = {}
for t, x in rows.items():
    w = WILD.get(x['th']) or ('w-bio' if x['ind'] == 'Biotechnology' else None)
    if x['ws'] is None or x['cap'] is None or x['still'] is None or x['still'] < 5: why[t] = 'no score, size or prices, or a buyout'; continue
    core = x['ws'] >= 6 and x['cap'] >= 5 and num(x['net']) and x['net'] > 0 and (x['gw'] is None or x['gw'] >= 40) and (x['cash'] is None or x['cash'] >= 40) and x['val'] >= 15 and x['vol'] and x['vol'] < 65 and x['n'] >= 250
    wild = w and x['cap'] >= .3 and x['ws'] >= 4 and (x['cash'] is None or x['cash'] >= 25) and x['n'] >= 125 and (x['vol'] >= 55 or x['cap'] < 10 or not (num(x['net']) and x['net'] > 0))
    if not (core or wild): why[t] = 'fails a rule'; continue
    k, wd = (w, 1) if wild else (x['k'], 0)
    if not k: continue
    rd = lambda v, d=0: None if v is None else round(v, d) if d else int(round(v))
    out[t] = [k, wd, rd(x['cap'], 1), rd(x['dy'], 1), rd(x['vol']), x['val'], rd(x['gw']), rd(x['cash']), rd(x['q']), x['beta'], us[t], x['off'], x['ind']]
C = {}
for t, a in sorted(out.items(), key=lambda z: -rows[z[0]]['ws']): C.setdefault(a[0], []).append(t)
assert len(out) > 200 and len(C) > 12, 'too few stocks pass: keep the old file'
json.dump({'read': pub['asof'], 'n': len(rows), 'T': out}, open(os.path.join(R, 'bmp.json'), 'w'), separators=(',', ':'))
print('bmp:', len(out), 'of', len(rows), 'pass'); 
if '-v' in sys.argv:
    for k, L in sorted(C.items()): print(k, len(L), ' '.join(f"{t}{rows[t]['ws']}" for t in L[:14]))
    print(sorted(((x['dy'], t) for t, x in rows.items() if x['dy']), reverse=True)[:14]); print([t for t in out if not us[t]][:60]); print({k: sum(1 for t in out if rows[t][k] is None) for k in ('gw', 'cash', 'q', 'beta', 'vol')})
