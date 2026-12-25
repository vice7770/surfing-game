#!/usr/bin/env python3
"""speed15.py <files with q rows>: how fast the body still goes down when R2 is let go (1.2 s), and how light the feet get 0.25 to 0.55 s later, today beside new, for every pump."""
import json,sys,statistics as st
Q={};P={};C=None
for f in sys.argv[1:]:
    for l in open(f):
        if not l.endswith('\n'): continue
        x=json.loads(l)
        if x['kind']=='control': C=x.get('cols',C)
        elif x['kind'] in('q','p') and not x.get('start',0): (Q if x['kind']=='q' else P).setdefault((f,x['wave'],x['style']),{})[round(x[x['kind']][0],2)]=x[x['kind']]
h=lambda k,t:100*(Q[k][t][2]+Q[k][t][4]); L=C.index('load')
def med(v):
    v=[x for x in v if x is not None and x==x]; return st.median(v) if v else float('nan')
near=lambda d,t:min(d,key=lambda x:abs(x-t))
print('rides with leg rows',len(Q)); print('hand        | body speed at 1.2 s, cm/s: today, new | how far it still goes down after 1.2 s, cm | least weight 1.45-1.75 s: today, new | rides')
for r in [f'p{a}{b}-{c}' for c in('1','0.2') for a in '236' for b in 'ir']+['l2-1']:
    o=[]
    for a in('','+path'):
        K=[k for k in Q if k[2]==r+a and max(Q[k])>=1.7]; v=[];d=[];m=[]
        for k in K:
            t,p=near(Q[k],1.2),near(Q[k],1.1)
            v.append((h(k,t)-h(k,p))/(t-p)); d.append(h(k,t)-min(h(k,x) for x in Q[k] if t<=x<=1.6))
            w=[P[k][x][L] for x in P.get(k,{}) if 1.45<=x<=1.75 and P[k][x][L] is not None]
            if w: m.append(min(w))
        o.append((med(v),med(d),med(m),len(v)))
    print(f'{r:10s}  | {o[0][0]:6.1f} {o[1][0]:6.1f} | {o[0][1]:4.1f} {o[1][1]:4.1f} | {o[0][2]:4.2f} {o[1][2]:4.2f} | {o[0][3]}, {o[1][3]}')
