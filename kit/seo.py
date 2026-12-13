"""Google-facing stock pages for Tickerwise (/stocks/<ticker>.html and /stocks/index.html).
How it works (Dec 3, 2026): Wix hosts small "shell" pages that hold the title, canonical URL and a link to the app; the
shell loads /stocks/s.js, which fetches this repo's seo/<ticker>.json (raw GitHub, refreshed every night by run.sh) and
fills in the page: score, pillars, key numbers, Bull vs Bear, sector links, title and description. So the numbers
are always last night's, and Wix only needs new shells when a stock is added (seo/pending.json lists those; the nightly
task uploads them with the ExecuteWixAPI code in kit/seo_shell.js, then copies the list to seo/uploaded.json).
Market data only, nothing about any portfolio. Pages stay noindex until go-live: set TW_INDEX=1 and re-upload every
shell (seo_shell.js with ALL tickers) when the site moves to its real domain, and change SITE.
usage: python3 seo.py [pub.json.gz] [out_dir]"""
import gzip, json, os, sys, html, datetime
REPO = os.environ.get('TW_REPO', '/home/claude/tickerwise-data')
PUB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, 'pub.json.gz')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(REPO, 'seo')
SITE = os.environ.get('TW_SITE', 'https://headless-zbqantyityr-zev798-1406.wix-site-host.com')
INDEX = os.environ.get('TW_INDEX') == '1'
P = json.load(gzip.open(PUB))
asof = datetime.date.fromisoformat(P['asof'])
AS = asof.strftime('%b %-d, %Y')
E = lambda s: html.escape(str(s), quote=True)
PIL = [('m', 'Momentum'), ('e', 'Earnings'), ('g', 'Growth'), ('p', 'Profitability'), ('b', 'Financial Health')]
LBL = lambda s: 'Excellent' if s >= 9 else 'Good' if s >= 7 else 'Average' if s >= 5 else 'Weak' if s >= 3 else 'Poor'
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B1B3F'/%3E%3Crect x='7' y='12' width='4' height='12' rx='1' fill='%23FF4D6D'/%3E%3Crect x='14' y='8' width='4' height='16' rx='1' fill='%2300C176'/%3E%3Crect x='21' y='5' width='4' height='19' rx='1' fill='%2300C176'/%3E%3C/svg%3E"
CSS = "body{margin:0;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0B1B3F;background:#F5F7FB;line-height:1.6}a{color:#1E4FD8}header{background:#0B1B3F;padding:14px 18px}header a{color:#fff;font-weight:800;font-size:20px;text-decoration:none}header span{color:#00C176}.w{max-width:860px;margin:0 auto;padding:22px 16px}.c{background:#fff;border:1.5px solid #E2E8F0;border-radius:18px;padding:20px;margin:16px 0}h1{font-size:30px;line-height:1.2;margin:6px 0}h2{font-size:20px;margin:0 0 10px}.sc{display:inline-block;background:linear-gradient(90deg,#00C176,#0EA5E9);color:#fff;border-radius:14px;padding:8px 16px;font-weight:800;font-size:22px}.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.k div{border:1.5px solid #E2E8F0;border-radius:12px;padding:10px 12px}.k span{display:block;font-size:12px;color:#64748B;font-weight:600}.k b{font-size:18px}.bar{height:10px;border-radius:9px;background:#E2E8F0;overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#2F6BFF,#00C176)}.row{display:flex;justify-content:space-between;font-size:14px;font-weight:600;margin-top:8px}.cta{display:inline-block;background:linear-gradient(90deg,#00C176,#0EA5E9);color:#fff;text-decoration:none;font-weight:800;padding:14px 22px;border-radius:14px}.m{color:#64748B;font-size:13px}ul{padding-left:20px}footer{color:#64748B;font-size:12.5px;padding:20px 16px 40px;max-width:860px;margin:0 auto}.g{display:flex;flex-wrap:wrap;gap:8px}.g a{border:1.5px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 12px;text-decoration:none;font-weight:700;font-size:13.5px}"
WIX = '<script id="wix-site-script" src="https://manage.wix.com/_api/headless-business-setup/v1/headless-business/site-script.js" data-client-id="5883ec70-a62e-4258-806c-af065b13f4c9" async></script>'
FOOT = f'<footer>Tickerwise is for education and research only and is not investment advice. Scores are computed from public company financials and market data and can be wrong or out of date. Data as of {AS}.</footer>'
def pct(v, sign=True):
    if v is None: return None
    s = f'{abs(round(v)):.0f}%'
    return ('+' if v >= 0 else '−') + s if sign else ('−' if v < 0 else '') + s
def head(title, desc, url, ld=''):
    rob = '' if INDEX else '<meta name="robots" content="noindex, nofollow">'
    return (f'<!doctype html><html lang="en"><head>\n{rob}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{url}">'
            f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:type" content="website"><meta name="twitter:card" content="summary"><link rel="icon" href="{ICON}">{ld}<style>{CSS}</style>{WIX}</head>'
            '<body><header><a href="/">Ticker<span>wise</span></a></header><div class="w">')
