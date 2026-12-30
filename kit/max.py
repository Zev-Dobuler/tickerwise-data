"""max/<T>.txt: every price since the first trading day, for the 10Y and All buttons (Zev, December 30th, 2026). Old prices never change, so this was pulled ONCE; no nightly pull.
  python3 kit/max.py <repo>                nightly, in run.sh: our own px.json keeps 2 years of days (about 260 stocks also 5 years of weeks) and slides forward; the weeks about to fall out of it are added here first, so no gap can appear. Works about once every ten months.
  python3 kit/max.py <repo> raw <files...>  builds the files from a browser pull (kit/max.js; needed for a stock that is NEW on the site: this script says so with "pull needed").
Format: first day | steps of round(ln(price) x 5000), base 36; a week apart unless "days:" stands in front. Weekly for the last 11 years, every 4th week before that. days = since January 1st, 1970, the Friday of the week (Yahoo stamps a week with its Monday, but the price is Friday's close: +4 days; in summer time the stamp reads one day early, which raw corrects).
A split needs nothing: the site (app103 longer()) and this script scale the file to our own price on a day both have. _SPX.txt = the S&P 500 index since December 1927, only used when comparing before 1993."""
import json, os, re, sys, math, collections
R = sys.argv[1].rstrip('/') + '/'; D = R + 'max/'; os.makedirs(D, exist_ok=True)
A = '0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
    s, m = '', abs(n)
    while m: m, r = divmod(m, 36); s = A[r] + s
    return ('-' if n < 0 else '') + (s or '0')
def dec(s):
    a, b = s.strip().split('|'); d, l, o = int(a), 0, []
    for i, x in enumerate(b.split(',')):
        k = x.split(':')
        if i: d += int(k[0], 36) if len(k) > 1 else 7
        l += int(k[-1], 36); o.append((d, l))
    return o
def enc(P): return str(P[0][0]) + '|' + ','.join(b36(l) if not i else ('' if d - P[i-1][0] == 7 else b36(d - P[i-1][0]) + ':') + b36(l - P[i-1][1]) for i, (d, l) in enumerate(P))
fn = lambda t: D + t + '.txt'; put = lambda t, P: open(fn(t), 'w').write(enc(P))
CUT = {'HUBB': 9076, 'NVR': 8686, 'QUBT': 14061}   # before this day Yahoo's numbers are another share or plainly wrong (jumps of 10 to 40 times in a week)
def days(P, cut):
    # Yahoo stamps a week with its first day: Monday for nearly all, Tuesday to Friday for a few (then the price is the close six days later). In summer the stamp reads one day early
    w = collections.Counter((d - 4) % 7 for d, _ in P); a = max(w, key=lambda k: w[k] + w[(k - 1) % 7]); add = 4 if a == 0 else 6
    return [(d + add + ((d - 4 - a) % 7 == 6), l) for d, l in P if d >= cut]
def main():
    if len(sys.argv) > 2 and sys.argv[2] == 'raw':
        ALL = {}; g = [[]]   # groups of files, split by '+': one group per packMAX (a later group carries on where the earlier one stops)
        for f in sys.argv[3:]: g.append([]) if f == '+' else g[-1].append(f)
        for G in g:
            K = {}
            for f in G:
                for x in json.load(open(f)):
                    for i, s in re.findall(r'@@K(\d+)@@(.*?)@@E\1@@', x.get('text', ''), re.S): K[int(i)] = s
            n = max(K) + 1; assert len(K) == n, [i for i in range(n) if i not in K]; L = ''.join(K[i] for i in range(n)).split(); print(n, 'pieces', len(L), 'stocks')
            for l in L:
                t, r = l.split('|', 1); P = dec(r); assert enc(P) == r, t; P = days(P, CUT.get(t, -10 ** 6))
                o = ALL.setdefault('_SPX' if t == '^GSPC' else t, []); last = o[-1][0] if o else -10 ** 6; o += [x for x in P if x[0] > last]
        for t, P in ALL.items(): put(t, P)
        return
    px = json.load(open(R + 'px.json')); cw, cd, add, need = px['cw'], px['cd'], [], []
    for t, a in px['T'].items():
        S = {}; wk = isinstance(a[1], int) and a[1] and len(a[2]) == a[1]   # about 260 stocks have weekly points for 5 years, all have daily ones for 2
        if wk:
            c = 0
            for d, g in zip(cw[len(cw) - a[1]:], a[2]): c += g; S[d] = c * 10 ** a[0]
        c = 0; dd = []
        for d, g in zip(cd[len(cd) - a[3]:], a[4]): c += g; dd.append((d, c * 10 ** a[0]))
        if not dd: continue
        P = dec(open(fn(t)).read()) if os.path.exists(fn(t)) else []; m = dict(P)
        S.update({d: v for d, v in dd if (d - 1) % 7 == 0 or d in m})   # Fridays
        if not S: continue
        d0 = min(S)
        if not os.path.exists(fn(t)):
            if dd[0][0] > cd[0] + 60 and not wk: continue   # listed less than two years ago: nothing can fall out yet
            if dd[0][0] <= cd[0] and not wk: need.append(t); continue
            P, r = [], 1
        else:
            if P[-1][0] > cd[0] + 60: continue
            j = [d for d in sorted(S) if d in m]
            if not j: need.append(t); continue
            r = S[j[-1]] / math.exp(m[j[-1]] / 5000)
        last = P[-1][0] if P else 0; P += [(d, round(math.log(v / r) * 5000)) for d, v in sorted(S.items()) if d > last and v > 0 and d < cd[0] + 370]
        if P: put(t, P); add.append(t)
    print('max: weeks added for', len(add), 'stocks | pull needed (kit/max.js):', need)
main()
