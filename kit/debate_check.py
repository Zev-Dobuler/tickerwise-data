"""Checks a new debate and only then puts it on the site. Usage: python3 kit/debate_check.py NEW.json [--save]
Exit 0 = good (with --save it is written to debate.json). Any problem = exit 1 and the site keeps the old debate. Format and writing rules: kit/debate_rules.md."""
import json, re, sys, ast, operator, difflib, os, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from debate_brief import brief, R, T
asof, text, old, close = brief(); d = json.load(open(sys.argv[1])); bad = []; TEAM = ['val', 'mom', 'gro', 'sho', 'ris']
nums = lambda s: [n.replace(',', '').rstrip('.') for n in re.findall(r'\d[\d,]*\.?\d*', s)]
K = [float(n) for n in nums(text)]; K += [k / 1000 for k in K]
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}
def calc(n):
    if isinstance(n, ast.Expression): return calc(n.body)
    if isinstance(n, ast.BinOp): return OPS[type(n.op)](calc(n.left), calc(n.right))
    if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -calc(n.operand)
    if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)): return n.value
    raise ValueError('only + - * / and numbers')
near = lambda v, k: abs(k - v) <= max(abs(k) * .006, .051) or round(k) == v
for n, e in (d.get('calc') or {}).items():
    try:
        v = calc(ast.parse(e, mode='eval'))
        for m in nums(e):
            if not (float(m) <= 100 and float(m).is_integer()) and not any(near(float(m), k) for k in K): bad.append(f'calc {n}: {m} is not in the facts')
        if abs(v - float(n)) > max(abs(v) * .06, .06): bad.append(f'calc {n}: "{e}" gives {v:.2f}')
        else: K.append(float(n))
    except Exception as x: bad.append(f'calc {n}: {x}')
known = lambda n: (n <= 10 and n == int(n)) or (2015 <= n <= 2035 and n == int(n)) or any(near(n, k) for k in K)
MON = r'(January|February|March|April|May|June|July|August|September|October|November|December)'
def words(where, s, lo=0, hi=999):
    s = str(s or ''); n = len(s.split())
    if not lo <= n <= hi: bad.append(f'{where}: {n} words, needs {lo} to {hi}')
    for x in nums(s):
        if not known(float(x)): bad.append(f'{where}: number {x} is not in the facts (add it to "calc" if you worked it out)')
    for m in re.finditer(MON + r' \d{1,2}(st|nd|rd|th)?\b(?!, \d{4})', s): bad.append(f'{where}: date without a year: {m.group(0)}')
    if re.search(r'\d{4}-\d\d-\d\d|\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b', s): bad.append(f'{where}: write dates like December 23rd, 2026')
    for w in ('yesterday', 'today', 'tonight', 'tomorrow', 'last week', 'this week', 'last month', 'this month', 'this year', 'last year', 'recently', 'should buy', 'should sell', 'expected earnings', 'tipranks', 'zacks', 'zev', 'portfolio manager', '—', '--'):
        if re.search((r'\b' if w[0].isalpha() else '') + re.escape(w) + (r'\b' if w[-1].isalpha() else ''), s.lower()): bad.append(f'{where}: don\'t write "{w}"')
norm = lambda s: re.sub(r'[^a-z0-9%$. ]', '', s.lower().replace('’', '').replace("'", '')).strip()
def debate(k, panel, lo, hi):
    b = d[k]; T = b['turns']
    if not lo <= len(T) <= hi: bad.append(f'{k}: {len(T)} turns, needs {lo} to {hi}')
    for i, t in enumerate(T):
        w = f'{k} turn {i + 1}'
        if t['w'] not in panel: bad.append(f'{w}: unknown agent {t["w"]}'); continue
        words(w, t['t'], 18, 60); [words(w + ' chip', c, 1, 8) for c in t.get('c') or []]
        if len(t.get('c') or []) > 3: bad.append(f'{w}: more than 3 chips')
        if i:
            if t['w'] == T[i - 1]['w']: bad.append(f'{w}: same agent twice in a row')
            q = norm(t.get('q') or '')
            if not q or len(q.split()) > 10 or q not in norm(T[i - 1]['t']): bad.append(f'{w}: "q" must be up to 10 words copied from the turn before it')
        for a, v in (t.get('m') or {}).items():
            if a not in panel or v not in (1, -1): bad.append(f'{w}: bad move {a} {v}')
    for a in panel:
        if sum(t['w'] == a for t in T) < 2: bad.append(f'{k}: {a} speaks less than twice')
    words(k + ' sum', b['sum'], 15, 80)
    if not 4 <= len(b['cards']) <= 7: bad.append(f'{k}: needs 4 to 7 cards')
    for c in b['cards']:
        if len(c) != 5: bad.append(f'{k}: a card needs 5 parts'); continue
        words(f'{k} card {c[0]}', ' . '.join(c), 12, 110)
    if old.get('asof') and old['asof'] != d['asof']:
        was = [norm(t['t']) for t in old[k]['turns']]; same = sum(max(difflib.SequenceMatcher(None, norm(t['t']), o).ratio() for o in was) > .85 for t in T)
        if same > 3: bad.append(f'{k}: {same} turns are nearly the same as the last debate')
try:
    if d.get('t') != T: bad.append(f't must be {T}')
    if d['asof'] != asof: bad.append(f'asof must be {asof}')
    if abs(d['close'] - close) > .06: bad.append(f'close must be {close:.1f}')
    debate('duel', ['bull', 'bear'], 10, 14); debate('team', TEAM, 12, 18)
    if len(d['qa']) != 3: bad.append('needs 3 questions')
    for q in d['qa']:
        words('question', q['q'], 3, 9)
        if len(q['duel']) != 2: bad.append('each question needs a bull and a bear answer')
        [words('answer', a, 10, 50) for a in q['duel']]
        if not 2 <= len(q['team']) <= 5 or any(a[0] not in TEAM for a in q['team']): bad.append('team answers: 2 to 5, from the five agents')
        [words('team answer', a[1], 8, 50) for a in q['team']]
except (KeyError, TypeError, IndexError) as x: bad.append(f'missing or wrong part: {x!r}')
if bad: print('NOT PUBLISHED:\n- ' + '\n- '.join(bad)); sys.exit(1)
d['written'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'); d.pop('calc', None)
if '--save' in sys.argv:
    os.makedirs(R + 'debates', exist_ok=True); json.dump(d, open(R + f'debates/{T}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    if T == 'AMD': json.dump(d, open(R + 'debate.json', 'w'), ensure_ascii=False, separators=(',', ':'))   # the old address keeps working
print('GOOD' + (' and saved' if '--save' in sys.argv else ''))
