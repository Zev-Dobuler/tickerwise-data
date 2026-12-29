"""ipo.json for Markets > Calendar > New Companies (Zev, December 29th, 2026). Usage: python3 kit/ipo.py <repo>. Pull first: header of kit/ipo.js.
ipo.json = {read, U: coming up, P: went public, F: waiting in line}. U/F row: [ticker, name, sentence, exchange, price or range or '', date, $ raised or null]. P row adds [first close, last close, lock-up end or '', shares outstanding or null]."""
import json,os,re,sys,datetime
R=sys.argv[1].rstrip('/')+'/'; D='/home/claude/tw2/data/'; K=os.path.dirname(os.path.abspath(__file__))+'/'
raw=open(D+'ipo_raw.txt').read(); px=json.load(open(D+'ipo_px.json')) if os.path.exists(D+'ipo_px.json') else {}
W=json.load(open(K+'ipo_words.json')); iso=lambda s:datetime.datetime.strptime(s,'%m/%d/%Y').date().isoformat() if s else ''
o={'read':datetime.date.fromtimestamp(os.path.getmtime(D+'ipo_raw.txt')).isoformat(),'U':[],'P':[],'F':[]}; miss=[]; nopx=[]
for l in raw[raw.index('IPO{')+4:].split('|'):
    a=l.strip().split('~')
    if len(a)<9: continue
    k,s,n,ex,p,d,amt,lock,so=a[:9]; ds=a[9] if len(a)>9 else ''
    if s in W['skip'] or re.search(r'special purpose acquisition|blank check',ds,re.I): continue
    if s not in W['W']: miss.append(s+' '+n+' · '+ds[:160]); continue
    amt=float(amt or 0); p=p.replace('-',' to $') if p else ''
    r=[s,*W['W'][s],{'NASDAQ':'Nasdaq'}.get(ex,ex),p,iso(d),round(amt) if amt and p else None] # without a price the amount is only a placeholder in the filing
    if k=='P':
        if s not in px: nopx.append(s); continue
        r+=[px[s][1],px[s][0],iso(lock),int(float(so)) if so else None]
    o[k].append(r)
assert len(o['P'])+len(o['F'])>=5
o['U'].sort(key=lambda r:r[5]); o['P'].sort(key=lambda r:r[5],reverse=True); o['F'].sort(key=lambda r:(not r[4],-datetime.date.fromisoformat(r[5]).toordinal()))
json.dump(o,open(R+'ipo.json','w'),separators=(',',':'),ensure_ascii=False)
print('ipo.json',{k:len(o[k]) for k in 'UPF'}); miss and print('WRITE WORDS for (kit/ipo_words.json):',*miss,sep='\n  '); nopx and print('no price:',nopx)
