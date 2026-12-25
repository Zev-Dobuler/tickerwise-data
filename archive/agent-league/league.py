"""Agent League (My Agents, Zev, Dec 24, 2026): ten investor agents, each with a public $100,000 paper portfolio of 5 stocks.
Usage: python3 kit/league.py REPO   (run every night by run.sh; safe to rerun)
- Adds a new round of picks only on the first data day of a new month. Between rounds nothing changes, so a missed night does no harm.
- A round = {"d": date, "P": {agent: [[ticker, reason], ...]}}. Never edit or delete an old round: that history IS the track record.
- No prices are stored. The page (site/app69.js) works out every value from the site's own daily closes, starting at the close of the round's date.
- Rules use public data only (no Zacks or TipRanks scores). The Short Seller bets against its 5 stocks."""
import json, gzip, itertools, os, re, sys
R = (sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).rstrip('/') + '/'
OUT = R + 'league.json'
L = json.load(open(OUT)) if os.path.exists(OUT) else {'v': 1, 'start': 100000, 'R': []}
d = json.load(gzip.open(R + 'pub.json.gz')); asof = d['asof']
if L['R'] and L['R'][-1]['d'][:7] >= asof[:7]: print('league: no new round due'); sys.exit(0)
num = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool)
src = open(R + 'site/app12.js', encoding='utf-8').read(); inv = json.JSONDecoder().raw_decode(src[src.index('const D = ') + 10:])[0]['inv']
own = {}
for m in inv:
    for t in {h[0].replace('.', '-') for h in m['H']}: own[t] = own.get(t, 0) + 1
S = []
for r in d['R']:
    t = r[0]; P = d['PX']['T'].get(t); F = d['F'].get(t, {}); g = lambda k: (F.get(k) or [None])[0]
    if not P or r[3] == 'Diversified' or not num(g('Market Cap')) or g('Market Cap') < 5e9: continue
    c = [v * 10 ** P[0] for v in itertools.accumulate(P[4])]
    if len(c) < 252: continue
    rets = [c[i] / c[i - 1] - 1 for i in range(len(c) - 120, len(c))]; av = sum(rets) / 120
    E = r[7] or []; x = E[14] if len(E) > 14 and isinstance(E[14], dict) else {}; h = E[11] if len(E) > 11 and E[11] else []
    st = 0
    for q in h:
        if q[4]: st += 1
        else: break
    A = d['AN'].get(t) or []; Q = d['QS'].get(t) or {}
    S.append(dict(t=t, sec=r[3], ws=r[16], beta=r[4], v200=r[5][3], r6=r[6][2], fpe=g('Forward P/E'), rev=g('Y/Y Revenue Growth'), om=g('Operating Margin'), nm=g('Net Profit Margin'), ps=g('P/S'),
        roic=Q.get('roic'), st=st, rvp=x.get('rvp'), up=(A[0] / c[-1] - 1) * 100 if A and num(A[0]) else None, na=A[3] if len(A) > 3 else 0, buy=A[7] if len(A) > 7 else '', own=own.get(t, 0), vol=(sum((v - av) ** 2 for v in rets) / 119) ** .5 * 252 ** .5 * 100))
S = [s for i, s in enumerate(S) if not (s['t'] == 'GOOG')]  # one Alphabet share class
def top(ok, key, why, n=5):
    c = [s for s in S if ok(s)]; c.sort(key=key); return [[s['t'], why(s)] for s in c[:n]]
f0 = lambda v: f"{v:,.0f}"; f1 = lambda v: f"{v:,.1f}"
P = {
 'val': top(lambda s: num(s['fpe']) and s['fpe'] > 0 and s['ws'] >= 6 and num(s['nm']) and s['nm'] > 5, lambda s: s['fpe'], lambda s: f"Costs {f1(s['fpe'])} times expected earnings"),
 'mom': top(lambda s: num(s['r6']) and num(s['v200']) and s['v200'] > 0, lambda s: -s['r6'], lambda s: f"Up {f0(s['r6'])}% in 6 months"),
 'gro': top(lambda s: num(s['rev']) and 0 < s['rev'] <= 400 and s['ws'] >= 6, lambda s: -s['rev'], lambda s: f"Sales up {f0(s['rev'])}% in a year"),
 'qua': top(lambda s: num(s['roic']) and num(s['om']) and s['om'] >= 25, lambda s: -s['roic'], lambda s: f"Earns {f0(s['roic'])}% on the money invested in it"),
 'ear': top(lambda s: s['st'] >= 6 and num(s['rvp']) and 0 < s['rvp'] < 200, lambda s: -s['rvp'], lambda s: f"{'At least 8' if s['st'] >= 8 else s['st']} earnings beats in a row; estimates up {f0(s['rvp'])}% in 90 days"),
 'sma': top(lambda s: s['own'] > 0, lambda s: (-s['own'], -s['ws']), lambda s: f"Owned by {s['own']} of the {len(inv)} famous investors we follow"),
 'str': top(lambda s: num(s['up']) and s['na'] >= 15 and 'Buy' in str(s['buy']), lambda s: -s['up'], lambda s: f"{s['na']} analysts see {f0(s['up'])}% upside"),
 'pol': top(lambda s: s['sec'] in ('Space & Defense', 'Energy & Power') and num(s['nm']) and s['nm'] > 0, lambda s: (-s['ws'], -(s['r6'] or 0)), lambda s: f"{s['sec']}, where Washington’s decisions matter most. Tickerwise Score {s['ws']}"),
 'sho': top(lambda s: num(s['v200']) and s['v200'] < 0 and num(s['nm']) and s['nm'] < 0 and num(s['ps']), lambda s: (s['ws'], -s['ps']), lambda s: f"Loses money, costs {f0(s['ps'])} times sales and is {f0(-s['v200'])}% under its 200-day average"),
 'ris': top(lambda s: s['ws'] >= 6, lambda s: s['vol'], lambda s: f"One of the calmest stocks we cover: {f0(s['vol'])}% volatility"),
}
assert all(len(v) == 5 for v in P.values()), {k: len(v) for k, v in P.items()}
L['R'].append({'d': asof, 'P': P}); json.dump(L, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('league: new round', asof); [print(' ', k, [f'{a}: {b}' for a, b in v]) for k, v in P.items()]
