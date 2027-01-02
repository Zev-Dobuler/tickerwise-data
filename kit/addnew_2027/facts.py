import json,sys,datetime as D,os
H='/home/claude/hs/'; J=lambda n: json.load(open(H+'raw/%s.txt'%n)) if os.path.exists(H+'raw/%s.txt'%n) else {}
A,TR,ZK,NW,AR,QS,YV=J('A'),J('TR'),J('ZK'),J('NW'),J('AR'),J('QS')['T'],J('YV')['T']
SEC=json.load(open(H+'sec/sec.json'))['T']; SH={}
for h in json.load(open(H+'raw/SHN.txt')): SH.setdefault(h[0],[]).append(h)
W={x['t']:x for x in json.load(open(H+'out/wish.json'))}; WX={}
for r in json.load(open(H+'out/wishx.json')): WX.setdefault(r['ticker'],{})[r['k']]=r
IND=dict((x[0],x[1]) for x in json.load(open(H+'new274.json')))
iso=lambda s:D.datetime.fromtimestamp(s,D.UTC).strftime('%Y-%m-%d')
pc=lambda v:None if v is None else round(v*100,1)
def one(t):
    a=A[t];w=W[t];x=WX[t];p=a.get('assetProfile') or {};fd=a.get('financialData') or {};sd=a.get('summaryDetail') or {};ks=a.get('defaultKeyStatistics') or {};o=[]
    o.append(f"# {t} | {w['n']} | industry: {IND[t]} | HQ {p.get('city')}, {p.get('country')} | CEO {p.get('ceo')} | employees {p.get('fullTimeEmployees')}")
    o.append('BUSINESS: '+(p.get('longBusinessSummary') or '-')[:1100])
    f=lambda v:None if v is None else round(v,2)
    px=w['px'];v50=w['ma50'];v200=w['ma200']
    o.append(f"PRICE (official close Dec 31, 2026): ${px} ({w['chg']}% that day) | 52-week low ${f(w['l52'])} high ${f(w['h52'])} ({round((px/w['h52']-1)*100,1)}% from high) | 50-day avg ${f(v50)} | 200-day avg ${f(v200)} | RSI {w['rsi']} | 1-month {w['r1m']}% | 3-month {w['r3m']}% | 1-year {w['r1y']}%")
    o.append(f"VALUE: market value ${round((w['mc'] or 0)/1e9,2)}B | P/E {w['pe']} | expected P/E {w['fpe']} | P/S {w['ps']} | PEG {w['peg']} | dividend yield {pc(sd.get('dividendYield'))}% | beta {sd.get('beta')}"+(' | (P/E is blank because the company reports in '+str((YV.get(t) or {}).get('fcur'))+')' if (YV.get(t) or {}).get('fx') else ''))
    T=x['t']; ta=x['ta']; z=ZK.get(t) or {}
    o.append(f"SCORES: Earnings Signal {T.get('score')} ({T.get('label')}) | Smart Score {ta.get('smart')} | Zacks Rank {z.get('rank')} (1 Strong Buy .. 5 Strong Sell) | analysts: {w['rec']} ({ta.get('buy')} buy, {ta.get('hold')} hold, {ta.get('sell')} sell), average target ${f(w['tgt'])}"+(f" = {round((w['tgt']/px-1)*100,1)}% vs price" if w['tgt'] else '')+('' if ta.get('smart') is not None or ta.get('n') else f" [not read yet: say nothing about Smart Score. Yahoo: target ${fd.get('targetMeanPrice')}, {fd.get('numberOfAnalystOpinions')} analysts, rating {fd.get('recommendationKey')}]"))
    o.append(f"NEXT EARNINGS: {w['ed']}")
    er=x['x']['earnings']['history']; o.append('LAST REPORTS: '+('; '.join(f"{h['quarter']} on {h['date']}: EPS {h['eps_act']} vs forecast {h['eps_est']}"+(f", stock {h['move_1d_pct']:+}% next day" if h['move_1d_pct'] is not None else '') for h in er) or 'not read'))
    o.append(f"LAST 12 MONTHS ({fd.get('financialCurrency')}): sales {fd.get('totalRevenue')}, sales growth latest quarter vs a year ago {pc(fd.get('revenueGrowth'))}%, gross margin {pc(fd.get('grossMargins'))}%, operating margin {pc(fd.get('operatingMargins'))}%, net margin {pc(fd.get('profitMargins'))}%, free cash flow {fd.get('freeCashflow')}, cash {fd.get('totalCash')}, debt {fd.get('totalDebt')}, return on equity {pc(fd.get('returnOnEquity'))}%, short interest {pc(ks.get('shortPercentOfFloat'))}% of float")
    s=SEC.get(t)
    if s and not s['stale']: o.append('QUARTERS (USD millions, company filings): '+'; '.join(f"{q['p']}: sales {q['rev']}, profit {q['ni']}, FCF {q['fcf']}, sales y/y {q['yoy']}%" for q in s['q'][-5:]))
    else:
        try:
            F=json.load(open(f'/home/claude/test/fin/{t}.json')); q=F['Q']
            if F.get('half'): o.append('Reports full results only twice a year. Years (USD): '+'; '.join(f"{e}: sales {round((F['A']['r']['rev'][i] or 0)/1e6)}M, profit {round((F['A']['r']['ni'][i] or 0)/1e6)}M" for i,e in enumerate(F['A']['end'])))
            else: o.append('QUARTERS (turned into USD millions): '+'; '.join(f"{e}: sales {round((q['r']['rev'][i] or 0)/1e6)}, profit {round((q['r']['ni'][i] or 0)/1e6)}" for i,e in enumerate(q['end'])))
        except Exception: pass
    o.append(f"SHARE COUNT change in a year: {(QS.get(t) or {}).get('sh1')}%")
    for h in SH.get(t,[])[:5]: o.append(f"SEC FILING {h[1]} {h[2]} items {h[3]} {h[4]} :: {(h[7] or '')[:900]}")
    o.append('ARTICLES (date | publisher | title | url | text):')
    for n in AR.get(t,[]):
        if n[4].startswith(('ERR','NOBODY')): continue
        o.append(f"* {iso(n[2])} | {n[1]} | {n[0]} | https://finance.yahoo.com/{n[3]} | {n[4][:1900].replace(chr(182),' ')}")
    u={n[3] for n in AR.get(t,[])}; o.append('OTHER HEADLINES (no text read; a headline alone is a weak source):')
    for n in [n for n in NW.get(t,[]) if n[2] not in u][:14]: o.append(f"- {iso(n[3])} | {n[1]} | {n[0]} | "+('' if n[2].startswith('http') else 'https://finance.yahoo.com/')+n[2])
    open(H+'facts/%s.md'%t,'w').write('\n'.join(o)); return len('\n'.join(o))
if __name__=='__main__':
    T=sys.argv[1].split(','); n=[one(t) for t in T]; print(len(n),sum(n)//len(n))
