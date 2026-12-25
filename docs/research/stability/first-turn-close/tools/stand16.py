#!/usr/bin/env python3
"""stand16.py: order 16: what a metre at the stand is worth, by the wave (early stick, eight hands), and which way a later stand would move it: the surfer's speed over the ground less the crest's, from the first rows after the stand (the board running straight)."""
import sys,io,contextlib,random; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
with contextlib.redirect_stdout(io.StringIO()):
    import wavebest16 as W
from near16 import at,med,inpocket
Q,H,E,fast=W.Q,W.H,W.E,W.fast
for size in 'MB':
    R=[]
    for w in sorted({k[:3] for k in Q if k[0]==size}):
        g=Q[(*w,'straight')]['rows']; s=g[0]; K=[(*w,h) for h in E]
        R.append(dict(D0=s['D'],lead=s['v']-s['c'],D2=(at(Q[(*w,'straight')],.2) or s)['D'],h=med([x[2] for t,x in H[w] if t<=.6]),fast=sum(map(fast,K))/8,near=sum(any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4)) for k in K)/8,up=sum(Q[k]['up']>=5 for k in K)/8))
    q=lambda x:sorted(r[x] for r in R); n=len(R)
    print('Medium' if size=='M' else 'Big',n,'waves | ahead at the stand: quarter, middle, three quarters',*(f"{q('D0')[i]:.1f}" for i in(n//4,n//2,3*n//4)),'m | faster than the crest at the stand by',*(f"{q('lead')[i]:+.1f}" for i in(n//4,n//2,3*n//4)),'m/s | first 0.2 s moves',f"{med([r['D2']-r['D0'] for r in R]):+.2f} m")
    for lo,hi in((0,2.5),(2.5,3.2),(3.2,3.8),(3.8,9)):
        S=[r for r in R if lo<=r['D0']<hi]
        if S: print(f"   stands {lo} to {hi} m ahead: {len(S):2d} waves, height {med([r['h'] for r in S]):.2f} | fast when it is back {sum(r['fast'] for r in S)/len(S):.2f}, near and fast {sum(r['near'] for r in S)/len(S):.2f}, up at 5 s {sum(r['up'] for r in S)/len(S):.2f}")
