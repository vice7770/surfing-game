"""across20.py: from one side to the other. The held turns thrown all the way back (order 18, Medium seas): what the lean, the board and the feet do after the stick goes over. + is into the FIRST turn; the other side is minus."""
import sys,json,glob,re,os
from split20 import *
T=os.environ['RIDES']+'/out18/'
R={}; END={}; seas=[]
for f in sorted(glob.glob(T+'M?.jsonl')):
    sea=int(re.search(r'M(\d)',f)[1]); seas.append(sea); done=False
    for l in open(f):
        o=json.loads(l); k=o['kind']
        if k=='done': done=True
        if k=='control': assert o['cols'][25]=='stick' and o['cols'][7]=='lean' and o['cols'][29]=='share' and o['cols'][30]=='asked',o['cols']
        if 'style' not in o or '-throw' not in o['style']: continue
        K=(sea,o['wave'],o['style'])
        if k=='p': R.setdefault(K,{})[round(o['p'][0]*20)]=o['p']
        elif k=='end': END[K]=o
    assert done,f
print('seas',seas,'| thrown rides stored',len(R))
rows=[]
for K,r in sorted(R.items()):
    ts=sorted(r); A=None
    for t in ts:
        if r[t][25] is not None and r[t][25]<-0.5 and t-1 in r and (r[t-1][25] or 0)>-0.5: A=t-1; break
    if A is None: continue
    e=END[K]; fell=None if e['fell'] is None else round(e['fell']-e['stand'],2)
    rows.append((K,A,fell,e['lost'],e['cause']))
print('really thrown',len(rows),'of',len(R))
D=[0,2,4,6,8,10,12,14,16,20,24]
NM=[('stick',25,'%+.0f'),('asked',30,'%+.0f'),('lean',7,'%+.0f'),('roll',5,'%+.0f'),('nose since',3,'%+.0f'),('feet mm',8,'%+.0f'),('load',10,'%.2f'),('reserve',13,'%.2f'),('share',29,'%.2f'),('height',28,'%.2f'),('speed',2,'%.1f'),('still up',None,'%.0f')]
for st_,key in(('all',''),('R2','r2'),('L2','l2'),('pump','p3i')):
    X=[x for x in rows if x[0][2].startswith(key)]
    if not X: continue
    print(f'\n== {st_}: {len(X)} thrown rides; the throw at',' '.join('%.1f'%(x[1]/20) for x in X)[:150],'s after the stand')
    print('%-12s'%'s after'+' '.join('%6.1f'%(d/20) for d in D))
    for n,c,f in NM:
        s='%-12s'%n
        for d in D:
            v=[]
            for K,A,fell,lost,cause in X:
                p=R[K].get(A+d); alive=p is not None and (fell is None or fell>(A+d)/20)
                if n=='still up': v.append(1 if alive else 0); continue
                if alive and p[c] is not None: v.append(p[c]-(R[K][A][3] if c==3 else 0))
            s+=' %6s'%((f%sum(v)) if n=='still up' else (f%med(v)) if v else '-')
        print(s)
up=[];back=[]
for K,A,fell,lost,cause in rows:
    r=R[K]; t0=next((d/20 for d in range(0,60) if A+d in r and r[A+d][7]<=0),None); t1=next((d/20 for d in range(0,60) if A+d in r and r[A+d][7]<=-20),None)
    up.append(t0); back.append(t1)
f=lambda v:(len([x for x in v if x is not None]),round(med([x for x in v if x is not None]),2),round(q([x for x in v if x is not None],.1),2),round(q([x for x in v if x is not None],.9),2))
print('\nupright after (rides, middle, 10th, 90th):',f(up),'| 20 degrees over on the other side after:',f(back))
print('fell how:',{c:sum(1 for x in rows if x[4]==c) for c in {x[4] for x in rows}})
