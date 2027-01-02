# s2raw.json rows of the new stocks from fin/<T>.json: python3 s2raw.py <repo>
import json,sys,os
R=sys.argv[1]+'/'; T=[x[0] for x in json.load(open('/home/claude/hs/new274.json')) if x[0]!='MP']; o=json.load(open(R+'s2raw.json')); n=0
m=lambda v:None if v is None else round(v/1e6)
for t in T:
    p=R+'fin/%s.json'%t
    if not os.path.exists(p): print('no fin',t); continue
    F=json.load(open(p)); A=F['A']['r']; Q=F['Q']['r']; k=len(F['A']['end']); s=max(0,k-10); g=lambda a:A[a][s:]
    def up(L): v=[(a,b) for a,b in zip(L,L[1:]) if a is not None and b is not None]; return sum(b>a for a,b in v),len(v)
    rev,ni=g('rev'),g('ni'); f=[None if a is None else a-abs(b or 0) for a,b in zip(g('ocf'),g('capex'))]
    nn=[x for x in ni if x is not None]; ff=[x for x in f if x is not None]; h=F.get('half')
    S=lambda a:(A[a][-1] if h else (None if len(Q[a])<4 or any(v is None for v in Q[a][-4:]) else sum(Q[a][-4:])))
    l=lambda a:next((v for v in Q[a][::-1] if v is not None),None) if Q[a] else None
    ex=S('capex'); qf=None if not Q['ocf'] or Q['ocf'][-1] is None else Q['ocf'][-1]-abs(Q['capex'][-1] or 0)
    o['T'][t]=[len([x for x in rev if x is not None]),*up(rev),*up(ni),sum(x>0 for x in nn),len(nn),sum(x>0 for x in ff),len(ff),m(sum(nn)) if nn else None,m(sum(ff)) if ff else None,(F['Q']['end'] or F['A']['end'])[-1],m(l('cash')),m(l('sti')),m(l('ltd')),m(l('std')),m(S('ocf')),None if ex is None else m(abs(ex)),m(S('op')),m(S('rev')),None if h else m(qf),m(l('eq')),m(l('ta')),m(S('ni'))]; n+=1
json.dump(o,open(R+'s2raw.json','w'),separators=(',',':')); print('s2raw',n,o['T']['BP'],o['T'].get('M'))
