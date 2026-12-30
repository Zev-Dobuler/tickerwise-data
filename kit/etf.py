"""Scores of the 26 funds (Zev, approved December 29th, 2026): a fund is graded by the companies inside it.
  python3 etf.py <pub.json or pub.json.gz> <repo> [--blank]     run.sh, after bundles.py and BEFORE snap.py. Safe to rerun.
Earnings, Growth, Profitability, Financial Health = average of the holdings' own pillars, weighted by size, rescaled to the graded part. Momentum = the fund's own price (b1.py, not changed here).
Score = average of the five / 10, a whole number like the companies (Zev, December 30th, 2026). Under 80% graded, or IAU, BITX, TQQQ: no score (None, the site shows a dash). Cash, futures and swaps count as not graded.
A pillar b1.py had no data for (it writes 50) is left out, never averaged. Holdings: etf_hold.json, refreshed weekly by kit/etf_hold.py. Method and first results: project doc claude/etf-scores-preview.md.
Writes R[15], R[16] of the funds and NX.EF = {from, T: {fund: {g: graded %, d: holdings date, n: graded companies, w: why no score}}}. --blank: the calculation failed, so no fund keeps an old-method 50.
The Score Record (rec.py) leaves funds out."""
import json, gzip, sys, os, re
F0, R = sys.argv[1], sys.argv[2].rstrip('/') + '/'; FROM = '2026-12-29'  # first nightly snapshot with the new method; the site hides older fund scores
NOFUND = {'IAU': 'gold', 'BITX': 'bitcoin', 'TQQQ': 'leverage'}
ALIAS = {'GOOG': 'GOOGL', 'BRK-A': 'BRK-B', 'HEI-A': 'HEI', 'LEN-B': 'LEN', 'FOX': 'FOXA', 'NWS': 'NWSA', 'BF-A': 'BF-B'}
key = lambda s: ALIAS.get(re.sub(r'[/.]', '-', s), re.sub(r'[/.]', '-', s))
def load(f): return json.loads(gzip.open(f).read() if f.endswith('.gz') else open(f, encoding='utf-8').read())
def main():
    p = load(F0); rows = {r[0]: r for r in p['R']}; funds = [t for t, r in rows.items() if t in (p.get('NX') or {}).get('SEA', {}) and p['NX']['SEA'][t][1:2] == ['ETF'] or r[3] == 'ETFs & Funds']
    H = {'T': {}} if BLANK else json.load(open(R + 'etf_hold.json')); fs = set(funds) | set(H['T']) | set(NOFUND)
    def pil(r):
        e, g, q, b = r[15][1:5]
        if r[7][0] is None and r[7][1] is None: e = None
        if r[11] is None and not r[7][8]: g = None
        if all(v is None for v in r[9][1:]): q = None
        return e, g, q, b
    out = {}; n = 0
    for f in sorted(fs):
        r = rows.get(f)
        if not r: continue
        r[15] = [r[15][0]] + [None] * 4; r[16] = None; h = H['T'].get(f); o = out[f] = {}
        if f in NOFUND: o['w'] = NOFUND[f]; continue
        if BLANK or not h: o['w'] = 'data'; continue
        tot = sum(x[1] for x in h['h']) + h['x']; W = {}
        for s, w in h['h']:
            k = key(s); c = rows.get(k)
            if c and k not in fs and c[16] is not None and s not in h.get('no', []): W[k] = W.get(k, 0) + w
        g = sum(W.values()) / tot * 100; o.update(g=round(g, 1), d=h['d'], n=len(W))
        if g < 80: o['w'] = 'part'; continue
        P = []
        for i in range(4):
            a = [(w, pil(rows[k])[i]) for k, w in W.items()]; a = [x for x in a if x[1] is not None]; sw = sum(w for w, _ in a)
            P.append(sum(w * v for w, v in a) / sw if sw >= .8 * sum(W.values()) else None)
        if None in P or r[15][0] is None: o['w'] = 'data'; continue
        r[15] = [r[15][0]] + [round(v) for v in P]; r[16] = max(1, min(10, int((r[15][0] + sum(P)) / 50 + .5))); n += 1
    p.setdefault('NX', {})['EF'] = {'from': FROM, 'T': out}
    s = json.dumps(p, separators=(',', ':'), ensure_ascii=False)
    open(F0, 'wb').write(gzip.compress(s.encode(), 9, mtime=0) if F0.endswith('.gz') else s.encode())
    print('etf:', n, 'funds scored,', len(out) - n, 'without a score |', ' '.join(f'{f} {rows[f][16]}' for f in sorted(out) if rows[f][16] is not None))
    old = [f for f, o in out.items() if o.get('d') and (__import__('datetime').date.fromisoformat(p['asof']) - __import__('datetime').date.fromisoformat(o['d'])).days > 45]
    if old: print('etf WARNING: holdings older than 45 days:', *old)
BLANK = '--blank' in sys.argv
main()
