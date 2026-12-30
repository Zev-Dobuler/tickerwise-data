"""Builds own/, div/, opt/ and about/ files for the stock pages from kit/roll.js's browser pull (Zev, December 28th, 2026: Nvidia's pages for every stock).
Usage: python3 kit/roll.py <repo> <folder with the saved browser results>. Every big get_page_text result is saved by the harness as a file; this reads all '@@KEY T=json' lines in them (newest file wins).
Lines: '@@OWN T=[...]' (or '@@T=[...]' from the first pull), '@@DIV T=[currency,[[yy-mm-dd,amount]..]]', '@@OPT T={...}'. NVDA's own/about files are hand-made: about is never overwritten when it has no "auto" flag; own keeps its TipRanks fund split."""
import json,glob,re,os,sys,datetime,statistics
R,SRC=sys.argv[1],sys.argv[2];TODAY=sys.argv[3] if len(sys.argv)>3 else datetime.date.today().isoformat()
OWN={};DIV={};OPT={}
for f in sorted(glob.glob(SRC+'/*'),key=os.path.getmtime):
    if not f.endswith(('.json','.txt')): continue
    try: A=json.load(open(f))
    except Exception: continue
    if not isinstance(A,list): continue
    for p in A:
        s=p.get('text','') if isinstance(p,dict) else ''
        if 'Source element: <main>' not in s: continue
        for l in s.split('\n---\n',1)[-1].split('@@'):
            m=re.match(r'(?:(OWN|DIV|OPT) )?([A-Z][A-Z.\-]*)=(.*)',l.strip(),re.S)
            if not m: continue
            try: v=json.loads(m[3].split('\n')[0])
            except Exception: continue
            if m[1]=='DIV': DIV[m[2]]=v
            elif m[1]=='OPT': OPT[m[2]]=v
            elif isinstance(v,list) and len(v)==8: OWN[m[2]]=v
W=lambda d,t,o:(os.makedirs(f'{R}/{d}',exist_ok=True),json.dump(o,open(f'{R}/{d}/{t}.json','w'),separators=(',',':'),ensure_ascii=False))
FIX=[(r'^Blackrock Inc\.?$','BlackRock'),(r'^FMR,? LLC$','Fidelity (FMR)'),(r'^JPMORGAN CHASE & CO$','JPMorgan Chase'),(r'^Price \(T\.? ?Rowe\) Associates.*','T. Rowe Price'),(r'^Shaw D\.?E\.? & Co.*','D. E. Shaw'),(r'^Goldman Sachs Group.*','Goldman Sachs'),(r"^Norges Bank.*","Norges Bank (Norway's Fund)"),(r'^Bank Of New York Mellon.*','BNY'),(r'^Bank of America Corp.*','Bank of America')]
def org(s):
    for a,b in FIX:
        if re.match(a,s,re.I): return re.sub(a,b,s,flags=re.I)
    s=re.sub(r',? (Inc\.?|LLC|L\.?L\.?C\.?|LP|L\.?P\.?|LLP|Corporation|Corp\.?|Company|Co\.?|Ltd\.?|Limited|plc|/DE/|/CAN/|/ADV)(?=$|,)','',s,flags=re.I).strip(' ,')
    if s.isupper() and len(s)>5: s=s.title()
    return re.sub(r'\b(Of|And|The|For)\b',lambda m:m[0].lower() if m.start() else m[0],s)
def fund(s):
    s=re.sub(r'^(iShares Trust|SPDR Series Trust|Vanguard [A-Z ]*Funds?|Invesco [^-]*Trust[^-]*|Select Sector SPDR Trust|Advisors.? Inner Circle[^-]*|Schwab Strategic Trust)-','',s,flags=re.I)
    s=re.sub(r',? Inc\.?$','',s); s=re.sub(r' Fund$','',s)
    if s.isupper(): s=s.title().replace('Etf','ETF')
    return s
SUF={'JR':'Jr','SR':'Sr','II':'II','III':'III','IV':'IV','MD':'','PHD':'','DR':'','CPA':''}
ENT=re.compile(r"LLC|L\.L|\bL\.?P\b|TRUST|FUND|CAPITAL|PARTNERS|\bINC\b|HOLDING|\bLTD\b|GROUP|\bCORP|\bCO\b|FOUNDATION|LIMITED|VENTURE|INVEST|\bPLC\b|\bAG\b|\bSE\b|\bSA\b|COMPANY|ASSOC|\bBV\b|\bGMBH|ADVISOR|MANAGEMENT|BERKSHIRE|&",re.I)
def cap(w):
    w=w.capitalize(); w=re.sub(r"^(Mc)([a-z])",lambda m:m[1]+m[2].upper(),w); return re.sub(r"([-'])([a-z])",lambda m:m[1]+m[2].upper(),w)
