#!/usr/bin/env python3
"""trim16.py <line 7's files>: order 16: straight on with L2 (hand a) against the same with the trim held 0.3 of the way forward (hand b): the same surfer at the same time after the stand, both builds; speed through the water, place along the wave's way, nose over the water, and who is up. Only pairs that are both up; white water at either surfer leaves the moment out."""
import json,sys,os,statistics as st
from math import atan,tan,cos,sin,radians,degrees,comb
P={};E={}
for f in sys.argv[1:]:
    sea=os.path.basename(f).split('.')[0]
    for l in open(f):
        if not l.endswith('\n'): continue
        d=json.loads(l)
        if d['kind']=='control': C=d['cols']
        elif d['kind']=='end' and d['stand'] is not None: E[sea,d['wave'],d['style']]=d
        elif d['kind']=='p' and d['style'].replace('+path','') in('a','b'): P.setdefault((sea,d['wave'],d['style']),{})[round(d['p'][0]*20)]=dict(zip(C,d['p']))
att=lambda r:r['pitch']+degrees(atan(tan(radians(r['slopeBeach']))*cos(radians(r['nose']))+tan(radians(r['slopeSide']))*sin(radians(r['nose']))))
def out(d): x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; return min(x) if x else 99
sign=lambda s,l: min(1,2*sum(comb(s+l,i) for i in range(min(s,l)+1))/2**(s+l)) if s+l else 1
K=sorted({k[:2] for k in P})
for size in('M','B','MB'):
    for p in('','+path'):
        line=f"{ {'M':'Medium','B':'Big','MB':'both'}[size]:6s} {'today' if not p else 'new  '}"
        for t in(1,2,3,4,5):
            D=[]
            for k in K:
                if k[0][0] not in size: continue
                a,b=P.get((*k,'a'+p),{}).get(t*20),P.get((*k,'b'+p),{}).get(t*20)
                if not a or not b or out(E[(*k,'a'+p)])<=t or out(E[(*k,'b'+p)])<=t or a['white'] or b['white']: continue
                D.append((b['throughWater']-a['throughWater'],att(b)-att(a),(b['ahead'] or 0)-(a['ahead'] or 0),b['v']-a['v']))
            if len(D)<4: line+=f' | {t} s: {len(D)} pairs'; continue
            m=lambda j:st.median(x[j] for x in D); up=sum(x[0]>.01 for x in D); dn=sum(x[0]<-.01 for x in D)
            line+=f' | {t} s: {len(D)} pairs {m(0):+.2f} m/s ({up} faster, {dn} slower, {sign(up,dn):.3f}), nose {m(1):+.1f}, ahead {m(2):+.2f} m'
        print(line)
