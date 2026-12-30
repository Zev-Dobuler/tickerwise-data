"""Puts the full-chart pieces back together (kit/ohlc_all.js step 4). Usage: python3 kit/ohlc_unpack.py [folder with the saved tool results]"""
import json, glob, re, sys, os
F = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-tool-results'
parts = {}
for f in glob.glob(F + '/**/*javascript_tool*.txt', recursive=True):
    try: t = json.load(open(f))[0]['text']
    except Exception: continue
    if t.startswith('"'):
        try: t = json.loads(t[:t.rindex('"') + 1])
        except Exception: pass
    m = re.match(r'@@K(\d+)@@', t)
    if not m: continue
    k = int(m.group(1)); e = t.find('@@E%d@@' % k)
    if e > 0 and (k not in parts or os.path.getmtime(f) > parts[k][1]): parts[k] = (t[m.end():e], os.path.getmtime(f))
n = max(parts) + 1 if parts else 0; miss = [i for i in range(n) if i not in parts]
if miss: sys.exit(f'missing pieces {miss}: run window.__ck(k) for them again')
def d36(s): return '' if s == '_' else (-int(s[1:], 36) if s.startswith('-') else int(s, 36))
def dec(S):
    out, pc = [], None
    for row in (S.split(';') if S else []):
        st, dc, do, dh, dl, vol = [d36(x) for x in row.split(',')]; c = dc if pc is None else pc + dc; pc = c
        f = lambda d: '' if d == '' else d + c
        out.append([st, f(do), f(dh), f(dl), c, vol])
    return out
num = lambda s: None if s in ('', 'null', 'undefined') else float(s)
raw = {}
for line in ''.join(parts[i][0] for i in range(n)).split('\n'):
    t, pb, pc, off, D, B, C = line.split('|')
    raw[t] = {'D': dec(D), 'x': {'b': dec(B), 'c': dec(C), 'pb': num(pb), 'pc': num(pc), 'off': int(float(off)) if num(off) is not None else 0}}
os.makedirs('/home/claude/tw2/data', exist_ok=True); json.dump(raw, open('/home/claude/tw2/data/ohlc_raw.json', 'w'))
print('ohlc_unpack:', len(raw), 'stocks from', n, 'pieces')
