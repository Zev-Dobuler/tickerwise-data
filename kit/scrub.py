#!/usr/bin/env python3
"""Tickerwise kit/scrub.py (Zev, December 31st, 2026): no outside data company or competitor is named or linked anywhere on the site.

Usage: python3 kit/scrub.py [repo] [files...]   (no files = every data file the site reads)
       python3 kit/scrub.py --check [repo]       (report what is left, change nothing)

What it does, in every JSON string it finds:
  - a link to a listed site (Yahoo, Zacks, TipRanks, Fiscal.ai, MarketBeat, Finviz ...) becomes "";
    a {title,url} source whose url is listed is dropped from its list
  - a publisher field that is only a listed name becomes ""
  - prose: "(TIKR, Dec 20)" -> "(Dec 20)", "according to MarketBeat, x" -> "x", "a Yahoo item" -> "a news item" ...
Company and fund names are left alone (short strings without citation marks, files of the companies themselves).
The names live here base64-encoded so the public repo does not spell them out.
"""
import base64, gzip, json, os, re, sys

def _d(s): return base64.b64decode(s).decode()
# display names (regex), longest first. Encoded: the plain list is in the project doc claude/tickerwise-outside-names.md
NAMES = _d('WWFob28gRmluYW5jZXxZYWhvbyF8WWFob298WmFja3MgSW52ZXN0bWVudCBSZXNlYXJjaHxaYWNrc3xUaXAgP1JhbmtzfEZpc2NhbFwuP1xzP2FpfFNlZWtpbmcgP0FscGhhfE1hcmtldEJlYXR8U3RvY2sgP0FuYWx5c2lzKD86XC5jb20pP3xGaW52aXp8U2ltcGx5IFdhbGwgU3RcLj98KD86VGhlICk/TW90bGV5IEZvb2x8Rm9vbFwuY29tfFRJS1J8R3VydUZvY3VzfEJhcmNoYXJ0fEJlbnppbmdhfEludmVzdGluZ1wuY29tfE1hY3JvYXhpc3xUcmVmaXN8UXVpdmVyID8oPzpRdWFudCg/Oml0YXRpdmUpPyk/fFVudXN1YWwgV2hhbGVzfFN0b2NrU3Rvcnl8U3RvY2sgP1RpdGFufDI0LzcgV2FsbCBTdFwuP3wyNDcgP3dhbGxzdCg/OlwuY29tKT98SW5zaWRlciBNb25rZXl8S2Fsa2luZXxTdG9ja3R3aXRzfEVhcm5pbmdzID9XaGlzcGVyc3xLb3lmaW58UXVhcnRyfE1hcmtldFNjcmVlbmVyfFRyYWRpbmcgP0Vjb25vbWljc3xBQUlJfEZhY3RTZXQoPzogRWFybmluZ3MgSW5zaWdodCk/fERhdGFyb21hfEZpbmFuY2lhbCBNb2RlbGluZyBQcmVwfE5hc2RhcVwuY29tfENOTiBGZWFyICg/OiZ8JmFtcDt8YW5kKSBHcmVlZCg/OiBJbmRleCk/fENOTiBCdXNpbmVzc3xUaGVTdHJlZXR8V2FsbFN0cmVldFplbnxGaW50ZWx8QUludmVzdHxNYXJrZXRXYXRjaHxCYXJyb24oPzonfOKAmXwmI3gyNzt8JiMzOTspP3N8SW52ZXN0b3IncyBCdXNpbmVzcyBEYWlseXxEZWZlbnNlIFdvcmxkfFRyYWRpbmdWaWV3fFJUVE5ld3N8TWFjcm90cmVuZHN8UGFuYWJlZXxTd2luZ1RyYWRlQm90fFNhaG18TG9uZ2JyaWRnZXxXZWJ1bGwgTmV3c3xGaW5hbmNpYWxDb250ZW50fFNlY3VyaXRpZXNcLmlvfEludmVzdGluZ05ld3N8SERGQyBTa3k=')
HOSTS = _d('eWFob28uY29tfHlhaG9vLm5ldHx6ZW5mcy5jb218emFja3MuY29tfHRpcHJhbmtzLmNvbXxmaXNjYWwuYWl8c2Vla2luZ2FscGhhLmNvbXxtYXJrZXRiZWF0LmNvbXxzdG9ja2FuYWx5c2lzLmNvbXxmaW52aXouY29tfHNpbXBseXdhbGwuc3R8Zm9vbC5jb218bW9ybmluZ3N0YXIuY29tfHRpa3IuY29tfGd1cnVmb2N1cy5jb218YmFyY2hhcnQuY29tfGJlbnppbmdhLmNvbXxpbnZlc3RpbmcuY29tfG1hY3JvYXhpcy5jb218dHJlZmlzLmNvbXxxdWl2ZXJxdWFudC5jb218dW51c3VhbHdoYWxlcy5jb218c3RvY2tzdG9yeS5vcmd8c3RvY2t0aXRhbi5uZXR8MjQ3d2FsbHN0LmNvbXxpbnNpZGVybW9ua2V5LmNvbXxrYWxraW5lLmNvbXxrYWxraW5lLmNvbS5hdXxrYWxraW5lLmNhfHN0b2NrdHdpdHMuY29tfGVhcm5pbmdzd2hpc3BlcnMuY29tfGtveWZpbi5jb218cXVhcnRyLmNvbXxtYXJrZXRzY3JlZW5lci5jb218dHJhZGluZ2Vjb25vbWljcy5jb218YWFpaS5jb218ZmFjdHNldC5jb218a2Fsc2hpLmNvbXxwb2x5bWFya2V0LmNvbXxkYXRhcm9tYS5jb218ZmluYW5jaWFsbW9kZWxpbmdwcmVwLmNvbXxuYXNkYXEuY29tfGNubi5jb218dGhlc3RyZWV0LmNvbXx3YWxsc3RyZWV0emVuLmNvbXxmaW50ZWwuaW98YWludmVzdC5jb218bWFya2V0d2F0Y2guY29tfGJhcnJvbnMuY29tfGludmVzdG9ycy5jb218ZGVmZW5zZXdvcmxkLm5ldHx0cmFkaW5ndmlldy5jb218cnR0bmV3cy5jb218bWFjcm90cmVuZHMubmV0fHBhbmFiZWUuY29tfHN3aW5ndHJhZGVib3QuY29tfHNhaG1jYXBpdGFsLmNvbXxsb25nYnJpZGdlLmNvbXx3ZWJ1bGwuY29tfGZpbmFuY2lhbGNvbnRlbnQuY29tfHNlY3VyaXRpZXMuaW98aW52ZXN0aW5nbmV3cy5jb218aGRmY3NreS5jb218dGhlY2VyYmF0Z2VtLmNvbXxkYWlseXBvbGl0aWNhbC5jb218dGhlc3RvY2tvYnNlcnZlci5jb218am91cm5hbGFydGEuY29tfHRpY2tlcnJlcG9ydC5jb218ZmluYW5jZWNoYXJ0cy5jb218Y2hhcnRtaWxsLmNvbXxhbHBoYXNwcmVhZC5jb218ZmluZXh1cy5uZXR8YWQtaG9jLW5ld3MuZGV8YWt0aWVuY2hlY2suZGV8Z29sZGVzZWwuZGV8a3IuYmVuemluZ2EuY29t').split('|')
N = '(?:' + NAMES + ')'
NRX = re.compile(r'(?<![\w.])' + N + r'(?![\w])', re.I)
# files/keys of the companies themselves keep their own name
OWN_T = {'MORN', 'FDS', 'NDAQ', 'CBOE', 'WBD', 'BULL'}
URLRX = re.compile(r'https?://([^/\s"\'<>)]+)', re.I)

