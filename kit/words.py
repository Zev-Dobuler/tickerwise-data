"""Turns kit/words/*.txt into story/<T>.json (The Big Picture) and the risk notes in fin/extra.json.  python3 kit/words.py <repo> <SEC extract folder> <words file> …   ALWAYS name the new words files: without them it rebuilds every company, and links are lost for those whose SEC extract is not in the folder any more
Format: @TICKER, then B|title|text (3), R|title|text (3), S|name|link (extra sources), K|risk key|note (12). The links to the quarterly results and the report come from the SEC extract (kit/secx2.js)."""
import json,sys,glob,os,re,datetime as D
R,SRC=sys.argv[1:3];ONLY=sys.argv[3:];today=D.date.today().isoformat();MO='January February March April May June July August September October November December'.split()
def day(s):
    y,m,d=map(int,s.split('-'));return f"{MO[m-1]} {d}{'th' if 10<d%100<14 else {1:'st',2:'nd',3:'rd'}.get(d%10,'th')}, {y}"
L={}
for f in sorted(glob.glob(SRC+'/*'),key=os.path.getmtime):
    s=open(f,errors='ignore').read()
    if '@@T ' not in s: continue
    for l in s.split('@@T ')[1:]:
        t=l.split()[0].split('\\n')[0];p=re.search(r'PR (\d{4}-\d\d-\d\d) (/Archives\S+?\.htm)',l);q=re.search(r'\bF (\d{4}-\d\d-\d\d) (/Archives\S+?\.htm)',l)
        if p or q: L[t]=(p and p.groups(),q and q.groups())
KEY='china tariffs ai rates_high rates_low rare comp policy recession funding concentration valuation'.split()
x=json.load(open(R+'/fin/extra.json'));n=0
for f in ONLY or sorted(glob.glob(R+'/kit/words/*.txt')):
    for b in open(f).read().split('\n@'):
        b=b.lstrip('@').strip()
        if not b: continue
        ls=b.split('\n');t=ls[0];j={'t':t,'read':today,'b':[],'r':[],'src':[]};K={}
        pr,rep=L.get(t,(None,None))
        if pr: j['src'].append([f'Quarterly results, {day(pr[0])}','https://www.sec.gov'+pr[1]])
        if rep: j['src'].append([f'Latest report, {day(rep[0])}','https://www.sec.gov'+rep[1]])
        for l in ls[1:]:
            z=l.split('|')
            if z[0] in 'BR': assert len(z)==3,(t,l); j[z[0].lower()].append(z[1:])
            elif z[0]=='S': j['src'].append(z[1:])
            elif z[0]=='K': assert z[1] in KEY and len(z)==3,(t,l); K[z[1]]=z[2]
            else: raise SystemExit((t,l))
        assert len(j['b'])==3 and len(j['r'])==3 and set(K)==set(KEY),(t,set(KEY)-set(K)); assert j['src'],t
        for w in ('—','–',' - ','delve'): assert w not in b,(t,w)
        json.dump(j,open(f'{R}/story/{t}.json','w'),ensure_ascii=False,separators=(',',':'))
        e=x.setdefault(t,{}); e['risk']=K
        if rep: e.setdefault('src','https://www.sec.gov'+rep[1])
        n+=1
json.dump(x,open(R+'/fin/extra.json','w'),ensure_ascii=False,separators=(',',':'));print(n,'companies')
