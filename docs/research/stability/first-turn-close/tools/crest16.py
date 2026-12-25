#!/usr/bin/env python3
"""crest16.py: order 16: the crest's own speed and the length of the front, Medium and Big together, by the wave (early stick, eight hands a wave)."""
import sys,io,contextlib; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
with contextlib.redirect_stdout(io.StringIO()):
    import wavebest16 as W
    from best16 import corr
from near16 import at,med,inpocket
Q,H,E,fast=W.Q,W.H,W.E,W.fast; R=[]
for w in sorted({k[:3] for k in Q}):
    K=[(*w,h) for h in E]; g=Q[(*w,'straight')]; s=g['rows'][0]; h=med([x[2] for t,x in H[w] if t<=.6]); C=[r['c'] for r in g['rows'] if r['tS']<=2]
    R.append(dict(w=w,h=h,c=s['c'],c2=med(C),s5=W.slope_at(g['rows'],5.5),D0=s['D'],near=sum(any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4)) for k in K)/8,fast=sum(map(fast,K))/8,up=sum(Q[k]['up']>=5 for k in K)/8,up25=sum(Q[k]['up']>=2.5 for k in K)/8))
mean=lambda S,x:sum(r[x] for r in S)/len(S) if S else float('nan')
print('the crest over the first 2 s after the stand (middle), m/s: rank with its speed at the stand',round(corr([r['c'] for r in R],[r['c2'] for r in R]),2),'| with the height, Medium',round(corr([r['c2'] for r in R if r['w'][0]=='M'],[r['h'] for r in R if r['w'][0]=='M']),2),'Big',round(corr([r['c2'] for r in R if r['w'][0]=='B'],[r['h'] for r in R if r['w'][0]=='B']),2))
for size in 'MB':
    print('Medium' if size=='M' else 'Big')
    S=sorted([r for r in R if r['w'][0]==size],key=lambda r:r['c2']); n=len(S)
    for i in range(4):
        T=S[i*n//4:(i+1)*n//4]; print(f"  crest {T[0]['c2']:.1f} to {T[-1]['c2']:.1f} m/s, {len(T)} waves, height {med([r['h'] for r in T]):.2f} m, water at 5.5 m falls {med([r['s5'] for r in T if r['s5']]):.0f} deg: near and fast at 3 or 4 s {mean(T,'near'):.2f}, fast when back {mean(T,'fast'):.2f}, up at 2.5 s {mean(T,'up25'):.2f}, at 5 s {mean(T,'up'):.2f}")
    S=sorted([r for r in R if r['w'][0]==size and r['s5']],key=lambda r:r['s5']); n=len(S)
    for i in range(4):
        T=S[i*n//4:(i+1)*n//4]; print(f"  water at 5.5 m ahead falls {T[0]['s5']:.0f} to {T[-1]['s5']:.0f} deg, {len(T)} waves, height {med([r['h'] for r in T]):.2f} m, crest {med([r['c2'] for r in T]):.1f}: near and fast {mean(T,'near'):.2f}, fast when back {mean(T,'fast'):.2f}, up at 2.5 s {mean(T,'up25'):.2f}, at 5 s {mean(T,'up'):.2f}")