def bad_host(u):
    m = URLRX.match(u.strip()) if isinstance(u, str) else None
    if not m: return False
    h = m.group(1).lower().split(':')[0]
    return any(h == x or h.endswith('.' + x) for x in HOSTS)

def bad_url_in(s): return any(bad_host(m.group(0)) for m in URLRX.finditer(s))

def prose(s):
    o = s
    if not NRX.search(s) and not bad_url_in(s): return s
    s = URLRX.sub(lambda m: '' if bad_host(m.group(0)) else m.group(0), s)
    # (NAME, Dec 20) -> (Dec 20);  (NAME) -> '';  (x; NAME, y) -> (x)
    def paren(m):
        inner = re.sub(r'(?i)(?:' + N + r')\s*/\s*(?=' + N + r')', '', m.group(1))
        parts = [p for p in re.split(r'\s*;\s+', inner) if p.strip()]
        keep = []
        for p in parts:
            q = re.sub(r'^(?:via |per |from |source: |sources: |data: )?' + N + r'(?:[’\']s)?\s*(?:data|estimates?|consensus|figures)?\s*,?\s*', '', p, flags=re.I)
            if q is p or q == p: keep.append(p)
            q = re.sub(r'(?i)^(?:via|per|from)\s+', '', q)
            if q == p: keep.append(p)
            elif q.strip() and not re.fullmatch(r'[\s,.]*', q) and not re.match(r'(?i)(?:not |re-?check|item|article|report)', q): keep.append(q.strip())
        return '(' + '; '.join(keep) + ')' if keep else ''
    s = re.sub(r'\(([^()]*)\)', lambda m: paren(m) if NRX.search(m.group(1)) else m.group(0), s)
    # According to NAME, x  /  , according to NAME  /  per NAME / via NAME / NAME data shows / citing NAME
    s = re.sub(r'(?i)\b(?:according to|per|via|citing|cited by|reported by|as reported by|data from|figures from)\s+(?:the\s+)?' + N + r'(?:[’\']s)?(?:\s+(?:data|estimates|consensus|figures|report|reporting))?\s*,?\s*', '', s)
    s = re.sub(r'(?i)\b(?:a|an|one)\s+((?:[\w,]+\s+){0,4}?)' + N + r'\s+(item|report|article|story|piece|analysis|note|post|write-?up|column|headline|feature|roundup|review|preview|recap|update|interview|survey|study|screen|list)', lambda m: 'a ' + m.group(1) + 'news ' + m.group(2), s)
    s = re.sub(r"(?i)\b(?:the\s+)?" + N + r"[’']s\s+(news table|headline list|news feed|quote page|news page|table|list|feed|screen|page)\b", lambda m: 'a public ' + m.group(1).lower(), s)
    s = re.sub(r'(?i)\b(?:the\s+)?' + N + r'(?:[’\']s)?\s+(data|figures|estimates|consensus|numbers|screens?|page|profile)\b', lambda m: 'market ' + m.group(1).lower(), s)
    s = re.sub(r'(?i)\b(?:the\s+)?' + N + r'\s+(said|says|wrote|writes|noted|notes|reported|reports|estimated|estimates|showed|shows|found|flagged|highlighted|argued|calculated|counted|listed|put)\b', lambda m: ('news reports said' if m.group(1).lower() in ('reported', 'reports') else 'one report ' + m.group(1)), s)
    s = re.sub(r'(?i)\s*\b(?:on|at|from|in|by)\s+(?:the\s+)?' + N + r'\b', '', s)
    s = NRX.sub('one report', s)
    s = re.sub(r'(?i)\((?:pro|premium|plus)\)', '', s); s = re.sub(r'\(\s*[,;]?\s*\)', '', s); s = re.sub(r'\(\s*,\s*', '(', s); s = re.sub(r'\s+([,.;:])', r'\1', s); s = re.sub(r' {2,}', ' ', s); s = re.sub(r',\s*\.', '.', s)
    s = re.sub(r'(^|[.!?]\s+)([a-z])', lambda m: m.group(1) + m.group(2).upper(), s)
    return s.strip() if s.strip() else ''

