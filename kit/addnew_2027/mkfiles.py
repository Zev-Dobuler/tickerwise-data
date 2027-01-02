# repo inputs for the new stocks: python3 mkfiles.py <repo>
import json,sys,os,re,datetime as D
R=sys.argv[1]+'/'; H='/home/claude/hs/'; N='/home/claude/new/data/'
def J(n):
    p=H+'raw/%s.txt'%n; return json.load(open(p)) if os.path.exists(p) else {}
L=lambda f:json.load(open(f)); W=lambda f,o:json.dump(o,open(f,'w'),separators=(',',':'),ensure_ascii=False)
T=[x[0] for x in L(H+'new274.json') if x[0]!='MP']; S=set(T); A=J('A'); SHEET=dict((x[0],x[1]) for x in L(H+'new274.json')); BR=set('BMO BNS CM ING ITUB BCS LYG DB NWG KB SHG NMR BAP BBD CIB BCH BSBR WF BSAC KSPI'.split())
def upd(f,key,new,sort=False):
    o=L(R+f); d=o[key] if key else o; d.update({t:v for t,v in new.items() if t in S}); W(R+f,o); print(f,len(new),'->',len(d))
IDX={t:[(A[t].get('assetProfile') or {}).get('sector'),(A[t].get('assetProfile') or {}).get('industry')] for t in T}
bad=[t for t in T if not all(IDX[t])]; print('no industry',bad); FIXI={'LLYVK':['Communication Services','Entertainment'],'JAN':['Real Estate','REIT - Healthcare Facilities']}
for t in bad: IDX[t]=FIXI.get(t) or IDX[t]
upd('ind.json','T',IDX)
sec=L(H+'sec/sec.json'); upd('sec.json','T',sec['T'])
SPL={k:v for k,v in {
'MARA':[['2014-12-23',2],['2017-10-30',.25],['2019-04-08',.25]],'CLSK':[['2019-12-11',.1]],'ASST':[['2024-07-02',.2],['2026-02-06',.05]],'SLS':[['2016-11-14',.05],['2018-01-02',.03333],['2019-11-08',.02]],'AMC':[['2023-08-24',.1]],'ALK':[['2014-07-10',2]],'SNX':[['2020-12-01',2]],'APG':[['2025-07-01',1.5]],'COKE':[['2025-05-27',10]],'SITM':[['2026-12-07',3]],'SGI':[['2020-11-24',4]],'ENSG':[['2015-12-24',2]],'MLI':[['2023-10-23',2],['2026-07-01',2]],'GGG':[['2017-12-28',3]],'MDGL':[['2016-07-25',.02857]],'CNQ':[['2024-06-11',2]],'CM':[['2022-05-16',2]],'CP':[['2021-05-14',5]],'RELX':[['2015-07-01',4]],'BN':[['2015-05-13',1.5],['2020-04-02',1.5],['2025-10-10',1.5]],'INFY':[['2014-12-08',2],['2015-06-25',2],['2018-09-12',2]],'MT':[['2017-05-22',.33333]],'BIP':[['2016-09-15',1.5],['2022-06-13',1.5]],'IX':[['2025-02-28',5]],'GMAB':[['2018-05-01',5]],'GSK':[['2022-07-19',.8]],'BEP':[['2020-12-14',1.5]],'WIT':[['2017-06-22',2],['2024-12-11',2]],'BCH':[['2018-11-23',3]],'SBS':[['2026-05-07',5]],'TU':[['2020-03-18',2]],'EMBJ':[['2026-11-16',4]],'JHX':[['2015-09-22',5]],'MGA':[['2015-03-26',2]],'RDY':[['2024-11-05',5]],'TLK':[['2016-10-26',2]],'RYAAY':[['2024-09-30',2.499]],'EQX':[['2019-08-20',.2]],'SUZ':[['2019-09-24',2]],'FRO':[['2016-02-03',.2]]}.items()}
upd('kit/splits.json','T',SPL)
CIK=L(H+'cik274.json') if os.path.exists(H+'cik274.json') else {}
if CIK: upd('kit/cik.json',None,CIK)
K=L(R+'kit/tickers.json'); W(R+'kit/tickers.json',sorted(set(K)|S))
# quarterly history since 2009
p=R+'kit/fq_raw.txt'; x=[l for l in open(p).read().strip().split('\n') if l.split('|')[0] not in S]; n=[l for l in open(H+'raw/FQ.txt').read().strip().split('\n') if l.split('|')[0] in S]; open(p,'w').write('\n'.join(x+n)+'\n'); print('fq_raw',len(x),len(n))
F={}
QS=J('QS')['T']; F['qs.json']={t:QS[t] for t in T if t in QS}
qh={}
for t,r in J('QG')['T'].items():
    t=t.replace('.','-')
    if t not in S: continue
    f=r.get('fpe')
    if f:
        v=[z for z in f if z is not None]; run=1; b=False
        for a,c in zip(f,f[1:]): run=run+1 if a is not None and a==c else 1; b=b or run>=3
        if b or len(set(v))<=1: r.pop('fpe',None); r['c']=[None,(r.get('c') or [None,None])[1]]
    g=r.get('gm')
    if t in BR: r.pop('gm',None); r.pop('fcf',None)
    elif g and all(z in(None,100) for z in g): r.pop('gm',None)
    qh[t]=r
