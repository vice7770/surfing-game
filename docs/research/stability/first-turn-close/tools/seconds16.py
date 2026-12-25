#!/usr/bin/env python3
"""seconds16.py: order 16: the stick at once against the stick at 1.0 s, by the wave, at every second from 2 to 5 s after the stand, today and with the new rise; then how long the rides last (the middle, and the wave's own mean, cut at 5 s)."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides
from math import comb
import statistics as st
Q=rides(); chance=lambda a,b:min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
P=[f'p{n}{b}-{{}}' for n in '236' for b in 'ir']; W=sorted({k[:3] for k in Q})
for size in 'MB':
    for build in('today','new rise'):
        s='' if build=='today' else '+path'
        for name,H in(('R2 alone',['r2-{}']),('L2 alone',['l2-{}'+s]),('pump',[h+s for h in P])):
            if name=='R2 alone' and s: continue
            line=f"{'Medium' if size=='M' else 'Big':6s} {build:8s} {name:8s}"
            for x in(2,3,4,4.5,5):
                D=[(sum(Q[(*w,h.format('0.2'))]['up']>=x for h in H),sum(Q[(*w,h.format('1'))]['up']>=x for h in H)) for w in W if w[0]==size]; m=sum(a>b for a,b in D); l=sum(a<b for a,b in D)
                line+=f' | {x:g} s: {sum(a for a,b in D)} and {sum(b for a,b in D)} ({m}/{l}, {chance(m,l):.3f})'
            T=[[min(5,Q[(*w,h.format(k))]['up']) for w in W if w[0]==size for h in H] for k in('0.2','1')]
            print(line+f' | mean time up to 5 s: {st.mean(T[0]):.2f} and {st.mean(T[1]):.2f} s, middle {st.median(T[0]):.2f} and {st.median(T[1]):.2f}')