S = []
for r in P['R']:
    t, n, th, sec = r[0], r[1], r[2], r[3]
    pl = dict(zip('megpb', r[15] or [None] * 5)); ws = r[16]
    earn = r[7] or []; g = lambda i: earn[i] if len(earn) > i else None
    S.append(dict(t=t, n=n, th=th, sec=sec, ws=ws, pl=pl, ret=r[6] or [], l8=g(1), streak=g(3), nxt=g(10),
                  fpe=(r[10] or [None])[0], nm=(r[9] or [None] * 3)[2], rg=r[11], etf=not earn or g(1) is None))
bysec = {}
for s in S: bysec.setdefault(s['sec'], []).append(s)
for v in bysec.values(): v.sort(key=lambda s: (-(s['ws'] or 0), s['t']))
AN, BB = P.get('AN', {}), P.get('BB', {})
def page(s):
    t, n, ws = s['t'], s['n'], s['ws']; low = t.lower(); url = f'{SITE}/stocks/{low}.html'
    have = [(k, l, s['pl'][k]) for k, l in PIL if s['pl'].get(k) is not None]
    top = sorted(have, key=lambda x: -x[2]); an = AN.get(t)
    cons = an[7] if an and len(an) > 7 else None
    bits = []
    if ws is not None:
        bits.append(f'{n} ({t}) scores {ws}/10 on Tickerwise' + (': ' + ', '.join(f'{l.lower()} {v}' for _, l, v in top[:2]) if top else '') + '.')
    if s['l8'] is not None: bits.append(f"Beat estimates {s['l8']:.0f}% of the last 8 quarters.")
    if cons: bits.append(f'Analysts: {cons}.')
    bits.append('Free plain-English stock research.')
    desc = ' '.join(bits)
    title = f'{t} Stock Score {ws}/10: {n} Analysis | Tickerwise' if ws is not None else f'{t}: {n} Analysis | Tickerwise'
    ld = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'description': desc, 'url': url,
          'dateModified': P['asof'], 'about': {'@type': 'Corporation', 'name': n, 'tickerSymbol': t},
          'publisher': {'@type': 'Organization', 'name': 'Tickerwise', 'url': SITE + '/'}}, ensure_ascii=False).replace('</', '<\\/') + '</script>'
    h = [f'<p class="m"><a href="/">Tickerwise</a> › <a href="/stocks/">Stocks</a> › {E(s["sec"])} › {E(t)}</p>',
         f'<h1>{E(n)} ({E(t)}) Stock Score and Analysis</h1><p class="m">{E(s["th"])} · updated {AS}</p>\n']
    if ws is not None:
        txt = f'The Tickerwise Score rates {E(t)} from 1 to 10 on five things that matter.'
        if len(top) > 1: txt += f' Its strongest pillar is <b>{top[0][1].lower()}</b> ({top[0][2]}/100) and its weakest is <b>{top[-1][1].lower()}</b> ({top[-1][2]}/100).'
        h.append(f'<div class="c"><span class="sc">{ws}/10 · {LBL(ws)}</span><p>{txt}</p>' + ''.join(
            f'<div class="row"><span>{l}</span><b>{v}</b></div><div class="bar"><i style="width:{max(0, min(100, v))}%"></i></div>' for _, l, v in have) + '</div>\n')
    ret = s['ret']; k = []
    if len(ret) > 0 and ret[0] is not None: k.append(('1-month return', pct(ret[0])))
    if len(ret) > 4 and ret[4] is not None: k.append(('1-year return', pct(ret[4])))
    if s['l8'] is not None: k.append(('Earnings beat rate', pct(s['l8'], False)))
    if s['nxt']:
        try: k.append(('Next earnings', datetime.date.fromisoformat(s['nxt']).strftime('%b %-d, %Y')))
        except ValueError: pass
    if s['fpe'] and 0 < s['fpe'] < 400: k.append(('Forward P/E', f"{round(s['fpe'])}x"))
    if s['nm'] is not None: k.append(('Net margin', pct(s['nm'], False)))
    if s['rg'] is not None: k.append(('Revenue growth', pct(s['rg'])))
    if cons: k.append(('Analysts', cons))
    if k:
        note = f'<p class="m">{an[9]} analysts, average price target ${an[0]:,.2f}.</p>' if an and len(an) > 9 and an[9] and an[0] else ''
        h.append('<div class="c"><h2>Key Numbers</h2><div class="k">' + ''.join(f'<div><span>{a}</span><b>{E(b)}</b></div>' for a, b in k) + f'</div>{note}</div>\n')
    bb = BB.get(t)
    if bb and (bb.get('b') or bb.get('r')):
        li = lambda L: '<ul>' + ''.join(f'<li><b>{E(x[0])}.</b> {E(x[1])}</li>' for x in L[:3]) + '</ul>'
        h.append(f'<div class="c"><h2>Bull Case and Bear Case</h2><p><b>🐂 What\'s going right</b></p>{li(bb.get("b", []))}<p><b>🐻 What to watch</b></p>{li(bb.get("r", []))}<p class="m">Updated {AS}. Our own summary of public data; not advice.</p></div>\n')
    h.append(f'<div class="c" style="text-align:center"><h2>See the Full {E(t)} Analysis</h2><p>Live charts, technicals, earnings history, famous investors who own it, risk radar, community and more.</p><a class="cta" href="/#/stock/{E(t)}">Open {E(t)} on Tickerwise →</a></div>\n')
    more = [o for o in bysec[s['sec']] if o['t'] != t][:8]
    if more:
        h.append(f'<div class="c"><h2>More {E(s["sec"])} Stocks</h2><div class="g">' + ''.join(
            f'<a href="/stocks/{o["t"].lower()}.html">{E(o["t"])}' + (f' · {o["ws"]}/10' if o['ws'] is not None else '') + '</a>' for o in more) + '</div></div>')
    return {'title': title, 'desc': desc, 'ld': ld[len('<script type="application/ld+json">'):-len('</script>')], 'body': ''.join(h)}
