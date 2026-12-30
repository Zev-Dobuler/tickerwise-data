"""Checks the nightly written lines (Bull vs Bear in bb.json, What's Happening in wh.json) against the numbers on file before they go into a
debate fact sheet (kit/debate_facts.py). Added December 30th, 2026, after writers found wrong or stale numbers in the sheets.
check(text, S) -> (text, notes). Sentences that the closes or the files prove wrong are dropped (or the wrong date corrected); everything
else that disagrees with the files is kept and explained in a note. S holds the stock's numbers (see debate_facts.py).
kit/debate_errata.json: hand-kept list of claims that are known to be wrong but can't be tested from the files: {"T": [{"re": regex, "note": why}]}."""
import re, json, os, datetime
MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
MD = r'(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?(?:,? (20\d\d))?'
SPLIT = re.compile(r'(?<!\.[A-Z]\.)(?<!\b[A-Z]\.)(?<!Inc\.)(?<!Corp\.)(?<!vs\.)(?<!Co\.)(?<!No\.)(?<!Jr\.)(?<!St\.)(?<=[.!?])\s+(?=[A-Z$(])')
UP = 'rose|jumped|gained|surged|soared|climbed|rallied|added|rebounded|spiked|popped|advanced|leapt|leaped'
DN = 'fell|dropped|slid|sank|plunged|tumbled|lost|declined|slumped|dipped|slipped|fell back|shed|retreated'
MOVE = re.compile(r'\b(' + UP + '|' + DN + r')\s+(?:about |nearly |roughly |almost |more than |over |some |around |another |a further )?(\d+(?:\.\d+)?)%(?: to (?:about |a )?\$[\d,.]+)?(?: close)?\s+on\s+' + MD)
ERR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'debate_errata.json')
ERRATA = json.load(open(ERR)) if os.path.exists(ERR) else {}
fd = lambda d: f"{d:%b} {d.day}"


def when(m, mo, dy, yr, last):
    """Month/day in the text -> date: the explicit year, else the year that puts it nearest the last close, at most m days after it (m=120 for coming events)."""
    try:
        if yr: return datetime.date(int(yr), MON[mo[:3]], int(dy))
        C = [datetime.date(y, MON[mo[:3]], int(dy)) for y in (last.year - 1, last.year, last.year + 1)]
        return min([d for d in C if d <= last + datetime.timedelta(days=m)], key=lambda d: abs((d - last).days))
    except ValueError: return None


def sentences(s): return [x for x in SPLIT.split(s.strip()) if x]


