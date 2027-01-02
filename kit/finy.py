"""Statement files (fin/<T>.json) for companies without 10-Q/10-K data at the SEC: foreign companies and brand-new listings (Zev, December 28th, 2026: "implement 1").
  python3 kit/finy.py <repo> <folder with saved browser results> [names.json] [pull.json]     (browser part: kit/finy.js)
Source: Yahoo Finance fundamentals (4 years, 5 quarters), already in US dollars: sales, profit and cash flow at the average exchange rate of the period, balance sheet at the rate of its last day.
Shares are turned into the US-listed share (ADR ratio below) and checked against the site's market cap and profit per share. yh = 1 marks these files; window.TWSRC (app97) corrects the source lines on the pages."""
import json,glob,sys,os,re,gzip,datetime as D
R,SRC=sys.argv[1:3]; KEYS='rev cogs gp rd sga op pre tax ni eps sh ocf capex icf fin buy div sbc ami acq iss fee gwi cash sti lti ar inv ca ppe gw ia ta ap cl tl ltd std eq'.split()
RAT={'TSM':5,'BABA':8,'BIDU':8,'JD':2,'NTES':5,'PDD':4,'BILI':1,'BEKE':3,'BZ':2,'BZUN':3,'EDU':10,'TAL':1/3,'FUTU':8,'GDS':8,'HSAI':8,'HTHT':10,'LI':2,'XPEV':2,'TME':2,'VIPS':.2,'YMM':20,'MNSO':4,'SKHY':.1,'SHEL':2,'HSBC':5,'TM':10,'BHP':2,'HDB':3,'SMFG':1.2,'SNY':.5,'IBN':2,'MFG':.2,'BP':6,'PBR':2,'GSK':2,'NGG':5,'E':2,'AMX':20,'TAK':.5,'BCS':4,'ASX':2,'LYG':4,'NWG':2,'DEO':4,'HMC':3,'CHT':10,'HLN':2,'FMX':10,'VOD':10,'GMAB':.1,'TS':2,'UMC':5,'PUK':2,'RYAAY':2,'EC':20,'KOF':10,'CIB':4,'VIV':2,'BCH':200,'PKX':.25,'WF':3,'YPF':10,'BSAC':400,'LTM':2000,'SNN':2,'KEP':.5,'CX':30,'PAC':10,'RTO':5,'SKM':5/9,'TLK':100,'FMS':.5,'TX':10} # ordinary shares in one US share; everything not listed is 1
CN={'CNY':'Chinese yuan','TWD':'Taiwan dollars','EUR':'euros','CAD':'Canadian dollars','HKD':'Hong Kong dollars','RUB':'Russian rubles','KRW':'South Korean won','JPY':'Japanese yen','DKK':'Danish kroner','INR':'Indian rupees','GBP':'British pounds','BRL':'Brazilian reais','CHF':'Swiss francs','MXN':'Mexican pesos','SEK':'Swedish kronor','PEN':'Peruvian soles','COP':'Colombian pesos','CLP':'Chilean pesos','KZT':'Kazakhstani tenge','ARS':'Argentine pesos','IDR':'Indonesian rupiah'}
BANKS=('HSBC','RY','MUFG','TD','SAN','HDB','SMFG','UBS','IBN','BBVA','MFG','BMO','BNS','CM','ING','ITUB','BCS','LYG','DB','NWG','KB','SHG','NMR','BAP','BBD','CIB','BCH','BSBR','WF','BSAC','KSPI')
U={}
for f in sorted(glob.glob(SRC+'/*'),key=os.path.getmtime):
    if not f.endswith(('.json','.txt')): continue
    try: A=json.load(open(f))
    except Exception: continue
    if isinstance(A,list):
        for p in A:
            s=p.get('text','') if isinstance(p,dict) else ''
            if 'Source element: <main>' in s:
                for l in s.split('\n---\n',1)[-1].split('@@'):
                    m=re.match(r'FIN ([A-Z.\-]+)=(.*)',l.strip(),re.S)
                    if m:
                        try: U[m[1]]=json.loads(m[2].split('\n')[0])
                        except Exception: print('bad',m[1])