N = len(S)
idx = [f'<h1>All {N} Stocks Scored by Tickerwise</h1><p>Every stock and ETF we cover, rated 1 to 10 on momentum, earnings, growth, profitability and financial health. Updated {AS}.</p>']
for sec in sorted(bysec):
    idx.append(f'<div class="c"><h2>{E(sec)}</h2><div class="g">' + ''.join(
        f'<a href="/stocks/{o["t"].lower()}.html">{E(o["t"])}' + (f' · {o["ws"]}/10' if o['ws'] is not None else '') + '</a>' for o in bysec[sec]) + '</div></div>')
idx.append('<p style="text-align:center"><a class="cta" href="/">Open Tickerwise →</a></p>')
os.makedirs(OUT, exist_ok=True)
W = lambda n, o: json.dump(o, open(os.path.join(OUT, n + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
W('index', {'title': f'All {N} Stock Scores | Tickerwise', 'desc': f'Tickerwise scores {N} stocks and ETFs from 1 to 10 on momentum, earnings, growth, profitability and financial health. Browse by sector.', 'body': ''.join(idx), 'asof': AS})
for s in S: o = page(s); o['asof'] = AS; W(s['t'].lower(), o)
W('_names', {s['t']: s['n'] for s in S})
up = os.path.join(OUT, 'uploaded.json'); done = json.load(open(up)) if os.path.exists(up) else []
W('pending', sorted(t for t in (x['t'] for x in S) if t not in done))
open(os.path.join(OUT, 's.css'), 'w').write(CSS)
print('seo:', N, 'stocks +index,', len(json.load(open(os.path.join(OUT, 'pending.json')))), 'need a Wix shell,', 'indexable' if INDEX else 'noindex', AS)

# Baked pages (Zev, Dec 14, 2026): the full page content is written into each /stocks/<t>.html so Google reads it without running
# JavaScript. s.js still refreshes it in the browser. seo/pages.zip holds every page; the Wix upload (kit/seo_bake.js) reads that zip
# from raw GitHub as an ExecuteWixAPI attachment, so the pages never pass through the chat. Same robots rule as the shells.
import zipfile
ROB = 'index, follow' if INDEX else 'noindex, nofollow'
def bake(key, url, title, desc, body, ld=''):
    ldt = f'<script type="application/ld+json">{ld}</script>' if ld else ''
    return (f'<!doctype html><html lang="en" data-t="{key}"><head><meta name="robots" content="{ROB}"><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)}</title><meta name="description" content="{E(desc)}">'
            f'<link rel="canonical" href="{url}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">'
            f'<meta property="og:url" content="{url}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary">'
            f'<link rel="icon" href="{ICON}"><link rel="stylesheet" href="/stocks/s.css"><script src="/stocks/s.js" defer></script>{ldt}{WIX}</head>'
            f'<body><header><a href="/">Ticker<span>wise</span></a></header><div class="w" id="tw">{body}</div>'
            f'<footer>Tickerwise is for education and research only and is not investment advice. Scores are computed from public company financials and market data and can be wrong or out of date. Data as of <span data-asof>{AS}</span>.</footer></body></html>')
zp = os.path.join(OUT, 'pages.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for s in S:
        o = page(s); k = s['t'].lower()
        z.writestr(f'stocks/{k}.html', bake(k, f'{SITE}/stocks/{k}.html', o['title'], o['desc'], o['body'], o['ld']))
    ix = json.load(open(os.path.join(OUT, 'index.json')))
    z.writestr('stocks/index.html', bake('index', f'{SITE}/stocks/', ix['title'], ix['desc'], ix['body']))
print('baked:', len(S) + 1, 'pages ->', zp, os.path.getsize(zp), 'bytes')
