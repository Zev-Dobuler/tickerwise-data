"""No Zacks, TipRanks or MarketBeat anywhere on the site (Zev, December 30th, 2026: "There should not be any mention of Zacks or TipRanks or anyone else on the website").
Cleans the words in pub.json.gz, wh.json, bb.json, nx.json and the debates/, report/ and story/ files. Facts, dates and links stay; only the names go. Links are never changed.
run.sh runs it before seo.py. Prints "names CHECK" when a sentence still holds a name.   python3 names.py <repo>"""
import json, gzip, glob, os, re, sys
R = sys.argv[1]; N = r'(?:Zacks(?: Research| Equity Research| Investment Research)?|Tip ?Ranks|MarketBeat)'; ANY = re.compile(N, re.I); DAY = r'[A-Z][a-z]+\.? \d{1,2}(?:st|nd|rd|th)?(?:, \d{4})?'
RULES = [(rf'\s*\([^()]*{N}[^()]*\)', ''), (rf'^{N}(?: \w+)? via (.+)$', r'\1'), (rf'^{N}: ', ''), (rf',? per an? ({DAY},?) {N} note', r' on \1'), (rf',? (?:per|according to) {N} on ({DAY})', r' as of \1'), (rf',? (?:per|according to) {N}', ''),
    (rf'{N} said on ({DAY}) that (?:the )?', r'On \1 the '), (rf'{N} said (?:that )?the ', 'The '), (rf'{N} put the P/E at ([\d.]+)', r'The P/E was \1'), (rf"\ban? {N}(?:'s)? (?=[A-Z'\"])", "a research firm's "), (rf'\ban? {N} ', 'a research firm '),
    (rf'(?:^|(?<=[.!?] )){N}', 'A research firm'), (rf'{N}', 'a research firm')]
def clean(s):
    if not ANY.search(s) or re.match(r'https?:|~|[\w./-]+\.html$', s): return s
    if re.fullmatch(N, s.strip()): return 'Source'
    for a, b in RULES: s = re.sub(a, b, s)
    return re.sub(r' {2,}', ' ', s).strip()
def walk(o, news=0):
    if isinstance(o, dict): return {k: walk(v, k in ('NEWS', 'CALL') or news) for k, v in o.items()}
    if isinstance(o, list):
        # a fund with the name in its own name (Defiance KSM TipRanks Analyst) leaves the list of funds that hold a stock
        return [('Yahoo Finance' if news and isinstance(v, str) and re.fullmatch(N, v) else walk(v, news)) for v in o if not (isinstance(v, list) and 3 <= len(v) <= 6 and isinstance(v[1], str) and isinstance(v[0], str) and len(v[0]) <= 5 and ANY.search(v[1]))]
    return clean(o) if isinstance(o, str) else o
def left(o, out):
    for v in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()): left(v, out)
    if isinstance(o, str) and ANY.search(o) and not re.match(r'https?:|~|[\w./-]+\.html$', o) and '/' not in o[:40]: out.append(o[:140])
n = 0; bad = []
for f in ['pub.json.gz', 'wh.json', 'bb.json', 'nx.json'] + sorted(glob.glob(os.path.join(R, 'debates/*.json')) + glob.glob(os.path.join(R, 'report/*.json')) + glob.glob(os.path.join(R, 'story/*.json'))):
    p = os.path.join(R, f)
    if not os.path.exists(p): continue
    raw = (gzip.open(p).read() if p.endswith('.gz') else open(p, 'rb').read()).decode()
    if not ANY.search(raw): continue
    o = json.loads(raw); c = walk(o); left(c, bad)
    if c == o: continue
    n += 1; t = json.dumps(c, separators=(',', ':'), ensure_ascii=False)
    if p.endswith('.gz'): open(p, 'wb').write(gzip.compress(t.encode(), mtime=0))
    else: open(p, 'w').write(t)
print(f'names: {n} files cleaned')
if bad: print('names CHECK:', bad[:10])