def person(n):
    n=re.sub(r'[.,]',' ',n).strip()
    if ENT.search(n): return n.title() if n.isupper() else n
    if not n.isupper(): return n
    w=n.split();suf=[SUF[x] for x in w if x in SUF];w=[x for x in w if x not in SUF]
    if len(w)<2: return cap(n)
    k=2 if w[0] in('VAN','DE','LA','DI','VON','DEL','ST','LE','DU') and len(w)>2 else 1
    if k==2 and w[0]=='VAN' and w[1] in('DER','DEN') and len(w)>3: k=3
    return ' '.join([cap(x) for x in w[k:]+w[:k]]+[x for x in suf if x])
def role(s):
    s=re.sub(r'Chief Executive Officer','CEO',s or '');s=re.sub(r'Chief Financial Officer','Finance Chief',s);s=re.sub(r'Chief Operating Officer','Operations Chief',s);s=re.sub(r'Beneficial Owner of more than 10% of a Class of Security','Owns More Than 10%',s)
    return s[:44]
def clean(s): return re.sub(r'^(Mr|Ms|Mrs|Dr|Prof)\.? ','',re.sub(r',? ?(Ph\.?D\.?|M\.?B\.?A\.?|CPA|C\.F\.A\.|CFA|B\.Sc\.?.*|Esq\.?|J\.D\.|M\.D\.|P\.?E\.?).*$','',s or '')).strip(' ,')
no=[];bad=[]
for t,v in OWN.items():
    so,ins,inst,big,fu,insl,x,a=v; us=a[2]=='United States'
    if t=='NVDA' and os.path.exists(f'{R}/own/NVDA.json'): continue
    ins=ins or 0
    if inst is None or not so or (us and len(big)<3): # too little reported yet (new or just merged)
        no.append(t); os.path.exists(f'{R}/own/{t}.json') and os.remove(f'{R}/own/{t}.json'); continue
    inst=min(inst,100.0); ins=min(ins,100-inst)
    # Yahoo's pctHeld is sometimes measured against an old, much smaller share count (QUBT, December 2026: BlackRock "59%", top ten 231% vs 49% held by
    # all institutions). When the percentages can't be true, recompute them from the shares held (z[4], pulled since December 30th, 2026) and today's count;
    # with no share numbers, leave the file out rather than show impossible numbers.
    pos=lambda z,i=4:z[i] if len(z)>i and isinstance(z[i],(int,float)) and z[i]>0 else None   # holders: shares at [4]; funds: at [2]
    sane=lambda b,f:sum(z[1] or 0 for z in b)<=min(100,inst*1.25)+2 and sum(z[1] or 0 for z in f)<=inst+2
    if not sane(big,fu):
        if all(pos(z) for z in big) and all(pos(z,2) for z in fu):
            big=[[z[0],round(pos(z)/so*100,2)]+list(z[2:]) for z in big]; fu=[[z[0],round(pos(z,2)/so*100,2)] for z in fu]
        if not sane(big,fu):
            bad.append('own '+t+' holder % add up past the institutional total'); no.append(t); os.path.exists(f'{R}/own/{t}.json') and os.remove(f'{R}/own/{t}.json'); continue
    seen={};B=[]
    for z in big:
        n=org(z[0])
        if n in seen or not z[1]: continue
        seen[n]=1; c=round(z[2] or 0,2); B.append([n,z[1],c]+([z[3]] if z[3] and z[3]!=big[0][3] else []))
    B.sort(key=lambda z:-z[1])
    fs={}; [fs.setdefault(fund(z[0]),z[1]) for z in fu if z[1]]
    il=[[person(z[0]),role(z[1]),z[2]] for z in insl if z[2]/so<1]
    il.sort(key=lambda z:-z[2])
    o={'read':TODAY,'asof':(big[0][3] if big else None) or TODAY,'so':so,'p':{'ins':round(ins,2),'inst':round(inst,2)},'big':B,'fund':[[k,z] for k,z in fs.items()],'ins':il}
    if not us and inst<60: o['f']=1
    W('own',t,o)
