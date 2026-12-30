# arms.py: the lines for an arm: today, the newest form, and the arms `up` and `low`; an arm's ride that was not ridden is the newest form's (no throw of it lies where the arm could act)
import sys; sys.path.insert(0,sys.path[0]); from loaded import *
F=lambda v:'-' if v is None else f'{v:.2f}'
R=defaultdict(dict)
for tag in ('o5','a5low','a5up'):
    for r in runs(tag,None): R[r.sea,r.wave,r.name][r.arm]=r
ARMS=['today','across','up','low']; P=[]; ridden=defaultdict(int)
for k,v in R.items():
    if 'today' not in v or 'across' not in v: continue
    for a in('up','low'):
        ridden[a]+=a in v; v.setdefault(a,v['across'])
    d={a:turn(v[a]) for a in ARMS}
    if d['today'] and d['today']['lean']<-20 and d['today']['alive']>0: P.append((k,d,v))
same=lambda a,b:a.a.shape==b.a.shape and np.array_equal(a.a,b.a,equal_nan=True)
def line(name,L):
    if not L: return
    print(f'{name}: {len(L)} pairs')
    for a in ARMS:
        D=[x[1][a] for x in L]; T=[x[1]['today'] for x in L]
        print(f"   {a:7s} acted {sum(not same(x[2][a],x[2]['today']) for x in L):3d} | upright {sum(d['up'] is not None for d in D):3d}, middle {F(mid([d['up'] for d in D]))} s | down after 2 s {sum(d['alive']<2 for d in D):3d}, 5 s {sum(d['alive']<5 for d in D):3d}, 5 s after the stand {sum(d['over']+d['alive']<5 for d in D):3d} | round {sum((d.get('half') or 0)>=30 for d in D):2d} | sooner {sum(d['alive']<=t['alive']-.25 for d,t in zip(D,T)):3d} later {sum(d['alive']>=t['alive']+.25 for d,t in zip(D,T)):3d}")
print('ridden',dict(ridden)); line('ALL',P)
for s in sorted({x[0][0] for x in P}): line(s,[x for x in P if x[0][0]==s])
line('nose more than 30 below',[x for x in P if x[1]['today']['nose']<-30]); line('nose 30 below or higher',[x for x in P if x[1]['today']['nose']>=-30])
for s in('l2','r2','tall'): line(s,[x for x in P if x[0][2].startswith(s)])
for a in('across','up','low'): line(f'where {a} acted',[x for x in P if not same(x[2][a],x[2]['today'])])
line('where up differs from across',[x for x in P if not same(x[2]['up'],x[2]['across'])]); line('where low differs from up',[x for x in P if not same(x[2]['up'],x[2]['low'])])
if 'each' in sys.argv:
    for k,d,v in P:
        for a in('up','low'):
            if not same(v[a],v['across']) and d[a]['alive']<2<=d['today']['alive']: print('  ',a,*k,f"nose {d['today']['nose']:.0f} v {d['today']['v0']:.1f} face {d['today']['face0']:.2f}: falls after {d['today']['alive']:.2f} / {d['across']['alive']:.2f} / {d[a]['alive']:.2f}")
