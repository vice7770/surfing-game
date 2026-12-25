#!/usr/bin/env python3
"""lean16.py: order 16, question 2: the first second of the turn: how the run-out splits by where the board's way points (travel under 5, 5 to 20, 20 to 40, over 40 deg), and how the lean comes in."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med
from where16 import one
Q=rides()
for size in 'MB':
    print('\n==','Medium' if size=='M' else 'Big')
    for h,a in(('r2-0.2',.2),('r2-0.5',.5),('r2-1',1),('l2-0.2+path',.2),('l2-1+path',1),('p3i-0.2+path',.2),('p3i-1+path',1)):
        K=[k for k in Q if k[0]==size and k[3]==h]; A=[]
        for k in K:
            R=Q[k]['rows']; x=one(Q[k],a)
            if not x: continue
            first=lambda c:next((r for r in R if r['tS']>=a and c(r)),None)
            t5,t20,t40=(first(lambda r,g=g:r['travel']>=g) for g in(5,20,40)); l10,l20,l30=(first(lambda r,g=g:r['lean']>=g) for g in(10,20,30))
            if not(t5 and t20 and t40): continue
            s=R[round(a/.05)]
            A.append(dict(to5=t5['D']-s['D'],to20=t20['D']-t5['D'],to40=t40['D']-t20['D'],rest=x['dp']-t40['D'],t5=t5['tS']-a,t20=t20['tS']-a,t40=t40['tS']-a,l10=l10 and l10['tS']-a,l20=l20 and l20['tS']-a,l30=l30 and l30['tS']-a,out=min(r['travel'] for r in R if a<=r['tS']<=t5['tS']),dp=x['dp'],d0=x['d0'],before=x['ds']-x['d0'],v5=t5['v'],v20=t20['v'],v40=t40['v'],w40=t40['throughWater']))
        m=lambda n:med([x[n] for x in A if x[n] is not None])
        print(f"{h:14s} {len(A):2d} rides | m made: before the stick {m('before'):.1f}, until 5 deg {m('to5'):.1f}, 5 to 20 {m('to20'):.1f}, 20 to 40 {m('to40'):.1f}, after {m('rest'):.1f}; from {m('d0'):.1f} to {m('dp'):.1f} | s after the stick: way 5, 20, 40 deg {m('t5'):.2f} {m('t20'):.2f} {m('t40'):.2f}; lean 10, 20, 30 deg {m('l10'):.2f} {m('l20'):.2f} {m('l30'):.2f} | first the other way by {m('out'):.0f} deg | m/s over ground at 5, 20, 40 deg {m('v5'):.1f} {m('v20'):.1f} {m('v40'):.1f}")
