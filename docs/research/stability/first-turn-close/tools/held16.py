#!/usr/bin/env python3
"""held16.py: order 16, question 3: the same surfer, the stick let go at 47 deg (and pushed back past 67) beside the stick held over for 2 s; pairs on the same wave, same ride until the letting go."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket
Q=rides()
for size in 'MB':
    print('\n==','Medium' if size=='M' else 'Big','| let go -> held on; both up')
    for h in('r2-0.2','r2-0.5','r2-1','l2-0.2','l2-0.5','l2-1','p3i-0.2','p3r-0.2','p3i-1'):
        for s in('','+path'):
            if s and h[0]=='r': continue
            P=[(Q[k],Q[(*k[:3],h+'t'+s)]) for k in Q if k[0]==size and k[3]==h+s and (*k[:3],h+'t'+s) in Q]
            if not P: continue
            line=f'{h+s:14s} {len(P):2d}'
            for t in(2.5,3,3.25,3.5):
                B=[(at(a,t),at(b,t)) for a,b in P if at(a,t) and at(b,t)]
                if len(B)<3: line+=f' | {t}: {len(B)}'; continue
                m=lambda i,n: med([x[i][n] for x in B])
                line+=f" | {t} s {len(B):2d}: ahead {m(0,'D'):.1f} {m(1,'D'):.1f}, m/s {m(0,'throughWater'):.1f} {m(1,'throughWater'):.1f}, nose {m(0,'nose'):.0f} {m(1,'nose'):.0f}, lean {m(0,'lean'):.0f} {m(1,'lean'):.0f}"
            line+=f" | up at 3, 3.5, 4 s: {sum(a['up']>3 for a,b in P)} {sum(b['up']>3 for a,b in P)}, {sum(a['up']>3.5 for a,b in P)} {sum(b['up']>3.5 for a,b in P)}, {sum(a['up']>4 for a,b in P)} {sum(b['up']>4 for a,b in P)}"
            line+=f" | in the pocket at 3 s {sum(bool(at(a,3)) and inpocket(at(a,3)) for a,b in P)} {sum(bool(at(b,3)) and inpocket(at(b,3)) for a,b in P)}"
            print(line)
