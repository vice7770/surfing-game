#!/usr/bin/env python3
"""after16.py: order 16: what happens once the wave is back, whenever that is: of the rides whose own crest is back 4.5 m behind (Medium) or 6 m (Big), how many are still up 0.5, 0.75, 1.0 and 1.5 s later; only rides watched that long (rides are watched 5.1 s). The stick at 0.2 s against 1.0 s, today and with the new rise."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides
from meet16 import meet,BACK
import statistics as st
Q=rides(); P=[f'p{n}{b}-{{}}' for n in '236' for b in 'ir']; W=sorted({k[:3] for k in Q})
for size in 'MB':
    for name,H in(('R2 alone',['r2-{}']),('L2 today',['l2-{}']),('L2 new',['l2-{}+path']),('pump today',P),('pump new',[h+'+path' for h in P])):
        for at in('0.2','1'):
            R=[]; never=0; before=0; n=0
            for w in W:
                if w[0]!=size: continue
                for h in H:
                    q=Q[(*w,h.format(at))]; n+=1; r=meet(q,BACK[size])[1]
                    if r and r['tS']>1.2: R.append((r['tS'],r['throughWater'],q['up']))
                    elif q['up']<5: before+=1
                    else: never+=1
            line=f"{'Medium' if size=='M' else 'Big':6s} {name:10s} {at:>3s} s: {n} rides, wave back on {len(R)} (at {st.median(x[0] for x in R):.2f} s, {st.median(x[1] for x in R):.1f} m/s), down before {before}, not back by 4.5 s and up at 5 s {never}"
            for x in(.5,.75,1,1.5):
                S=[r for r in R if r[0]+x<=5]; line+=f' | +{x:g} s: {sum(r[2]>=r[0]+x for r in S)} of {len(S)}'
            print(line)
