"""Share counts in the wrong unit in fin/<T>.json (December 29th, 2026: some companies file shares in thousands or millions, so MCD showed 1,000 shares and a fourth-quarter EPS of $3 million).
Usage: python3 kit/fin_fix.py <repo>. Only touches a share count 1,000 or 1,000,000 times too small next to the counts around it and today's shares (yv.json); it takes the nearest good count, and works the EPS out again when it came from the bad count. Safe to rerun."""
import json, glob, sys, os
R = sys.argv[1]; Y = json.load(open(R + '/yv.json'))['T']; nz = lambda v: isinstance(v, (int, float)); done = []
for g in glob.glob(R + '/fin/*.json'):
    f = json.load(open(g))
    if not isinstance(f, dict) or not f.get('t'): continue
    now = (Y.get(f['t']) or {}).get('shares'); ch = 0
    if not now: continue
    for k in 'QA':
        r = (f.get(k) or {}).get('r') or {}; sh, ep, ni = r.get('sh') or [], r.get('eps') or [], r.get('ni') or []
        fits = lambda v: nz(v) and .15 < v / now < 6
        val = lambda i, L: L[i] if i < len(L) else None
        good = {}  # shares that fit today's count: as filed, or profit / EPS
        for i in range(len(sh)):
            e, n = val(i, ep), val(i, ni)
            if fits(sh[i]): good[i] = sh[i]
            elif nz(e) and nz(n) and abs(e) > .05 and fits(n / e): good[i] = round(n / e)
        for i, v in enumerate(sh):
            if not nz(v) or not 0 < v < 1e6 or fits(v): continue
            e, n = val(i, ep), val(i, ni); near = min(good, key=lambda j: abs(j - i)) if good else None
            if near is None or abs(near - i) > 2 or not any(.5 < v * m / good[near] < 2 for m in (1e3, 1e6)): continue  # a real small count (reverse splits) or nothing to compare with
            sh[i] = good[near]; ch += 1
            if nz(e) and nz(n) and (abs(e) > 2000 or (abs(n / v / e - 1) < .3 and abs(e) > 50)): ep[i] = round(n / sh[i], 2)
    if ch: json.dump(f, open(g, 'w'), separators=(',', ':'), ensure_ascii=False); done.append((f['t'], ch))
print('fin_fix:', len(done), done)
