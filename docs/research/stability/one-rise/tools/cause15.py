#!/usr/bin/env python3
"""cause15.py <near-copies' file> <from> <to>: the near-copies' middle, moment by moment: those that stay up today (today | new) and those that go down today too."""
import json,sys,re,statistics as st
p,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); C=None;E={};P={};Q={}
for l in open(p):
    if not l.endswith('\n'): continue
    x=json.loads(l)
    if x['kind']=='control': C=x['cols']
    elif x['kind']=='end': v=[y for y in((x['fell']-x['stand']) if x['fell'] is not None else None,x['lost']) if y is not None]; E[x['style']]=min(v) if v else 99
    elif x['kind']=='p': P.setdefault(x['style'],{})[round(x['p'][0],2)]=x['p']
    elif x['kind']=='q': Q.setdefault(x['style'],{})[round(x['q'][0],2)]=x['q']
print('columns',C)
K=[k for k in E if re.fullmatch(r'm\d\d',k)]; up=[k for k in K if E[k]>=5]; down=[k for k in K if E[k]<5]
I=[C.index(c) for c in('v','nose','roll','lean','feet','load','margin','reserve','high')]
def mid(S,t,f): v=[f(s,t) for s in S if t in P.get(s,{})]; v=[x for x in v if x is not None and x==x]; return st.median(v) if v else float('nan')
def body(s,t):
    q=Q.get(s,{}).get(t); return None if q is None else 100*(q[2]+q[4]-0)   # pose height + stretch, cm
for lab,S in((f'up today ({len(up)})',up),(f'down today too ({len(down)})',down)):
    print(lab); print('  t      '+' '.join(f'{c:>6s}' for c in('v','nose','roll','lean','feet','load','margin','bar','high','pose','fold','strch','live'))+'  | new')
    T=sorted({t for s in S for t in P.get(s,{}) if a<=t<=b})
    for t in T:
        if round(t*20)%2: continue
        out=[]
        for add in('','+path'):
            R=[s+add for s in S]; row=[mid(R,t,lambda s,t,i=i:P[s][t][i]) for i in I]
            q=[mid(R,t,lambda s,t,i=i:(Q.get(s,{}).get(t) or [None]*10)[i]) for i in(2,3,4,1)]
            out.append(' '.join(f'{x:6.2f}' for x in row)+' '+' '.join(f'{100*x:6.1f}' for x in q[:3])+f' {q[3]:6.1f}')
        print(f'  {t:5.2f}  '+'  | '.join(out))
