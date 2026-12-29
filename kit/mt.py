"""Tickerwise Market Temperature (replaces CNN's Fear & Greed on the whole site, Zev, December 29th, 2026).
Reads the browser pull /home/claude/tw2/data/mt_raw.json (kit/mt.js run on a finance.yahoo.com tab), checks it and writes:
  $REPO/mt.json        everything the Market Temperature page draws (public, market-wide numbers only)
and gives two helpers used by the nightly build:
  fg(repo)   the MK.fg block in pub.json.gz, filled with OUR reading in the old shape (s, r, t, pc, pw, pm, py, h, comp),
             so every page that read the old index now shows Market Temperature (bm.py)
  oh(repo)   the Off The High "what happened next" block for mk2.json (mk2.py)
usage: python3 mt.py [repo]            build mt.json from tonight's pull (run.sh, before bm.py)
       python3 mt.py [repo] --patch    also patch the repo's pub.json.gz and mk2.json in place (between nightly runs)
The CNN version is archived in archive/cnn-fear-greed/ (see its README)."""
import json, gzip, os, sys, datetime
RAW = '/home/claude/tw2/data/mt_raw.json'
KEYS = ['part', 'ground', 'trend', 'prot', 'credit', 'rot', 'thrill']
BANDS = [(20, 'Freezing'), (40, 'Cold'), (60, 'Mild'), (80, 'Warm'), (101, 'Hot')]
band = lambda v: next(n for c, n in BANDS if v < c)
iso = lambda y: '20' + y[:2] + '-' + y[2:4] + '-' + y[4:6]

def build(repo):
    o = json.load(open(RAW))
    W = [int(x) if x not in ('', 'null') else None for x in o['W'].split(',')]
    WD = [o['WD'][i:i + 6] for i in range(0, len(o['WD']), 6)]
    assert 0 <= o['s'] <= 100 and o['r'] == band(o['s']), 'reading out of range'
    assert [c[0] for c in o['comp']] == KEYS and all(c[1] is not None for c in o['comp']), 'a reading is missing'
    assert len(W) == len(WD) > 600 and WD[-1] == o['asof'][2:].replace('-', ''), 'weekly history broken'
    assert o['stocks'] >= 600, 'too few stocks for participation'
    age = (datetime.date.today() - datetime.date.fromisoformat(o['asof'])).days
    assert age <= 6, f'pull is {age} days old'
    o['band_cuts'] = [0, 20, 40, 60, 80, 100]
    json.dump(o, open(os.path.join(repo, 'mt.json'), 'w'), separators=(',', ':'))
    print('mt.json', o['asof'], o['s'], o['r'], len(W), 'weeks')
    return o

def load(repo):
    return json.load(open(os.path.join(repo, 'mt.json')))

def fg(repo):
    o = load(repo); W = [int(x) if x not in ('', 'null') else None for x in o['W'].split(',')]
    return {'s': round(o['s']), 'r': o['r'], 't': o['asof'], 'pc': o['pc'], 'pw': o['pw'], 'pm': o['pm'], 'py': o['py'],
            'h': [iso(o['WD'][:6]), W], 'comp': [[k, v, band(v)] for k, v, _ in o['comp']], 'src': 'Tickerwise Market Temperature'}

def oh(repo):
    o = load(repo)
    return {'s': o['s'], 'r': o['r'], 'asof': o['asof'], 'pw': o['pw'], 'start': o['start'], 'OH': o['OH']}

if __name__ == '__main__':
    repo = next((a for a in sys.argv[1:] if not a.startswith('--')), os.environ.get('TW_REPO', '/home/claude/tickerwise-data'))
    if os.path.exists(RAW): build(repo)
    else: print('mt: no pull tonight, mt.json keeps the last reading')
    if '--patch' in sys.argv:
        p = os.path.join(repo, 'pub.json.gz'); pub = json.loads(gzip.open(p).read())
        pub['MK']['fg'] = fg(repo)
        open(p, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
        for w in ('Holdings Value', '% Holdings', 'Purchase Price', 'Shares Owned'): assert w not in json.dumps(pub), w
        q = os.path.join(repo, 'mk2.json'); m = json.load(open(q))
        if 'oh' in m: m['oh'].pop('fg', None); m['oh'].pop('fear', None); m['oh']['mt'] = oh(repo)
        json.dump(m, open(q, 'w'), separators=(',', ':'))
        print('patched pub.json.gz MK.fg and mk2.json oh.mt')
