"""Market data from the Schwab report for Tickerwise's Fed Watch, Market Crashes and Off The High pages (app35).
Reads the report's datasets from /home/claude/tw2/data (fedodds, bets, crashes, offhigh, since2000, fear) and writes
$TW_REPO/mk2.json (public: market-wide numbers only, nothing about any portfolio). Midterm and Congress-control
markets are left out (Zev, Nov 14, 2026). Run by run.sh every night; safe to run on its own.
usage: python3 mk2.py [data_dir] [out_file]"""
import json, os, sys
# Longer Why / What investors feared texts for Market Crashes (Zev, Dec 4, 2026): kit/crash_why.json maps the report's short text to the site's longer version.
try:
    import os as _os
    WHY = {(x[0], x[1]): (x[2], x[3], x[4] if len(x) > 4 else None) for x in json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'crash_why.json')))}
except Exception:
    WHY = {}
D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/tw2/data/'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.environ.get('TW_REPO', '/home/claude/tickerwise-data'), 'mk2.json')
def L(n):
    p = os.path.join(D, n + '.json')
    return json.load(open(p)) if os.path.exists(p) else []
rows = lambda d, k: [r for r in d if isinstance(r, dict) and r.get('k') == k]
o = {}
# ---------- Fed Watch ----------
fo = L('fedodds')
if fo:
    now = (rows(fo, 'now') or [{}])[0]
    o['fed'] = {
        'now': {k: now.get(k) for k in ['upper', 'lower', 'effr', 'effr_date', 'last_move', 'next', 'read']},
        'meet': [[m.get('date'), m.get('hike'), m.get('hold'), m.get('cut'), m.get('exp_upper'), m.get('exp_bp'), m.get('kalshi'), m.get('poly'), m.get('liq')] for m in rows(fo, 'meet')],
        'one': [[r.get('title'), r.get('p'), r.get('vol')] for r in rows(fo, 'pm_one')],
        'dist': [{'title': r.get('title'), 'm': r.get('m')} for r in rows(fo, 'pm_dist')],
        'path': [{'title': r.get('title'), 'm': r.get('m')} for r in rows(fo, 'pm_path')],
        'tsy': (rows(fo, 'tsy') or [{}])[0].get('pts', [])[-130:],
        'tsy_cols': (rows(fo, 'tsy') or [{}])[0].get('cols'),
        'target': (rows(fo, 'target') or [{}])[0].get('pts', []),
        'macro': {k: v[-48:] for k, v in (rows(fo, 'macro') or [{}])[0].items() if k != 'k' and isinstance(v, list)},
    }
bt = L('bets')
if bt:
    G = {'fed': 'The Fed', 'eco': 'Economy', 'tar': 'Tariffs & Trade', 'dc': 'Washington', 'ai': 'AI Policy'}
    q = {}
    for r in rows(bt, 'mk'):
        if r.get('g') not in G: continue
        k = (r['g'], r.get('q'))
        q.setdefault(k, {'g': G[r['g']], 'q': r.get('q'), 'c': r.get('c'), 'o': []})['o'].append([r.get('o'), r.get('p'), r.get('vol')])
    o['odds'] = list(q.values())
    o['cf'] = [[r.get('who'), r.get('d'), r.get('p'), r.get('src')] for r in rows(bt, 'cf')]
    o['odds_read'] = ((rows(bt, 'meta') or [{}])[0]).get('read')
# ---------- Market Crashes + VIX spikes ----------
cr = L('crashes')
if cr:
    meta = (rows(cr, 'meta') or [{}])[0]
    o['cr'] = {
        'asof': meta.get('asof'),
        'ix': [{k: r.get(k) for k in ['id', 'name', 'first', 'last', 'lastv', 'cur_dd', 'cur_peak']} for r in rows(cr, 'ix')],
        'ep': [[r.get('ix'), r.get('p'), r.get('t'), r.get('r'), r.get('dd'), r.get('pv'), r.get('tv'), r.get('nd'), r.get('nr'), r.get('a12'), r.get('a24'), r.get('a36')] + list(WHY.get((r.get('why'), r.get('fear')), (r.get('why'), r.get('fear')))) for r in rows(cr, 'ep')],
        'vs': [[r.get('d'), r.get('v'), r.get('ch'), r.get('r1d'), r.get('r1w'), r.get('r1m'), r.get('r3m'), r.get('r6m'), r.get('r1y'), r.get('dd'), r.get('spx'), r.get('why')] for r in rows(cr, 'vs')],
    }
# ---------- Off The High ----------
oh, s2k, fear = L('offhigh'), L('since2000'), L('fear')
if oh and s2k:
    o['oh'] = {
        'read': ((rows(oh, 'meta') or [{}])[0]).get('read'),
        'base': {r['id']: r['b'] for r in rows(oh, 'base')},
        'ix': {r['id']: {'name': r.get('name'), 'last': r.get('last'), 'live': r.get('live'), 'athClose': r.get('athClose'), 'athHigh': r.get('athHigh')} for r in rows(s2k, 'ix')},
    }
    try:  # Market Temperature "what happened next" (replaces CNN Fear & Greed, Zev, December 29th, 2026)
        import importlib.util
        _R = os.path.dirname(os.path.abspath(OUT)); _s = importlib.util.spec_from_file_location('mt', os.path.join(_R, 'kit', 'mt.py')); _m = importlib.util.module_from_spec(_s); _s.loader.exec_module(_m)
        o['oh']['mt'] = _m.oh(_R)
    except Exception as e: print('mk2: Market Temperature missing:', e)
json.dump(o, open(OUT, 'w'), separators=(',', ':'))
print('mk2.json', os.path.getsize(OUT) // 1024, 'KB', sorted(o))