F['qh.json']=qh; F['bb.json']=L(N+'bb_new.json')
# what's happening: drop outside links the site never shows (kit/scrub.py does the names)
F['wh.json']=L(N+'wh_new0.json')
sea=J('SEA'); F['sea.json']={t:v[-1] for t,v in sea.items() if len(v)>5 and v[-1]}
dd=J('DD')
if 'EMBJ' in dd: # Yahoo's old prices of Embraer are not adjusted for the November 2026 share change: only the drops before it are kept, the running one is measured on adjusted closes
    P=L(N+'prices.json')['EMBJ']['c']; d=sorted((int(k),v) for k,v in P.items()); hi=max(d,key=lambda z:z[1]); lo=min((z for z in d if z[0]>=hi[0]),key=lambda z:z[1]); dd['EMBJ']=[dd['EMBJ'][0],[z for z in dd['EMBJ'][1]],[hi[0],round(hi[1],2),lo[0],round(lo[1],2),d[-1][0]]]; print('EMBJ dd',dd['EMBJ'])
    s=sea['EMBJ']; z=s[-1][1]; i=min(range(len(z)),key=lambda j:z[j]); print('EMBJ worst month',z[i],i,len(z)); cl=dict(d); 
if 'ENLT' in dd: dd['ENLT'][0]=19398; dd['ENLT'][1]=[z for z in dd['ENLT'][1] if z[0]>=19398]; sea.pop('ENLT',None); F['sea.json'].pop('ENLT',None)
lt=J('LT'); lt.pop('ENLT',None); F['dd.json']=dd; F['lt.json']=lt
yv={r['ticker']:{k:v for k,v in r.items() if k not in('k','ticker')}|{'read':'2026-12-31'} for r in L(N+'wishx.json') if r['k']=='yv'}; F['yv.json']=yv
F['erdates.json']=J('ER')['T']
F['est.json']={t:[x['cq_label'],x['q0r'],x.get('q0n'),x.get('q1r'),x.get('q1n'),x.get('rev1'),x.get('fy_end'),x.get('rev0')] for t,x in yv.items() if x.get('q0r') and x.get('cq_label') and not x.get('fx')}
NQ=J('NQ'); NQ=NQ.get('T',NQ); eps={t:[[a[0],a[1],a[2],a[3],a[4]] for a in v.get('y',[])] for t,v in NQ.items() if v.get('y') and t!='JBS'}
o=L(R+'eps_fy.json'); o['d'].update({t:v for t,v in eps.items() if t in S}); W(R+'eps_fy.json',o)
# distance from the high: [last, 52-week high, all-time high, month of it]
MX=J('MX') if False else open(H+'raw/MX.txt').read(); MX=json.loads(MX) if MX[:1] in '"[{' else MX; PR=L(N+'prices.json'); Hh={}
lines=dict((l.split('|')[0],l) for l in (MX if isinstance(MX,str) else '\n'.join(MX)).split('\n') if '|' in l); iso=lambda d:(D.date(1970,1,1)+D.timedelta(int(d))).isoformat()
for t in T:
    a=A[t].get('summaryDetail',{}); c={int(k):v for k,v in PR[t]['c'].items()}; last=c[max(c)]; h52=a.get('fiftyTwoWeekHigh') if t!='EMBJ' else 20.865
    b=dict()
    import math; best=(0,0); _,d0,s=(lines.get(t) or '|0|').split('|'); d=int(d0); l=0
    if t not in lines: print('no max',t)
    for i,xx in enumerate(s.split(',') if s else []):
        k=xx.split(':'); d+=(int(k[0],36) if len(k)>1 else 7) if i else 0; l+=int(k[-1],36); pv=math.exp(l/5000)
        if t=='EMBJ' and d<20774: pv/=4
        if t=='ENLT' and d<19398: continue
        if pv>best[0]: best=(pv,d)
    for k,v in c.items():
        if v>best[0]: best=(v,k)
    ath=a.get('allTimeHigh') if t not in('EMBJ','ENLT') else None; ath=max(ath or 0,h52 or 0,round(best[0],2))
    Hh[t]=[round(last,2),round(h52 or max(c.values()),2),round(ath,2),iso(best[1])[:7]]
