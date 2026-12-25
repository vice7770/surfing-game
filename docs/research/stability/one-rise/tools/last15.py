#!/usr/bin/env python3
"""last15.py <file> <wave> <hand> [seconds before the end]: the last moments of a ride, today and new, each up to its own fall."""
import json,sys
f,w,h=sys.argv[1],int(sys.argv[2]),sys.argv[3]; back=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
C=None;E={};P={};Q={}
for l in open(f):
    if not l.endswith('\n'): continue
    d=json.loads(l)
    if d['kind']=='control': C=d['cols']
    elif d.get('wave')!=w: continue
    elif d['kind']=='end': E[d['style']]=d
    elif d['kind'] in 'pq': (P if d['kind']=='p' else Q).setdefault(d['style'],{})[round(d[d['kind']][0],2)]=d[d['kind']]
I={n:i for i,n in enumerate(C)}
for s in(h,h+'+path'):
    e=E[s]; x=[v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None]; o=min(x) if x else 99
    print(s,'down at',round(o,2),e.get('cause'),'white water from',e['white']); print('    t   ahead   bar  margin  load  lean  roll  pitch  feet     v | pose fold stretch body  live legload  path')
    for t in sorted(P[s]):
        if o-back<=t<=o+.01:
            p=P[s][t]; q=Q.get(s,{}).get(t); g=lambda c:float('nan') if p[I[c]] is None else p[I[c]]
            z=lambda i,m=1:float('nan') if q is None or q[i] is None else m*q[i]
            print(f"  {t:5.2f} {o-t:6.2f} {g('reserve'):6.2f} {g('margin'):6.2f} {g('load'):6.2f} {g('lean'):5.1f} {g('roll'):5.1f} {g('pitch'):6.1f} {g('feet'):5.0f} {g('v'):6.2f} | {z(2,100):5.1f} {z(3,100):4.1f} {z(4,100):6.1f} {z(2,100)+z(4,100):6.1f} {z(1):3.0f} {z(7):6.2f} {z(8):6.2f}")
