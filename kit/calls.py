"""Earnings calls -> latest/<T>.json + latest/<T>_plus.json (site/app92.js draws them).
  python3 kit/calls.py text <folder with saved browser results>     every transcript -> /tmp/calls/<T>.txt (working material, never in the repo)
  python3 kit/calls.py digest T1 T2 …                                one sheet per company: our numbers, forecasts in the prepared part, every question and answer (long answers cut: read the full text before saying that somebody dodged)
  python3 kit/calls.py build <words file>                            our words -> json files (format: top of kit/calls_rules.md)
  python3 kit/calls.py all                                           every ticker, for DUE in kit/calls.js
  python3 kit/calls.py due "<window.dout>"                           which of those calls are new for us = the list to write this morning
  python3 kit/calls.py todo 12                                       the next 12 biggest companies without a call page (backlog)
  python3 kit/calls.py none T1 T2 …                                  Yahoo has no transcript: remember it, so the backlog skips them
  python3 kit/calls.py sltext <folder> · slides <words file> · noslides T …      Their Slides, Explained: kit/slides.js + kit/slides_rules.md
  build refuses a company when a number in our words is neither in the call nor in our own SEC numbers. If the number is right anyway (simple arithmetic), add a line  OK|number|how I got it
"""
import sys,os,re,json,glob,datetime as D
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W='/tmp/calls';os.makedirs(W,exist_ok=True)
def head(t):
    s=open(f'{W}/{t}.txt').read();h,b=s.split('\n',1);return h.split(' '),b
def text(src):
    P={}
    for f in sorted(glob.glob(src+'/*'),key=os.path.getmtime):
        s=open(f,errors='ignore').read()
        if '@@C ' not in s: continue
        try:A=json.loads(s)
        except Exception: continue
        buf=''.join(re.search(r'<<(.*)>>',p['text'],re.S)[1] for p in A if isinstance(p,dict) and re.search(r'<<(.*)>>',p.get('text',''),re.S) and 'Source element: <main>' in p['text'])
        for m in re.finditer(r'@@C (\S+) (\d) (\S+) (\S+) (\d+) (\S+?)¶(.*?)¶@@E',buf,re.S):
            t,i,d,q,mi,u,b=m.groups()
            if i=='0' and len(b)>3000: open(f'{W}/{t}.txt','w').write(f'{d} {q} {mi} {u}\n'+b.replace('¶','\n')); P[t]=len(b)
    print(len(P),'calls saved',P)