def is_cite_like(s):
    return len(s) > 60 or '(' in s or re.search(r'(?i)\b(according to|per|via|citing)\b', s) or re.search(r'(?i)\b(item|article|report)\b', s)

def name_only(s):
    t = re.sub(r'(?i)^.*?\bvia\s+', '', s).strip()
    return bool(re.fullmatch(r'(?i)(?:the\s+)?' + N + r'(?:\.com)?', t)) or bool(re.fullmatch(r'(?i)(?:the\s+)?' + N + r'(?:\.com)?', s.strip()))

STATS = {'url': 0, 'pub': 0, 'prose': 0, 'src': 0, 'drop': 0}
LEFT = []

def fix(o, key=None, tk=None):
    if isinstance(o, dict):
        if key in ('NEWS', 'TOP'):
            n = news(o, key == 'TOP')
            if n is not None: return n
        if key == 'CALL':
            return {t: [b for b in (feed_item(x) for x in L) if b is not None] if isinstance(L, list) else L for t, L in o.items()}
        out = {}
        for k, v in o.items():
            t2 = k if re.fullmatch(r'[A-Z][A-Z0-9.\-]{0,6}', str(k)) else tk
            if t2 in OWN_T: out[k] = urls_only(v); continue
            if isinstance(v, str) and k in ('src', 'fsrc', 'source') and NRX.search(v) and not bad_host(v):
                out[k] = NRX.sub('market data', v).replace('market data via market data', 'market data'); STATS['src'] += 1; continue
            if k in ('n', 'name', 'nm', 'fund', 'holder') and isinstance(v, str) and not bad_host(v): out[k] = v; continue
            out[k] = fix(v, k, t2)
        return out
    if isinstance(o, list):
        res = []
        for v in o:
            # a source object or [title, url] pair pointing at a listed site: drop it
            if isinstance(v, dict) and any(isinstance(v.get(k), str) and bad_host(v.get(k)) for k in ('url', 'u', 'link', 'href')):
                STATS['drop'] += 1; continue
            if isinstance(v, list) and len(v) == 2 and all(isinstance(x, str) for x in v) and bad_host(v[1]):
                STATS['drop'] += 1; continue
            if isinstance(v, str) and res and isinstance(res[-1], str) and re.fullmatch(r'[A-Z][A-Z0-9.\-]{0,6}', res[-1]) and not bad_host(v): res.append(v); continue
            res.append(fix(v, key, tk))
        return res
    if isinstance(o, str):
        if bad_host(o): STATS['url'] += 1; return ''
        if re.fullmatch(r'(?i)\s*(kalshi|polymarket)(\s*(\+|and|&|,|/)\s*(kalshi|polymarket))?\s*', o): STATS['pub'] += 1; return 'prediction market'
        m = re.fullmatch(r'(?i)(.+?)\s+via\s+(?:the\s+)?' + N + r'(?:\.com)?', o.strip())
        if m and not NRX.search(m.group(1)): STATS['pub'] += 1; return m.group(1)
        if name_only(o): STATS['pub'] += 1; return ''
        if len(o) <= 60 and NRX.search(o) and not re.search(r'[.!?]$', o.strip()) and len(o.split()) <= 8:
            t = re.sub(r'(?i)(?:the\s+)?' + N + r"(?:[’']s)?(?:\.com)?(?:\s+(?:headline list|news table|news feed|news page|news|quote page|page|feed|summary|list|table))?", '', o)
            t = re.sub(r'^\s*[/|·]\s*|\s*[/|·]\s*$', '', t.strip()); t = re.sub(r'\s*/\s*/\s*', ' / ', t)
            t = re.sub(r'(?i)^\s*via\s+|\s+via\s*$', '', t.strip()); t = re.sub(r'(?i)\s+via\s+', ' · ', t)
            t = re.sub(r'^\((.*)\)$', r'\1', t.strip()).strip(' ,;·-')
            STATS['pub'] += 1; return t
        m = re.match(r'(?i)^\s*(?:the\s+)?' + N + r"(?:[’']s)?\s*(?::|-|–|—|/|\|)\s+", o)
        if m: o = o[m.end():]; o = o[:1].upper() + o[1:]; STATS['prose'] += 1
        if not NRX.search(o) and not bad_url_in(o): return o
        if (NRX.search(o) or bad_url_in(o)) and (is_cite_like(o) or len(o.split()) >= 5):
            n = prose(o)
            if n != o: STATS['prose'] += 1
            if NRX.search(n): LEFT.append(n[:200])
            return n
        return o
    return o