def check(text, S):
    D, c, last = S['D'], S['c'], S['D'][-1]; ix = {d: i for i, d in enumerate(D)}; keep, notes = [], []
    for x in sentences(text):
        drop = None
        # 1. one-day moves ("fell about 17% on Dec 11") against the closes
        for m in MOVE.finditer(x):
            d = when(0, m[3], m[4], m[5], last); i = ix.get(d)
            if i is None or i == 0 or re.match(r'\s*(?:-|–|to |through |and )\s*(?:\d|[A-Z][a-z]{2} \d)', x[m.end():]): continue   # "Dec 16-17": a range, not a day
            pre = re.split(r'[,;:(]| and | then | while | after | when | as | but ', x[:m.start()])[-1]
            if re.search(r'dividend|payout|distribution|revenue|sales|EPS|earnings|profit|income|guidance|target|bitcoin|index|futures|sector|peers|rivals|volume|backlog', pre, re.I): continue
            if any(w not in S['name'] for w in re.findall(r"\b[A-Z][\w&.'-]*", pre)): continue   # someone else's move (an ETF's holding, a peer)
            p = re.search(r'to (?:about |a )?\$([\d,.]+)', m[0])
            if p and not .7 < float(p[1].replace(',', '').rstrip('.') or 0) / c[i] < 1.3: continue   # "rose 9% to $0.96": a dividend, not the stock
            a = (c[i] / c[i - 1] - 1) * 100; v = float(m[2]) * (1 if re.match(UP, m[1]) else -1)
            if abs(v - a) > max(1.5, abs(a) * .25):
                o = S['ohlc'].get(d); rng = f" (that day's low ${o[0]:,.2f} and high ${o[1]:,.2f} against the ${c[i - 1]:,.2f} close before)" if o else ''
                drop = f"left out a one-day move the text gave for {fd(d)} that the closes don't support: they show {a:+.1f}% that day{rng}"; break   # the wrong number is not repeated, so debate_check.py won't accept it
        # 2. dividend yield against the dividend file and the latest close
        y = S.get('yield'); m = re.search(r'yield[s]?\s+(?:of |about |roughly |nearly |around |close to |almost )?(\d+(?:\.\d+)?)%|(\d+(?:\.\d+)?)%\s+(?:dividend )?yield', x)
        if not drop and m and y:
            v = float(m[1] or m[2])
            if abs(v - y) > .25: drop = f"left out a dividend yield that doesn't match the dividend on file: ${S['div']:.2f} a year is a {y:.2f}% yield at the latest close"
        # 3. hand-kept errata
        for e in ERRATA.get(S['t'], []):
            if not drop and re.search(e['re'], x): drop = f"left out a line: {e['note']}"
        if drop:
            notes.append(drop)
            if not keep or keep[-1] != '[One sentence left out; see the checks below.]': keep.append('[One sentence left out; see the checks below.]')
            continue
        # 4. the next report date
        nx = S.get('next')
        for m in re.finditer(MD + r'(?: earnings)? report', x):
            d = when(120, m[1], m[2], m[3], last)
            if d and nx and d > last and d != nx:
                x = x.replace(m[0], f"{fd(nx)}, {nx.year} report"); notes.append(f"report date corrected to {fd(nx)}, {nx.year} (the date on file)")
        # 5. share count change against the figure on file
        m = re.search(r'(?:shares outstanding|outstanding shares|share count|diluted shares|number of shares)\s+(?:rose|is up|are up|were up|was up|up|increased|grew|climbed|jumped)\s+(?:by )?(?:about |roughly |nearly |almost |more than |over )?(\d+(?:\.\d+)?)%', x, re.I)   # not bare "shares rose": that is usually the price
        if m and S.get('sh1') is not None and abs(float(m[1]) - S['sh1']) > 5:
            notes.append(f"\"{m[0]}\" is a different measure from the share count change on file ({S['sh1']}%{', which the stock listing distorts' if S.get('sh1bad') else ''}), so say which one you use")
        # 6. year-over-year quarterly revenue change against the quarterly figures on file
        m = re.search(r'(?:^|(?:\bQ[1-4]|\bquarter(?:ly)?|-quarter|\btotal|\bits|\bthe|\b20\d\d)\s+)revenue\s+(rose|grew|was up|increased|jumped|fell|declined|was down|dropped|slid)\s+(?:about |roughly |nearly )?(\d+(?:\.\d+)?)%\s+(?:year over year|from a year|y/y|yoy)', x, re.I)
        if m and S.get('qyoy') is not None:
            v = float(m[2]) * (-1 if re.match('fell|declined|was down|dropped|slid', m[1]) else 1)
            if abs(v - S['qyoy']) > 3: notes.append(f"\"{m[0]}\" disagrees with the quarterly revenue on file ({S['qyoy']:+.1f}% for {S['qname']}){'; ' + S['revnote'] if S.get('revnote') else ''}")
        keep.append(x)
    return ' '.join(keep), notes


def asof(text, S):
    """The newest close the text quotes (by date next to a price or 'close', or by a price equal to a recent close). None if it quotes none."""
    D, c, last = S['D'], S['c'], S['D'][-1]; best = None; recent = range(max(0, len(c) - 12), len(c))
    PX = r'(?:\bclose[ds]?\b|\bclosing (?:price|at|high|low)\b|\$\d[\d,]*\.\d\d(?!\d|\s*(?:million|billion|trillion|[MBK]\b)))'   # a share price, not "$200 million" or a deal "closing"
    for x in sentences(text):
        if not re.search(PX, x): continue
        for m in re.finditer(MD, x):
            d = when(0, m[1], m[2], m[3], last)
            if d in D and d >= D[recent.start] and re.search(PX + r'[^.;]{0,40}' + re.escape(m[0]) + '|' + re.escape(m[0]) + r'[^.;]{0,25}' + PX, x): best = max(best or d, d)
        for p in re.findall(r'\$(\d[\d,]*\.\d\d)\b', x):
            v = float(p.replace(',', '')); hit = [D[i] for i in recent if abs(c[i] - v) <= max(.006, v * .0006)]
            if hit and re.search(r'(clos\w*|to|at|of)\s+\$' + re.escape(p) + r'(?!\d|\s*(?:million|billion))', x): best = max(best or hit[-1], hit[-1])
    return best
