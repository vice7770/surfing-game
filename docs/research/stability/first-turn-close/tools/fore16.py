#!/usr/bin/env python3
"""fore16.py: order 16: line 7's rides (four seas): the trim held fully forward (hand b) beside straight on (hand a), the same surfers, today's build: where the nose stands over the water, the brake, the speed."""
import json,sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from math import atan,tan,cos,sin,radians,degrees
import statistics as st
P={};S=set()
for sea in('M8','M2','B2','B9'):
    for l in open(f'long/{sea}.jsonl'):
        d=json.loads(l)
        if d['kind']=='control': C=d['cols']
        elif d['kind']=='p' and d['style'] in('a','b'): P.setdefault((sea,d['wave'],d['style']),{})[round(d['p'][0]*20)]=dict(zip(C,d['p']))
att=lambda r:r['pitch']+degrees(atan(tan(radians(r['slopeBeach']))*cos(radians(r['nose']))+tan(radians(r['slopeSide']))*sin(radians(r['nose']))))
K=sorted({k[:2] for k in P})
for lo,hi in((4,5),(5,6),(6,7),(7,8),(8,10)):
    D=[]
    for k in K:
        A,B=P.get((*k,'a'),{}),P.get((*k,'b'),{})
        for i in sorted(set(A)&set(B)):
            a,b=A[i],B[i]
            if i<30 or a['white'] or b['white'] or not(lo<=a['throughWater']<hi) or abs(a['slopeBeach'])>8: continue
            D.append((k,att(a),att(b),a['throughWater'],b['throughWater'],a['up'],b['up'],a.get('share'),b.get('share')))
    if len(D)<10: print(lo,hi,len(D)); continue
    m=lambda j:st.median(x[j] for x in D if x[j] is not None)
    print(f"{lo} to {hi} m/s: {len(D)} moments, {len({x[0] for x in D})} waves | nose over the water {m(1):.1f} -> {m(2):.1f} deg | speed {m(3):.2f} -> {m(4):.2f} | share {m(7)} -> {m(8)}")
