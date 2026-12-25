"""less21.py: the hand that holds 30 degrees beside the one that holds 55, same waves, stick at 1.0 s, R2 from 0.2 s (24 December, the older push, gentle rise). Watched for 6 s."""
from base21 import *
from math import acos,comb
COLS,R,W=load('out.pickle')
C2={c:i for i,c in enumerate(COLS)}
def sign(a,b):
    n=a+b; k=min(a,b); return 1.0 if n==0 else min(1,2*sum(comb(n,i) for i in range(k+1))/2**n)
hands=['straight','tallstraight','less','along','late','tall','none-0.2','none-0.5']
for z in 'BM':
    wv=sorted({k[:3] for k in R if k[0]==z}); print('==',z,len(wv),'waves')
    for h in hands:
        g=[(w,R[(*w,h)]) for w in wv if (*w,h) in R]; T=[(w,life(r['end'])) for w,r in g]
        def n(t): return sum(x is not None and x<t for w,x in T)
        far=[]; vv=[]; tt=[]; kk=[]; al=[]
        for w,r in g:
            P=[r['p'][i] for i in sorted(r['p'])]; q=[p for p in P if 2.0<=p[0]<=4.5]
            if len(q)>10:
                vv.append(med([p[1] for p in q])); tt.append(med([p[4] for p in q]))
                cs=[(p,r['own'][round(p[0]*20)][1]) for p in q if round(p[0]*20) in r['own'] and r['own'][round(p[0]*20)][1]]
                if cs: kk.append(sum(p[1]*cos(radians(p[4]))>=c for p,c in cs)/len(cs))
            al.append(max((abs(r['XZ'][i][0]) for i in r['XZ']),default=0))
        print(f"{h:13s} {len(g)} | down by 3 s {n(3)}, 4 s {n(4)}, 5 s {n(5)}, 6 s {n(6)} | 2.0 to 4.5 s: v {med(vv):.1f}, travel {med(tt):.0f}, keeps up {st.mean(kk) if kk else float('nan'):.2f} of the time | furthest along the wave {med(al):.0f} m | ends: "+', '.join(f"{k} {v}" for k,v in sorted({('lost' if r['end']['lost'] is not None and life(r['end'])==r['end']['lost'] else r['end']['cause']):sum(1 for w2,r2 in g if life(r2['end']) is not None and ('lost' if r2['end']['lost'] is not None and life(r2['end'])==r2['end']['lost'] else r2['end']['cause'])==('lost' if r['end']['lost'] is not None and life(r['end'])==r['end']['lost'] else r['end']['cause'])) for w,r in g if life(r['end']) is not None}.items(),key=str)))
    for t in(4,5,6):
        a=b=0
        for w in wv:
            if (*w,'less') in R and (*w,'along') in R:
                x=life(R[(*w,'less')]['end']); y=life(R[(*w,'along')]['end']); dx=x is not None and x<t; dy=y is not None and y<t; a+=dx and not dy; b+=dy and not dx
        print(f'   less against along, down by {t} s: only less {a}, only along {b}, p {sign(a,b):.3f}')
