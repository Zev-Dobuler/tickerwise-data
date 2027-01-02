# own/ div/ opt/ about/ ohlc/ max/ for the new stocks: bash stocks.sh <repo>
set -e; R=$1; mkdir -p /home/claude/hs/roll
python3 - "$R" <<'P'
import json,sys,subprocess,shutil,os
H='/home/claude/hs/raw/'; L=lambda n:json.load(open(H+n+'.txt')); R=sys.argv[1]
s=''.join('@@OWN %s=%s\n'%(t,json.dumps(v)) for t,v in L('OW').items())+''.join('@@DIV %s=%s\n'%(t,json.dumps(v)) for t,v in L('DV').items())+''.join('@@OPT %s=%s\n'%(t,json.dumps(v)) for t,v in L('OP').items())
json.dump([{'text':'Source element: <main>\n---\n'+s}],open('/home/claude/hs/roll/r.txt','w'))
print(subprocess.run(['python3',R+'/kit/roll.py',R,'/home/claude/hs/roll','2027-01-02'],capture_output=True,text=True).stdout[-900:])
# candles
src=open(R+'/kit/ohlc_unpack.py').read(); i=src.index('def d36'); j=src.index('raw = {}'); ns={}; exec(src[i:j],ns); raw={}
for t,l in L('OH').items():
    f=l.split('|'); t2,pb,pc,off,D,B,C=f[:7]; x={'D':ns['dec'](D),'x':{'b':ns['dec'](B),'c':ns['dec'](C),'pb':ns['num'](pb),'pc':ns['num'](pc),'off':int(float(off))}}
    if t=='EMBJ':
        d=0
        for r in x['D']:
            d+=r[0]
            if d<20774:
                for k in(1,2,3,4):
                    if isinstance(r[k],(int,float)): r[k]=round(r[k]/4)
                r[5]=(r[5] or 0)*4
    raw[t]=x
json.dump(raw,open('/home/claude/hs/ohlc_raw.json','w')); print(subprocess.run(['python3',R+'/kit/ohlc.py','/home/claude/hs/ohlc_raw.json',R],capture_output=True,text=True).stdout)
# every price since the first day
src=open(R+'/kit/max.py').read(); import importlib.util,math
sp=src[:src.rindex('main()')]; sys.argv=['max.py',R]; ns={'__name__':'x','__file__':R+'/kit/max.py'}; exec(sp,ns); n=0
for l in json.load(open(H+'MX.txt')).split('\n'):
    if '|' not in l: continue
    t,r=l.split('|',1); P=ns['dec'](r); P=ns['days'](P,19398 if t=='ENLT' else -10**6)
    if t=='EMBJ': P=[(d,l2-round(math.log(4)*5000) if d<20774 else l2) for d,l2 in P]
    if P: ns['put'](t,P); n+=1
print('max',n,os.path.getsize(R+'/max/BP.txt'))
P
