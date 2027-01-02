# full site build for the new stocks on a repo copy: bash build.sh <repo>
set -e; R=$1; K=$R/kit; H=/home/claude/hs
python3 $H/mkfiles.py $R
python3 $K/addnew.py $R /home/claude/new/data /home/claude/tw2/page | grep -v "^merged"
bash $H/fins.sh $R
bash $H/stocks.sh $R; (cd $R; git checkout -q -- about)
if [ -f $H/raw/SEGX.txt ]; then python3 $K/seg.py $H/raw/SEGX.txt 2027-01-02; fi
SKIP_CARDOV=1 python3 $K/addnew.py $R /home/claude/new/data /home/claude/tw2/page | tail -1
cd $R
for s in "cents.py" "rets.py post" "yv.py post" "ddup.py" "TS" "fpe2.py" "fixup.py" "fq.py" "ph.py" "clean.py" "ind.py" "fin_fix.py" "s2.py" "sale.py" "dv.py" "bmp.py"; do set -- $s; echo "== $s"; if [ "$1" = TS ]; then node $K/ts.js $R 2>&1 | head -1; continue; fi; if [ "$2" ]; then python3 $K/$1 $2 $R 2>&1 | tail -4 | cut -c1-500; else python3 $K/$1 $R 2>&1 | tail -4 | cut -c1-500; fi; done
python3 $K/addnew_keep.py $R
echo "== grades"; python3 $K/grades.py --repo $R 2>&1 | tail -3 | cut -c1-400
python3 $K/own.py --bb $R/bb.json
echo "== names"; python3 $K/names.py $R 2>&1 | tail -5 | cut -c1-600
echo "== seo"; python3 $K/seo.py $R/pub.json.gz $R/seo 2>&1 | tail -3 | cut -c1-400
echo "== scrub"; python3 $K/scrub.py $R 2>&1 | tail -5 | cut -c1-600
python3 $K/debidx.py || true
git status --short | awk '{print $1}' | sort | uniq -c
