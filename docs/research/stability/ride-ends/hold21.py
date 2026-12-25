"""hold21.py: does the board have the speed for the line the hand holds? The board keeps its place on the wave only while v * cos(travel) is the crest's own speed or more."""
import sys,collections
from class21 import *
from math import acos
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle'); WH=whites(W,R)
for r in X:
    g=R[r['key']]; P=[g['p'][i] for i in sorted(g['p'])]; own=g['own']; t47=r.get('t47')
    if t47 is None: t47=next((p[0] for p in P if p[0]>=r['at'] and p[3]>=47),None)
    r['t47']=t47; r['P']=P
    end=r['T'] if r['T'] is not None else 4.5
    r['kept']=r['secs']=r['need']=r['theta']=r['vv']=r['hold']=r['nn']=None
    if t47 is None: continue
    q=[p for p in P if t47<=p[0]<=min(end-.3,4.5)]
    if len(q)<6: continue
    cs=[(p,own[round(p[0]*20)][1]) for p in q if round(p[0]*20) in own and own[round(p[0]*20)][1]]
    if len(cs)<6: continue
    r['secs']=len(cs)/20; r['kept']=sum(p[1]*cos(radians(p[4]))>=c for p,c in cs)/len(cs)
    r['vv']=med([p[1] for p,c in cs]); r['theta']=med([p[4] for p,c in cs]); r['nn']=med([p[3] for p,c in cs]); c=med([c for p,c in cs]); r['cc']=c
    r['need']=c/cos(radians(min(80,r['theta']))); r['hold']=None if r['vv']<c else degrees(acos(c/r['vv']))
for z in 'BM':
    print('==',z)
    for name,f in [('still up',lambda r:r['T'] is None)]+[(c,(lambda c:lambda r:r['T'] is not None and r['cls']==c)(c)) for c in ORDER]:
        q=[r for r in X if r['size']==z and f(r)]; k=[r for r in q if r['kept'] is not None]
        if not k: print(f'{name:11s} {len(q)} rides, {len(k)} with a finished turn to look at'); continue
        print(f"{name:11s} {len(q)} rides, {len(k)} looked at | from nose 47 on: v {med([r['vv'] for r in k]):.1f}, travel {med([r['theta'] for r in k]):.0f}, nose {med([r['nn'] for r in k]):.0f}, crest {med([r['cc'] for r in k]):.1f} -> needs {med([r['need'] for r in k]):.1f} | its speed holds {med([r['hold'] for r in k]):.0f} deg ({sum(r['hold'] is None for r in k)} slower than the crest) | share of the time it keeps up {med([r['kept'] for r in k]):.2f}")
