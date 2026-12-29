"""Share counts in the wrong unit in fin/<T>.json (December 29th, 2026: some companies file shares in thousands or millions, so MCD showed 1,000 shares and a fourth-quarter EPS of $3 million).
Usage: python3 kit/fin_fix.py <repo>. Only touches a share count that is 1,000 or 1,000,000 times too small next to today's shares (yv.json) AND does not fit profit / EPS, and an EPS above $2,000 that was worked out from it. Safe to rerun."""
import json, glob, sys, os
R = sys.argv[1]; Y = json.load(open(R + '/yv.json'))['T']; nz = lambda v: isinstance(v, (int, float)); done = []
for g in glob.glob(R + '/fin/*.json'):
    f = json.load(open(g))
    if not isinstance(f, dict) or not f.get('t'): continue
    now = (Y.get(f['t']) or {}).get('shares'); ch = 0
    if not now: continue
    for k in 'QA':
        r = (f.get(k) or {}).get('r') or {}; sh, ep, ni = r.get('sh') or [], r.get('eps') or [], r.get('ni') or []
        for i, v in enumerate(sh):
            if not nz(v) or not 0 < v < 1e6: continue
            e, n = (ep[i] if i < len(ep) else None), (ni[i] if i < len(ni) else None)
            if nz(e) and nz(n) and e and abs(e) < 2000 and .5 < abs(n / e) / v < 2: continue  # a real small count (reverse splits)
            m = next((m for m in (1e3, 1e6) if .15 < v * m / now < 6), None)
            if m: sh[i] = v * m; ch += 1
        for i, e in enumerate(ep):
            if nz(e) and abs(e) > 2000:
                s = sh[i] if i < len(sh) else None; n = ni[i] if i < len(ni) else None
                if nz(s) and s > 1e6 and nz(n): ep[i] = round(n / s, 2); ch += 1
    if ch: json.dump(f, open(g, 'w'), separators=(',', ':'), ensure_ascii=False); done.append((f['t'], ch))
print('fin_fix:', len(done), done)
