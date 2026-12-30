"""Forward P/E 2Y: price ÷ expected EPS for months 13-24 from today, added to pub.json.gz (F[t]['Forward P/E 2Y'] and FP2).
Same method as the site's Forward P/E (next 12 months = months left of this fiscal year × this year + the rest × next year),
moved one year out: months left of this fiscal year × next year's EPS + the rest × the year after.
EPS: Zacks consensus by fiscal year (via Nasdaq.com), pulled in the browser by nx.js step (0e) into
/home/claude/tw2/data/eps_fy_raw.json; the last pull is kept in the repo as eps_fy.json. Price: ts.json (same night).
Blank (None) when the main year has fewer than 3 analysts or a needed year is missing; negative when losses are expected (shown n/m).
Usage: python3 fpe2.py <repo>"""
import json, gzip, os, sys, datetime, calendar
R = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/tickerwise-data'
RAW = '/home/claude/tw2/data/eps_fy_raw.json'; KEEP = os.path.join(R, 'eps_fy.json')
src = RAW if os.path.exists(RAW) else KEEP
E = json.load(open(src))
if src == RAW: json.dump(E, open(KEEP, 'w'), separators=(',', ':'))
TS = json.load(open(os.path.join(R, 'ts.json')))['T']
pub = json.loads(gzip.open(os.path.join(R, 'pub.json.gz')).read())
today = datetime.date.today()
MON = {m: i for i, m in enumerate(calendar.month_abbr) if m}
def fy_end(s):
    m, y = s.split(); m, y = MON[m[:3]], int(y)
    return datetime.date(y, m, calendar.monthrange(y, m)[1])
FP2, F = {}, pub.setdefault('F', {})
for t, rows in (E.get('d') or {}).items():
    if not rows or not isinstance(rows, list): continue
    rows = [r for r in rows if r and r[1] is not None]
    rows = [r for r in rows if fy_end(r[0]) >= today]  # first = this (unreported) fiscal year
    p = TS.get(t, {}).get('p')
    try: p = float(p)
    except (TypeError, ValueError): p = None
    if len(rows) < 2 or not p: continue
    mo = max(0.0, min(12.0, (fy_end(rows[0][0]) - today).days / 30.44)); w1 = mo / 12; w2 = 1 - w1
    y1, y2 = rows[1], rows[2] if len(rows) > 2 else None
    if y2 is None and w2 > 0.05: FP2[t] = [None, None, None, None, None, y1[0], None, round(w1, 2), 'nf']; continue
    bl = lambda i: y1[i] * w1 + (y2[i] * w2 if y2 else 0)
    e, lo, hi = bl(1), bl(2), bl(3)
    n = (y2 if (y2 and w2 >= 0.5) else y1)[4] or 0
    if n < 3: FP2[t] = [None, n, round(e, 2), None, None, y1[0], y2 and y2[0], round(w1, 2), 'few']; continue
    v = round(p / e, 2) if e else None
    FP2[t] = [v, n, round(e, 2), round(lo, 2), round(hi, 2), y1[0], y2 and y2[0], round(w1, 2), 'neg' if e <= 0 else '']
for t, x in FP2.items():
    F.setdefault(t, {})['Forward P/E 2Y'] = [x[0], None, None] + x[1:]  # the site's loader keeps F, not new top-level keys
pub['FP2'] = FP2; pub['FP2d'] = {'asof': E.get('asof'), 'src': E.get('src', 'Wall Street consensus via Nasdaq.com'), 'built': today.isoformat()}
for w in ('Holdings Value', '% Holdings', 'Purchase Price', 'Shares Owned'): assert w not in json.dumps(pub), w
open(os.path.join(R, 'pub.json.gz'), 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
ok = sum(1 for x in FP2.values() if x[0] is not None)
print(f'fpe2: {ok} values, {len(FP2) - ok} blank, from {os.path.basename(src)} ({E.get("asof")})')
