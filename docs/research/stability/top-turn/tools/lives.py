# lives.py TAG [name for its rows]: rides of live.ts, each: how high the nose came while on the water, when, on what face, and where the stick went over
import sys; sys.path.insert(0,sys.path[0]); from lib import *
L=[]
for r in runs(sys.argv[1],None):
    n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); f=r.c('face'); wet=r.c('wetted')>=.05; st=r.c('stick')
    late=[i for i in range(n) if r.t[i]>2 and np.isfinite(r.seen[i]) and wet[i]]
    if not late: continue
    k=max(late,key=lambda i:min(r.seen[i],r.round[i]) if f[i]>.2 else -90+f[i]); o=next((i for i in range(1,n) if st[i]<-.3 and st[i-1]>=-.3),None)
    L.append((min(r.seen[k],r.round[k]) if f[k]>.2 else -90,r,k,o))
for v,r,k,o in sorted(L,key=lambda x:-x[0])[:16]:
    print(f"{r.name:16s} nose highest {r.seen[k]:.0f} seen {r.round[k]:.0f} above at {r.t[k]:.2f} s, face {r.c('face')[k]:.2f}, v {r.c('through')[k]:.1f} |",'no throw' if o is None else f"stick over {r.t[o]:.2f}: nose {r.round[o]:.0f} face {r.c('face')[o]:.2f} lean {r.c('bank')[o]:.0f}",'| fell',r.fell,r.test)
if len(sys.argv)>2:
    for _,r,k,o in L:
        if r.name!=sys.argv[2]: continue
        c=r.c
        for i in range(max(0,k-90),len(r.t),5): print('  %.2f st %5.2f bank %4.0f round %4.0f seen %4.0f| v %.1f load %.2f wet %.2f face %.2f rest %.2f reserve %.2f'%(r.t[i],c('stick')[i],c('bank')[i],r.round[i],r.seen[i],c('through')[i],c('load')[i],c('wetted')[i],c('face')[i],c('rest')[i],c('reserve')[i]))
