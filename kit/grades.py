"""Tickerwise Grades (Zev approved December 30th, 2026; deck "The Tickerwise Score: Our Own Scores And Grades").
Our own replacement for the Zacks Style Scores / Industry Rank and the TipRanks Smart Score that visitors no longer see.

  Five style grades, A to F on a curve over every stock we score (funds left out): A top 15%, B next 25%, C middle 30%, D next 20%, F bottom 10%.
    Value     Forward P/E (half), Forward P/S (a quarter), PEG (a quarter). Cheaper = better. Losses or no number = bottom.
    Growth    sales growth last year, next year (forward 1Y), over two years (forward 2Y), EPS growth.
    Momentum  returns over 3, 6 and 12 months, and price against the 200-day average.
    Quality   operating, net and free-cash-flow margins, and how often it beat estimates (last 8 reports).
    Calm      beta, how much the price swings (yearly volatility), and the 12 Risk Radar risks (three biggest).
  Two health checks, fixed lines (no curve):
    Goodwill     our Goodwill Score: 90+ A, 75+ B, 60+ C, 45+ D, else F.
    Debt & Cash  more cash than debt = A; else years to repay = (debt - cash) / average free cash flow of the last 3 years:
                 up to 1 A, 1-2 B, 2-4 C, 4-7 D, more F. No free cash flow: months of cash left (<12 F, 12-24 D, more C).
                 Banks, insurers and other financials, and carmakers with a lending arm (F, GM): not graded.
  Industry Rank   average Tickerwise Score of the companies in each theme (3 or more), best = #1.
  All-Round       the five style grades averaged (A=4 … F=0), shown as a letter.

Writes pub['X'][t]['gr'] = [Value, Growth, Momentum, Quality, Calm, Goodwill, DebtCash, dc_note, ind_rank, ind_count, theme, AllRound, parts]
 where parts = {k: 0-100 percentile} so the site can explain each grade; pub['MK']['grd'] = {asof, n, themes, rule, top}.
usage: python3 grades.py PUB.json REPO         nightly in run.sh, before own.py
       python3 grades.py --repo REPO           patch pub.json.gz in the repo between runs
"""
import json, gzip, os, sys, statistics as st

LETTER = lambda q: 'A' if q >= 85 else 'B' if q >= 60 else 'C' if q >= 30 else 'D' if q >= 10 else 'F'   # percentile -> curve letter
PTS = {'A': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0}
LENDERS = {'F', 'GM'}

def num(v):
    try:
        v = v[0] if isinstance(v, list) else v
        return float(v) if v is not None and v == v else None
    except Exception:
        return None

def pct(vals, higher=True):
    """vals: {t: value or None} -> {t: 0-100 percentile}; None goes to the bottom."""
    have = sorted(v for v in vals.values() if v is not None)
    n = len(have)
    out = {}
    for t, v in vals.items():
        if v is None or not n: out[t] = 0.0; continue
        below = sum(1 for x in have if x < v); eq = sum(1 for x in have if x == v)
        p = 100 * (below + 0.5 * eq) / n
        out[t] = p if higher else 100 - p
    return out

def blend(parts, weights):
    keys = list(parts[0].keys())
    return {t: sum(w * p[t] for p, w in zip(parts, weights)) / sum(weights) for t in keys}

def debt_cash(repo, t, sector):
    if sector == 'Financials' or t in LENDERS: return None, 'Not graded: borrowing is part of the business'
    p = os.path.join(repo, 'fin', t + '.json')
    if not os.path.exists(p): return None, None
    d = json.load(open(p)); A = d.get('A') or {}; R = A.get('r') or {}
    last = lambda k: next((x for x in reversed(R.get(k) or []) if x is not None), None)
    cash = (last('cash') or 0) + (last('sti') or 0)
    debt = d.get('debt') if isinstance(d.get('debt'), (int, float)) else (last('ltd') or 0) + (last('std') or 0)
    o, c = (R.get('ocf') or [])[-3:], (R.get('capex') or [])[-3:]
    f = [a - abs(b or 0) for a, b in zip(o, c) if a is not None]
    fcf = sum(f) / len(f) if f else None
    nd = debt - cash
    if nd <= 0: return 'A', 'More cash than debt'
    if fcf and fcf > 0:
        y = nd / fcf
        return ('A' if y <= 1 else 'B' if y <= 2 else 'C' if y <= 4 else 'D' if y <= 7 else 'F'), f'{y:.1f} years of free cash flow to repay its debt'
    return None, None   # runway rule needs the quarterly burn: filled from X[t].rw by the caller