FW=re.compile(r'\b(expect|outlook|guid|forecast|anticipat|target|range of|plan to|full[- ]year|next quarter|fiscal 20|will be|on track|raise|lower)',re.I)
def digest(T):
    for t in T:
        (d,q,mi,u),b=head(t);L=b.split('\n');k=next((i for i,l in enumerate(L) if i>2 and re.search(r'(first question|our first caller|question.and.answer|open (the|up) (the )?(line|call|floor)|begin the q)',l,re.I)),len(L)//3)
        pre=' '.join(L[:k+1]);S=re.split(r'(?<=[.!?])\s+',pre);keep=[s for s in S if re.search(r'\d',s) and FW.search(s) and 40<len(s)<520 and not re.search(r'forward-looking|non-GAAP|webcast|replay|Safe Harbor|SEC filings',s)];rest=[s for s in S if s not in keep and re.search(r'\d',s) and 50<len(s)<360 and not re.search(r'forward-looking|non-GAAP measures|webcast|replay',s)]
        print(f'=== {t} | {q} call {d}, {mi} minutes | {u}')
        try: j=json.load(open(f'{R}/fin/{t}.json'));r=j['Q']['r'];n=len(j['Q']['end']);g=lambda k,o=0:r[k][n-1-o] if n-1-o>=0 and r[k][n-1-o] is not None else None;B=lambda v:'-' if v is None else f'{v/1e9:.2f}B';print('OURS',j['Q']['end'][-1],'rev',B(g('rev')),'year ago',B(g('rev',4)),'gross',B(g('gp')),'op',B(g('op')),'ni',B(g('ni')),'capex',B(g('capex')),'buyback',B(g('buy')),'div',B(g('div')))
        except Exception as e: print('OURS -',e)
        pr=L_PR.get(t);  # forecast of the quarter before, from the SEC press release (kit/secx3.js), when there is one
        if pr: print('PROMISED LAST TIME',pr[:1500])
        print('FORECASTS',' '.join(keep)[:3600]);print('NUMBERS',' '.join(rest)[:2600]);print('Q&A')
        for l in L[k+1:]:
            m=re.match(r'\[(.*?)\] (.*)',l,re.S)
            if not m: continue
            who,x=m.groups()
            if re.match(r'(Operator|Speaker)',who) or len(x)<90 or re.search(r'Investor Relations',who): continue
            print(f'[{who[:70]}]',x if len(x)<950 else x[:640]+' …… '+x[-260:])
        print()
L_PR=json.load(open('/tmp/calls/prev.json')) if os.path.exists('/tmp/calls/prev.json') else {}
def build(f):
    n=0;MO=D.date.today().isoformat()
    for b in open(f).read().split('\n@'):
        b=b.lstrip('@').strip()
        if not b: continue
        ls=b.split('\n');t=ls[0].strip();(d,q,mi,u),full=head(t);Z={}
        for l in ls[1:]:
            z=l.split('|');Z.setdefault(z[0],[]).append(z[1:])
        for k,a,c in (('R',5,3),('C',4,2),('D',0,4),('W',0,4),('N',1,1),('G',2,4)):
            assert len(Z.get(k,[]))>=a and all(len(x)==c for x in Z.get(k,[])),(t,k,Z.get(k))
        for w in ('—','–','delve'): assert w not in b,(t,w)
        for x in Z.get('D',[]): assert x[0].lower().split()[0] in full.lower(),(t,'who asked?',x[0])
        bad=check(t,ls,full)
        if bad: print('NOT BUILT',t,'numbers I cannot find in the call or in our data:',bad); continue
        j=json.load(open(f'{R}/fin/{t}.json'));r=j['Q']['r'];rv=[r['rev'][-1],r['rev'][-5] if len(r['rev'])>4 else None];e=j['Q']['end'];gap=(D.date.fromisoformat(d)-D.date.fromisoformat(e[-1])).days
        M=lambda v:(f'${v/1e9:.1f}B' if v>=1e9 else f'${v/1e6:.0f}M');bar=[['A Year Ago',M(rv[1]),rv[1]/1e6],['This Quarter',M(rv[0]),rv[0]/1e6]] if rv[0] and rv[1] and 0<gap<100 else None
        acc=(j['Q'].get('acc') or [None])[-1];sec=f"https://www.sec.gov/Archives/edgar/data/{int(j['cik'])}/{acc.replace('-','')}/" if acc and j.get('cik') and 0<gap<100 else f'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK={t}&type=&dateb=&owner=include&count=40'
        a={'t':t,'read':MO,'d':d,'q':'Fiscal '+q.replace('_',' '),'mins':int(mi),'bar':bar,'rep':Z['R'],'call':Z['C'],'slides':[],'links':{'call':u,'text':u,'slides':'','sec':sec},'n':{'dodge':len(Z.get('D',[])),'word':len(Z.get('W',[])),'chg':len(Z['G'])}}
        p={'dodge':Z.get('D',[]),'straight':(Z.get('S') or [['']])[0][0],'word':Z.get('W',[]),'next':[x[0] for x in Z['N']],'chg':Z['G'],'same':(Z.get('E') or [['']])[0][0]}
        o=LJ(f'{R}/latest/{t}.json')
        if o.get('d')==d and o.get('slides'): a['slides']=o['slides'];a['links']['slides']=o['links']['slides'];a['pages']=o.get('pages')   # same report: keep the slides
        json.dump(a,open(f'{R}/latest/{t}.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(p,open(f'{R}/latest/{t}_plus.json','w'),ensure_ascii=False,separators=(',',':'));n+=1
    L={}
    for f in glob.glob(R+'/latest/*.json'):
        t=os.path.basename(f)[:-5]
        if t.endswith('_plus') or t in ('list','none','claim','noslides'): continue
        L[t]=json.load(open(f))['d']
    json.dump(L,open(R+'/latest/list.json','w'),separators=(',',':'),sort_keys=True);print(n,'built,',len(L),'in all')
LJ=lambda f:json.load(open(f)) if os.path.exists(f) else {}
def nums(x): return re.findall(r'\d[\d,]*\.?\d*',x)
def check(t,ls,full):
    """every number in our words must be in the call, or in (or one step from) our SEC numbers"""
    nz=lambda v:v.replace(',','').rstrip('.');have={nz(v) for v in nums(full)};W2={'one':'1','two':'2','three':'3','four':'4','five':'5','six':'6','seven':'7','eight':'8','nine':'9','ten':'10'}
    have|={v for k,v in W2.items() if re.search(rf'\b{k}\b',full,re.I)}
    F=set()
    def add(v):
        if v is None: return
        v=abs(v)
        for d in (0,1,2): F.add(f'{v:.{d}f}'); F.add(f'{v:.{d}f}'.rstrip('0').rstrip('.') or '0')
    for v in list(have):
        try: add(float(v)); add(float(v)/1000); add(float(v)*1000)
        except ValueError: pass
    try:
        Q=json.load(open(f'{R}/fin/{t}.json'))['Q'];r=Q['r'];n=len(Q['end'])
        for k,a in r.items():
            for o in range(min(6,n)):
                v=a[n-1-o] if n-1-o<len(a) else None
                if v is None: continue
                add(v/1e9);add(v/1e6)
                y=a[n-5-o] if n-5-o>=0 else None
                if y: add((v/y-1)*100)
                rv=r['rev'][n-1-o]
                if rv and k!='rev': add(v/rv*100)
    except Exception: pass
    ok={nz(l.split('|')[1]) for l in ls if l.startswith('OK|')};bad=[]
    for l in ls[1:]:
        if l.startswith('OK|'): continue
        x=re.sub(r'\b(19|20)\d\d\b','',re.sub(r'^D\|[^|]*\|','',l));x=re.sub(r'\$1\b(?!\.)','',x);x=re.sub(r'\b(January|February|March|April|May|June|July|August|September|October|November|December) \d+(st|nd|rd|th)?','',x)
        for v in nums(x):
            v=nz(v)
            if v in have or v in F or v in ok: continue
            bad.append((v,l[:90]))
    return bad
def tick():
    import gzip
    P=json.loads(gzip.open(R+'/pub.json.gz').read());
    return [r[0] for r in P['R'] if os.path.exists(f'{R}/fin/{r[0]}.json')]
def bysize():
    y=json.load(open(R+'/yv.json'))['T'];px=json.load(open(R+'/ts.json'))['T']
    m=lambda t:(y.get(t,{}).get('shares') or 0)*(px.get(t,{}).get('p') or 0) or (y.get(t,{}).get('rev0') or 0)/10
    return sorted(tick(),key=lambda t:-m(t))
CL=R+'/latest/claim.json';NONE=R+'/latest/none.json';LJ=lambda f:json.load(open(f)) if os.path.exists(f) else {}
def sl():   # companies that get "Their Slides, Explained": kit/slides_sec.json (yes = slides are at the SEC, own = big ones, on their own website, maybe = look first)
    J=json.load(open(R+'/kit/slides_sec.json'));A=set(J['yes']+J['own']+J['maybe']);L=LJ(R+'/latest/list.json');N=LJ(R+'/latest/noslides.json');T=[t for t in bysize() if t in A]
    return [t for t in T if t in L and N.get(t)!=L[t] and not LJ(f'{R}/latest/{t}.json').get('slides')],sum(t not in L for t in T)
def slides(f):
    """our words about the slides -> latest/<T>.json. Block: @T|date of the slides|number of slides|link, then 4 to 6 lines L|name of the slide|what it says and why you should look (OK|number|how, as in build). Text of the deck in /tmp/calls/<T>_sl.txt"""
    n=0
    for b in open(f).read().split('\n@'):
        b=b.lstrip('@').strip()
        if not b: continue
        ls=b.split('\n');t,d,pg,u=ls[0].split('|');P=f'{R}/latest/{t}.json';j=json.load(open(P));X=[l.split('|')[1:] for l in ls[1:] if l.startswith('L|')]
        assert 4<=len(X)<=6 and all(len(x)==2 for x in X),(t,X);assert u.startswith('https://') and int(pg)>2,(t,u)
        assert abs((D.date.fromisoformat(d)-D.date.fromisoformat(j['d'])).days)<=5,(t,'slides of another quarter?',d,j['d'])
        for w in ('—','–','delve'): assert w not in b,(t,w)
        full=open(f'{W}/{t}_sl.txt').read()+' '+(open(f'{W}/{t}.txt').read() if os.path.exists(f'{W}/{t}.txt') else '')
        bad=check(t,ls,full)
        if bad: print('NOT BUILT',t,'numbers I cannot find in the slides, the call or our data:',bad); continue
        j['slides']=X;j['links']['slides']=u;j['pages']=int(pg);json.dump(j,open(P,'w'),ensure_ascii=False,separators=(',',':'));n+=1
    print(n,'slide sets built')
def sltext(src):   # results of kit/slides.js saved by the harness -> /tmp/calls/<T>_sl.txt
    for f in sorted(glob.glob(src+'/*'),key=os.path.getmtime):
        s=open(f,errors='ignore').read()
        if '@@L ' not in s: continue
        try:A=json.loads(s)
        except Exception: continue
        buf=''.join(re.search(r'<<(.*)>>',p['text'],re.S)[1] for p in A if isinstance(p,dict) and re.search(r'<<(.*)>>',p.get('text',''),re.S) and 'Source element: <main>' in p['text'])
        for m in re.finditer(r'@@L (\S+) (\S+) (\d+) (\S+?)¶(.*?)¶@@E',buf,re.S): open(f'{W}/{m[1]}_sl.txt','w').write(m[5].replace('¶','\n'));print(m[1]+'|'+m[2]+'|'+m[3]+'|'+m[4],len(m[5]),'letters')
def main(c,a):
    if c=='slides': return slides(a[0])
    if c=='sltext': return sltext(a[0])
    if c=='noslides':
        N=LJ(R+'/latest/noslides.json');L=LJ(R+'/latest/list.json');[N.__setitem__(t,L[t]) for t in a];json.dump(N,open(R+'/latest/noslides.json','w'),separators=(',',':'),sort_keys=True);return print(len(N),'without slides this quarter')
    if c=='all': print(json.dumps(tick(),separators=(',',':')))
    elif c=='due':
        L=LJ(R+'/latest/list.json');z=a[0].split();new=[(t,d) for t,d in zip(z[::2],z[1::2]) if d>L.get(t,'')];print(len(new),'new:',' '.join(f'{t}:{d}' for t,d in new))
    elif c=='todo':
        import time;C={k:v for k,v in LJ(CL).items() if time.time()-v[0]<v[1]*3600}
        L=LJ(R+'/latest/list.json');N=LJ(NONE);T=bysize();left=[t for t in T if t not in L and t not in N and 'c:'+t not in C];print(len(left),'left. Next:',json.dumps(left[:int(a[0])]));S=[t for t in T if not os.path.exists(f'{R}/story/{t}.json') and 's:'+t not in C];print(len(S),'without The Big Picture. Next:',json.dumps(S[:int(a[0])]));Y,W=sl();print(len(Y),'with a call page but no slides yet. Next:',json.dumps([t for t in Y if 'l:'+t not in C][:int(a[0])]),'|',W,'more wait for their call')
    elif c=='claim':   # claim c:NKE s:NKE l:NKE … (c = call, s = story, l = slides): other runs skip them for 3 hours; commit and push at once
        import time;C={k:v for k,v in LJ(CL).items() if time.time()-v[0]<v[1]*3600};[C.__setitem__(k,[int(time.time()),3]) for k in a];json.dump(C,open(CL,'w'),separators=(',',':'));print(len(C),'claimed')
    elif c=='none':
        N=LJ(NONE);[N.__setitem__(t,D.date.today().isoformat()) for t in a];json.dump(N,open(NONE,'w'),separators=(',',':'),sort_keys=True);print(len(N),'without a transcript')
if __name__=='__main__':
    c=sys.argv[1]
    text(sys.argv[2]) if c=='text' else digest(sys.argv[2:]) if c=='digest' else build(sys.argv[2]) if c=='build' else main(c,sys.argv[2:])
