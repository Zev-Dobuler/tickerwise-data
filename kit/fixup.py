"""Accuracy pass on the public data (Zev, December 25th, 2026: "fix the 8 errors" from the site scan). run.sh runs it after fpe2.py and before seo.py.
1. Next earnings: erdates.json (Yahoo Finance; [date, 1 = Yahoo marks it as an estimate]) replaces the old dates. A date that has passed is blanked, never shown.
   NX.ER = {read, est: [tickers whose date is an estimate]}; the site adds "est." to those.
2. Beta: 5 years of monthly price returns against the S&P 500 (SPY), the usual definition (Yahoo's too). It used to be 1 year of daily moves against
   the Nasdaq 100, which made Coca-Cola and 16 others negative. Fewer than 36 months of prices = 2 years of weekly returns instead
   (December 30th, 2026; at least 78 weeks, else blank), listed in NX.BETA.wk so the site can label it.
3. Forward P/E 2Y: hidden when its earnings (Zacks) are a different kind from the ones behind Forward P/E. Test: Zacks' own next-12-month P/E must be
   within 20% of the site's Forward P/E, otherwise the two columns can't be compared (SNOW 538 vs 100). Flag 'mix'.
4. NX.SPX = [date, % change, close] of the S&P 500 index itself (strip.json), for the top bar, instead of the SPY fund.
Usage: python3 fixup.py <repo>"""
import json, gzip, os, sys, datetime, calendar
R = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/tickerwise-data'
J = lambda f: json.load(open(os.path.join(R, f)))
D0 = datetime.date(1970, 1, 1); P = os.path.join(R, 'pub.json.gz')
pub = json.loads(gzip.open(P).read()); px = J('px.json'); NX = pub.setdefault('NX', {}); F = pub.setdefault('F', {})
last = (D0 + datetime.timedelta(days=px['cd'][-1])).isoformat(); today = max(last, datetime.date.today().isoformat())
# 1. next earnings
raw = '/home/claude/tw2/data/er_raw.json'; keep = os.path.join(R, 'erdates.json')
if os.path.exists(raw):
    n = json.load(open(raw)); old = J('erdates.json') if os.path.exists(keep) else {}
    if len(n.get('T') or {}) > 100 and n.get('read', '') >= old.get('read', ''): json.dump(n, open(keep, 'w'), separators=(',', ':'))
ER = J('erdates.json') if os.path.exists(keep) else {'T': {}}; est = []; gone = []
for r in pub['R']:
    t = r[0]; y = ER['T'].get(t); e = r[7] if isinstance(r[7], list) and len(r[7]) > 10 else None
    old = (e[10] if e else None) or (F.get(t, {}).get('Next ER Date') or [None])[0]
    d, k = (y[0], y[1]) if y and y[0] and y[0] >= today else (old, 1) if old and old >= today else (None, 0)
    if old and not d: gone.append(t)
    if e: e[10] = d
    if d: F.setdefault(t, {})['Next ER Date'] = [d, None, None]
    else: F.get(t, {}).pop('Next ER Date', None)
    if d and k: est.append(t)
NX['ER'] = {'read': ER.get('read'), 'est': est}
# 2. beta
def ser(t):
    a = px['T'].get(t); o = {}
    if not a: return o
    u = 10 ** a[0]
    for ks, ds in ((px['cw'][len(px['cw']) - a[1]:], a[2]), (px['cd'][len(px['cd']) - a[3]:], a[4])):
        s = 0
        for k, d in zip(ks, ds): s += d; o[k] = s * u
    return o
S = ser('SPY')
def beta(t):
    o = ser(t); m = {}
    for k in sorted(set(o) & set(S)):
        if o[k] > 0: d = D0 + datetime.timedelta(days=k); m[d.year, d.month] = k
    K = [m[z] for z in sorted(m)][:-1][-61:]  # full months only
    a = [o[y] / o[x] - 1 for x, y in zip(K, K[1:])]; b = [S[y] / S[x] - 1 for x, y in zip(K, K[1:])]; n = len(a)
    if n < 36: return beta_wk(o), 'wk'
    return slope(a, b), 'm'
