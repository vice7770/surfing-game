#!/usr/bin/env python3
"""sooner15.py: when the pump's surfers go down, today beside the new rise, over nine seas: sooner or later by 0.25 s or more (CLAUDE.md's measure for a fall), by ride and by wave. A ride still up at 5.1 s counts as 5.1. `edge`: the same with every ride cut at 4.5 s, so that the end of the watching can't decide."""
import json,statistics as st
from math import comb
T=__import__('os').environ.get('RIDES','.')+'/'; E={}; B={}
for F,X in(('new15',E),('cmp15',B)):
    for z in 'MB':
        for n in range(1,10):
            for l in open(f'{T}{F}/{z}{n}n.jsonl'):
                if '"kind":"end"' in l[:40].replace(' ',''):
                    d=json.loads(l)
                    if d['stand'] is None or d.get('start',0): continue
                    x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; X[(z,n,d['wave'],d['style'])]=min(min(x) if x else 5.1,5.1)
new=lambda k:(*k[:3],k[3]+'+path')
def chance(s,l): n=s+l; return min(1,2*sum(comb(n,i) for i in range(min(s,l)+1))/2**n) if n else 1
def one(K,cap):
    D=[min(E[new(k)],cap)-min(E[k],cap) for k in K]; W={}
    for k,d in zip(K,D): W[k[:3]]=W.get(k[:3],0)+(d<=-.25)-(d>=.25)
    so=sum(v>0 for v in W.values()); la=sum(v<0 for v in W.values()); F=[d for k,d in zip(K,D) if min(E[k],E[new(k)])<cap]
    return f"sooner {sum(d<=-.25 for d in D):3d}, later {sum(d>=.25 for d in D):3d} (waves {so:2d}, {la:2d}, chance {chance(so,la):.3f}), middle {st.median(F):+.2f} s of {len(F)}"
def show(name,rows):
    for size,lab in(('MB','all'),('M','Medium'),('B','Big')):
        K=[k for k in E if k[3] in rows and new(k) in E and k[0] in size]; print(f"{name if size=='MB' else '':38s}{lab:7s}{len(K):4d} | {one(K,5.1)} | cut at 4.5 s: {one(K,4.5)} | down by 4.5 s {sum(E[k]<4.5 for k in K)} -> {sum(E[new(k)]<4.5 for k in K)}, by 4 s {sum(E[k]<4 for k in K)} -> {sum(E[new(k)]<4 for k in K)}")
for c,lab in(('0.2','stick at 0.2 s'),('1','stick at 1.0 s')):
    for a in '236': show(f'R2 from 0.{a} s, {lab}',[f'p{a}{b}-{c}' for b in 'ir'])
    show(f'all six, {lab}',[f'p{a}{b}-{c}' for a in '236' for b in 'ir'])
show('L2 at the stand',['l2-0.2','l2-0.5','l2-1','l2-straight'])
show('p6r-1',['p6r-1'])
