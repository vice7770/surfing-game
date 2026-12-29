# (older count: "ROUND" here = the nose begins to come back; the count of a turn back is round.py)
# throws.py TAG WORD[,WORD]: the turn back at the top, grouped by words of the hand's name (0 the low turn, 1 the nose asked for, 2 what goes with the throw), a line a game. Bench or running sea as the TAG is.
# came round: back 30 or more within 0.5 s of the highest nose on loaded feet; 45 below: s after the highest nose; seen down: the lowest the beach sees the nose in the 0.8 s after its highest, while the feet are loaded; speed: at the throw, at the highest nose, 0.8 s after the throw
import sys; sys.path.insert(0,sys.path[0]); from loaded import *
F=lambda v,n=2:'-' if v is None or v!=v else f'{v:.{n}f}'
def more(r,d):
    if not d or d['top'] is None: return d
    i=int(np.argmin(abs(r.t-d['over']-d['top']))); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); ld=r.c('load'); s=[r.seen[j] for j in range(i,min(n,i+48)) if ld[i:j+1].mean()>=.35 and np.isfinite(r.seen[j])]
    j=int(np.argmin(abs(r.t-d['over']-.8))); d['down']=float(min(s)) if s else None; d['v8']=float(r.c('through')[j]) if d['alive']>.8 else None
    return d
if __name__=='__main__':
    W=[int(x) for x in sys.argv[2].split(',')]; G=defaultdict(lambda:defaultdict(list)); waves=defaultdict(set)
    for r in runs(sys.argv[1],None):
        d=more(r,turn(r)); n=r.name.split(' '); G[tuple(n[i] for i in W)][r.arm].append((r,d))
    for g,A in G.items():
        for arm,L in A.items():
            T=[(r,d) for r,d in L if d and d['lean']<-20]; U=[x for x in T if x[1]['top'] is not None]; B=[x for x in U if x[1]['half']>=30]; q=lambda k,X:mid([d.get(k) for _,d in X if d.get(k) is not None])
            print(f"{' '.join(g):16s} {arm:7s} {len(L):3d} rides, thrown {len(T):3d} | upright {F(q('up',T))} | nose 10 up {len(U):3d} | ROUND {len(B):2d} on {len({(r.sea,r.wave) for r,_ in B})} waves | 45 below {sum(d['b45'] is not None for _,d in U):2d}: {F(q('b45',U))} s | of the round ones: highest {F(q('top',B))} s, {F(q('hi',B),0)}/{F(q('seen',B),0)}, along {F(q('level',B))}, 20/-20 {F(q('pm20',B))}, seen down to {F(q('down',B),0)}, speed {F(q('v0',B),1)} {F(q('v',B),1)} {F(q('v8',B),1)}, falls after {F(q('alive',B))}")
    if 'each' in sys.argv:
        for g,A in G.items():
            for arm,L in A.items():
                for r,d in L:
                    if d and d.get('half',0)>=30: print('  ',arm,r.sea,r.wave,r.name,f"| nose {d['nose']:.0f} v {d['v0']:.1f} face {d['face0']:.2f} | up {F(d['up'])} highest {F(d['top'])} {d['hi']:.0f}/{d['seen']:.0f} | along {F(d['level'])} 45 {F(d['b45'])} 20/-20 {F(d['pm20'])} seen down {F(d['down'],0)} | {d['v']:.1f} {F(d['v8'],1)} | falls {F(d['alive'])}")
