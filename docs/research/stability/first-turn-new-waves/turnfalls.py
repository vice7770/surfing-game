"""turnfalls.py: the early falls that belong to the turn itself (kinds.py's first kind), told apart by what the board does (rows twenty a second).
  python3 -I turnfalls.py [1-6]
at speed:     the nose never comes past 60 degrees before the fall
turned past:  the nose runs past 90 degrees within 3 s of the stand
both signs:   the feet 120 mm out or more while they carry less than 0.9 of the weight, 0.9 to 3.0 s after the stand (the sign of 23 December 2026)"""
import os,sys,statistics as st
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from importlib.machinery import SourceFileLoader
e=SourceFileLoader('edge',H+'/edge.py').load_module(); c=e.c
def g(v,d=1): return '-' if v is None else f'{v:.{d}f}'
def both(r,end=3.0): return any(x['edge'] is not None and x['edge']>=120 and x['load'] is not None and x['load']<0.9 and 0.9<=x['tS']<=end for x in r.p)
def peak(r,end=3.0):
    N=[x['nose'] for x in r.p if x['nose'] is not None and 0<x['tS']<=end]
    return max(N) if N else 0
def before(r,k,back=0.15):
    L=[x[k] for x in r.p+r.last if r.fell is not None and x['tS'] is not None and abs(x['tS']-(r.fell-back))<=0.1 and x.get(k) is not None]
    return L[-1] if L else None
def rng(V,d=1):
    V=[v for v in V if v is not None]; return f"{g(min(V),d)} to {g(max(V),d)} (middle {g(st.median(V),d)})" if V else '-'
def n_w(G): return f"{len(G)} on {e.waves(G)}"
if __name__=='__main__':
    a=(sys.argv[1] if len(sys.argv)>1 else '1-6').split('-')
    R=[r for r in c.load(range(int(a[0]),int(a[-1])+1))]; own=[r for r in R if r.own]
    K={'at speed':[r for r in own if peak(r)<=60],'turned past':[r for r in own if peak(r)>90],'between':[r for r in own if 60<peak(r)<=90]}
    for k,G in K.items():
        print(f"\n{k}: {n_w(G)} waves | older {n_w([r for r in G if r.m=='old'])}, new {n_w([r for r in G if r.m=='new'])} | Medium {n_w([r for r in G if r.run[0]=='M'])}, Big {n_w([r for r in G if r.run[0]=='B'])}")
        if not G: continue
        print('  speed at the stick',rng([r.at('v',0.9,1.05) for r in G]),'| 0.15 s before the fall',rng([before(r,'v') for r in G]))
        print('  nose 0.15 s before the fall',rng([before(r,'nose') for r in G],0),'| lean, either side',rng([abs(before(r,'lean')) for r in G if before(r,'lean') is not None],0))
        print('  both signs in',sum(both(r) for r in G),'| up for',rng([r.life for r in G]),'| the same wave straight',rng([r.straight for r in G]))
        for y in('late','less','sole','r2-1+told','crouch','tall'):
            P=[r for r in G if r.arm.get(y) is not None]; S=[r for r in P if r.arm[y]>=r.life+1]
            print(f"  {y}: lasts at least 1 s longer {n_w(S)} of {n_w(P)} | past 3 s {sum(r.arm[y]>=3 for r in P)}")
    print()
    for z in 'MB':
        for m in('old','new'):
            F=[r for r in R if r.m==m and r.run[0]==z and r.at('v',0.9,1.05) is not None]; up=[r for r in F if not r.early]
            T=[r for r in F if peak(r)>90]; B=[r for r in F if both(r)]
            print(f"{z} {m}: {n_w(F)} waves ride to the stick | both signs {n_w(B)}, among those who stay up 3 s {n_w([r for r in up if both(r)])} of {n_w(up)} | nose past 90 by 3 s {n_w(T)}, of them down or passed by 5 s {sum(r.life<5 for r in T)}")
    for m in('old','new'):
        for name,f in(('under 9 m/s at the stick',lambda r:r.at('v',0.9,1.05)<9),('from 9 m/s up',lambda r:r.at('v',0.9,1.05)>=9)):
            F=[r for r in R if r.m==m and r.at('v',0.9,1.05) is not None and f(r)]; T=[r for r in F if peak(r)>90]
            print(f"{m}, {name}: nose past 90 by 3 s {n_w(T)} of {n_w(F)} waves")
