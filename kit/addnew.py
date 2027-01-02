"""Adds NEW stocks to the site without a full kit/run.sh (January 2nd, 2027, "1,100 stocks"): a full run needs every dataset of the report on disk, and a fresh session can't always get them.
  python3 kit/addnew.py <repo> <data> <page>
  <data>  only the new stocks: wish.json, wishx.json (after kit/secwx.py), verdicts.json, dailyupd.json, goodwill.json (the report's formats), prices.json {T:{c:{day:close},v:{day:volume},i:{d,t,p,prev}}},
          and, for the per-stock files of the repo, files.json {"qs.json":{T:..},"qh.json":..,"bb.json":..,"wh.json":..,"sea.json":..,"dd.json":..,"lt.json":..,"yv.json":..,"erdates.json":..,"nx.json":{"SI":{T:..},...}, ...}
  <page>  the report's page files (index.html, m.js, x.js, bet.js, crashes.js, oh.js) for kit/cardov.js
It runs the nightly steps (cardov, b1, pk, bx, the public half of bundles) in its own folder on the new stocks only, takes the owner-only numbers out (kit/own.py split; own.bin and priv.bin are NOT touched:
the next nightly run fills the owner's view), and merges only those tickers into pub.json.gz and the per-stock files. Existing stocks and market data stay byte for byte. Run the post steps of run.sh afterwards (see HANDOVER.md "1,100 stocks")."""
import json, gzip, os, re, shutil, subprocess, sys, bisect, math, itertools
R, SRC, PAGE = [os.path.abspath(a) for a in sys.argv[1:4]]; K = os.path.dirname(os.path.abspath(__file__)); B = '/home/claude/tw2new/'
J = lambda f: json.load(open(f)); W = lambda f, o: json.dump(o, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
for d in ('data', 'work', 'prev', 'build', 'page'): os.makedirs(B + d, exist_ok=True)
for f in os.listdir(PAGE): shutil.copy(os.path.join(PAGE, f), B + 'page/')
for n in ('wish', 'wishx', 'verdicts', 'dailyupd', 'goodwill'): shutil.copy(f'{SRC}/{n}.json', B + f'data/{n}.json')
for n in 'quotes erscore extra stockrisk fincharts insiders cashx schwab fprices capital options'.split(): W(B + f'data/{n}.json', [])
NEW = sorted({r['t'] for r in J(SRC + '/wish.json')}); S = set(NEW)
pub = json.loads(gzip.open(R + '/pub.json.gz').read()); before = {r[0] for r in pub['R']}; asof = pub['asof']
W(B + 'data/quotes.json', []); W(B + 'data/analytics.json', [{'ticker': '_meta', 'bench': pub['BENCH'], 'as_of': asof}]); W(B + 'data/sectors.json', []); W(B + 'data/tipranks_ta.json', []); W(B + 'work/mk.json', {})
# ---- prices on the site's own days (same packing as kit/bp.py)
s = open(K + '/bp.py').read(); ns = {}; exec(s[s.index("AL = ''"):s.index('def dec(')], ns); AL, LB = ns['AL'], ns['B']
px = J(R + '/px.json'); cd, cw = px['cd'], px['cw']; PR = J(SRC + '/prices.json') if os.path.exists(SRC + '/prices.json') else {}   # a stock that is already on the site keeps its prices
def pack(h):
    c = {int(k): v for k, v in h['c'].items()}; ks = sorted(c); first = ks[0]
    def at(dd):
        j = bisect.bisect_right(ks, dd) - 1
        return c[ks[j]] if j >= 0 and dd - ks[j] <= 10 else None
    wv = [x for x in (at(k) for k in cw if k >= first) if x is not None]; dv = [at(k) for k in cd if k >= first]; u = 100
    def deltas(a):
        o = []; p = 0; last = None
        for x in a:
            x = last if x is None else x; last = x; q = round(x * u); o.append(q - p); p = q
        return o
    V = {int(k): v for k, v in (h.get('v') or {}).items()}
    vol = ''.join('!' if not V.get(k) else AL[max(0, min(LB - 1, round((math.log10(V[k]) - 3) * 12)))] for k in cd[-252:]); I = h.get('i'); ii = None
    if I and I.get('p'):
        q = [round(x * 100) for x in I['p']]; ii = [I['d'], I['t'][0], -2, [(I['t'][j] - I['t'][j - 1]) // 15 if j else 0 for j in range(len(q))], [q[0]] + [q[j] - q[j - 1] for j in range(1, len(q))], I['prev']]
    return [-2, len(wv), deltas(wv), len(dv), deltas(dv), vol, ii]
T = {t: pack(PR[t]) if t in PR else px['T'][t] for t in NEW}; W(B + 'data/twpx.json', {'cd': cd, 'cw': cw, 'T': T})
# ---- the nightly steps on the new stocks only
env = {**os.environ, 'TW_REPO': R}
def run(name, js=False, cut=None):
    s = open(f'{K}/{name}').read().replace('/home/claude/tw2/', B)
    if cut: s = s[:s.index(cut)] + "\njson.dump(pub, open(OUT + 'pub.json', 'w'), separators=(',', ':'), ensure_ascii=False)\n"
    open(B + 'build/' + name, 'w').write(s); r = subprocess.run(['node' if js else 'python3', B + 'build/' + name], cwd=B + 'build', env=env, capture_output=True, text=True)
    print(name, (r.stdout or '').strip()[-400:], (r.stderr or '').strip()[-1500:])
    if r.returncode: sys.exit('addnew: ' + name + ' failed, nothing merged')
for f in ('bankrev.py',): shutil.copy(f'{K}/{f}', B + 'build/')
for n in ('qstats', 'bullbear', 'zstyle', 'qhist', 'whatsup', 'nx'): W(B + f'data/{n}.json', {'T': {}} if n != 'nx' else {})
if not os.environ.get('SKIP_CARDOV'): run('cardov.js', True)
s = B + 'data/quotes.json'; W(s, [{'ticker': '_', 'as_of': asof}]); b1 = open(K + '/b1.py').read()
run('b1.py'); run('pk.py'); run('bx.py'); W(B + 'data/quotes.json', []); run('bundles.py', cut='priv = {')
n = J(B + 'prev/pub.json'); sys.path.insert(0, K); import own
own.split(n)
assert n['RK'] == pub['RK'] or not n['RK'], ('risk order', n['RK'], pub['RK'])
got = {r[0] for r in n['R']}; assert got == S, ('rows', got ^ S)
# ---- merge, new tickers only
pub['R'] = sorted([r for r in pub['R'] if r[0] not in S] + n['R'], key=lambda r: r[0])
for k in ('X', 'F', 'AN'): pub[k].update({t: v for t, v in (n.get(k) or {}).items() if t in S})
pub['PX']['T'].update(T); px['T'].update(T); W(R + '/px.json', px)
FILES = J(SRC + '/files.json') if os.path.exists(SRC + '/files.json') else {}
KEY = {'qs.json': 'QS', 'qh.json': 'QH', 'bb.json': 'BB', 'wh.json': 'WH'}
for f, o in FILES.items():
    p = R + '/' + f; d = J(p)
    if f == 'nx.json':
        for k, v in o.items():
            d.setdefault(k, {}).update({t: x for t, x in v.items() if t in S or k == 'AUM'}); pub['NX'].setdefault(k, {}).update({t: x for t, x in v.items() if t in S or k == 'AUM'})
    else:
        tgt = d['T'] if isinstance(d.get('T'), dict) else d; tgt.update({t: v for t, v in o.items() if t in S})
        if f in KEY: pub[KEY[f]].update({t: v for t, v in o.items() if t in S})
    W(p, d); print('merged', f, len(o))
open(R + '/pub.json.gz', 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
print('addnew:', len(before - S), 'earlier stocks untouched,', len(S), 'added, site now has', len(pub['R']))
