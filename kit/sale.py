"""sale.json for Broken Or On Sale? and co.json for Your Portfolio As One Company (app107; Zev approved both December 29th, 2026). Usage: python3 kit/sale.py <repo> (run.sh, nightly).
FALLS: every time one of our stocks first closed 30%+ below its highest close of the past 52 weeks (weekly closes since late 2021). The next one counts only after it was back within 15% of that high.
WHY IT FELL SPLITS ON 3 CHECKS from the last yearly report that was out at that time (75 days after the year closes): made a profit, cash came in (operating cash minus capital spending), share count up 1% or less.
 group 2 "sale": all three. group 0 "broken": cash going out AND share count up over 5%. group 1: everything between.
RESULT: the move one year later. SURVIVORS ONLY: companies that disappeared are not on our list, so real odds are worse. The page must say so.
co.json T[t] = [price to sales, net margin %, free cash flow margin %, research as % of sales, debt as % of sales, cash as % of sales]: ratios, so foreign currencies don't matter."""
import json,gzip,sys,os,datetime,itertools,statistics as st
R=sys.argv[1].rstrip('/')+'/'; J=lambda f:json.load(open(R+f)); num=lambda v:isinstance(v,(int,float)) and v==v
P=J('px.json'); pub=json.loads(gzip.open(R+'pub.json.gz').read()); F=pub['F']; D=P['cw']+P['cd']; iso=lambda d:(datetime.date(1970,1,1)+datetime.timedelta(d)).isoformat()
fund={r[0] for r in pub['R'] if r[3]=='ETFs & Funds'}
def ser(t):
    "weekly closes: [(day, close)]"
    a=P['T'].get(t)
    if not a: return []
    u=10**a[0]; w=[v*u for v in itertools.accumulate(a[2])]; d=[v*u for v in itertools.accumulate(a[4])]
    o=list(zip(P['cw'][len(P['cw'])-len(w):],w)) if w else []; k={}
    for x,c in zip(P['cd'][len(P['cd'])-len(d):],d): k[(x+3)//7]=(x,c) # the last close of each week
    return o+[k[q] for q in sorted(k)]
def checks(x,day=None):
    "the last yearly report that was out on that day: (profit, cash in, share change %)"
    A=x['A']; r=A['r']; E=A['end']; n=len(E); lim=iso(day-75) if day else '9999'
    j=max([i for i in range(n) if E[i] and E[i]<=lim],default=None)
    if j is None or j<1: return None
    g=lambda k,i:(r.get(k) or [None]*n)[i]
    ni,oc,cx,s1,s0=g('ni',j),g('ocf',j),g('capex',j),g('sh',j),g('sh',j-1)
    if not num(ni) or not num(oc) or not num(s1) or not num(s0) or s0<=0: return None
    ch=(s1/s0-1)*100
    if ch>400 or ch<-60: return None # a split or a unit change in the filings, not real
    return ni>0,oc-abs(cx if num(cx) else 0)>0,ch
grp=lambda c:2 if c[0] and c[1] and c[2]<=1 else 0 if not c[1] and c[2]>5 else 1
FIN={}; H={0:[],1:[],2:[]}; T={}; who=set(); CO={}
for t in P['T']:
    p=R+f'fin/{t}.json'
    if t in fund or not os.path.exists(p): continue
    x=FIN[t]=json.load(open(p)); q=ser(t)
    if len(q)<20: continue
    armed=True
    for i in range(1,len(q)):
        y=[c for d,c in q[:i+1] if d>q[i][0]-366]; hi=max(y); dd=q[i][1]/hi-1
        if dd>-.15: armed=True
        if dd<=-.3 and armed:
            armed=False
            if q[i][0]-q[0][0]<150: continue # too little history to know the high
            j=next((k for k in range(i,len(q)) if q[k][0]>=q[i][0]+364),None); c=checks(x,q[i][0])
            if j is not None and c: H[grp(c)].append((q[j][1]/q[i][1]-1,t)); who.add(t)
    y=[(c,d) for d,c in q if d>q[-1][0]-366]; hi=max(y); dd=q[-1][1]/hi[0]-1
    if dd<=-.3:
        c=checks(x); T[t]=[round(dd*100,1),grp(c) if c else None,*( [int(c[0]),int(c[1]),round(c[2],1)] if c else [None]*3 ),iso(hi[1])]
def stat(L):
    v=[a for a,_ in L]; return {'n':len(v),'co':len({t for _,t in L}),'up':round(sum(a>0 for a in v)/len(v)*100),'bad':round(sum(a<=-.3 for a in v)/len(v)*100),'med':round(st.median(v)*100)}
o={'read':iso(P['cd'][-1]),'since':iso(P['cw'][0]),'H':[stat(H[g]) for g in(0,1,2)],'co':len(who),'T':T}
assert sum(h['n'] for h in o['H'])>200 and len(T)>20
json.dump(o,open(R+'sale.json','w'),separators=(',',':'))
# ---- one company
fv=lambda t,k:(F.get(t,{}).get(k) or [None])[0]
for t,x in FIN.items():
    A=x['A']['r']; Q=x.get('Q',{}).get('r',{}); n=len(x['A']['end']); last=lambda k:next((v for v in reversed((A.get(k) or [])[-2:]) if num(v)),None); rev=last('rev')
    if not rev or rev<=0: continue
    q=[v for v in (Q.get('rev') or [])[-4:] if num(v)]; ttm=sum(q) if len(q)==4 and .5<sum(q)/rev<3 else rev
    ps=fv(t,'P/S'); mc=fv(t,'Market Cap')
    if not num(ps) or ps<=0: ps=mc/ttm if num(mc) else None
    if not ps: continue
    nm=fv(t,'Net Profit Margin'); nm=nm if num(nm) else (last('ni')/rev*100 if num(last('ni')) else None); fm=fv(t,'Free Cash Flow Margin'); rr=lambda v:None if v is None else round(v,2)
    bal=lambda k:next((v for v in reversed((Q.get(k) or [])[-2:]) if num(v)),last(k)); debt=(bal('ltd') or 0)+(bal('std') or 0); cash=(bal('cash') or 0)+(bal('sti') or 0)
    CO[t]=[round(ps,3),rr(nm),rr(fm) if num(fm) else None,rr((last('rd') or 0)/rev*100),rr(debt/ttm*100),rr(cash/ttm*100)]
assert len(CO)>600
json.dump({'read':o['read'],'T':CO},open(R+'co.json','w'),separators=(',',':'))
print('sale.json',o['H'],'companies',len(who),'down 30%+ now',len(T),[sum(1 for v in T.values() if v[1]==g) for g in(0,1,2,None)],'co.json',len(CO))
