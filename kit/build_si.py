import json,sys
sys.path.insert(0,'/home/claude/tw2/build'); from si_meta import META
raw=open('/home/claude/tw2/data/si13f.txt').read().strip().split('\n')
# corporate actions: tickers ending -OLD were merged/renamed, not sold; drop them and the matching "Buy" of the new shares
L=[];cur_m=None;olds={}
for l in raw:
    p=l.split('|')
    if p[0]=='#': cur_m=p[1]
    if p[0]=='A' and p[2].endswith('-OLD'): olds.setdefault((cur_m,p[1]),set()).add(p[4]); continue
    L.append(l)
L2=[];cur_m=None;corp=set()
for l in L:
    p=l.split('|')
    if p[0]=='#': cur_m=p[1]
    if p[0]=='A' and p[3]=='Buy' and p[4] in olds.get((cur_m,p[1]),set()): corp.add((cur_m,p[2])); continue
    L2.append(l)
L=[]
cur_m=None
for l in L2:
    p=l.split('|')
    if p[0]=='#': cur_m=p[1]
    if p[0]=='H' and (cur_m,p[1]) in corp: p[4]=''; l='|'.join(p)
    L.append(l.replace('-OLD|','|'))
print('corporate actions removed:',sorted(corp),{k:v for k,v in olds.items()}); INV=[]; cur=None
f=lambda x: float(x) if x not in ('',None) else None
for l in L:
    p=l.split('|')
    if p[0]=='#':
        code=p[1]; m=META[code]; cur={'id':code.lower(),'name':m[0],'firm':m[1],'style':m[2],'bio':m[3],'q':p[-4],'date':p[-3],'n':int(p[-2]),'val':int(p[-1]),'H':[],'A':{}}; INV.append(cur)
    elif p[0]=='H': cur['H'].append([p[1],p[2].strip(),f(p[3]),p[4],int(p[5] or 0),f(p[6]),f(p[7])])
    elif p[0]=='A': cur['A'].setdefault(p[1],[]).append([p[2],p[3],int(p[4] or 0),f(p[5])])
asof='Nov 21, 2026'
js=open('/home/claude/tw2/build/app12_src.js').read().replace('__DATA__',json.dumps({'asof':asof,'inv':INV},separators=(',',':')))
open('/home/claude/tw2/prev/app12.js','w').write(js); print(len(js), len(INV))
