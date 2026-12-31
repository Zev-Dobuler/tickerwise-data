#!/bin/bash
# Build, encrypt and publish Tickerwise data. Run after prep.py, from anywhere.
set -euo pipefail
K="$(cd "$(dirname "$0")" && pwd)"; R="$(dirname "$K")"; B=/home/claude/tw2/build; export TW_REPO="$R"
cp "$K"/*.py "$B"/
cd "$B"
python3 "$K/erfix.py" pre "$R" || echo "erfix FAILED: 11 stocks may show a wrong report date, fix before publishing"
python3 bp.py
python3 "$K/rets.py" pre "$R" || echo "rets pre FAILED: returns are the old ones, fix before publishing"
[ -f /home/claude/tw2/data/qs_raw.json ] && python3 qs.py
[ -f /home/claude/tw2/data/zs_raw.json ] && python3 -c "import json,os;D='/home/claude/tw2/data/';R='$R/zs.json';o=json.load(open(D+'zstyle.json' if os.path.exists(D+'zstyle.json') else R)) if os.path.exists(D+'zstyle.json') or os.path.exists(R) else {'T':{}};n=json.load(open(D+'zs_raw.json'));o['T'].update(n['T']);o['read']=n['read'];json.dump(o,open(D+'zstyle.json','w'),separators=(',',':'))"
python3 wh.py
[ -f /home/claude/tw2/data/ix_raw.json ] && python3 ix.py
[ -f /home/claude/tw2/data/top_raw.json ] && python3 top.py
[ -f /home/claude/tw2/data/spe_raw.json ] && python3 -c "import json,os;D='/home/claude/tw2/data/';p=D+'nx_new.json';n=json.load(open(p)) if os.path.exists(p) else {};n['SPE']=json.load(open(D+'spe_raw.json'));json.dump(n,open(p,'w'),separators=(',',':'))"
[ -f /home/claude/tw2/data/nx_new.json ] && python3 nx.py
python3 "$K/spe_daily.py" "$R" || echo "spe_daily failed: the S&P 500 forward P/E keeps FactSet's weekly value"
[ -f /home/claude/tools/node_modules/d3/dist/d3.min.js ] || npm i -s --prefix /home/claude/tools d3@7.9.0 >/dev/null 2>&1
python3 "$K/yv.py" pre "$R" || echo "yv pre FAILED: P/E and the other valuation numbers may use old earnings, fix before publishing"
node "$K/cardov.js" || echo 'cardov failed: card numbers left blank (no Excel fallback)'
python3 qh.py
python3 "$K/mt.py" "$R" || echo "mt FAILED: Market Temperature keeps the last reading (check mt_raw.json)"
python3 b1.py > /dev/null; python3 pk.py > /dev/null; python3 bx.py > /dev/null; python3 bm.py > /dev/null; python3 report.py > /dev/null
python3 "$K/mk2.py" /home/claude/tw2/data/ "$R/mk2.json" || echo "mk2 failed: market pages keep the previous data"
python3 bundles.py | tail -1
python3 "$K/etf.py" /home/claude/tw2/prev/pub.json "$R" || { echo "etf FAILED: funds show a dash instead of a score tonight, fix before calling the run done"; python3 "$K/etf.py" /home/claude/tw2/prev/pub.json "$R" --blank; }
python3 "$K/snap.py" /home/claude/tw2/prev/pub.json "$R/scores_hist.json"
python3 "$K/grades.py" /home/claude/tw2/prev/pub.json "$R" || echo "grades FAILED: visitors see no Tickerwise grades tonight"
python3 "$K/own.py" /home/claude/tw2/prev/pub.json "$R" "$R/owner_pub.json" || { echo "own FAILED: stopping before publish so Zacks, TipRanks, Zev Score, CNN and AAII never go public"; exit 1; }
python3 seal.py /home/claude/tw2/prev /home/claude/tw2/prev/sealed "$R/owner_pub.json"
cp /home/claude/tw2/prev/sealed/pub.json.gz /home/claude/tw2/prev/sealed/priv.bin "$R/"
cd "$R"
[ -f /home/claude/tw2/data/qstats.json ] && cp /home/claude/tw2/data/qstats.json qs.json
[ -f /home/claude/tw2/data/bullbear.json ] && cp /home/claude/tw2/data/bullbear.json bb.json
[ -f bb.json ] && python3 "$K/own.py" --bb bb.json   # no Zacks / TipRanks bullets in the public bb.json (December 30th, 2026)
[ -f /home/claude/tw2/data/arts_raw.json ] && python3 "$K/arts.py" /home/claude/tw2/data/arts_raw.json "$R"   # article archive (December 30th, 2026)
# zs.json (Zacks Style) is no longer published: it lives only in own.bin (owner-only, December 30th, 2026)
[ -f /home/claude/tw2/data/whatsup.json ] && cp /home/claude/tw2/data/whatsup.json wh.json
[ -f /home/claude/tw2/data/qhist.json ] && cp /home/claude/tw2/data/qhist.json qh.json
[ -f /home/claude/tw2/data/nx.json ] && cp /home/claude/tw2/data/nx.json nx.json
[ -f /home/claude/tw2/data/hi_raw.json ] && python3 -c "import json;d=json.load(open('/home/claude/tw2/data/hi_raw.json'));assert len(d['H'])>=300;json.dump(d,open('hi.json','w'),separators=(',',':'))" || echo 'highs skipped: Distance From High keeps the previous data'
[ -f /home/claude/tw2/data/strip_raw.json ] && python3 -c "import json;d=json.load(open('/home/claude/tw2/data/strip_raw.json'));assert len(d['S'])>=6 and all(len(r)==6 for r in d['S']);json.dump(d,open('strip.json','w'),separators=(',',':'))" || echo 'strip skipped: My Portfolio market strip keeps the previous data'
[ -f /home/claude/tw2/data/lt_raw.json ] && python3 -c "import json,sys;d=json.load(open('/home/claude/tw2/data/lt_raw.json'));assert len(d['M'])>30 and len(d['T'])>300 and d.get('brl');json.dump(d,open('lt.json','w'),separators=(',',':'))" || echo "lt pull incomplete: lt.json keeps the previous data"
python3 "$K/cents.py" "$R" || echo "cents failed: prices stay rounded to 4 digits"
python3 "$K/rets.py" post "$R" || echo "rets post FAILED: returns on the site may be old, fix before publishing"
python3 "$K/yv.py" post "$R" || echo "yv post FAILED: P/E and the other valuation numbers may be old, fix before publishing"
python3 "$K/ddup.py" "$R" || echo "ddup failed: Crashes & Recoveries stays on the last weekly pull"
python3 "$K/rec.py" "$R" || echo "rec FAILED: the Score Record page misses this day; fix before calling the run done"
python3 "$K/dow.py" "$R" || echo "dow failed: Best Days & Months keeps the previous data"
node "$K/ts.js" "$R" || echo "ts failed: Support & Resistance and Technical Breakouts keep the previous data"
python3 "$K/strat.py" run "$R" || echo "strat FAILED: the Strategy Lab keeps yesterday's numbers; the next good night catches up. Fix before calling the run done"
python3 "$K/max.py" "$R" || echo "max FAILED: the 10Y and All charts may get a gap within weeks, fix this week"
python3 "$K/fpe2.py" "$R" || echo "fpe2 failed: Forward P/E 2Y keeps the previous data"
python3 "$K/fixup.py" "$R" || echo "fixup failed: check earnings dates, beta and Forward P/E 2Y by hand"
python3 "$K/fq.py" "$R" || echo "fq failed: the Over Time charts keep the quarters they have"   # phq.json, one point per quarter since 2009
python3 "$K/ph.py" "$R" || echo "ph failed: Your Portfolio Over Time keeps the previous data"   # after fixup.py: it hides Forward P/E 2Y where the earnings are another kind, and those must not get into the history
python3 "$K/clean.py" "$R" || echo "clean failed: check pub.json.gz for void 0 / undefined"
python3 "$K/ind.py" "$R" || echo "ind failed: new stocks may miss their industry"
python3 "$K/fin_fix.py" "$R" || echo "fin_fix failed: some share counts may be in the wrong unit"
python3 "$K/s2.py" "$R" || echo "s2 failed: Cash & Dilution and Long-Term Quality scores keep the previous data"
python3 "$K/sale.py" "$R" || echo "sale failed: Broken Or On Sale and As One Company keep the previous data"
python3 "$K/dv.py" "$R" || echo "dv failed: automatic dividends keep the previous data"
[ -f /home/claude/tw2/data/ipo_raw.txt ] && { python3 "$K/ipo.py" "$R" || echo "ipo failed: New Companies keeps the previous list"; }
python3 "$K/bmp.py" "$R" || echo "bmp failed: Build My Portfolio keeps yesterday's list of stocks"
python3 "$K/names.py" "$R" || echo "names FAILED: Zacks, TipRanks or MarketBeat may show in texts, fix before publishing"
git add wh.json bb.json nx.json debates report story max
python3 "$K/seo.py" "$R/pub.json.gz" "$R/seo" || echo "seo failed: Google stock pages keep the previous data"
python3 "$K/scrub.py" "$R" || { echo "scrub FAILED: stopping before publish so no outside data company or competitor is named on the site"; exit 1; }   # Zev, December 31st, 2026
python3 kit/debidx.py || true   # debates/index.json: which stocks have a debate (December 30th, 2026)
git -c user.email=noreply@anthropic.com -c user.name=Claude add pub.json.gz priv.bin own.bin px.json scores_hist.json $( [ -f ph.json ] && echo ph.json ) $( [ -f phq.json ] && echo phq.json ) $( [ -f strip.json ] && echo strip.json ) $( [ -f strat.json ] && echo strat.json ) $( [ -f rec.json ] && echo rec.json ) $( [ -f sea.json ] && echo sea.json ) $( [ -f dd.json ] && echo dd.json ) $( [ -f hi.json ] && echo hi.json ) $( [ -f ts.json ] && echo ts.json ) $( [ -d tsd ] && echo tsd ) $( [ -f shares.json ] && echo shares.json ) $( [ -f kit/shares_seen.json ] && echo kit/shares_seen.json ) $( [ -f fineprint.json ] && echo fineprint.json ) $( [ -f sotd.json ] && echo sotd.json ) $( [ -f qqq.json ] && echo qqq.json ) $( [ -f qw.json ] && echo qw.json ) $( [ -f erdates.json ] && echo erdates.json ) $( [ -f yv.json ] && echo yv.json ) $( [ -f est.json ] && echo est.json ) $( [ -f s2.json ] && echo s2.json ) $( [ -f bmp.json ] && echo bmp.json ) $( [ -f divs.json ] && echo divs.json ) $( [ -f sale.json ] && echo sale.json ) $( [ -f co.json ] && echo co.json ) $( [ -f ipo.json ] && echo ipo.json ) $( [ -f dow.json ] && echo dow.json ) $( [ -f eps_fy.json ] && echo eps_fy.json ) $( [ -f mk2.json ] && echo mk2.json ) $( [ -f mt.json ] && echo mt.json ) $( [ -f qs.json ] && echo qs.json ) $( [ -f bb.json ] && echo bb.json ) $( [ -f zs.json ] && echo zs.json ) $( [ -f wh.json ] && echo wh.json ) $( [ -f qh.json ] && echo qh.json ) $( [ -f nx.json ] && echo nx.json ) $( [ -f lt.json ] && echo lt.json ) $( [ -d seo ] && echo seo ) $( [ -d fin ] && echo fin ) $( [ -d opt ] && echo opt ) $( [ -d own ] && echo own ) $( [ -d story ] && echo story ) $( [ -d about ] && echo about ) $( [ -d div ] && echo div ) $( [ -d report ] && echo report ) $( [ -d latest ] && echo latest ) $( [ -d arts ] && echo arts ) $( [ -d ohlc ] && echo ohlc ) $( [ -d report ] && echo report ) $( [ -d debates ] && echo debates ) $( [ -f debate.json ] && echo debate.json ) $( [ -f fin/seg.json ] && echo fin/seg.json )
git -c user.email=noreply@anthropic.com -c user.name=Claude commit -qm "Data: $(date -u +%Y-%m-%d)" || { echo "no change"; exit 0; }
git -c push.negotiate=true push origin HEAD
echo "pushed $(git rev-parse --short HEAD)"