def files(R):
    out = []
    for d in ('report', 'story', 'debates', 'latest', 'seo', 'fin'):
        p = os.path.join(R, d)
        if os.path.isdir(p): out += [os.path.join(d, f) for f in sorted(os.listdir(p)) if f.endswith('.json')]
    out += [f for f in ('bb.json', 'wh.json', 'nx.json', 'worries.json', 'sotd.json', 'fineprint.json', 'erdates.json', 'est.json', 'ind.json', 'sec.json',
                        'eps_fy.json', 'mk2.json', 'arts.json', 'pub.json.gz') if os.path.exists(os.path.join(R, f))]
    return out

def skip(f):
    return False

def own_file(f): return os.path.basename(f).split('.')[0] in OWN_T

def urls_only(o):
    if isinstance(o, dict): return {k: urls_only(v) for k, v in o.items()}
    if isinstance(o, list):
        return [urls_only(v) for v in o if not (isinstance(v, dict) and any(isinstance(v.get(k), str) and bad_host(v.get(k)) for k in ('url', 'u', 'link', 'href'))) and not (isinstance(v, list) and len(v) == 2 and all(isinstance(x, str) for x in v) and bad_host(v[1]))]
    if isinstance(o, str):
        if bad_host(o): STATS['url'] += 1; return ''
        m = re.fullmatch(r'(?i)(.+?)\s+via\s+(?:the\s+)?' + N + r'(?:\.com)?', o.strip())
        if m and not NRX.search(m.group(1)): return m.group(1)
        if len(o) <= 40 and NRX.search(o) and not re.search(r'(?i)factset|cnn|webull', o): return fix(o)
        if bad_url_in(o): return URLRX.sub(lambda m: '' if bad_host(m.group(0)) else m.group(0), o)
    return o