def slope(a, b):
    n = len(a); ma, mb = sum(a) / n, sum(b) / n
    return round(sum((x - ma) * (y - mb) for x, y in zip(a, b)) / sum((y - mb) ** 2 for y in b), 2)
# December 30th, 2026: 424 stocks have only ~2 years of daily prices in px.json, so the 5-year monthly beta left 653 of 826 blank.
# Fallback: weekly returns (last close of each week, from the daily closes) against the same SPY series, up to 2 years (104 weeks),
# at least 78 weeks (18 months). The 5-year monthly beta is kept wherever it exists. Tickers on the fallback go in NX.BETA.wk.
DS = set(px['cd'])
def beta_wk(o):
    w = {}
    for k in sorted(set(o) & set(S) & DS):
        if o[k] > 0: d = D0 + datetime.timedelta(days=k); w[d.isocalendar()[:2]] = k
    K = [w[z] for z in sorted(w)][-105:]
    a = [o[y] / o[x] - 1 for x, y in zip(K, K[1:])]; b = [S[y] / S[x] - 1 for x, y in zip(K, K[1:])]; n = len(a)
    return slope(a, b) if n >= 78 else None
nb = 0; bw = []
for r in pub['R']:
    r[4], how = beta(r[0]); nb += r[4] is not None
    if how == 'wk' and r[4] is not None: bw.append(r[0])
NX['BETA'] = {'m': '5-year monthly', 'wk': bw, 'wkm': '2-year weekly'}
# 3. Forward P/E 2Y
MON = {m: i for i, m in enumerate(calendar.month_abbr) if m}; TD = datetime.date.fromisoformat(last); mix = []
def fy(s): m, y = s.split(); m, y = MON[m[:3]], int(y); return datetime.date(y, m, calendar.monthrange(y, m)[1])
E = J('eps_fy.json').get('d') or {}; T = J('ts.json')['T']
for t, x in (pub.get('FP2') or {}).items():
    f = (F.get(t, {}).get('Forward P/E') or [None])[0]; p = (T.get(t) or {}).get('p')
    rows = [r for r in (E.get(t) or []) if r and r[1] is not None and fy(r[0]) >= TD]
    if x[0] is None or not isinstance(f, (int, float)) or f <= 0 or not p or len(rows) < 2: continue
    w = max(0, min(12, (fy(rows[0][0]) - TD).days / 30.44)) / 12; e1 = rows[0][1] * w + rows[1][1] * (1 - w)
    if e1 <= 0 or not .8 <= f / (p / e1) <= 1.25: x[0] = None; x[8] = 'mix'; F[t]['Forward P/E 2Y'] = [None, None, None] + x[1:]; mix.append(t)
# 5. Risk Radar words that match the number when a risk has no written note (the page used to say "Limited direct exposure" next to Exposure 9)
for r in pub['R']:
    for x in (r[13][2] if isinstance(r[13], list) and len(r[13]) > 2 and r[13][2] else []):
        if len(x) > 3 and not x[3] and isinstance(x[1], (int, float)): x[3] = 'High exposure. We have no written note on this risk yet.' if x[1] >= 7 else 'Moderate exposure.' if x[1] >= 4 else 'Limited direct exposure.'
# 4. S&P 500 index
g = next((s for s in J('strip.json')['S'] if s[0] == '^GSPC'), None) if os.path.exists(os.path.join(R, 'strip.json')) else None
NX['SPX'] = [g[4][:10], round((g[2] / g[3] - 1) * 100, 2), g[2]] if g else None
for w in ('Holdings Value', '% Holdings', 'Purchase Price', 'Shares Owned'): assert w not in json.dumps(pub), w
open(P, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
bad = [r[0] for r in pub['R'] if isinstance(r[7], list) and len(r[7]) > 10 and r[7][10] and r[7][10] < today]; assert not bad, bad
print(f"fixup: earnings dates read {ER.get('read')}, {len(est)} estimates, passed and blanked {gone}; beta on {nb} of {len(pub['R'])} ({len(bw)} from 2-year weekly); Forward P/E 2Y hidden (other earnings type) {mix}; S&P 500 {NX['SPX']}")
