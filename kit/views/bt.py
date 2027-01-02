import json,gzip,itertools,datetime,os
import numpy as np
R='/home/claude/tickerwise-data/';p=json.load(open(R+'px.json'))
E0=datetime.date(1970,1,1);dn=lambda s:(datetime.date.fromisoformat(s)-E0).days
def own(t):
    e,nw,w,nd,dd,*_=p['T'][t];u=10.0**e
    return ({k:q*u for k,q in zip(p['cw'][-nw:] if nw else [],itertools.accumulate(w))},{k:q*u for k,q in zip(p['cd'][-nd:] if nd else [],itertools.accumulate(dd))})
def mx(t):
    f=R+'max/'+t+'.txt'
    if not os.path.exists(f): return {}
    a,b=open(f).read().strip().split('|');d=int(a,36) if not a.isdigit() else int(a);l=0;o={}
    for i,x in enumerate(b.split(',')):
        k=x.split(':')
        if i: d+=int(k[0],36) if len(k)>1 else 7
        l+=int(k[-1],36);o[d]=np.exp(l/5000)
    return o
def full(t):
    w,d=own(t);m=mx(t);c=sorted(set(m)&set(d)) or sorted(set(m)&set(w));h=dict(m)
    if c:
        r=(d.get(c[0]) or w.get(c[0]))/m[c[0]];h={k:v*r for k,v in m.items() if k<min(list(d) or list(w))}
    if not m: h.update(w)
    h.update(d);return h
o,W=json.load(open('all.json'));ST={x[0]:x for x in o}
F={t:full(t) for t in list(ST)+['SPY']}
F['SPY']={**{k:v for k,v in F['SPY'].items()}}
K={t:np.array(sorted(h)) for t,h in F.items()}
def at(t,day,tol=6):
    tol=27 if day<16800 else tol
    k=K[t];i=np.searchsorted(k,day,side='right')-1
    return F[t][k[i]] if i>=0 and day-k[i]<=tol else None
def ret(t,a,b):
    x,y=at(t,a),at(t,b);return None if x is None or y is None or x<=0 else float(np.log(y/x))
D=p['cd']
def prev(d): return D[D.index(d)-1]
# beta from the daily file
S=own('SPY')[1];bt={}
for t in ST:
    h=own(t)[1];k=[x for x in D if x in h and x in S]
    if len(k)<90: bt[t]=1.0;continue
    a=np.diff(np.log([h[x] for x in k]));b=np.diff(np.log([S[x] for x in k]));bt[t]=float(np.clip(np.cov(a,b)[0,1]/np.var(b),.2,2.5))
day=lambda s:(prev(dn(s)),dn(s))
per=lambda a,b:(dn(a),dn(b))
EV={'oil':[(day('2026-03-02'),1),(day('2026-04-08'),-1),(day('2025-06-13'),1),(day('2026-07-08'),1),(day('2026-12-31'),1)],
'war':[(day('2026-03-02'),1),(day('2026-04-08'),-1),(day('2025-06-13'),1),(per('2022-02-18','2022-03-04'),1),(per('2023-10-06','2023-10-13'),1)],
'tar':[((prev(dn('2025-04-03')),dn('2025-04-04')),1),(day('2025-04-09'),-1),(day('2025-05-12'),-1),(day('2026-02-20'),-1)],
'china':[(day('2025-10-10'),1),(day('2025-10-13'),-1),(day('2025-05-12'),-1),(day('2026-12-22'),1),(day('2026-12-28'),1)],
'ai':[(day('2025-01-27'),-1),(day('2026-11-20'),-1),(day('2026-12-10'),-1),(per('2023-05-19','2023-05-26'),1)],
'eco':[(per('2008-09-05','2008-11-21'),-1),(per('2020-02-21','2020-03-20'),-1),(per('2020-11-06','2020-11-13'),1),(per('2024-07-26','2024-08-02'),-1)],
'usd':[(per('2014-07-03','2015-03-13'),1),(per('2022-04-01','2022-09-30'),1),(per('2022-10-21','2023-01-27'),-1),(per('2025-01-10','2025-06-27'),-1)]}
# same order as the data file
IX={'rates':0,'oil':1,'china':2,'ai':3,'eco':4,'tar':5,'usd':6,'war':7}
rk=lambda x:np.argsort(np.argsort(x)).astype(float)
def ranks(x): # average ranks for ties
    x=np.array(x);u,inv,c=np.unique(x,return_inverse=True,return_counts=True);e=np.cumsum(c);return ((e-c+e-1)/2)[inv]
