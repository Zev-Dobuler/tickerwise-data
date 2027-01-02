"""python3 /home/claude/hs/check.py T1 T2 … : checks txt/<T>.json"""
import json,sys,re
K='china tariffs ai rates_high rates_low rare comp policy recession funding concentration valuation'.split(); bad=0
for t in sys.argv[1:]:
    e=[]
    try: o=json.load(open(f'/home/claude/hs/txt/{t}.json'))
    except Exception as x: print(t,'NO FILE / BAD JSON',x); bad+=1; continue
    fx=open(f'/home/claude/hs/facts/{t}.md').read()
    L=lambda s:len((s or '').split())
    if o.get('verdict') not in('Buy','Hold','Sell'): e.append('verdict')
    elif not o['summary'].startswith(o['verdict']): e.append('summary must start with the verdict word')
    if not 45<=L(o.get('summary'))<=125: e.append(f"summary {L(o.get('summary'))} words (45-125)")
    if not 50<=L(o.get('news'))<=170: e.append(f"news {L(o.get('news'))} words (50-170)")
    S=o.get('news_sources') or []
    if not 2<=len(S)<=6 or any(set(x)!={'title','url'} or not x['url'].startswith('http') for x in S): e.append('news_sources 2-6 {title,url}')
    if not 25<=L(o.get('upd'))<=120: e.append('upd 25-120 words')
    if not isinstance(o.get('upd_sources'),list): e.append('upd_sources list')
    r=o.get('risks') or {}
    if set(r)!=set(K): e.append('risks keys')
    else:
        for k in K:
            if set(r[k])!={'exp','res','why'} or not(isinstance(r[k]['exp'],int) and 1<=r[k]['exp']<=10 and isinstance(r[k]['res'],int) and 1<=r[k]['res']<=10) or not 3<=L(r[k]['why'])<=30: e.append('risk '+k)
        if o.get('top') not in K: e.append('top')
        elif r[o['top']]['exp']<max(r[k]['exp'] for k in K): e.append('top must be the highest exp')
    if not 15<=L(o.get('risk_summary'))<=70: e.append('risk_summary 15-70 words')
    if not L(o.get('cap_note'))>=8: e.append('cap_note')
    for v in o.get('cap_events',[]):
        if set(v)!={'date','type','amount_usd','shares','price','description','url'} or not re.match(r'\d{4}-\d\d-\d\d$',v['date']) or not '2026-07-01'<=v['date']<='2027-01-02' : e.append('cap_event '+str(v)[:80])
    for k in('bull','bear'):
        B=o.get(k) or []
        if len(B)!=3 or any(len(x)!=2 or L(x[0])>8 or not 6<=L(x[1])<=40 for x in B): e.append(k+': 3 x [headline <=8 words, one sentence 6-40 words]')
    if not 25<=L(o.get('happening'))<=85: e.append('happening 25-85 words')
    for v in o.get('events',[]):
        if len(v)!=4 or not re.match(r'\d{4}-\d\d-\d\d$',v[0]) or L(v[1])>15: e.append('event '+str(v)[:80])
    h=o.get('thesis') or {}
    if set(h)!={'why','risks','sell_if'} or len(h['why'])!=3 or len(h['risks'])!=2 or len(h['sell_if'])!=2: e.append('thesis {why:3,risks:2,sell_if:2}')
    a=o.get('about') or []
    if len(a)!=2 or any(not 6<=L(x)<=26 or '|' in x for x in a): e.append('about: 2 sentences, 6-26 words each, no |')
    s=json.dumps(o,ensure_ascii=False)
    for w in('\u2014','\u2013',' delve','Zev','portfolio holder','your position','you own'): 
        if w in s: e.append('remove "%s"'%w)
    pub=json.dumps([o.get('bull'),o.get('bear'),o.get('happening'),[x[:2] for x in o.get('events',[])],o.get('about'),o.get('risks'),o.get('risk_summary')],ensure_ascii=False)
    for w in('TipRanks','Zacks','Smart Score','Yahoo','MarketBeat','Benzinga','Seeking Alpha','Simply Wall','Trefis','TIKR','Fiscal.ai','StockAnalysis','Motley','GuruFocus'):
        if w.lower() in pub.lower(): e.append(f'"{w}" may not appear in bull/bear/happening/event headlines/about/risks')
    src=(fx+' '+' '.join(x['url'] for x in S)).replace(',','')
    for x in S+o.get('upd_sources',[]):
        if x['url'] not in fx and not x.get('ok'): pass
    ns=set(re.findall(r'\d+\.\d+|\d{3,}',json.dumps([o.get(k) for k in('summary','bull','bear','happening','thesis')]).replace(',','')))
    miss=[n for n in ns if n not in src and n.rstrip('0').rstrip('.') not in src]
    if miss: print(t,'WARN numbers not in the fact sheet (fine only if rounded or from a source you read):',miss)
    print(t,'OK' if not e else 'FIX: '+'; '.join(e)); bad+=bool(e)
print('all fine' if not bad else f'{bad} to fix')