PATH = re.compile(r'^(?:~|/)?[\w\-.]+(?:/[\w\-.%]+)+\.(?:html?|jpe?g|png|webp|gif)$|^~\S+$')
def news(o, keep_all=False):
    # NX.NEWS / NX.CALL: {A: [[title, pub, path, ts, img], ...], T: {ticker: [i, ...]}}. Items from listed publishers are dropped and the indexes renumbered;
    # outside-site paths and pictures (the old feed's own) are blanked.
    A, T = o.get('A'), o.get('T')
    if not (isinstance(A, list) and A and isinstance(A[0], list)): return None
    keep, mp = [], {}
    for i, a in enumerate(A):
        b = feed_item(a, keep_all)
        if b is None: continue
        mp[i] = len(keep); keep.append(b)
    out = dict(o); out['A'] = keep
    if isinstance(T, dict): out['T'] = {t: [mp[i] for i in L if i in mp] for t, L in T.items() if isinstance(L, list)}
    return out

def feed_item(a, keep_all=False):
    if not isinstance(a, list): return a
    pub = a[1] if len(a) > 1 and isinstance(a[1], str) else ''
    if NRX.search(str(a[0] if a else '')) or (NRX.search(pub) and not keep_all): STATS['drop'] += 1; return None
    if keep_all and (NRX.search(pub) or bad_host(a[2] if len(a) > 2 else '')): a = [a[0], ''] + list(a[2:])
    return [('' if isinstance(x, str) and j >= 2 and (PATH.match(x) or bad_host(x) or (x and not x.startswith('http'))) else x) for j, x in enumerate(a)]

def main():
    a = sys.argv[1:]; check = '--check' in a; a = [x for x in a if x != '--check']
    R = a[0] if a and os.path.isdir(a[0]) else os.environ.get('TW_REPO', os.getcwd()); a = a[1:] if a and os.path.isdir(a[0]) else a
    L = a or files(R); ch = 0
    for f in L:
        p = os.path.join(R, f) if not os.path.isabs(f) else f
        if skip(f) or not os.path.exists(p): continue
        gz = p.endswith('.gz')
        raw = gzip.open(p, 'rb').read() if gz else open(p, 'rb').read()
        try: o = json.loads(raw)
        except Exception: continue
        n = urls_only(o) if own_file(f) else fix(o)
        if n != o:
            ch += 1
            if not check:
                s = json.dumps(n, ensure_ascii=False, separators=(',', ':'))
                if gz:
                    with gzip.open(p, 'wb', compresslevel=9) as g: g.write(s.encode())
                else: open(p, 'w').write(s)
    print(('would change' if check else 'changed'), ch, 'files', STATS, 'left', len(LEFT))
    for x in LEFT[:15]: print('  left:', x)

if __name__ == '__main__': main()
