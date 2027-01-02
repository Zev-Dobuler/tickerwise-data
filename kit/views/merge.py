import json,gzip,collections
d=json.load(gzip.open('/home/claude/tickerwise-data/pub.json.gz'));R={r[0]:r for r in d['R'] if 'ETF' not in r[3]}
o,W=json.load(open('all.json'));K=['rates','oil','china','ai','eco','tar','wr'];V={x[0]:[list(x[5]),[W[i] if i>=0 else '' for i in x[6]]] for x in o}
for t in R: V.setdefault(t,[[0]*7,['']*7])
S=[collections.Counter() for _ in K]
for v,w in V.values():
    for i in range(7):
        if v[i]: S[i][(w[i],v[i])]+=1
for l in open('new273.txt'):
    p=l.rstrip().split('|');i=K.index(p[0])
    if p[1][0]=='+' : key=(p[2],int(p[1][1:]));ts=p[3]
    else:
        m=[k for k in S[i] if k[0].startswith(p[1])];assert m,l;key=max(m,key=lambda k:S[i][k]);ts=p[2]
    for t in ts.split():
        assert t in R,t;assert not V[t][0][i],('has',t,p[0]);V[t][0][i]=key[1];V[t][1][i]=key[0]
V={t:V[t] for t in R}
json.dump(V,open('V.json','w'),ensure_ascii=False)
new=set(R)-{x[0] for x in o};print(len(R),'new',len(new),'new without any',sum(1 for t in new if not any(V[t][0])),[t for t in new if not any(V[t][0])])
