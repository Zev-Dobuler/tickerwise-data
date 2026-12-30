"""Checks a hand-written One-Page Report before it goes on the site. Usage: python3 kit/report_check.py NEW.json [--save]
Exit 0 = good (with --save it is written to report/<T>.json). Format: report/NVDA.json. Rules: kit/report_rules.md."""
import json, re, sys, os, gzip, itertools, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
d = json.load(open(sys.argv[1])); bad = []; t = str(d.get('t', '')).upper()
P = json.load(gzip.open(R + 'pub.json.gz'))['PX']; x = P['T'].get(t)
if not x: sys.exit(f'NOT PUBLISHED:\n- unknown ticker {t}')
u = 10 ** x[0]; close = list(itertools.accumulate(x[4]))[-1] * u
MON = r'(January|February|March|April|May|June|July|August|September|October|November|December)'
TABS = {'overview', 'overview/valuation', 'overview/owners', 'technicals', 'earnings', 'financials', 'financials/revenue', 'financials/statements', 'goodwill', 'risk', 'analysts', 'quality', 'insiders', 'institutions', 'famous', 'short', 'cash', 'strength', 'news', 'community'}
def text(where, s, lo=0, hi=999):
    s = str(s or ''); n = len(s.split())
    if not lo <= n <= hi: bad.append(f'{where}: {n} words, needs {lo} to {hi}')
    for m in re.finditer(MON + r' \d{1,2}(st|nd|rd|th)?\b(?!, \d{4})', s): bad.append(f'{where}: date without a year: {m.group(0)}')
    if re.search(r'\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b', s): bad.append(f'{where}: write months in full')
    for w in ('yesterday', 'today', 'tonight', 'tomorrow', 'last week', 'this week', 'last month', 'this month', 'this year', 'last year', 'recently', 'should buy', 'should sell', 'we recommend', 'price target of', 'tipranks', 'zacks', 'smart score', 'zev', 'portfolio manager', 'my portfolio', '—', '--'):
        if re.search((r'\b' if w[0].isalpha() else '') + re.escape(w) + (r'\b' if w[-1].isalpha() else ''), s.lower()): bad.append(f'{where}: don\'t write "{w}"')
iso = lambda s: bool(re.fullmatch(r'\d{4}-\d\d-\d\d', str(s or '')))
try:
    if not iso(d['read']): bad.append('read must be YYYY-MM-DD')
    if abs(float(d['px']) - close) > max(close * .002, .02): bad.append(f'px must be the last close {close:.2f}')
    text('head', d['head'], 3, 9); text('sum', d['sum'], 25, 75)
    if d['head'] != d['head'].title() and not all(w[0].isupper() or not w[0].isalpha() for w in d['head'].split()): bad.append('head must be in Title Case')
    if len(d['q']) != 7: bad.append('needs exactly 7 questions')
    for i, q in enumerate(d['q']):
        w = f'question {i + 1}'
        if len(q) != 6: bad.append(f'{w}: needs 6 parts [question, light, answer, why, tab, link text]'); continue
        if q[1] not in ('g', 'm', 'r'): bad.append(f'{w}: light must be g, m or r')
        text(w + ' answer', q[2], 2, 7); text(w + ' why', q[3], 18, 70)
        if q[4] not in TABS: bad.append(f'{w}: tab "{q[4]}" is not a stock-page tab')
        text(w + ' link', q[5], 2, 6)
    if d.get('other'): text('other', ' '.join(d['other']), 25, 90)
    for k in ('up', 'down'):
        if not 2 <= len(d[k]) <= 4: bad.append(f'{k}: 2 to 4 lines')
        [text(k, z, 4, 25) for z in d[k]]
    for z in d['when']:
        if len(z) != 3 or not iso(z[0]) or z[2] not in ('g', 'm', 'r') or z[0] > d['read']: bad.append(f'when: bad line {z}')
        else: text('when', z[1], 4, 22)
    if not 3 <= len(d['when']) <= 8: bad.append('when: 3 to 8 dated events')
    for z in d['next']:
        if len(z) != 2 or not iso(z[0]) or z[0] < d['read']: bad.append(f'next: bad line {z}')
    if not 1 <= len(d['src']) <= 8: bad.append('src: 1 to 8 sources')
    for z in d['src']:
        if len(z) != 2 or not re.match(r'https://', z[1]): bad.append(f'src: bad source {z}')
    for z in d['src']:
        if re.search(r'tipranks|zacks', z[1], re.I): bad.append('src: no TipRanks or Zacks')
except (KeyError, TypeError, ValueError, IndexError) as e: bad.append(f'missing or wrong part: {e!r}')
if bad: print('NOT PUBLISHED:\n- ' + '\n- '.join(bad)); sys.exit(1)
d['t'] = t; d['px'] = round(close, 2)
if '--save' in sys.argv:
    os.makedirs(R + 'report', exist_ok=True); old = R + f'report/{t}.json'
    if os.path.exists(old):   # keep the record of past views ("Were We Right?")
        o = json.load(open(old)); log = o.get('log') or []
        if o.get('read') != d['read']: log = [[o['read'], o['head'], o['px']]] + log
        d['log'] = log[:30]
    json.dump(d, open(old, 'w'), ensure_ascii=False, separators=(',', ':'))
print('GOOD' + (' and saved' if '--save' in sys.argv else ''))
