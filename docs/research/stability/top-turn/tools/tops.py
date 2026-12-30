# tops.py TAG [seas] [n]: every ride whose stick went to the beach's side: how far the nose came back on the water after its highest point (from above and as the beach sees it), best first
import sys; sys.path.insert(0,sys.path[0]); from cross import *
a=sys.argv[2:]; n=next((int(x) for x in a if x.isdigit()),12); seas=[x for x in a if not x.isdigit()] or None; L=[]; al=0
for r in runs(sys.argv[1],seas):
    if r.name.startswith('to-'): continue
    al+=1; b=read(r)
    if not b or b['top'] is None: continue
    o=int(np.argmin(abs(r.t-b['over']))); m=[None if b['A'][k] is None else b['A'][0]-b['A'][k] for k in range(6)]
    L.append((b['turned'],r,b,o,m))
L.sort(key=lambda x:-x[0]); q=lambda f:sum(bool(f(x)) for x in L)
print(f"{al} rides, {len(L)} threw with the nose 10 or more up from above and on the water; seen 20 up or more {q(lambda x:x[2]['seen']>=20)}, 30 or more {q(lambda x:x[2]['seen']>=30)}; of the first: back along the wave {q(lambda x:x[2]['seen']>=20 and x[2]['along'] is not None)}, 30 beyond {q(lambda x:x[2]['seen']>=20 and x[2]['b30'] is not None)}, level seen {q(lambda x:x[2]['seen']>=20 and x[2]['level'] is not None)}")
for t,r,b,o,m in [x for x in L if x[2]['seen']>=12][:n]:
    print(f"{r.sea} {r.wave} {r.name} {r.arm}: over {b['over']:.2f} nose {r.round[o]:.0f} lean {b['from_']:.0f} face {r.c('face')[o]:.2f} | highest {b['seen']:.0f} seen {b['above']:.0f} above at {b['face']:.2f}, {b['top']-b['over']:.2f} s after, v {b['v']:.1f} lean {b['lean']:.0f} | above {[F(x,0) for x in b['A']]} seen {[F(x,0) for x in b['S']]} load {[F(x,1) for x in b['LO']]} | back {t:.0f} in all, along after {F(b['along'])}, level {F(b['level'])}, quickest {b['rate']:.0f}/s, fell after {F(b['alive'])}")