# ---- dividends
cnt={'none':0,'stop':0,'pay':0}
FUNDS=set('SPY TQQQ VTV VYM SCHD LVHD SPLV USMV SMH IGV CIBR DRAM EUV HBMX XLP XLV ITA UFO NASA IVEP XLE XLU NLR GDX IAU BITX'.split()) # funds go to divf/ (only My Portfolio uses them, through divs.json); their fund pages stay as they are
dd=lambda t:'divf' if t in FUNDS else 'div'
for t,v in DIV.items():
    if not v: bad.append('div '+t); continue
    if t=='NVDA': continue
    cur,h=v; h=[['20'+d,a] for d,a in h if a>0]; now=datetime.date.fromisoformat(TODAY); D=[datetime.date.fromisoformat(z[0]) for z in h]
    o={'t':t,'read':TODAY,'f':4,'h':[]}
    if not h: cnt['none']+=1; W(dd(t),t,o); continue
    # special payments: over 2.4 times the usual size, and the next regular ones went back
    am=[z[1] for z in h]
    for i,z in enumerate(h):
        near=[am[j] for j in range(max(0,i-4),min(len(am),i+5)) if j!=i]
        if len(near)>=3 and z[1]>2.4*statistics.median(near) and (i+1>=len(am) or i==0 or am[i-1]<.6*z[1]) and not (i==0 and False): z+= [None,1] if len(z)==2 else []
    reg=[(d,z) for d,z in zip(D,h) if len(z)<4]
    if not reg: reg=list(zip(D,h)); [z.__delitem__(slice(2,None)) for z in h]
    # yearly count from the gaps between the newest regular payments
    gaps=[(reg[i][0]-reg[i+1][0]).days for i in range(min(6,len(reg)-1))]
    g=statistics.median(gaps) if gaps else 91
    f=12 if g<45 else 4 if g<135 else 2 if g<270 else 1
    if not gaps: f=4 if (now-reg[0][0]).days<130 else 1
    o['f']=f
    if (now-reg[0][0]).days>{12:100,4:290,2:400,1:560}[f]: o['stop']=1; cnt['stop']+=1
    else: cnt['pay']+=1
    last=[z[1] for _,z in reg[:f]]
    if f<=2 and len(last)==f: o['r']=round(sum(last),4)
    else: o['r']=round(reg[0][1][1]*f,4)
    seq=[z[1] for _,z in reg[:8]]; ch=sum(1 for i in range(len(seq)-1) if abs(seq[i]/seq[i+1]-1)>.004)
    if (len(seq)>=5 and ch>=len(seq)-2 and sum(1 for i in range(len(seq)-1) if seq[i]<seq[i+1]*.97)>=2) or (f==2 and len(last)==2 and abs(last[0]/last[1]-1)>.06):
        o['v']=1; n=[z[1] for d,z in reg if (now-d).days<=366] or last; o['r']=round(sum(n),4)
    w=OWN.get(t); 
    if w and w[6][0] and w[6][0]>TODAY: o['nx']=[w[6][0],w[6][1]]
    if w and w[6][1] and w[6][0]==h[0][0] and len(h[0])==2: h[0].append(w[6][1])
    if w and w[7][2]!='United States': o['x']=1 # shares and statements may be in another currency or unit
    if len(reg)>1 and (now-reg[-1][0]).days<9.4*365: o['all']=1 # started within the 10 years we read
    if cur and cur!='USD': bad.append(f'{t} {cur}')
    o['h']=h; W(dd(t),t,o)
for t,v in OPT.items(): W('opt',t,v)
# ---- what does it do: kit/about1.txt + about2.txt (our own two sentences) and the company's address book
T={}
for f in('about1.txt','about2.txt'):
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f)):
        p=l.rstrip('\n').split('|')
        if len(p)==3: T[p[0]]=p[1:]
for t,x in T.items():
    a=OWN.get(t)
    p=f'{R}/about/{t}.json'
    if os.path.exists(p) and not json.load(open(p)).get('auto'): continue
    F=[]
    if a:
        c,s,co,web,emp,boss,ind=a[7]
        if c: F.append(['Home',', '.join([z for z in (c.title() if c.isupper() else c, s if co=='United States' and s else None, co if co!='United States' else None) if z])])
        if boss: F.append(['Boss',clean(boss)])
        if emp: F.append(['Employees','About '+f'{round(emp,-3) if emp>=20000 else round(emp,-2) if emp>=1000 else emp:,}'])
        if ind: F.append(['Business',ind.replace('REIT - ','Property: ')])
        if web: F.append(['Website',re.sub(r'^https?://(www\.)?|/.*$','',web),web])
    W('about',t,{'t':t,'auto':1,'read':TODAY,'two':x,'more':[],'facts':F})
print('own',len(OWN),'no owners',no,'div',cnt,'opt',len(OPT),'about',len(T),'check',bad[:20])
