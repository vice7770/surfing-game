#!/usr/bin/env python3
"""wave15.py <run, e.g. B8n> <wave> [hand from to]: every hand on one wave, today / as first built / new: when the surfer goes down. With a hand: that ride moment by moment, today beside new."""
import json,sys
T=__import__('os').environ.get('RIDES','.')+'/'; run,w=sys.argv[1],int(sys.argv[2])
def rd(d):
    C=None;E={};P={};ST={}
    for l in open(f'{T}{d}/{run}.jsonl'):
        if not l.endswith('\n'): continue
        x=json.loads(l)
        if x['kind']=='control': C=x['cols']
        elif x.get('wave')!=w: continue
        elif x['kind']=='end': E[x['style']]=x
        elif x['kind']=='p': P.setdefault(x['style'],{})[round(x['p'][0],2)]=x['p']
    return C,E,P
C,E,P=rd('new15'); _,F,PF=rd('cmp15')
def o(d):
    if d is None: return '   - '
    x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None and v<5]; return f'{min(x):5.2f}' if x else '  up '
if len(sys.argv)<4:
    H=sorted({s for s in E if not s.endswith('+path')}); print(run,'wave',w,'stand',E['straight']['stand'] if 'straight' in E else '')
    for h in H:
        if h+'+path' in E: print(f'  {h:12s} today {o(E.get(h))}  as built {o(F.get(h))}  new {o(E.get(h+"+path"))}')
else:
    h,a,b=sys.argv[3],float(sys.argv[4]),float(sys.argv[5]); I=[C.index(c) for c in('v','nose','roll','lean','feet','load','margin','reserve','white','high','slopeSide')]
    print('t     today: '+' '.join(f'{c:>7s}' for c in('v','nose','roll','lean','feet','load','margin','reserve','white','high','slope'))+'   | new')
    for t in sorted(set(P.get(h,{}))|set(P.get(h+'+path',{}))):
        if a<=t<=b and round(t*20)%2==0: print(f'{t:.2f}  '+'  | '.join(' '.join(f'{(Q[t][i] if Q[t][i] is not None else float("nan")):7.2f}' for i in I) if t in Q else ' '*87 for Q in(P[h],P[h+'+path'])))