if len(sys.argv)>4: U.update({t:v for t,v in json.load(open(sys.argv[4])).items()}) # {ticker:{c,a,q}} saved by the caller (new stocks)
# Quarters Yahoo doesn't have (older ones, or a report it has not read yet), from the same reports on stockanalysis.com, in US dollars (December 29th, 2026). Kept only where both sites agree on the quarters they share.
FL=R+'/kit/finy_fill.json'
for t,o in (json.load(open(FL)) if os.path.exists(FL) else {}).items():
    if t in U:
        for k,L in o.items():
            q=U[t]['q'].setdefault(k,[]); have={z[0] for z in q if z[1] is not None}; win=(t=='HDB' and k in('OperatingRevenue','NetIncomeCommonStockholders')) or (t=='IBN' and k=='OperatingRevenue'); new={z[0]:z[1] for z in L}
            U[t]['q'][k]=sorted([z for z in q if not(win and z[0] in new)]+[z for z in L if win or z[0] not in have],key=lambda z:z[0])
pub=json.loads(gzip.open(R+'/pub.json.gz').read()); NM={**(json.load(open(sys.argv[3])) if len(sys.argv)>3 else {}),**{r[0]:r[1] for r in pub['R']}}; d=D.date.fromisoformat; today=D.date.today().isoformat()
M={'rev':['TotalRevenue','OperatingRevenue'],'cogs':['CostOfRevenue'],'gp':['GrossProfit'],'rd':['ResearchAndDevelopment'],'sga':['SellingGeneralAndAdministration'],'op':['TotalOperatingIncomeAsReported','OperatingIncome'],'pre':['PretaxIncome'],'tax':['TaxProvision'],'ni':['NetIncomeCommonStockholders','NetIncome'],'ocf':['OperatingCashFlow'],'capex':['CapitalExpenditure'],'icf':['InvestingCashFlow'],'fin':['FinancingCashFlow'],'buy':['RepurchaseOfCapitalStock'],'div':['CashDividendsPaid'],'sbc':['StockBasedCompensation'],'acq':['PurchaseOfBusiness'],'iss':['IssuanceOfCapitalStock'],'cash':['CashAndCashEquivalents'],'sti':['OtherShortTermInvestments'],'ar':['AccountsReceivable','Receivables'],'inv':['Inventory'],'ca':['CurrentAssets'],'ppe':['NetPPE'],'gw':['Goodwill'],'ia':['OtherIntangibleAssets'],'ta':['TotalAssets'],'ap':['AccountsPayable'],'cl':['CurrentLiabilities'],'tl':['TotalLiabilitiesNetMinorityInterest'],'ltd':['LongTermDebt'],'std':['CurrentDebt'],'eq':['StockholdersEquity']}
ABS={'capex','buy','div','acq'}; made=[]; chk=[]
for t,u in U.items():
    x={'t':t,'name':re.sub(r',? (Inc\.?|Corporation|Corp\.?|Company|Holdings?|Ltd\.?|Limited|plc|N\.V\.|PBC)$','',re.sub(r' \(.*$','',NM.get(t,t))),'cik':None,'read':today,'src':'Yahoo Finance fundamentals','yh':1,'cur':u['c'],'curn':CN.get(u['c'])}
    for P,p in (('A','a'),('Q','q')):
        s=u[p]; E=sorted({z[0] for k in ('NetIncomeCommonStockholders','NetIncome','TotalRevenue','OperatingRevenue') for z in s.get(k,[])})
        if P=='Q' and not E: E=sorted({z[0] for z in s.get('TotalAssets',[])})
        r={k:[None]*len(E) for k in KEYS}
        for k,L in M.items():
            for n in L:
                for e,v in s.get(n,[]):
                    if e in E and r[k][E.index(e)] is None and v is not None: r[k][E.index(e)]=abs(v) if k in ABS else v
        for j in range(len(E)):
            if r['sga'][j] is None:
                a=[dict((z[0],z[1]) for z in s.get(n,[])).get(E[j]) for n in('SellingAndMarketingExpense','GeneralAndAdministrativeExpense')]
                if any(v is not None for v in a): r['sga'][j]=sum(v or 0 for v in a)
            if r['rev'][j] is None and r['gp'][j] is not None and r['cogs'][j] is not None: r['rev'][j]=r['gp'][j]+r['cogs'][j]
            if r['gp'][j] is None and r['rev'][j] is not None and r['cogs'][j] is not None: r['gp'][j]=r['rev'][j]-r['cogs'][j]
            sh=dict((z[0],z[1]) for z in s.get('OrdinarySharesNumber',[])).get(E[j])
            if t=='JBS': sh=1071859412 # older share counts on Yahoo are on another basis (3.3 billion)
            if not sh: # not in the newest report yet: the last number we have
                A=[z for z in s.get('OrdinarySharesNumber',[]) if z[0]<=E[j] and z[1]]; sh=A[-1][1] if A else None
            if sh: r['sh'][j]=round(sh/RAT.get(t,1)); r['eps'][j]=round(r['ni'][j]/r['sh'][j],2) if r['ni'][j] is not None else None
        if P=='Q' and E and all(v is None for v in r['rev']+r['ni']): x['half']=1 # full results only twice a year (BHP, RIO, UL, BTI): balance sheet dates, no quarterly sales or profit; never split a half year
        while E and not x.get('half') and (r['rev'][0] is None and r['ni'][0] is None): E.pop(0); [r[k].pop(0) for k in KEYS]
        r['e4']=[]; x[P]={'end':E,'r':r,'acc':[None]*len(E),'pr':[],**({'form':['report']*len(E)} if P=='Q' else {})}
    Q=x['Q'];r=Q['r'];ends=Q['end']
    while 1: # a quarter Yahoo doesn't have: an empty column keeps "a year ago" and the 12-month sums right
        g=next((j for j in range(1,len(ends)) if (d(ends[j])-d(ends[j-1])).days>130),None)
        if not g: break
        ends.insert(g,(d(ends[g-1])+D.timedelta(91)).isoformat()); Q['acc'].insert(g,None); Q['form'].insert(g,'report'); [r[k].insert(g,None) for k in KEYS]
    n=len(ends)
    if t in('FUTU','NU',*BANKS): x['lend']=1
    if not x.get('half') and any(r[k][j] is None for k in(['ni'] if x.get('lend') else ['ni','ocf']) for j in range(max(0,n-4),n)): x['gap']=1
    if not any(v is not None for v in r['ocf'][-4:]) and not x.get('lend'): x['nocf']=1
    if all(v is None for v in r['ltd']+r['std']): x['debt']=None
    F=pub['F'].get(t,{}); mc=(F.get('Market Cap') or [None])[0]; px=None
    h=((next((s for s in [pub['X'].get(t,{})]),{}).get('h') or []) or [])
    chk.append((t,n,len(x['A']['end']),'sh %.0fM'%((r['sh'][-1] or 0)/1e6),'eps',r['eps'][-1],'mc/sh',mc and r['sh'][-1] and (round(mc/r['sh'][-1],1) if mc>1e6 else mc),'rev4 %.2fB'%(sum(v or 0 for v in r['rev'][-4:])/1e9),'nocf' if x.get('nocf') else '', 'gap' if x.get('gap') else ''))
    json.dump(x,open(f'{R}/fin/{t}.json','w'),separators=(',',':'),ensure_ascii=False); made.append(t)
L=sorted(f[:-5] for f in os.listdir(R+'/fin') if f.endswith('.json') and f not in('extra.json','list.json')); json.dump(L,open(R+'/fin/list.json','w'),separators=(',',':'))
for c in chk: print(*c)
print(len(made),len(L))