o=L(R+'hi.json'); o['H'].update(Hh); W(R+'hi.json',o); print('hi',len(Hh),{t:Hh[t] for t in('BP','EMBJ','ASST','AMC')})
# features
nx={'SEA':{t:v[:5] for t,v in sea.items()},'SI':J('SI'),'CG':J('CG'),'TH':{t:s for t,s in ((t,[p for p in s if p[2]>=3]) for t,s in J('TH').items()) if len(s)>=3},'SEG':J('SEG') or {}}
F['nx.json']=nx
NW=J('NW'); o=L(R+'nx.json'); NA=o['NEWS']['A']; NT=o['NEWS']['T']; cut=1798900000-130*86400; pub_news={}; calls={}
nm=L(H+'names.json')
def about(t,title):
    w=re.sub(r"^The |[’'].*$",'',nm[t]).split()[0].strip(',.').lower(); alt={'BP':'bp','B':'barrick','E':'eni','M':"macy",'AS':'amer sports','SE':'sea ','SU':'suncor','CP':'canadian pacific','CM':'cibc','TU':'telus','IX':'orix','TS':'tenaris','MT':'arcelor','DB':'deutsche bank','KB':'kb financial','CR':'crane','TX':'ternium','AR':'antero','AG':'first majestic','SG':'sweetgreen','WU':'western union','BN':'brookfield','PS':'pershing square','AIT':'applied industrial','GAP':'gap','ONON':'on ','BNS':'scotiabank','BMO':'bmo','ENB':'enbridge','CNI':'canadian national','CNQ':'canadian natural','IMO':'imperial oil','RY':'royal','AEO':'american eagle','ALK':'alaska air','AHR':'american healthcare','AMH':'american homes','HMC':'honda','TAK':'takeda','TRI':'thomson','IHG':'intercontinental','RBC':'rbc bearings','PBR':'petrobras','SBS':'sabesp','KEP':'korea electric','JLL':'jones lang','UMC':'united micro','WF':'woori','SQM':'sqm','FMX':'femsa','KOF':'femsa','PAC':'aeroportuario','YPF':'ypf','TLK':'telkom','SKM':'sk tele','SNN':'smith','WES':'western midstream','PFGC':'performance food','RTO':'rentokil','FMS':'fresenius','LLYVK':'liberty live','PAA':'plains','SU ':'suncor','UEC':'uranium energy','UPST':'upstart','CCEP':'europacific','COKE':'consolidated','VIV':'telef','BCH':'banco de chile','BSAC':'santander-chile','BSBR':'santander','GFL':'gfl','CHT':'chunghwa','FNV':'franco','AEM':'agnico','AGI':'alamos','ASX':'ase tech','AMX':'movil','PAAS':'pan american','KGC':'kinross','EQX':'equinox','WPM':'wheaton','NMR':'nomura','NTR':'nutrien','TEAM':'atlassian','WSE':'wise','MICC':'magnum','BNTX':'biontech','ONC':'beone'}
    return alt.get(t,w) in title.lower()+' '
JUNK=re.compile(r'declines more than|outperforms|trending stock|stock sinks|dips more|falls more|advances while|zacks|best .* stocks|stocks to|cramer|etf',re.I)
for t in T:
    L1=[n for n in NW.get(t,[]) if n[5]=='STORY' and about(t,n[0]) and not JUNK.search(n[0])][:3]
    if L1:
        NT[t]=[]
        for n in L1: NT[t].append(len(NA)); NA.append([n[0],n[1],n[2] if not n[2].startswith('http') else n[2],n[3],''])
    c=sorted([n for n in NW.get(t,[]) if re.search(r'earnings call|call transcript|call highlights',n[0],re.I) and about(t,n[0]) and n[3]>cut],key=lambda n:(0 if 'ighlights' in n[0] else 1,-n[3]))[:1]
    if c: o['CALL'][t]=[[c[0][0],c[0][1],c[0][2],c[0][3],'']]
W(R+'nx.json',o); print('news',sum(t in NT for t in T),'calls',sum(t in o['CALL'] for t in T))
# share sales and debt raises
s=L(R+'shares.json'); E=[r for r in s['E'] if r[1] not in S]; add=0
TY={'Convertible notes':('Convertible notes',1),'Stock offering':('Public stock offering',1),'At-the-market program':('At-the-market (ATM) program',1),'Bonds':('Debt raise (notes)',0),'Loan':('Term loan',0),'IPO':('Initial public offering',1)}
for t in T:
    for v in L(H+'txt/%s.json'%t)['cap_events']:
        k=TY.get(v['type'])
        if not k: continue
        am=v['amount_usd']; sh=v['shares']; disp=None
        if am is None and sh: disp='%.1fM shares'%(sh/1e6)
        if am is None and not sh: disp='not stated'
        E.append([v['date'],t,k[0],am,sh,v['price'],v['description'],'SEC filing, '+D.date.fromisoformat(v['date']).strftime('%b %-d, %Y') if 'sec.gov' in v['url'] else 'Company news, '+D.date.fromisoformat(v['date']).strftime('%b %-d, %Y'),v['url'] if 'sec.gov' in v['url'] else '',k[1],disp]); add+=1
E.sort(key=lambda r:r[0],reverse=True); s['E']=E; W(R+'shares.json',s); print('share sales +',add)
W(N+'files.json',F)
# about2: own two sentences
p=R+'kit/about2.txt'; x=[l for l in open(p).read().strip().split('\n') if l.split('|')[0] not in S]; open(p,'w').write('\n'.join(sorted(x+L(N+'about_new.json')))+'\n') if x==sorted(x) else open(p,'w').write('\n'.join(x+L(N+'about_new.json'))+'\n')
