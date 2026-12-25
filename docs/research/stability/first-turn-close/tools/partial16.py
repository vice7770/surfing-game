#!/usr/bin/env python3
"""partial16.py: order 16: does the place at the stand still count when the wave's height, its crest's speed and the length of its front are held? Rank regression by the wave, Medium of 1.56 m and more and all Medium; the chance by shuffling the place among the waves."""
import sys,io,contextlib,random; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
with contextlib.redirect_stdout(io.StringIO()):
    import wavebest16 as W
from near16 import at,med,inpocket
Q,H,E,fast=W.Q,W.H,W.E,W.fast; random.seed(16)
def ranks(v):
    n=len(v); s=sorted(range(n),key=lambda i:v[i]); r=[0.]*n; i=0
    while i<n:
        j=i
        while j+1<n and v[s[j+1]]==v[s[i]]: j+=1
        for k in range(i,j+1): r[s[k]]=(i+j)/2
        i=j+1
    m=sum(r)/n; sd=(sum((x-m)**2 for x in r)/n)**.5 or 1; return [(x-m)/sd for x in r]
def solve(X,y):
    k=len(X); A=[[sum(a*b for a,b in zip(X[i],X[j])) for j in range(k)]+[sum(a*b for a,b in zip(X[i],y))] for i in range(k)]
    for i in range(k):
        p=max(range(i,k),key=lambda r:abs(A[r][i])); A[i],A[p]=A[p],A[i]
        for r in range(k):
            if r!=i: f=A[r][i]/A[i][i]; A[r]=[u-f*v for u,v in zip(A[r],A[i])]
    return [A[i][k]/A[i][i] for i in range(k)]
def resid(X,y): b=solve(X,y); return [v-sum(c*x[i] for c,x in zip(b,X)) for i,v in enumerate(y)]
def cor(a,b):
    ma,mb=sum(a)/len(a),sum(b)/len(b); sa=sum((x-ma)**2 for x in a)**.5; sb=sum((x-mb)**2 for x in b)**.5; return sum((x-ma)*(y-mb) for x,y in zip(a,b))/(sa*sb)
for size,least in(('M',1.56),('M',0),('B',0)):
    R=[]
    for w in sorted({k[:3] for k in Q if k[0]==size}):
        K=[(*w,h) for h in E]; g=Q[(*w,'straight')]; s=g['rows'][0]; h=med([x[2] for t,x in H[w] if t<=.6])
        if h<least: continue
        s5=W.slope_at(g['rows'],5.5)
        if s5 is None: continue
        R.append(dict(h=h,D0=s['D'],c=med([r['c'] for r in g['rows'] if r['tS']<=2]),s5=s5,near=sum(any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4)) for k in K)/8,fast=sum(map(fast,K))/8,up=sum(Q[k]['up']>=5 for k in K)/8))
    Z={x:ranks([r[x] for r in R]) for x in('h','D0','c','s5','near','fast','up')}
    print('\n==','Medium' if size=='M' else 'Big',f'waves of {least} m and more' if least else 'all waves',len(R))
    for y in('near','fast','up'):
        b=solve([Z['D0'],Z['h'],Z['c'],Z['s5']],Z[y])
        base=[Z['h'],Z['c'],Z['s5']]; a,d=resid(base,Z['D0']),resid(base,Z[y]); real=cor(a,d); n=0
        for _ in range(4000):
            q=a[:]; random.shuffle(q); n+=abs(cor(q,d))>=abs(real)
        print(f"{ {'near':'near and fast at 3 or 4 s','fast':'fast when the wave is back','up':'up at 5 s'}[y]:28s} weights (ranks): place {b[0]:+.2f}, height {b[1]:+.2f}, crest speed {b[2]:+.2f}, front at 5.5 m {b[3]:+.2f} | place with the other three held {real:+.2f} (chance {n/4000:.3f})")
