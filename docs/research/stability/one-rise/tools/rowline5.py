#!/usr/bin/env python3
"""rowline5.py [folder]: line 5 of the first registration, for every row: worse on seas 1 to 6 beyond luck (one-sided, under 0.10), and worse again on seas 7 to 9?"""
import json,sys,os
from math import comb
T=__import__('os').environ.get('RIDES','.')+'/'; F=sys.argv[1] if len(sys.argv)>1 else 'new15'; E={}
for n in range(1,10):
    for z in 'MB':
        for l in open(f'{T}{F}/{z}{n}n.jsonl'):
            if '"kind":"end"' in l:
                d=json.loads(l)
                if d['stand'] is None or d.get('start',0): continue
                x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; E[(n,z,d['wave'],d['style'])]=min(x) if x else 99
def tail(l,n): return sum(comb(n,k) for k in range(l,n+1))/2**n if n else 1.
def part(h,seas):
    P=[(E[k],E[(*k[:3],h+'+path')]) for k in E if k[3]==h and k[0] in seas and (*k[:3],h+'+path') in E]
    s=sum(a<5<=b for a,b in P); l=sum(b<5<=a for a,b in P); return len(P),sum(a<5 for a,b in P),sum(b<5 for a,b in P),s,l,tail(l,s+l)
H=sorted({k[3] for k in E if (*k[:3],k[3]+'+path') in E})
print('row           seas 1-6: of, today -> new, saved/lost, luck | seas 7-9 | all nine')
for h in H:
    a,b,c=part(h,range(1,7)),part(h,range(7,10)),part(h,range(1,10)); f=lambda p:f'{p[0]:3d} {p[1]:3d} -> {p[2]:3d} {p[3]:2d}/{p[4]:2d} {p[5]:.3f}'
    if c[2]>c[1] or a[2]>a[1]: print(f'{h:12s}',f(a),'|',f(b),'|',f(c),'  <<< LINE 5' if a[5]<.10 and b[2]>b[1] else '')
