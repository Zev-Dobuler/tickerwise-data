"""Report rows (wish, wishx) for stocks that are new on the site, from the raw pulls in /home/claude/hs/raw. python3 newwx.py T1,T2,... -> out/wish.json out/wishx.json (numbers only; texts come from txt/)"""
import json,sys,os,re,datetime as D,bisect,math
H='/home/claude/hs/'; sys.path.insert(0,H)
src=open([p for p in __import__('glob').glob('/root/.claude/skills/synced/*/stock-schwab-chart-list/earnings-scorecard/build_er.py')][0]).read()
src=src.replace("MV_T = _mv_t()","MV_T = {}").split("if __name__ == '__main__':")[0]; ER={}; exec(compile(src,'build_er','exec'),ER); ER['moves']=lambda T,q:None
NB=['BMO','BNS','CM','ING','ITUB','BCS','LYG','DB','NWG','KB','SHG','NMR','BAP','BBD','CIB','BCH','BSBR','WF','BSAC','KSPI']; ER['BANKS'].update(NB)
J=lambda n: json.load(open(H+'raw/%s.txt'%n)) if os.path.exists(H+'raw/%s.txt'%n) else {}
A,P,YV,ERD,ZK,TR,BZ,FX=J('A'),J('P'),J('YV'),J('ER'),J('ZK'),J('TR'),J('BZ'),J('FX'); YT=YV.get('T',{})
b36e=lambda n:('-'+b36e(-n)) if n<0 else ('0123456789abcdefghijklmnopqrstuvwxyz'[n] if n<36 else b36e(n//36)+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36])
_s=open('/home/claude/tickerwise-data/kit/yv.py').read(); _n={}; exec(_s[_s.index('HALF = ('):_s.index('def tidy(')],_n); _n['foreign']({'T':YT}); HALF=_n['HALF']
def _resplit(t,day,k):  # Yahoo did not adjust the old closes for this share change
    d=c=0; o=[]; L=0; B=lambda n: (lambda f:f(f,n))(lambda f,n:('-'+f(f,-n)) if n<0 else ('0123456789abcdefghijklmnopqrstuvwxyz'[n] if n<36 else f(f,n//36)+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]))
    for r in P[t]['c'].split(';'):
        f=r.split(','); d+=int(f[0],36) if f[0] else 1; c+=int(f[1],36); v=c if d>=day else round(c/k); x=[f[0],B(v-L)]; L=v
        if len(f)>2 and f[2]: x.append(f[2] if d>=day else B(round(int(f[2],36)*k)))
        o.append(','.join(x))
    P[t]['c']=';'.join(o)
if 'EMBJ' in P:
    _resplit('EMBJ',20774,4); P['EMBJ']['m']['hi']=20.865 if P['EMBJ']['m']['hi']>30 else P['EMBJ']['m']['hi']
if 'ENLT' in P:  # first New York trading day was February 10th, 2023; older rows are not real prices
    d=c=0; o=[]
    for r in P['ENLT']['c'].split(';'):
        f=r.split(','); d+=int(f[0],36) if f[0] else 1; c+=int(f[1],36)
        if d<19398: continue
        o.append(r if o else ','.join([_resplit.__globals__['b36e'](d),_resplit.__globals__['b36e'](c)]+f[2:]))
    P['ENLT']['c']=';'.join(o)
IND=dict((x[0],x[1]) for x in json.load(open(H+'new274.json')))
TK=sys.argv[1].split(',') if len(sys.argv)>1 else [t for t in IND if t!='MP']
AS='2026-12-31'; RD='2027-01-02'; E0=D.date(1970,1,1); iso=lambda d:(E0+D.timedelta(d)).isoformat(); dn=lambda s:(D.date.fromisoformat(s)-E0).days
b36=lambda s:int(s,36)
def series(t):
    d=c=0; o=[]
    for r in P[t]['c'].split(';'):
        f=r.split(','); d+=b36(f[0]) if f[0] else 1; c+=b36(f[1]); o.append((d,c/100,b36(f[2])*100 if len(f)>2 and f[2] else None))
    return [x for x in o if x[0]<=dn(AS)]
# QQQ and SPY closes from the repo
R='/home/claude/tickerwise-data/'; px=json.load(open(R+'px.json')); qq=json.load(open(R+'qqq.json'))
ns={}; s=open(R+'kit/rets.py').read(); s=s[:s.index('def risk(')]+s[s.index('def risk('):].split('\nif MODE')[0]; sys.argv=['x','none',R]
i=s.index('def risk('); j=s.index('\n\n',i); exec(compile(s[:j],'rets','exec'),ns); rets,risk,closes=ns['returns'],ns['risk'],ns['closes']
SPY=closes(px,'SPY'); print('qqq',type(qq).__name__,(list(qq)[:4] if isinstance(qq,dict) else qq[:2]))
if 'QQQ' in px['T']: QQQ=closes(px,'QQQ')
elif isinstance(qq,dict) and isinstance(qq.get('c'),list) and isinstance(qq['c'][0],list): QQQ={int(a):b for a,b in qq['c']}
else:
    k=[k for k in qq if isinstance(qq[k],list)] if isinstance(qq,dict) else None
    QQQ=dict(zip(qq['d'],qq['c'])) if isinstance(qq,dict) and 'd' in qq and 'c' in qq else {int(a):b for a,b in (qq.items() if isinstance(qq,dict) else qq)}
bq,bs=rets(QQQ),rets(SPY); print('bench',bq,bs)
def rsi(v,n=14):
    if len(v)<n+1: return None
    g=l=0
    for i in range(1,n+1): ch=v[i]-v[i-1]; g+=max(ch,0); l+=max(-ch,0)
    g/=n; l/=n
    for i in range(n+1,len(v)): ch=v[i]-v[i-1]; g=(g*(n-1)+max(ch,0))/n; l=(l*(n-1)+max(-ch,0))/n
    return round(100-100/(1+g/l),2) if l else 100.0
sma=lambda v,n: round(sum(v[-n:])/n,3) if len(v)>=n else None
TOD={'AfterHours':'AMC','PreMarket':'BMO'}
def moves(S,q8,tod):
    ds=[x[0] for x in S]; cl=[x[1] for x in S]; out=[]
    for q in q8:
        d=dn(q['d'][:10]); t=TOD.get(tod.get(q['d'][:10])) or 'BMO' if tod.get(q['d'][:10]) in TOD else None
        t=TOD.get(tod.get(q['d'][:10]))
        if t is None: out.append(None); continue
        i=bisect.bisect_right(ds,d) if t=='AMC' else bisect.bisect_left(ds,d)
        if i<=0 or i>=len(ds) or abs(ds[i]-d)>6: out.append(None); continue
        pre=cl[i-1]; k=i-8; j=bisect.bisect_left(ds,d+30)
        out.append({'d':q['d'][:10],'tm':t,'m7':round((pre/cl[k]-1)*100,2) if k>=0 else None,'m':round((cl[i]/pre-1)*100,2),'m30':round((cl[j]/pre-1)*100,2) if j<len(ds) else None})
    if not any(out): return None
    tm={x['tm'] for x in out if x}; return {'t':tm.pop() if len(tm)==1 else 'MIX','src':'Yahoo daily closes','q':out}
lab=lambda s: 'OUTPERFORM' if s and s>=8 else 'NEUTRAL' if s and s>=4 else 'UNDERPERFORM' if s else None
num=lambda v: v if isinstance(v,(int,float)) else None
WI=[]; WX=[]; log={}; TXT={}; SEC=json.load(open(H+'sec/sec.json'))['T']; NQ=J('NQ'); NQ=NQ.get('T',NQ); QS=J('QS')['T']
CONS={'Strong Buy':'Strong Buy','Moderate Buy':'Moderate Buy','neutral':'Hold','Neutral':'Hold','Hold':'Hold','Moderate Sell':'Moderate Sell','Strong Sell':'Strong Sell'}
for t in TK:
    a=A[t]; S=series(t); cl=[x[1] for x in S]; c={x[0]:x[1] for x in S}; p=cl[-1]; assert S[-1][0]==dn(AS),(t,iso(S[-1][0]))
    y=dict(YT.get(t) or {}); pr=a.get('price',{}); sd=a.get('summaryDetail',{}); ks=a.get('defaultKeyStatistics',{}); fd=a.get('financialData',{}); mh=a.get('majorHoldersBreakdown',{}); tr=TR.get(t); z=ZK.get(t) or {}
    fx=bool(y.get('fx')); r=rets(c); k=risk(c,QQQ); k2=risk(c,SPY); m50,m200=sma(cl,50),sma(cl,200); rs=rsi(cl)
    name=pr.get('longName') or P[t]['m'].get('n') or pr.get('shortName')
    if y: y.update({'k':'yv','ticker':t,'read':AS})
    w1=None
    if y.get('fy_end') and y.get('eps0') is not None and y.get('eps1') is not None and not fx:
        w0=max(0,min(1,(D.date.fromisoformat(y['fy_end'])-D.date.fromisoformat(AS)).days/365)); w1=w0*y['eps0']+(1-w0)*y['eps1']
    fpe=round(p/w1,2) if w1 and w1>0 else None
    an=(tr or {}).get('an') or {}; tgt=an.get('avg'); cons=CONS.get(an.get('consensus'),an.get('consensus')); ed=(ERD.get('T',{}).get(t) or [None])[0]
    if ed and ed<RD: ed=None
    ltg=z.get('ltg') if z.get('ltg') is not None else z.get('n5')
    WI.append({'k':'s','read':RD,'src':'Yahoo Finance daily chart and quote summary: price is the official Thu Dec 31, 2026 close; 52-week range from Yahoo; market cap = price × Yahoo shares; 50/200-day averages, RSI and 1/3/12-month returns from Yahoo daily closes. Analyst target, count and rating from TipRanks (read Jan 2, 2027). Fwd P/E: price ÷ next-12-month adjusted EPS consensus (Yahoo earnings trend). Added Jan 2, 2027 (1,100-stock build).','px_asof':'2026-12-31T16:00:00-05:00','t':t,'n':name,'q':'EQUITY','px':p,'chg':round((p/cl[-2]-1)*100,2),
      'mc':round(p*y['shares']) if y.get('shares') else pr.get('marketCap'),'h52':P[t]['m']['hi'],'l52':P[t]['m']['lo'],'ma50':m50,'ma200':m200,'pe':round(p/y['ttm_eps'],2) if not fx and y.get('ttm_eps') and y['ttm_eps']>0 else None,'fpe':fpe,'peg':round(fpe/ltg,2) if fpe and ltg and ltg>0 else None,
      'ps':round(p*y['shares']/y['ttm_rev'],2) if not fx and y.get('ttm_rev') and y.get('shares') else None,'tgt':tgt,'na':an.get('n'),'rec':cons,'rg':round(fd['revenueGrowth']*100,1) if num(fd.get('revenueGrowth')) is not None else None,'ed':ed,'rsi':rs,'r1m':r['r1m'] and round(r['r1m'],2),'r3m':r['r3m'] and round(r['r3m'],2),'r1y':r['r1y'] and round(r['r1y'],2),'ind':IND[t],'own':0,'add':None,'fpe_n':y.get('eps1_n'),**({'fpe_note':'The estimates are in '+str(y.get('fcur'))+', the share price is in US dollars.'} if fx else {})})
    er=(tr or {}).get('er') or {}; rows=[x for x in er.get('rows') or [] if re.match(r'\d{4}-\d\d-\d\d$',str(x[0]))]; tod={x[0]:x[8] for x in rows}
    if t in NB: rows=[x[:5]+[None,x[6],None]+x[8:] for x in rows]  # banks: sales on another basis
    nx=er.get('next') or {}
    Q=[x for x in rows if x[3] is not None]; ly=next((x[3] for x in Q if nx.get('fiscalYear') and x[1]==nx['fiscalYear']-1 and x[2]==nx.get('fiscalPeriod')),None)
    trd={'rows':[x[:9] for x in rows],'ne':{'d':nx.get('date'),'v':nx.get('eps'),'ly':ly,'se':nx.get('rev'),'fy':nx.get('fiscalYear'),'fp':nx.get('fiscalPeriod')},'px':p,'px_d':AS,'sma50':m50,'sma200':m200}
    zk={q:z.get(q) for q in ['label']+[x+s for s in ('','7','30','60','90') for x in ('cq','nq','cy','ny')]+['rank']}
    bz=BZ.get(t); g=(bz or {}).get('g'); g=g if isinstance(g,list) else []
    if tr is None: T={'k':'t','ticker':t,'asof':AS,'err':'Earnings history not read yet'}
    else:
        try: T=ER['build'](t,trd,zk,{'g':g},AS)
        except Exception as e: T={'k':'t','ticker':t,'asof':AS,'err':'%s: %s'%(type(e).__name__,e)}
    if T.get('err'): log[t]=T['err']; T.update({'px':p,'px_d':AS,'sma50':m50,'sma200':m200,'zk':zk})
    else: T['mv8']=moves(S,T['q8'],tod)
    T['zread']=RD
    if bz is None: T['guid']='N/A'; T['guid_d']=''; T['guid_src']=None
    else: T['guid_src']='Benzinga'
    WX.append(T)
    if y: WX.append(y)
    WX.append({'k':'q','ticker':t,'price':p,'as_of':AS,'src':'Yahoo (official close)'})
    emp=(a.get('assetProfile') or {}).get('fullTimeEmployees'); WX.append({'k':'zx','ticker':t,'ltg':ltg,'zfpe':z.get('fpe'),'zpeg':z.get('peg'),'emp':emp,'emp_src':'Yahoo Finance','read':RD,'zread':RD})
    note='TipRanks technical data (1 Day), Smart Score, analyst forecasts, earnings history and informative insider trades read on Jan 2, 2027 (after the Thu Dec 31, 2026 close)'
    ta={'k':'ta','ticker':t,'smart':None,'smart_d':None,'consensus':None,'buy':None,'hold':None,'sell':None,'n':None,'target':None,'high':None,'read':AS,'er':{},'an':{},'smart_label':None,'gauges':None,'tf':'1 Day','ta_asof':None,'sc_read':AS,'target_prev':None,'read_note':note if tr else 'Not read yet'}
    a2={'consensus':None,'buy':None,'hold':None,'sell':None,'n':None,'avg':None,'high':None,'low':None,'total12':None,'tx':[]}
    if tr:
        a2={**an,'consensus':cons,'read':AS}; a2['tx']=[{**x,'pos':x.get('pos')} for x in (an.get('tx') or [])]
        ta.update({'smart':tr.get('smart'),'smart_d':tr.get('smart_d'),'consensus':cons,'buy':an.get('buy'),'hold':an.get('hold'),'sell':an.get('sell'),'n':an.get('n'),'target':tgt,'high':an.get('high'),'er':{**er,'read':AS},'an':{**a2,'tx':a2['tx'][:6]},'smart_label':lab(tr.get('smart')),'gauges':tr.get('gauges'),'ta_asof':tr.get('ta_asof')})
    WX.append(ta)
    v={q:(None if r[q] is None else round(r[q],2)) for q in r}
    for q in list(v): v[q+'_vs_qqq']=None if r[q] is None or bq[q] is None else round(r[q]-bq[q],1)
    if k: v.update({'beta_qqq':k.get('beta',k.get('beta_qqq')) if isinstance(k,dict) else k[0],'corr_qqq':k.get('corr',k.get('corr_qqq')) if isinstance(k,dict) else k[1],'vol_ann':k.get('vol',k.get('vol_ann')) if isinstance(k,dict) else k[2]})
    else: v.update({'beta_qqq':None,'corr_qqq':None,'vol_ann':None})
    v['b6']=v['beta_qqq']; v['beta_spy']=(k2.get('beta',k2.get('beta_qqq')) if isinstance(k2,dict) else k2[0]) if k2 else None; v['corr_spy']=(k2.get('corr',k2.get('corr_qqq')) if isinstance(k2,dict) else k2[1]) if k2 else None
    v.update({'k':'an','ticker':t,'as_of':AS,'src':'Yahoo daily closes','read':AS,**{q:a2.get(q) for q in('consensus','buy','hold','sell','n','avg','high','low','total12')},'tx':a2.get('tx',[])[:6]}); WX.append(v)
    WX.append({'k':'fp','ticker':t,'source':'Yahoo Finance daily closes','read':AS,'closes':[[iso(x[0]),round(x[1],2)] for x in S[-300:]]})
    for x in S[-61:]:
        if x[2]: WX.append({'k':'dl','ticker':t,'date':iso(x[0]),'close':x[1],'volume':x[2]})
    if tr:
        i=dict(tr.get('ins') or {}); i.pop('locked_unfilled',None); i.pop('trend_net',None); i.pop('score_raw',None)
        WX.append({'k':'ins','ticker':t,'read':AS,'all':i.get('all',0),'tx':i.get('tx',[]),'sum12':i.get('sum12'),'chart':None,'trend':i.get('trend'),'trend_dir':i.get('trend_dir'),'score':i.get('score'),'score_n':i.get('score_n'),'src':'TipRanks insider trading (informative buys and sells only)'})
    WX.append({'k':'fc','ticker':t,'units':'USD millions','rows':[],'as_of':RD,'source':''})
    sec=SEC.get(t); fp='/home/claude/test/fin/%s.json'%t
    if (not sec or sec['stale']) and os.path.exists(fp):
        F=json.load(open(fp)); Qf=F['Q']['r']; en=F['Q']['end']; labq=lambda e:D.date.fromisoformat(e).strftime('%b %y'); m=lambda v:None if v is None else round(v/1e6,1); bank=t in NB; rows2=[]; fc=WX[-1]
        if not F.get('half'):
            for i,e in enumerate(en):
                R_,N_,G_,O_=Qf['rev'][i],Qf['ni'][i],Qf['gp'][i],Qf['op'][i]; C_=None if bank or Qf['ocf'][i] is None or Qf['capex'][i] is None else Qf['ocf'][i]-Qf['capex'][i]
                if R_ is None and N_ is None: continue
                yy=Qf['rev'][i-4] if i>=4 else None
                rows2.append({'p':labq(e),'k':'A','rev':m(R_),'ni':m(N_),'op':None if bank else m(O_),'fcf':m(C_),'gm':None if bank or not R_ or G_ is None else round(100*G_/R_,1),'npm':round(100*N_/R_,1) if R_ and N_ is not None else None,'yoy':round(100*(R_/yy-1),1) if R_ and yy and yy>0 else None})
            if t not in _n['NOEPS']:
                mi=lambda p:D.datetime.strptime(p,'%b %y'); last=mi(rows2[-1]['p']) if rows2 else None; sh=next((x for x in Qf['sh'][::-1] if x),None)
                for q in (NQ.get(t,{}).get('q') or []):
                    p2=D.datetime.strptime(q[0],'%b %Y')
                    if last and p2<=last+D.timedelta(20): continue
                    rows2.append({'p':p2.strftime('%b %y'),'k':'E','rev':None,'ni':round(q[1]*sh/1e6,1) if sh else None,'eps':q[1],'n':q[4] if len(q)>4 else None,'op':None,'fcf':None,'gm':None,'npm':None,'yoy':None})
            fc.update({'rows':rows2[:14],'source':'Company reports collected by Yahoo Finance and StockAnalysis, turned into US dollars, so growth also moves with the exchange rate' if F.get('cur') not in (None,'USD') else 'Company reports collected by Yahoo Finance','est_src':'Zacks consensus EPS via Nasdaq.com (net income = EPS x latest US-listed share count)'})
        else: fc.update({'source':'Company reports collected by Yahoo Finance and StockAnalysis. This company reports its full results twice a year, so there are no quarters to show.','est_src':'Zacks consensus EPS via Nasdaq.com (net income = EPS x latest US-listed share count)'})
        q4=Qf if not F.get('half') else F['A']['r']; n=4 if not F.get('half') else 1; S_=lambda k:None if len(q4[k])<n or any(v is None for v in q4[k][-n:]) else sum(q4[k][-n:])
        r4,n4,o4,g4=S_('rev'),S_('ni'),S_('op'),S_('gp'); c4=None if S_('ocf') is None or S_('capex') is None else S_('ocf')-S_('capex'); q=lambda v:None if v is None or not r4 else round(100*v/r4,1)
        WX.append({'k':'fs','ticker':t,'op':None if bank else q(o4),'net':q(n4),'fcf':None if bank else q(c4),'gross':None if bank else q(g4),'read':RD,'src':'Company reports collected by Yahoo Finance, '+('last 4 quarters' if n==4 else 'fiscal year ended '+F['A']['end'][-1])})
    tf=H+'txt/%s.json'%t
    if os.path.exists(tf):
        o=json.load(open(tf)); TXT[t]=o
        WX.append({'k':'sr','ticker':t,'as_of':RD,'summary':o['risk_summary'],'top':o['top'],'risks':o['risks'],'sources':o['news_sources'][:4]})
        WX.append({'k':'cap','ticker':t,'as_of':RD,'shares_yoy_pct':(QS.get(t) or {}).get('sh1'),'shares_qoq_pct':None,'note':o['cap_note'],'events':sorted(o['cap_events'],key=lambda v:v['date'],reverse=True)})
    mq={x['d']:x['m'] for x in ((T.get('mv8') or {}).get('q') or []) if x}
    hist=[{'quarter':'Q%s %s'%(x[2],x[1]),'date':x[0],'eps_est':x[4],'eps_act':x[3],'rev_est_usd':x[7],'rev_act_usd':x[5],'move_1d_pct':mq.get(x[0])} for x in Q[-4:]][::-1]
    X={'k':'x','ticker':t,'as_of':AS,'earnings':{'applicable':True,'next_date':ed,'time':TOD.get(nx.get('timeOfDay')),'implied_move_pct':None,'history':hist,'note':'Wish List stock: TipRanks earnings history; next-day move from Yahoo daily closes.'}}
    pc=lambda q:None if num(q) is None else round(q*100,2); dd=lambda s:None if not s else iso(s//86400)
    X['short']={'short_pct_float':pc(ks.get('shortPercentOfFloat')),'short_ratio_days':ks.get('shortRatio'),'shares_short':ks.get('sharesShort'),'shares_short_prior':ks.get('sharesShortPriorMonth'),'as_of':dd(ks.get('dateShortInterest')),'source':'Yahoo Finance key statistics'}
    X['institutions']={'applicable':True,'pct_held':pc(mh.get('institutionsPercentHeld')),'last_q_inflow_usd':None,'last_q_outflow_usd':None,'top_changes':[{'holder':q['organization'],'date':dd(q.get('reportDate')),'change_shares':None,'change_pct':pc(q.get('pctChange'))} for q in a.get('institutionOwnership') or []],'note':'Yahoo Finance holders: institutions hold %s%% (%s institutions), insiders %s%%. Top holders\' change in their last 13F report shown (Yahoo).'%(pc(mh.get('institutionsPercentHeld')),mh.get('institutionsCount'),pc(mh.get('insidersPercentHeld')))}
    fcur=fd.get('financialCurrency') or 'USD'; rate=1 if fcur=='USD' else (FX.get(fcur) or [0,None])[1]; u=lambda q:None if num(q) is None or rate is None else round(q*rate)
    cash,debt,fcf=u(fd.get('totalCash')),u(fd.get('totalDebt')),u(fd.get('freeCashflow')); bank=t in NB or 'Bank' in IND[t]; burn=-fcf/4 if fcf is not None and fcf<0 and not bank else None
    X['runway']={'applicable':not bank,'profitable':None if bank else (fcf is not None and fcf>0),'quarter':None,'cash_usd':cash,'quarterly_burn_usd':burn,'runway_months':round(cash/burn*3,1) if burn and cash else None,'total_debt_usd':debt,'next_debt_maturity':None,'note':('Yahoo Finance: total cash, total debt, trailing operating and free cash flow'+('' if fcf is None or bank else ' (FCF $%.2fB over 12 months)'%(fcf/1e9))+'. Burn = negative free cash flow ÷ 4.')+('' if fcur=='USD' else ' Turned from %s into US dollars.'%fcur),'sources':[{'title':'Yahoo Finance: %s financial data'%t,'url':'https://finance.yahoo.com/quote/%s/key-statistics'%t}]}
    if t in TXT: X['thesis']={**TXT[t]['thesis'],'wish':1,'basis':"Claude's draft from the data on this page (TipRanks, Zacks, Yahoo, company reports), Jan 2, 2027"}
    if t in HALF: X['half']=1
    WX.append(X)
os.makedirs(H+'out',exist_ok=True); json.dump(WI,open(H+'out/wish.json','w'),ensure_ascii=False); json.dump(WX,open(H+'out/wishx.json','w'),ensure_ascii=False)
print(len(WI),len(WX),'problems',log)
