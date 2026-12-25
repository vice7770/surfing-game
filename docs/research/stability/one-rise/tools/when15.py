#!/usr/bin/env python3
"""when15.py: the pump by when R2 comes (0.2, 0.3, 0.6 s after the stand; at once and over 0.2 s together), on all nine seas: down by 5 s, finished turns, red bar, today beside the new rise; Medium and Big apart; waves with fewer and more, chance by wave."""
import json
from math import comb
T=__import__('os').environ.get('RIDES','.')+'/'; E={}; P={}; C=None
for z in 'MB':
    for n in range(1,10):
        for l in open(f'{T}new15/{z}{n}n.jsonl'):
            h=l[:40].replace(' ','')
            if '"kind":"control"' in h: C=json.loads(l).get('cols',C)
            elif '"kind":"end"' in h:
                d=json.loads(l)
                if d['stand'] is None or d.get('start',0): continue
                x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; E[(z,n,d['wave'],d['style'])]=min(x) if x else 99
            elif '"kind":"p"' in h:
                d=json.loads(l)
                if d.get('start',0) or not d['style'].startswith('p'): continue
                P.setdefault((z,n,d['wave'],d['style']),[]).append(d['p'])
I={c:i for i,c in enumerate(C)}; N=I['nose']; R=I['reserve']
def turn(k):
    stick=float(k[3].replace('+path','').split('-')[1].rstrip('t')); v=[(p[0],p[N]) for p in P.get(k,[]) if p[0]>=stick-.03 and p[N] is not None]
    for t,n in v:
        if n-v[0][1]>=45: return E[k]>t+.5
    return False
def red(k,a,b): return E[k]<b and E[k]>=a or any(a<=p[0]<=b and p[R] is not None and p[R]<.3 for p in P.get(k,[]))
def chance(s,l): n=s+l; return min(1,2*sum(comb(n,i) for i in range(min(s,l)+1))/2**n) if n else 1
new=lambda k:(*k[:3],k[3]+'+path')
def show(name,rows,size=''):
    K=[k for k in E if k[3] in rows and new(k) in E and k[0] in (size or 'MB')]
    s=sum(E[k]<5<=E[new(k)] for k in K); l=sum(E[new(k)]<5<=E[k] for k in K); W={}
    for k in K: W[k[:3]]=W.get(k[:3],0)+(E[new(k)]<5)-(E[k]<5)
    f=sum(v<0 for v in W.values()); m=sum(v>0 for v in W.values())
    print(f"{name:44s}{dict(M='Medium',B='Big').get(size,'all'):7s} of {len(K):3d} | by 1.2 s {sum(E[k]<1.2 for k in K):3d} -> {sum(E[new(k)]<1.2 for k in K):3d} | by 2.5 s {sum(E[k]<2.5 for k in K):3d} -> {sum(E[new(k)]<2.5 for k in K):3d} | by 5 s {sum(E[k]<5 for k in K):3d} -> {sum(E[new(k)]<5 for k in K):3d} (saved {s}, lost {l}; waves {f} fewer, {m} more, {chance(f,m):.2f}) | turns {sum(turn(k) for k in K):3d} -> {sum(turn(new(k)) for k in K):3d} | red 0.2-1.2 s {sum(red(k,.2,1.2) for k in K):3d} -> {sum(red(new(k),.2,1.2) for k in K):3d}")
for c,lab in(('0.2','stick at 0.2 s'),('1','stick at 1.0 s')):
    for a in '236':
        for size in('','M','B'): show(f'R2 from 0.{a} s, {lab}',[f'p{a}{b}-{c}' for b in 'ir'],size)
for a in '236': show(f'R2 from 0.{a} s, both sticks',[f'p{a}{b}-{c}' for b in 'ir' for c in('0.2','1')])
show('R2 from 0.2 and 0.3 s, stick at 0.2 s',[f'p{a}{b}-0.2' for a in '23' for b in 'ir']); show('R2 from 0.2 and 0.3 s, stick at 1.0 s',[f'p{a}{b}-1' for a in '23' for b in 'ir']); show('R2 from 0.2 and 0.3 s, both sticks',[f'p{a}{b}-{c}' for a in '23' for b in 'ir' for c in('0.2','1')])
print(); 
for r in ('p6r-1','p6r-0.2','p6i-1'):
    for size in('','M','B'): show(r,[r],size)
