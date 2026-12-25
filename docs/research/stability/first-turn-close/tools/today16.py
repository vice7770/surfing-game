#!/usr/bin/env python3
"""today16.py: order 16: the stick at once against the stick at 1.0 s in the owner's game as it is today (no new rise), by the wave: R2 alone, L2 alone, the six ways of the pump, and all eight."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,inpocket
from meet16 import meet,BACK
from math import comb
Q=rides(); chance=lambda a,b:min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
near=lambda k:any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4))
def fast(k): r=meet(Q[k],BACK[k[0]])[1]; return bool(r and r['tS']>1.2 and r['throughWater']>=.8*r['c'])
up=lambda x:lambda k:Q[k]['up']>=x
P=[f'p{n}{b}-{{}}' for n in '236' for b in 'ir']; W=sorted({k[:3] for k in Q})
for size in 'MB':
    for name,H in(('R2',['r2-{}']),('L2',['l2-{}']),('pump',P),('all eight',['r2-{}','l2-{}']+P)):
        for lab,f in(('near and fast',near),('fast when back',fast),('up at 3 s',up(3)),('up at 4 s',up(4)),('up at 5 s',up(5))):
            D=[(sum(f((*w,h.format('0.2'))) for h in H),sum(f((*w,h.format('1'))) for h in H)) for w in W if w[0]==size]; m=sum(x>y for x,y in D); l=sum(x<y for x,y in D)
            print(f"{'Medium' if size=='M' else 'Big':6s} {name:9s} {lab:14s} 0.2 s {sum(x for x,y in D):3d}, 1.0 s {sum(y for x,y in D):3d} of {len(D)*len(H)} | more on {m} waves, fewer on {l}, chance {chance(m,l):.3f}")
