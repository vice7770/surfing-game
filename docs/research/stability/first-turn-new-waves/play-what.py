"""what22.py <files...>: middle values of the rides by hand: when the stick first eases, the nose's top, the wave's return, and the state from there on. Exploration, nothing registered."""
import json,sys
from collections import defaultdict
from statistics import median,mean
G=defaultdict(list)
for f in sys.argv[1:]:
    P=defaultdict(list);E={}
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; near=4.5 if d['swell']=='medium' else 6
        elif d['kind']=='p': P[d['wave'],d['style']].append(d['p'])
        elif d['kind']=='end' and d['stand'] is not None: E[d['wave'],d['style']]=d
    for k,e in E.items():
        r=P[k]; g=lambda q,c:q[I[c]]
        T=min([x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None] or [10])
        far=-9;back=None
        for q in r:
            a=g(q,'ahead')
            if a is None: continue
            if q[0]>1 and far>near+.5 and a<=near: back=q;break
            far=max(far,a)
        top=max(g(q,'nose') for q in r); ttop=next(q[0] for q in r if g(q,'nose')==top)
        ease=next((q[0] for q in r if q[0]>0.5 and g(q,'stick')<0.99),None)
        aft=[q for q in r if back and q[0]>=back[0]]
        G[k[1]].append(dict(T=T,along=e['along'],top=top,ttop=ttop,far=far,ease=ease,easenose=None if ease is None else next(g(q,'nose') for q in r if q[0]==ease),back=None if not back else back[0],bn=None if not back else g(back,'nose'),bv=None if not back else g(back,'throughWater'),bl=None if not back else g(back,'lean'),
             an=median(g(q,'nose') for q in aft) if aft else None,av=median(g(q,'throughWater') for q in aft) if aft else None,al=mean(abs(g(q,'lean')) for q in aft) if aft else None,pc=median(g(q,'crestSpeed') for q in r if g(q,'crestSpeed') is not None)))
m=lambda L,k,n=1:(lambda v:f'{median(v):.{n}f}' if v else '-')([x[k] for x in L if x[k] is not None])
print(f"{'hand':22} rides  up   along | stick eases at, nose | nose top, at | farthest ahead | wave back at: nose, speed, lean | after it: nose, speed, mean lean")
for h,L in sorted(G.items(),key=lambda kv:-mean(x['T'] for x in kv[1])):
    print(f"{h:22} {len(L):3d} {mean(x['T'] for x in L):6.2f} {mean(x['along'] or 0 for x in L):6.1f} | {m(L,'ease',2)} s {m(L,'easenose',0)}° | {m(L,'top',0)}° {m(L,'ttop',2)} s | {m(L,'far')} m | {sum(x['back'] is not None for x in L)}: {m(L,'back',2)} s {m(L,'bn',0)}° {m(L,'bv')} m/s {m(L,'bl',0)}° | {m(L,'an',0)}° {m(L,'av')} m/s {m(L,'al',0)}°")
