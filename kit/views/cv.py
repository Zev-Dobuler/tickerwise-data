import contextlib,io
with contextlib.redirect_stdout(io.StringIO()): exec(open('bt.py').read())
RT={t:[h[0],h[1]] for t,h in RH.items()}
for j in(0,1):
    v=np.array([x[j] for x in RT.values()]);me=np.median(v);sd=np.subtract(*np.percentile(v,[75,25]))/1.35
    for t in RT: RT[t][j]=(RT[t][j]-me)/sd
def grp(f,use):
    g={}
    for t,z in use.items():
        r=ST[t][5][IX[f]]
        if r: g.setdefault((W[ST[t][6][IX[f]]],r),[]).append(z*np.sign(r))
    return {k for k,v in g.items() if len(v)>=5 and (np.mean(v)<=0 or np.mean(np.array(v)>0)<.55)}
tot=[0]*4;A=[0]*4
for f in IX:
    Zs=RT if f=='rates' else {t:z for t,z in RES[f].items() if len(z)==len(EV[f])};n=len(next(iter(Zs.values())));b=[0,0];a=[0,0];dr=[0,0]
    for j in range(n):
        bad=grp(f,{t:np.mean([z[i] for i in range(n) if i!=j]) for t,z in Zs.items()})
        for t,z in Zs.items():
            r=ST[t][5][IX[f]]
            if not r: continue
            ok=z[j]*np.sign(r)>0;b[0]+=ok;b[1]+=1
            k=dr if (W[ST[t][6][IX[f]]],r) in bad else a;k[0]+=ok;k[1]+=1
    pr=lambda x:f"{x[0]/x[1]:.0%} ({x[1]})" if x[1] else '-'
    print(f"{f:6} unseen: all {pr(b)} kept {pr(a)} dropped {pr(dr)}")
fin={};allr=0;gone=0;H=[0,0];H2=[0,0]
for f in IX:
    Z={t:np.mean(z) for t,z in RES[f].items()};bad=grp(f,Z);c=sum(1 for t in ST if ST[t][5][IX[f]]);g=sum(1 for t in ST if ST[t][5][IX[f]] and (W[ST[t][6][IX[f]]],ST[t][5][IX[f]]) in bad);allr+=c;gone+=g
    hb=[Z[t]*np.sign(ST[t][5][IX[f]])>0 for t in Z if ST[t][5][IX[f]]];ha=[Z[t]*np.sign(ST[t][5][IX[f]])>0 for t in Z if ST[t][5][IX[f]] and (W[ST[t][6][IX[f]]],ST[t][5][IX[f]]) not in bad];H[0]+=sum(hb);H[1]+=len(hb);H2[0]+=sum(ha);H2[1]+=len(ha)
    fin[f]=[c,g,round(np.mean(hb)*100),round(np.mean(ha)*100),sorted(k[0] for k in bad)];print(f,c,'drop',g,'in-sample',fin[f][2],'->',fin[f][3])
print(allr,gone,H[0]/H[1],H2[0]/H2[1]);json.dump(fin,open('fix.json','w'))
s1=[];s2=[]
for f in IX:
    for t,z in RES[f].items():
        r=ST[t][5][IX[f]]
        if r: (s2 if abs(r)>1 else s1).append(np.mean(z)*np.sign(r)>0)
print('weak',np.mean(s1),len(s1),'strong',np.mean(s2),len(s2))
for t in('GM','F','XOM','DAL','NVDA','PLTR','LMT','IONQ','FCX','NKE'): print(t,{f:(ST[t][5][IX[f]],round(float(np.mean(RES[f][t])),1)) for f in IX if t in RES[f] and ST[t][5][IX[f]]})
