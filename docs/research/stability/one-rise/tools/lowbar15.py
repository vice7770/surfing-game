"""lowbar15.py: the regression rule's third part on the nine seas (lowest balance bar 0.10 lower or higher than today, 0.2 to 4.5 s after the stand), for the hands with L2 that the stability report rides or nearly rides; rides that stay up to 4.5 s both times."""
import json,glob,os,re
T=os.environ.get('RIDES','.')+'/'
from math import comb
C=None;P={};L={}
H=('l2-0.5','l2-1','l2-straight','l2a-1','l2b-0.5','l2b-1','l2c-1','rep-left','rep-right')
for f in sorted(glob.glob(T+'new15/*.jsonl')):
    m=re.search(r'/([MB])(\d)',f)
    for l in open(f):
        h=l[:40].replace(' ','')
        if '"kind":"control"' in h: C={n:i for i,n in enumerate(json.loads(l)['cols'])}; continue
        if '"kind":"p"' not in h and '"kind":"end"' not in h: continue
        d=json.loads(l)
        if d.get('start',0) or d['style'].replace('+path','') not in H: continue
        k=(m[1],m[2],d['wave'],d['style'])
        if d['kind']=='p': P.setdefault(k,[]).append((d['p'][0],d['p'][C['reserve']]))
        elif d['stand'] is not None:
            x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; L[k]=min(x) if x else 99
ch=lambda a,b:(lambda n:min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1)(a+b)
def low(k,a,b): v=[r for t,r in P[k] if a<=t<=b and r is not None]; return min(v) if v else None
for size in 'BM':
    print('Big' if size=='B' else 'Medium')
    tot=[0]*4; W={}
    for h in H:
        n=w=b=e=0
        for k in P:
            if k[0]!=size or k[3]!=h: continue
            j=k[:3]+(h+'+path',)
            if j not in P or L.get(k,0)<4.5 or L.get(j,0)<4.5: continue
            x,y=low(k,.2,4.5),low(j,.2,4.5); x2,y2=low(k,1.2,3),low(j,1.2,3)
            n+=1; e+=x>.1; w+=y<x-.1; b+=y>x+.1; tot[2]+=y2<x2-.1; tot[3]+=y2>x2+.1
            W[k[:3]]=W.get(k[:3],0)+(y>x+.1)-(y<x-.1)
        if n: print(f'  {h:12} {n:3} rides up in both, today over 0.10 (so a drop could show) in {e:3} | lower by more than 0.10: {w:3} | higher: {b:3}')
        tot[0]+=w; tot[1]+=b
    print(f'  all: lower {tot[0]}, higher {tot[1]}; waves with more higher {sum(v>0 for v in W.values())}, more lower {sum(v<0 for v in W.values())}, chance {ch(sum(v>0 for v in W.values()),sum(v<0 for v in W.values())):.3f} | from 1.2 to 3 s only: lower {tot[2]}, higher {tot[3]}')
