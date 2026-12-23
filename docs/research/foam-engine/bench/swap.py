# swap.py swap-<tag>-<round>.json: the two heads and none, half seconds beside each other in one ride
import json,sys,numpy as np
R=[r for r in json.load(open(sys.argv[1])) if r['sea']]; B={}
for r in R: a,k=r['sea'].split(':'); B.setdefault((int(k),a),[]).append(r['ms'])
q=lambda v,p:float(np.percentile(v,p)); arms=('now','old','none')
for a in arms:
    v=np.concatenate([b for (k,x),b in B.items() if x==a]); print(a,'frames',len(v),'blocks',sum(x==a for _,x in B),'median %.2f 95th %.2f 99th %.2f'%(q(v,50),q(v,95),q(v,99)))
def pair(a,b,p):
    d=[]
    for (k,x),v in B.items():
        if x!=a or len(v)<10: continue
        n=[w for (j,y),w in B.items() if y==b and abs(j-k)<=2 and len(w)>=10]
        if n: d.append(q(v,p)-np.mean([q(w,p) for w in n]))
    d=np.array(d); rng=np.random.default_rng(1); m=[np.median(rng.choice(d,len(d))) for _ in range(4000)]
    print(f'{a} - {b}, {p}th in each half second: median {np.median(d):+.2f} ms (95 of 100 redraws between {q(m,2.5):+.2f} and {q(m,97.5):+.2f}), {len(d)} pairs')
for p in (50,95):
    for a,b in (('now','old'),('now','none'),('old','none')): pair(a,b,p)
# The whole ride's percentiles, its spread by drawing whole cycles of six half seconds again.
C={}
for (k,a),v in B.items(): C.setdefault(k//6,{}).setdefault(a,[]).extend(v)
C=[c for c in C.values() if all(a in c for a in arms)]; rng=np.random.default_rng(2)
for p in (50,90,95):
    for a,b in (('now','old'),('now','none'),('old','none')):
        f=lambda cs:q(np.concatenate([c[a] for c in cs]),p)-q(np.concatenate([c[b] for c in cs]),p)
        m=[f([C[i] for i in rng.integers(0,len(C),len(C))]) for _ in range(2000)]
        print(f'{a} - {b}, {p}th of the ride: {f(C):+.2f} ms (95 of 100 redraws {q(m,2.5):+.2f} to {q(m,97.5):+.2f}), {len(C)} cycles')
