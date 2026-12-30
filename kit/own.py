"""Owner-only data (Zev, December 30th, 2026: Zacks and TipRanks scores and ratings, the Zev Score, CNN Fear & Greed and the AAII survey
are seen ONLY in his own view, never by visitors).
Takes those numbers OUT of the public bundle and seals them into own.bin, which only the owner key (tw_key, Zev's browser) opens.
site/app113.js opens own.bin, puts the numbers back where they always were, and hides every one of those boxes, columns, cards and
rules from everyone else. The list of what lives only here is the "Owner-only" section of the prelaunch checklist.

  Moved out of pub:  F[t] 'Zev Score', 'Zacks Score', 'Smart Score', 'Analyst Consensus'
                     ZS / ZSd (Zacks Style Scores and Industry Rank)
                     AN[t][3:8] (TipRanks rating counts and consensus label; targets and analyst actions stay public for now)
                     MK.aaii (AAII survey)
  Added:             CNN Fear & Greed (MK.cnn) from the report's macro dataset, built exactly like the old MK.fg (archive/cnn-fear-greed)

usage: python3 own.py PUB.json OUTDIR OWNER_PUB.json [MACRO.json]   nightly, before seal.py (run.sh)
       python3 own.py --repo REPO                                    between runs: pub.json.gz in the repo, CNN from the last pull
                                                                     (the CNN archive is sealed in archive/cnn-fear-greed/cnn-archive.bin, owner key only)
"""
import json, gzip, os, sys, base64
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
FK = ['Zev Score', 'Zacks Score', 'Smart Score', 'Analyst Consensus']
r2 = lambda v, d=2: None if v is None else round(v, d)

def scrub(pub):
    """Text that names Zacks or TipRanks as the source of an estimate (Zev, December 30th, 2026). News credits (WH) and fund names (NX) stay."""
    import re
    rep = [(re.compile(r'\bTipRanks consensus\b'), 'consensus'), (re.compile(r'\bZacks consensus\b'), 'Wall Street consensus')]
    def fix(x):
        if isinstance(x, str):
            for r, w in rep: x = r.sub(w, x)
            return x
        if isinstance(x, list): return [fix(v) for v in x]
        if isinstance(x, dict): return {k: fix(v) for k, v in x.items()}
        return x
    for k in ('R', 'FP2d', 'X'):
        if k in pub: pub[k] = fix(pub[k])

def clean_bb(path):
    """bb.json in the repo: drop the same Bull vs Bear bullets as the public data."""
    import re
    BAD = re.compile(r'Smart Score|Zacks|TipRanks', re.I); d = json.load(open(path)); n = 0
    for t, v in (d.get('T') or {}).items():
        for k, L in list(v.items()):
            if isinstance(L, list): keep = [x for x in L if not BAD.search(json.dumps(x))]; n += len(L) - len(keep); v[k] = keep
    json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':')); return n

def cnn(macro):
    m = {r['k']: r for r in json.load(open(macro))}
    fg = m['fg']['d']; F = fg['fear_and_greed']
    return {'s': r2(F['score'], 0), 'r': F['rating'], 't': F['timestamp'][:10], 'pc': r2(F['previous_close'], 0), 'pw': r2(F['previous_1_week'], 0), 'pm': r2(F['previous_1_month'], 0), 'py': r2(F['previous_1_year'], 0),
            'h': [fg['fear_and_greed_historical']['w'][0], [r2(x, 0) for x in fg['fear_and_greed_historical']['w'][1:]]],
            'comp': [[k, r2(fg[k]['score'], 0), fg[k]['rating']] for k in ['market_momentum_sp500', 'stock_price_strength', 'stock_price_breadth', 'put_call_options', 'market_volatility_vix', 'junk_bond_demand', 'safe_haven_demand']]}

