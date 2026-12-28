"""Earnings calls -> latest/<T>.json + latest/<T>_plus.json (site/app92.js draws them).
  python3 kit/calls.py text <folder with saved browser results>     every transcript -> /tmp/calls/<T>.txt (working material, never in the repo)
  python3 kit/calls.py digest T1 T2 …                                one sheet per company: our numbers, forecasts in the prepared part, every question and answer (long answers cut: read the full text before saying that somebody dodged)
  python3 kit/calls.py build <words file>                            our words -> json files (format: top of kit/calls_rules.md)
  python3 kit/calls.py due                                           who reported since our last call text = the list for tonight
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
        j=json.load(open(f'{R}/fin/{t}.json'));r=j['Q']['r'];rv=[r['rev'][-1],r['rev'][-5] if len(r['rev'])>4 else None];e=j['Q']['end'];gap=(D.date.fromisoformat(d)-D.date.fromisoformat(e[-1])).days
        M=lambda v:(f'${v/1e9:.1f}B' if v>=1e9 else f'${v/1e6:.0f}M');bar=[['A Year Ago',M(rv[1]),rv[1]/1e6],['This Quarter',M(rv[0]),rv[0]/1e6]] if rv[0] and rv[1] and 0<gap<100 else None
        acc=(j['Q'].get('acc') or [None])[-1];sec=f"https://www.sec.gov/Archives/edgar/data/{int(j['cik'])}/{acc.replace('-','')}/" if acc and j.get('cik') and 0<gap<100 else f'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK={t}&type=&dateb=&owner=include&count=40'
        a={'t':t,'read':MO,'d':d,'q':'Fiscal '+q.replace('_',' '),'mins':int(mi),'bar':bar,'rep':Z['R'],'call':Z['C'],'slides':[],'links':{'call':u,'text':u,'slides':'','sec':sec},'n':{'dodge':len(Z.get('D',[])),'word':len(Z.get('W',[])),'chg':len(Z['G'])}}
        p={'dodge':Z.get('D',[]),'straight':(Z.get('S') or [['']])[0][0],'word':Z.get('W',[]),'next':[x[0] for x in Z['N']],'chg':Z['G'],'same':(Z.get('E') or [['']])[0][0]}
        json.dump(a,open(f'{R}/latest/{t}.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(p,open(f'{R}/latest/{t}_plus.json','w'),ensure_ascii=False,separators=(',',':'));n+=1
    L={}
    for f in glob.glob(R+'/latest/*.json'):
        t=os.path.basename(f)[:-5]
        if t.endswith('_plus') or t=='list': continue
        L[t]=json.load(open(f))['d']
    json.dump(L,open(R+'/latest/list.json','w'),separators=(',',':'),sort_keys=True);print(n,'built,',len(L),'in all')
def due():
    import gzip
    p=json.loads(gzip.open(R+'/pub.json.gz').read());L=json.load(open(R+'/latest/list.json'));E=p['NX']['ER'];print(type(E),str(E)[:300])
if __name__=='__main__':
    c=sys.argv[1]
    text(sys.argv[2]) if c=='text' else digest(sys.argv[2:]) if c=='digest' else build(sys.argv[2]) if c=='build' else due()
