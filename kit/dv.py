"""divs.json: every dividend of every stock and fund in one small file, for My Portfolio's automatic dividends (app105; Zev, December 29th, 2026).
Usage: python3 kit/dv.py <repo> (run.sh does it every night). Reads div/*.json (stocks) and divf/*.json (funds), written weekly by kit/roll.py.
T[t] = [payments a year, yearly $ per share at today's rate, 'yymmdd:amount[:pay yymmdd],...' newest first, [next ex-date, pay date] or 0]. Amounts are per share after splits. A stock that stopped paying has a yearly rate of 0. Not in T = never paid in the last 10 years."""
import json,glob,os,sys
R=sys.argv[1].rstrip('/')+'/'; T={}; rd=[]; no=[]; y=lambda d:d[2:4]+d[5:7]+d[8:10]
for f in sorted(glob.glob(R+'div/*.json')+glob.glob(R+'divf/*.json')):
    d=json.load(open(f)); t=os.path.basename(f)[:-5]; rd.append(d['read'])
    if not d.get('h'): no.append(t); continue
    T[t]=[d['f'],0 if d.get('stop') else round(d.get('r') or 0,4),','.join(y(z[0])+':'+format(z[1],'.6g')+(':'+y(z[2]) if len(z)>2 and z[2] else '') for z in d['h'] if z[1]),[z for z in d['nx'] if z] if d.get('nx') else 0]
assert len(T)>=400
json.dump({'read':max(rd),'T':T,'no':no},open(R+'divs.json','w'),separators=(',',':'))
print('divs.json',len(T),'pay',len(no),'never paid',os.path.getsize(R+'divs.json')//1024,'KB')
