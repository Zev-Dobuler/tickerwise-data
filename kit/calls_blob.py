"""Turns saved javascript_tool results of cblob() (finance.yahoo.com tab) into /tmp/calls/<T>.txt, the same files `calls.py text` makes.
Usage: python3 kit/calls_blob.py FILE [FILE …]   (files in the order they were read; pieces are joined first)
Working material only: /tmp, never the repo (December 30th, 2026)."""
import sys, re, json, os
W = '/tmp/calls'; os.makedirs(W, exist_ok=True)
buf = ''
for f in sys.argv[1:]:
    s = open(f, errors='ignore').read()
    try:
        j = json.loads(s)
        if isinstance(j, list): s = ''.join(p.get('text', '') for p in j if isinstance(p, dict))
        elif isinstance(j, str): s = j
    except Exception: pass
    if s.startswith('"') and s.rstrip().endswith('"'):
        try: s = json.loads(s.rstrip())
        except Exception: pass
    buf += s
buf = buf.replace('\\n', '\n')
P = {}
for m in re.finditer(r'@@C (\S+) (\d) (\S+) (\S+) (\d+) (\S+?)¶(.*?)¶@@E', buf, re.S):
    t, i, d, q, mi, u, b = m.groups()
    if i == '0' and len(b) > 3000:
        open(f'{W}/{t}.txt', 'w').write(f'{d} {q} {mi} {u}\n' + b.replace('¶', '\n')); P[t] = len(b)
print(len(P), 'calls saved', sorted(P))