RES={}
for f,L in EV.items():
    Z={t:[] for t in ST};info=[]
    for (a,b),sg in L:
        m=ret('SPY',a,b);x={}
        for t in ST:
            r=ret(t,a,b)
            if r is not None: x[t]=sg*(r-(1 if f in('eco','usd') else bt[t])*m)
        med=np.median(list(x.values()));sd=np.subtract(*np.percentile(list(x.values()),[75,25]))/1.35;info.append((str(E0+datetime.timedelta(b)),round(m*100,1),len(x)))
        for t,v in x.items(): Z[t].append((v-med)/sd)
    RES[f]={t:z for t,z in Z.items() if len(z)>=min(2,len(L))};print(f,info)
# rates: monthly averages, 2010 on
y=json.load(gzip.open(R+'pub.json.gz'))['MK']['fm']['DGS10'];T={};yr,mo=int(y[0][:4]),int(y[0][4:])-1
for i,v in enumerate(y[1]): T[(yr*12+mo+i)]=v
def mon(t,a=2010):
    g={}
    for k in K[t]:
        q=E0+datetime.timedelta(int(k))
        if q.year>=a: g.setdefault(q.year*12+q.month-1,[]).append(F[t][k])
    return {k:np.mean(v) for k,v in g.items()}
MS=mon('SPY');ks=[k for k in sorted(MS) if k in T and k+1 in T and k+1 in MS];half=ks[len(ks)//2]
RES['rates']={};RH={}
for t in ST:
    M=mon(t)
    def b(sel):
        k=[x for x in sel if x in M and x+1 in M]
        if len(k)<36: return None
        Y=[np.log(M[x+1]/M[x]) for x in k];X=[[1,np.log(MS[x+1]/MS[x]),T[x+1]-T[x]] for x in k]
        return float(np.linalg.lstsq(np.array(X),np.array(Y),rcond=None)[0][2])
    a=b(ks)
    if a is not None: RES['rates'][t]=[a]
    h1,h2=b([x for x in ks if x<half]),b([x for x in ks if x>=half])
    if h1 is not None and h2 is not None: RH[t]=(h1,h2)
v=np.array([x[0] for x in RES['rates'].values()]);me,sd=np.median(v),np.subtract(*np.percentile(v,[75,25]))/1.35
RES['rates']={t:[(x[0]-me)/sd] for t,x in RES['rates'].items()}
print('rates halves',len(RH),np.corrcoef(ranks([x[0] for x in RH.values()]),ranks([x[1] for x in RH.values()]))[0,1])
print()
G={}
for f,i in IX.items():
    Z={t:np.mean(z) for t,z in RES[f].items()};t0=list(Z);e=np.array([ST[t][5][i] for t in t0]);z=np.array([Z[t] for t in t0])
    nz=e!=0;s=np.sign(e[nz])==np.sign(z[nz]);st=np.abs(e)>=2
    c=np.corrcoef(ranks(e),ranks(z))[0,1]
    rep=[]
    if f!='rates':
        A=[t for t in t0 if len(RES[f][t])==len(EV[f])]
        rep=[round(float(np.corrcoef(ranks([ST[t][5][i] for t in RES[f] if len(RES[f][t])==len(EV[f])]),ranks([RES[f][t][j] for t in A]))[0,1]),2) for j in range(len(EV[f]))]
    print(f"{f:6} n={len(t0)} rated={nz.sum()} hit={s.mean():.0%} strong={st.sum()} hitstrong={(np.sign(e[st])==np.sign(z[st])).mean():.0%} corr={c:.2f} means",{int(k):(round(float(z[e==k].mean()),2),int((e==k).sum())) for k in sorted(set(e))},'by event',rep)
    for t in t0:
        if ST[t][5][i]: G.setdefault((f,W[ST[t][6][i]],ST[t][5][i]),[]).append((t,Z[t]))
rows=[]
for (f,w,e),L in G.items():
    z=np.array([x[1] for x in L]);ok=(np.sign(z)==np.sign(e)).mean();rows.append((f,e,len(L),round(float(z.mean()),2),round(float(ok),2),w,[x[0] for x in sorted(L,key=lambda x:x[1]*np.sign(e))[:5]]))
json.dump([rows,{f:{t:float(np.mean(z)) for t,z in r.items()} for f,r in RES.items()}],open('bt.json','w'))
print('\nGROUPS THAT FAIL (5+ stocks, wrong way or under half right)')
for r in sorted(rows,key=lambda r:(r[0],-r[2])):
    if r[2]>=5 and (r[3]*r[1]<=0 or r[4]<.5): print(r)
print('\nGROUPS THAT HOLD (5+)')
for r in sorted(rows,key=lambda r:(r[0],-r[2])):
    if r[2]>=5 and r[3]*r[1]>0 and r[4]>=.5: print(r[:5],r[5][:75])