def split(pub, keep_old=None):
    """Moves the owner-only parts out of pub (in place). keep_old = the previous own.json, so nothing is lost if a source is missing tonight."""
    o = {'v': 1, 'asof': pub.get('asof'), 'F': {}, 'AN': {}, 'MK': {}}
    for t, f in (pub.get('F') or {}).items():
        x = {k: f.pop(k) for k in FK if k in f}
        if x: o['F'][t] = x
    if pub.get('ZS'): o['ZS'] = pub.pop('ZS'); o['ZSd'] = pub.pop('ZSd', None)
    else: pub.pop('ZS', None); pub.pop('ZSd', None)
    for t, a in (pub.get('AN') or {}).items():
        if isinstance(a, list) and len(a) > 7:
            o['AN'][t] = a[3:8]; a[3:8] = [None] * 5
    import re
    BAD = re.compile(r'Smart Score|Zacks|TipRanks', re.I)   # Bull vs Bear bullets that quote their ratings or estimates: left out of the public text (widened December 30th, 2026)
    for t, v in (pub.get('BB') or {}).items():
        if isinstance(v, dict):
            for k, L in v.items():
                if isinstance(L, list): v[k] = [x for x in L if not BAD.search(json.dumps(x))]
    scrub(pub)
    if (pub.get('MK') or {}).get('aaii'): o['MK']['aaii'] = pub['MK'].pop('aaii')
    old = keep_old or {}
    for k in ('ZS', 'ZSd'):
        if k not in o and old.get(k): o[k] = old[k]
    for k in ('aaii', 'cnn'):
        if k not in o['MK'] and (old.get('MK') or {}).get(k): o['MK'][k] = old['MK'][k]
    s = json.dumps(pub)
    for w in ('"Zev Score"', '"Zacks Score"', '"Smart Score"', '"Analyst Consensus"', '"vgm"'): assert w not in s, 'still public: ' + w
    return o

def seal(obj, pubkey_file, out):
    b64d = lambda s: base64.urlsafe_b64decode(s + '=' * (-len(s) % 4))
    k = json.load(open(pubkey_file))
    owner = ec.EllipticCurvePublicNumbers(int.from_bytes(b64d(k['x']), 'big'), int.from_bytes(b64d(k['y']), 'big'), ec.SECP256R1()).public_key()
    eph = ec.generate_private_key(ec.SECP256R1())
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=b'tickerwise-v1').derive(eph.exchange(ec.ECDH(), owner))
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, gzip.compress(json.dumps(obj, separators=(',', ':')).encode(), 9, mtime=0), None)
    epub = eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    open(out, 'wb').write(b'TW1' + epub + iv + ct)
    print('own.bin', os.path.getsize(out), 'bytes:', len(obj['F']), 'stocks with scores,', len(obj.get('ZS') or {}), 'Zacks style,', 'CNN' if obj['MK'].get('cnn') else 'no CNN', '+', 'AAII' if obj['MK'].get('aaii') else 'no AAII')

LAST = '/home/claude/tw2/own_last.json'   # plain copy kept only in the workspace (never committed), so a missing source keeps last night's numbers
if __name__ == '__main__' and len(sys.argv) == 3 and sys.argv[1] == '--bb':
    print('bb.json bullets dropped:', clean_bb(sys.argv[2])); sys.exit(0)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--repo':
        R = a[1]; p = os.path.join(R, 'pub.json.gz'); pub = json.loads(gzip.open(p).read())
        old = json.load(open(LAST)) if os.path.exists(LAST) else {}
        o = split(pub, old)
        macro = '/home/claude/tw2/data/macro.json'
        if os.path.exists(macro):
            try: o['MK']['cnn'] = cnn(macro)
            except Exception as e: print('own: CNN not in macro.json:', e)
        if 'cnn' not in o['MK']: print('own: no CNN reading available (the old archive is sealed in archive/cnn-fear-greed/cnn-archive.bin)')
        open(p, 'wb').write(gzip.compress(json.dumps(pub, separators=(',', ':'), ensure_ascii=False).encode(), mtime=0))
        json.dump(o, open(LAST, 'w')); seal(o, os.path.join(R, 'owner_pub.json'), os.path.join(R, 'own.bin'))
    else:
        P, OUT, KEY = a[0], a[1], a[2]; MAC = a[3] if len(a) > 3 else '/home/claude/tw2/data/macro.json'
        pub = json.load(open(P)); old = json.load(open(LAST)) if os.path.exists(LAST) else {}
        o = split(pub, old)
        try: o['MK']['cnn'] = cnn(MAC)
        except Exception as e: print('own: CNN missing tonight, keeps the last reading:', e)
        if 'cnn' not in o['MK'] and (old.get('MK') or {}).get('cnn'): o['MK']['cnn'] = old['MK']['cnn']
        json.dump(pub, open(P, 'w'), separators=(',', ':'), ensure_ascii=False)
        json.dump(o, open(LAST, 'w')); seal(o, KEY, os.path.join(OUT, 'own.bin'))
