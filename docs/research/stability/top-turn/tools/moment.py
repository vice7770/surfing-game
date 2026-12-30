# moment.py: the ordinary changes of side by the nose at the throw, counted as round.py counts: today, the first form of the switch (o1: everywhere), along the face (o5) and the switch as it stands (o5 with the pairs of a5low put in their places)
import sys; sys.path.insert(0,sys.path[0]); from round import *
R=defaultdict(dict)
for r in runs('o5',None): R[r.sea,r.wave,r.name][{'today':'today','across':'along the face'}[r.arm]]=r
for r in runs('o1',None):
    if r.arm=='across': R[r.sea,r.wave,r.name]['first form']=r
for r in runs('a5low',None): R[r.sea,r.wave,r.name]['the switch']=r
for v in R.values(): v.setdefault('the switch',v['along the face'])
ARMS=['today','first form','along the face','the switch']; up=int(sys.argv[1]) if len(sys.argv)>1 else 10
P=[{a:comes(r,up) for a,r in v.items()}|{'k':k} for k,v in R.items()]; P=[p for p in P if p['today']]
for lo,hi in((-110,-60),(-60,-40),(-40,-30),(-30,-20),(-20,-10),(-30,-10),(-10,0),(0,90),(-110,90)):
    L=[p for p in P if lo<=p['today']['nose']<hi]; print(f'nose {lo}..{hi}: {len(L)} pairs')
    for a in ARMS:
        D=[p[a] for p in L if p.get(a)]; C=[d for d in D if d['c20'] is not None]; E=[d for d in D if d['c45'] is not None]; q=lambda X,k,n=2:F(mid([d[k] for d in X if d.get(k) is not None]),n)
        print(f"   {a:15s} nose {up} up {sum(d['hi']>=up for d in D):3d} | to 20 below {len(C):2d} in {q(C,'c20')} s, up after it {q(C,'stay20')} | to 45 below {len(E):2d} in {q(E,'c45')} s, after {q(E,'stay45')} | highest {q(C,'hi',0)}/{q(C,'seen',0)} | waves {len({p['k'][:2] for p in L if p.get(a) and p[a]['c20'] is not None})} | old count {sum(d['begins'] for d in D)}")
