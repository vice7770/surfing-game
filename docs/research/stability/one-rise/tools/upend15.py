#!/usr/bin/env python3
"""upend15.py <line 7's files>: when the ride is really over. For each pair of hands a, b, c that goes down by 10 s in both: the moment the board stands on its tail (nose 45 degrees up) or the feet lose the deck (under 0.1 of the weight for 0.2 s), whichever comes first, new less today; beside it the game's own moment of the fall."""
import json,sys,os,statistics as S
from math import comb
E={};P={};C=None
for f in sys.argv[1:]:
    sea=os.path.basename(f).split('.')[0]
    for l in open(f):
        if not l.endswith('\n'): continue
        d=json.loads(l)
        if d['kind']=='control': C=d['cols']
        elif d['kind']=='end' and d['stand'] is not None: E[sea,d['wave'],d['style']]=d
        elif d['kind']=='p': P.setdefault((sea,d['wave'],d['style']),{})[round(d['p'][0]*20)]=d['p']
I={n:i for i,n in enumerate(C)}
def out(d): x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; return min(x) if x else 99
def over(k):
    o=out(E[k]); light=0
    for i in sorted(P[k]):
        if i<24: continue
        p=P[k][i]; g=p[I['load']]
        if p[I['pitch']] is not None and p[I['pitch']]>=45: return min(i/20,o)
        light=light+1 if g is not None and g<0.1 else 0
        if light>=4: return min(i/20-.15,o)
    return o
sign=lambda s,l: min(1,2*sum(comb(s+l,i) for i in range(min(s,l)+1))/2**(s+l)) if s+l else 1
K=sorted({(s,w) for s,w,_ in E})
for h in('a','b','c'):
    D=[];G=[]
    for k in K:
        a,b=(*k,h),(*k,h+'+path')
        if a in E and b in E and out(E[a])<10 and out(E[b])<10: D.append((k,over(b)-over(a))); G.append(out(E[b])-out(E[a]))
    print(f'{h}: {len(D)} pairs | the game\'s fall: middle {S.median(G):+.2f} s, sooner {sum(x<=-.25 for x in G)}, later {sum(x>=.25 for x in G)} | the ride over: middle {S.median(x for _,x in D):+.2f} s, sooner {sum(x<=-.25 for _,x in D)}, later {sum(x>=.25 for _,x in D)}',[f'{k[0]}w{k[1]} {x:+.2f}' for k,x in D if abs(x)>=.25])
