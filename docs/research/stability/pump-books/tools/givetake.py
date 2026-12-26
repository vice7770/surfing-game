"""givetake.py <pump> <cycle s> <from> <to> <file>: in whole cycles that close (the legs as long at the end as at the start, within 5 mm): the work the legs take from the body while they get shorter and give back while they get longer, J a cycle, and the feet's load in both, weighted by the work's own path. The mean of a wave first, then of the waves."""
import json,sys
from collections import defaultdict
from statistics import mean
h,cy,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]); R=defaultdict(dict)
for l in open(sys.argv[5]):
    d=json.loads(l)
    if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}
    elif d['kind']=='e' and d['style']==h: R[d['wave']][round(d['e'][0]*20)]=d['e']
n=round(cy*20); W=lambda o:(o[I['W.board.rider']] or 0)+(o[I['W.body.contact']] or 0)+(o[I['W.body.legDrive']] or 0); per=[]
for w,r in sorted(R.items()):
    got=[]
    for k in range(round(a*20),round(b*20)-n+1):
        q=[r.get(j) for j in range(k,k+n+1)]
        if None in q or any(o[I['crest']] is None for o in q) or abs(q[-1][I['legs']]-q[0][I['legs']])>.005: continue
        s=t=ds=dt=0.
        for p,o in zip(q,q[1:]):
            dw=W(o)-W(p); dl=o[I['legs']]-p[I['legs']]
            if dl<0: s+=dw; ds-=dl
            else: t+=dw; dt+=dl
        got.append((s,t,ds,dt))
    if got: per.append([mean(g[i] for g in got) for i in range(4)]); print('wave',w,len(got),'cycles: shorter',f'{per[-1][0]:+.1f} J over {100*per[-1][2]:.1f} cm; longer {per[-1][1]:+.1f} J over {100*per[-1][3]:.1f} cm')
m=[mean(p[i] for p in per) for i in range(4)]; print(f'{h}: shorter {m[0]:+.1f} J over {100*m[2]:.1f} cm, longer {m[1]:+.1f} J over {100*m[3]:.1f} cm; together {m[0]+m[1]:+.1f} J')
