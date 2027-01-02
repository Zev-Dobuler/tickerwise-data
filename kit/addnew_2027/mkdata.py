# new rows -> /home/claude/new/data (new stocks only), then secwx
import json,os,subprocess,shutil
H='/home/claude/hs/';N='/home/claude/new/data/';os.makedirs(N,exist_ok=True)
subprocess.run(['python3',H+'newwx.py'],check=True,stdout=subprocess.DEVNULL)
wi=json.load(open(H+'out/wish.json')); wx=json.load(open(H+'out/wishx.json'))
json.dump(wi,open(N+'wish.json','w'),ensure_ascii=False); json.dump(wx,open(N+'wishx.json','w'),ensure_ascii=False); json.dump([],open(N+'goodwill.json','w'))
S=json.load(open(H+'sec/sec.json')); json.dump(S,open(N+'../sec.json','w'))
print(subprocess.run(['python3','/home/claude/tickerwise-data/kit/secwx.py',N,'--sec',N+'../sec.json'],capture_output=True,text=True).stdout[-900:])
V=[];D=[];T=[x[0] for x in json.load(open(H+'new274.json')) if x[0]!='MP']
bb={};wh={};ab=[]
for t in T:
    o=json.load(open(H+'txt/%s.json'%t))
    V.append({'ticker':t,'verdict':o['verdict'],'action':None,'as_of':'2026-12-31','summary':o['summary'],'news':o['news'],'news_sources':o['news_sources']})
    D.append({'ticker':t,'as_of':'2026-12-31','text':o['upd'],'sources':o['upd_sources']})
    bb[t]={'b':o['bull'],'r':o['bear']}; wh[t]={'s':o['happening'],'e':sorted(o['events'],key=lambda e:e[0],reverse=True)}; ab.append('%s|%s|%s'%(t,*o['about']))
for n,o in (('verdicts',V),('dailyupd',D),('bb_new',bb),('wh_new0',wh),('about_new',ab)): json.dump(o,open(N+n+'.json','w'),ensure_ascii=False)
WX=json.load(open(N+'wishx.json')); G=json.load(open(N+'goodwill.json')); print(len(WX),'goodwill',len(G))
by={}
for r in WX: by.setdefault(r['ticker'],{})[r['k']]=r
print('no fc rows',[t for t in T if not by[t]['fc']['rows']]); print('no fs',[t for t in T if 'fs' not in by[t]])
import re
QS=json.load(open(H+'raw/QS.txt'))['T']; n=0
for r in WX:
    if r['k']=='cap' and r.get('shares_yoy_pct') is not None:
        q=(QS.get(r['ticker']) or {}).get('sh1'); y=r['shares_yoy_pct']
        if q is not None and abs(q-y)>.6:
            s=re.split(r'(?<=[.!?])\s+(?=[A-Z])',r['note']); k=[x for x in s if not(re.search(r'share count|number of shares|shares outstanding|fewer shares|more shares',x,re.I) and re.search(r'\d+(\.\d+)?%',x))]
            if len(k)<len(s): n+=1; r['note']=' '.join(k+['The share count moved %+.1f%% in a year (company filings).'%y])
json.dump(WX,open(N+'wishx.json','w'),ensure_ascii=False); print('notes changed',n)
for t in T:
    q=(QS.get(t) or {}).get('sh1'); y=by[t]['cap'].get('shares_yoy_pct')
    if q is not None and y is not None and abs(q-y)>5:
        o=json.load(open(H+'txt/%s.json'%t)); s=' || '.join(x for x in re.split(r'(?<=[.!?])\s+',' '.join([o['summary'],o['happening'],o['risk_summary']]+[z for a in o['bull']+o['bear'] for z in a]+[v['why'] for v in o['risks'].values()]+o['thesis']['why']+o['thesis']['risks']+o['thesis']['sell_if'])) if re.search('share count|more shares|number of shares|new shares|shares in a year',x,re.I))
        if s: print(t,q,y,s[:400])
