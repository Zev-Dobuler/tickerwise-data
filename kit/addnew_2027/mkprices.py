# prices.json from P (daily closes) and OH (15-minute prices of the last day)
import json,sys
src=open('/home/claude/hs/newwx.py').read(); sys.argv=['x','CIFR']; i=src.index('# QQQ and SPY'); exec(src[:i])
OH=J('OH'); out={}
for t in IND:
    if t=='MP': continue
    S=series(t); o={'c':{str(d):c for d,c,_ in S},'v':{str(d):v for d,c,v in S if v},'i':None}
    f=(OH.get(t) or '').split('|')
    if len(f)>=8 and '~' in f[-1]:
        h,b=f[-1].split('~'); L=[x.split(':') for x in b.split(',') if ':' in x]
        if L: o['i']={'d':int(h),'t':[int(a) for a,_ in L],'p':[int(c)/100 for _,c in L],'prev':S[-2][1]}
    out[t]=o
json.dump(out,open('/home/claude/new/data/prices.json','w'),separators=(',',':')); print(len(out),sum(1 for o in out.values() if o['i']),out['BP']['i'])
