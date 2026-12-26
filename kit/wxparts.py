"""Split the wish-list dataset `wishx` into parts small enough to read back, and join them again.

Why (Dec 26, 2026): the artifact tools read a text asset only up to 4,194,304 bytes. wishx reached 4.5 MB on
Dec 25, 2026 (135 wish-list tickers, ~30 KB each), so no later session could read it and the catch-ups stalled.

How it works:
- `split` sorts the tickers alphabetically and cuts them into as many parts as needed, each at most --max bytes
  (default 2,500,000, which leaves room for a part to grow ~60% before it reaches the read limit). All rows of a
  ticker stay in the same part. Rows without a ticker (meta, anmeta) go in part 1.
- Part 1 keeps the dataset id `wishx`; the others are `wishx2`, `wishx3`, ... Part 1 holds a table of contents row
  {"k": "parts", "ids": ["wishx", "wishx2", ...], "ranges": [[first, last], ...], ...}.
- The dashboard page (top of files/x.js, `__wxParts`) reads that row and returns all parts joined whenever the page
  asks for `wishx`, so no other page code changes. Tickerwise's kit/prep.py calls `join` on the datasets folder.
- With the S&P 500 added (~565 wish-list tickers, ~17-19 MB) this makes about 8 parts on its own; nothing to re-cut.

usage:
  python3 wxparts.py split WISHX.json OUTDIR [--max BYTES]   writes OUTDIR/wishx.json, wishx2.json, ... and prints the ids
  python3 wxparts.py join DIR                                if DIR/wishx.json has a parts row, merges DIR/wishx2.json ...
                                                             into DIR/wishx.json (no parts row) and prints the row count
  python3 wxparts.py load DIR                                (library use: load(DIR) returns the joined rows)
"""
import json, os, sys

SEP = (',', ':')


def dumps(rows):
    return json.dumps(rows, separators=SEP, ensure_ascii=False)


def is_toc(r):
    return isinstance(r, dict) and r.get('k') == 'parts'


def load(d):
    """All wishx rows from folder d, joined if it holds parts (the table of contents row is dropped)."""
    first = json.load(open(os.path.join(d, 'wishx.json')))
    toc = next((r for r in first if is_toc(r)), None)
    rows = [r for r in first if not is_toc(r)]
    if not toc:
        return rows
    for i in toc['ids']:
        if i == 'wishx':
            continue
        p = os.path.join(d, i + '.json')
        if not os.path.exists(p):
            raise SystemExit('wxparts: part %s listed in wishx.json is missing from %s' % (i, d))
        rows += [r for r in json.load(open(p)) if not is_toc(r)]
    n = len({r.get('ticker') for r in rows if isinstance(r, dict) and r.get('ticker')})
    if toc.get('n') and n != toc['n']:
        raise SystemExit('wxparts: joined %d tickers, table of contents says %d' % (n, toc['n']))
    return rows


def split(rows, mx=2_500_000):
    rows = [r for r in rows if not is_toc(r)]
    head = [r for r in rows if not (isinstance(r, dict) and r.get('ticker'))]
    by = {}
    for r in rows:
        if isinstance(r, dict) and r.get('ticker'):
            by.setdefault(r['ticker'], []).append(r)
    tks = sorted(by)
    sz = {t: len(dumps(by[t]).encode()) + 1 for t in tks}
    base = len(dumps(head).encode()) + 400 + 12 * len(tks) // 10  # head rows + table of contents row
    total = base + sum(sz.values())
    n = max(1, -(-total // mx))
    while True:  # cut into n parts of about equal size; add a part if any comes out over mx
        tgt = total / n
        parts, cur, size = [], [], base
        for t in tks:
            if cur and size + sz[t] > tgt * 1.02 and len(parts) < n - 1:
                parts.append(cur); cur, size = [], 2
            cur.append(t); size += sz[t]
        if cur:
            parts.append(cur)
        big = max((base if i == 0 else 2) + sum(sz[t] for t in p) for i, p in enumerate(parts))
        if big <= mx:
            break
        n += 1
    ids = ['wishx'] + ['wishx%d' % (i + 1) for i in range(1, len(parts))]
    toc = {'k': 'parts', 'ids': ids, 'ranges': [[p[0], p[-1]] for p in parts], 'n': len(tks), 'max_bytes': mx,
           'note': 'wishx is stored in parts (kit/wxparts.py); the page and Tickerwise join them. Part 1 = this file.'}
    out = []
    for i, p in enumerate(parts):
        body = ([toc] + head if i == 0 else []) + [r for t in p for r in by[t]]
        out.append((ids[i], body))
    return out


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('split', 'join'):
        raise SystemExit(__doc__)
    if a[0] == 'split':
        mx = int(a[a.index('--max') + 1]) if '--max' in a else 2_500_000
        rows = json.load(open(a[1]))
        os.makedirs(a[2], exist_ok=True)
        for i, body in split(rows, mx):
            b = dumps(body).encode()
            assert len(b) < 4_194_304, '%s is %d bytes, over the read limit' % (i, len(b))
            open(os.path.join(a[2], i + '.json'), 'wb').write(b)
            tk = [r['ticker'] for r in body if isinstance(r, dict) and r.get('ticker')]
            print(i, len(b), 'bytes', len(set(tk)), 'tickers', tk[0], '-', tk[-1])
    else:
        d = a[1]
        first = json.load(open(os.path.join(d, 'wishx.json')))
        if not any(is_toc(r) for r in first):
            print('wxparts: wishx.json is a single file (no parts), nothing to join'); raise SystemExit(0)
        rows = load(d)
        open(os.path.join(d, 'wishx.json'), 'w').write(dumps(rows))
        print('wxparts: joined', len(rows), 'rows into', os.path.join(d, 'wishx.json'))
