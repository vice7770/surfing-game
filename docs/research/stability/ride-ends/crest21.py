"""crest21.py <pickle>: how the wave's own crest speed at the stand goes with the turned rides, wave by wave"""
import sys,collections
from base21 import *
from math import comb
f=sys.argv[1]; COLS,R,W=load(f); T5=5.1
def c0(w):
    g=next(R[k] for k in R if k[:3]==w and k[3]=='straight'); return med([g['own'][i][1] for i in g['own'] if .2<=i/20<=1.0]) , g
rows=[]
for w in sorted({k[:3] for k in R}):
    if (*w,'straight') not in R: continue
    c,g=c0(w); I=sorted(g['p']); f0=g['p'][I[0]]
    if f.startswith('next11'):
        from class21 import newgame; hs=[k[3] for k in R if k[:3]==w and stick(k[3]) is not None and newgame(k[3])]; old=[k[3] for k in R if k[:3]==w and stick(k[3]) is not None and '+' not in k[3]]
    else:
        hs=[k[3] for k in R if k[:3]==w and stick(k[3]) is not None and k[3].endswith('+path')]; old=[k[3] for k in R if k[:3]==w and stick(k[3]) is not None and '+' not in k[3]]
    dn=lambda h:(lambda x:x is not None and x<T5)(life(R[(*w,h)]['end']))
    rows.append((w,c,sum(map(dn,hs)),len(hs),sum(map(dn,old)),len(old),life(g['end']),f0[2],g['own'][I[0]][0],f0[C['slopeBeach']],max(g['p'][i][2] for i in I if .1<=i/20<=1.5)))
for z in('B','M','both'):
    q=[r for r in rows if z in(r[0][0],'both')]; print('==',z,len(q),'waves')
    for lo,hi in((0,5.0),(5.0,5.25),(5.25,5.5),(5.5,5.75),(5.75,6.0),(6.0,6.5),(6.5,7),(7,9)):
        s=[r for r in q if lo<r[1]<=hi]
        if s: print(f"  crest {lo} to {hi}: {len(s):2d} waves | new rise down by 5.1 s {sum(r[2] for r in s)} of {sum(r[3] for r in s)} ({100*sum(r[2] for r in s)/max(1,sum(r[3] for r in s)):.0f} %), every hand down on {sum(r[2]==r[3] for r in s)} | today {sum(r[4] for r in s)} of {sum(r[5] for r in s)} | straight down {sum(r[6] is not None and r[6]<T5 for r in s)} | through at the stand {med([r[7] for r in s]):.1f}, own {med([r[8] for r in s]):.1f}, slope {med([r[9] for r in s]):.0f}, most through by 1.5 s {med([r[10] for r in s]):.1f}")
a=[r for r in rows if r[1]<=5.5]; b=[r for r in rows if r[1]>5.5]; x=sum(r[2]==r[3] for r in a); y=sum(r[2]==r[3] for r in b); n=len(rows); K=x+y
p=sum(comb(K,k)*comb(n-K,len(a)-k) for k in range(x,min(K,len(a))+1))/comb(n,len(a))
print(f'every hand down: crest 5.5 or less {x} of {len(a)} waves, faster {y} of {len(b)}; a chance split would do that {p:.6f}')
