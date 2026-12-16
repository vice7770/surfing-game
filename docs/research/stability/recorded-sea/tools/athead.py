"""athead.py <arm root> <arms> <base root> <seeds> [deg,...] [within s]: in the 1 s and 2 s turns, the time from the stick and the speed when the board is first <deg> round, against today's on the same rides (where both get there, with a fourth number only if both do within so many seconds of the stick: without it, rides in which one of the two gets there when it has nearly stopped count too)."""
import sys,statistics as st
sys.dont_write_bytecode=True
sys.path.insert(0,'wt/recorded-sea/docs/research/stability/recorded-sea/tools')
from rides import load,turned
root,arms,base,seeds=sys.argv[1],sys.argv[2].split(','),sys.argv[3],[int(x) for x in sys.argv[4].split(',')]
degs=[float(x) for x in (sys.argv[5] if len(sys.argv)>5 else '15,25,35').split(',')]
lim=float(sys.argv[6])*60 if len(sys.argv)>6 else 1e9
G=('T1','T2'); Z=load(base,'zero',seeds,G)
def first(r,d):
    if r.P is None: return None
    i=0
    while r.P+i<len(r.v):
        t=turned(r,i)
        if t is not None and t>=d: return i
        i+=1
    return None
for a in arms:
    X=load(root,a,seeds,G); out=f'{a:6}'
    for d in degs:
        dt,dv,nx,nz=[],[],0,0
        for k in X:
            if k not in Z or k[1] not in('left','right'): continue
            i,j=first(X[k],d),first(Z[k],d); nx+=i is not None; nz+=j is not None
            if i is None or j is None or i>lim or j>lim: continue
            dt.append((i-j)/60); dv.append(X[k].v[X[k].P+i]-Z[k].v[Z[k].P+j])
        out+=f' | {d:.0f} deg: rides that get there {nx} (today {nz}), pairs {len(dt)}, sooner by {-st.median(dt) if dt else 0:+.2f} s, speed there {st.median(dv) if dv else 0:+.2f} m/s'
    print(out)
