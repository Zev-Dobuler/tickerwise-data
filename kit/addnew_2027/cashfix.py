import json,sys
R=sys.argv[1]; A=json.load(open('/home/claude/hs/raw/A.txt')); FX=json.load(open('/home/claude/hs/raw/FX.txt')); FY=json.load(open('/home/claude/hs/raw/FY.txt'))
for t in FY:
    p=f'{R}/fin/{t}.json'; F=json.load(open(p)); r=F['Q']['r']
    if r['cash'] and all(v is None for v in r['cash']) and all(v is None for v in r['sti']):
        fd=A[t]['financialData']; c=fd.get('totalCash'); k=1 if fd.get('financialCurrency')=='USD' else FX.get(fd.get('financialCurrency'),[0,None])[1]
        print('cash',t,c,k)
        if c and k: r['cash'][-1]=round(c*k); F['A']['r']['cash'][-1]=F['A']['r']['cash'][-1]; json.dump(F,open(p,'w'),separators=(',',':'),ensure_ascii=False)
