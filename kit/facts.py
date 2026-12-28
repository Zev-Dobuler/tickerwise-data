"""Fact sheet per company for writing story/<T>.json and risk notes: python3 kit/facts.py <repo> <SEC extract folder> T1 T2 …  (our numbers + our news + SEC extract)"""
import json,sys,glob,os,re
R,SRC=sys.argv[1:3];T=sys.argv[3:];bb=json.load(open(R+'/bb.json'))['T'];wh=json.load(open(R+'/wh.json'))['T'];S={}
for f in sorted(glob.glob(SRC+'/*'),key=os.path.getmtime):
    try:A=json.load(open(f))
    except Exception:continue
    if isinstance(A,list):
        for p in A:
            s=p.get('text','') if isinstance(p,dict) else ''
            if 'Source element: <main>' in s and '@@T ' in s:
                for l in s.split('\n---\n',1)[-1].split('\n\nTab Context')[0].split('@@T ')[1:]: S[l.split()[0]]=l
B=lambda v:'-' if v is None else f'{v/1e9:.1f}B'
for t in T:
    d=json.load(open(f'{R}/fin/{t}.json'));r=d['Q']['r'];n=len(d['Q']['end'])
    def ttm(k,o=0):
        v=[r[k][n-1-o-j] if n-1-o-j>=0 else None for j in range(4)]; return None if any(x is None for x in v) else sum(v)
    g=lambda k:(lambda a,b:'' if a is None or not b or b<0 else f' ({(a/b-1)*100:+.0f}%)')(ttm(k),ttm(k,4))
    q=lambda k:r[k][-1]; yq=q('rev') and n>4 and r['rev'][-5]
    print(f"=== {t} {d['name']} | TTM to {d['Q']['end'][-1]}: rev {B(ttm('rev'))}{g('rev')} op {B(ttm('op'))} pre {B(ttm('pre'))} ni {B(ttm('ni'))}{g('ni')} fcf {B((ttm('ocf') or 0)-(ttm('capex') or 0)) if ttm('ocf') is not None else '-'} capex {B(ttm('capex'))} buyback {B(ttm('buy'))} div {B(ttm('div'))} | last q rev {B(q('rev'))}"+(f" ({(q('rev')/yq-1)*100:+.0f}%)" if yq else '')+f" ni {B(q('ni'))} | cash {B(q('cash'))} sti {B(q('sti'))} debt {B((q('ltd') or 0)+(q('std') or 0))}")
    print('BULL',' | '.join(': '.join(x) for x in bb.get(t,{}).get('b',[])));print('BEAR',' | '.join(': '.join(x) for x in bb.get(t,{}).get('r',[])))
    w=wh.get(t,{});print('NEWS',w.get('s'));[print(' ',*e) for e in w.get('e',[])[:6]]
    print(re.sub(r'(EX-99\S* .{0,120}?Exhibit 99\S*)','',re.sub(r'Archives/edgar/data','A',S.get(t,'(no SEC extract)'))));print()