def build(pub, repo):
    R = [a for a in pub['R'] if a[3] != 'ETFs & Funds']
    T = [a[0] for a in R]; F = pub.get('F') or {}; X = pub.get('X') or {}
    f = lambda t, k: num((F.get(t) or {}).get(k))
    pos = lambda v: v if v is not None and v > 0 else None
    # Value: cheaper is better; zero, negative or missing multiples count as the most expensive
    v_pe = pct({t: pos(f(t, 'Forward P/E')) for t in T}, False)
    v_ps = pct({t: pos(f(t, 'Forward P/S')) for t in T}, False)
    v_pg = pct({t: pos(f(t, 'PEG Ratio')) for t in T}, False)
    VAL = blend([v_pe, v_ps, v_pg], [2, 1, 1])
    GRO = blend([pct({t: f(t, k) for t in T}) for k in ('Revenue 1Y Growth', 'Revenue Forward 1Y CAGR', 'Revenue Fwd 2Y CAGR', 'EPS Growth')], [1, 1, 1, 1])
    by = {a[0]: a for a in R}
    ret = lambda t, i: num((by[t][6] or [None] * 6)[i]) if isinstance(by[t][6], list) else None
    MOM = blend([pct({t: ret(t, 1) for t in T}), pct({t: ret(t, 2) for t in T}), pct({t: ret(t, 4) for t in T}),
                 pct({t: num((by[t][5] or [None] * 4)[3]) if isinstance(by[t][5], list) else None for t in T})], [1, 1, 1, 1])
    beat = lambda t: num(by[t][7][1]) if isinstance(by[t][7], list) and len(by[t][7]) > 1 else None
    QUA = blend([pct({t: f(t, k) for t in T}) for k in ('Operating Margin', 'Net Profit Margin', 'Free Cash Flow Margin')] + [pct({t: beat(t) for t in T})], [1, 1, 1, 1])
    def risk(t):
        K = by[t][13]
        try:
            r = [it[1] * (10 - it[2]) for it in K[2] if isinstance(it, list) and len(it) > 2 and isinstance(it[1], (int, float)) and isinstance(it[2], (int, float))]
            return sum(sorted(r)[-3:]) / 3 if r else None
        except Exception:
            return None
    vol = lambda t: num(((X.get(t) or {}).get('rs') or [None] * 5)[4]) if len((X.get(t) or {}).get('rs') or []) > 4 else None
    CAL = blend([pct({t: num(by[t][4]) for t in T}, False), pct({t: vol(t) for t in T}, False), pct({t: risk(t) for t in T}, False)], [1, 1, 1])
    VAL, GRO, MOM, QUA, CAL = (pct(d) for d in (VAL, GRO, MOM, QUA, CAL))   # re-rank the blend so the curve really is 15/25/30/20/10
    # Industry rank on themes
    th = {}
    for a in R:
        if isinstance(a[16], (int, float)): th.setdefault(a[2], []).append(a[16])
    ranked = sorted([(st.mean(v), k) for k, v in th.items() if len(v) >= 3], reverse=True)
    rank = {k: i + 1 for i, (_, k) in enumerate(ranked)}
    GR = {}
    for a in R:
        t = a[0]
        sty = [LETTER(d[t]) for d in (VAL, GRO, MOM, QUA, CAL)]
        g = num((a[12] or [None])[0]) if isinstance(a[12], list) else None
        gw = None if g is None else 'A' if g >= 90 else 'B' if g >= 75 else 'C' if g >= 60 else 'D' if g >= 45 else 'F'
        dc, note = debt_cash(repo, t, a[3])
        if dc is None and note is None:
            rw = (X.get(t) or {}).get('rw')
            if rw and not rw[0] and rw[1] is not None:
                m = rw[1]; dc = 'F' if m < 12 else 'D' if m < 24 else 'C'; note = f'About {m:.0f} months of cash left at its current burn'
        allr = round(sum(PTS[x] for x in sty) / 5, 1)
        al = 'A' if allr >= 3.5 else 'B' if allr >= 2.5 else 'C' if allr >= 1.5 else 'D' if allr >= 0.5 else 'F'
        GR[t] = [*sty, gw, dc, note, rank.get(a[2]), len(ranked), a[2], al,
                 {k: round(d[t]) for k, d in zip(('v', 'g', 'm', 'q', 'c'), (VAL, GRO, MOM, QUA, CAL))}]
    # the site's loader copies X and MK (not new top-level keys), so the grades ride on X[t]['gr'] and the summary on MK['grd']
    pub.pop('GR', None); pub.pop('GRd', None)
    for t, g in GR.items(): pub['X'].setdefault(t, {})['gr'] = g
    pub.setdefault('MK', {})['grd'] = {'asof': pub.get('asof'), 'n': len(GR), 'themes': len(ranked), 'rule': 'v1 December 30th, 2026',
                                        'top': [[k, round(m, 2), len(th[k])] for m, k in ranked]}
    return GR

if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--repo':
        R = a[1]; p = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(p).read()); G = build(pub, R)
        open(p, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
    else:
        P, R = a[0], a[1]; pub = json.load(open(P)); G = build(pub, R)
        json.dump(pub, open(P, 'w'), separators=(',', ':'), ensure_ascii=False)
    from collections import Counter
    print('grades:', len(G), 'stocks;', 'Value', dict(Counter(g[0] for g in G.values())), 'Debt&Cash', dict(Counter(g[6] for g in G.values())))
