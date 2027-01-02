set -e; R=$1; cd $R
US=$(python3 -c "
import json;S=json.load(open('/home/claude/hs/sec/sec.json'))['T'];F=json.load(open('/home/claude/hs/raw/FO.txt'));print(','.join(t for t in F if t!='MP' and t in S and not S[t]['stale']))")
python3 kit/fin2.py . /home/claude/hs/raw/FO.txt --only $US | tail -12 | cut -c1-600
python3 kit/finy.py . /home/claude/empty /home/claude/hs/names.json /home/claude/hs/raw/FY.txt | tail -1
python3 /home/claude/hs/cashfix.py .
python3 /home/claude/hs/s2raw.py .
python3 kit/s2.py . | tail -2 | cut -c1-300
