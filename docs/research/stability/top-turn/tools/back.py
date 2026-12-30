# back.py TAG [n]: every ride by the turn back at the top, read from above as well as from the beach (a board that only tips over the crest is no turn): from the highest nose, 20 up or more, s until the board points along the wave again, 30 back toward the beach, and how fast
import sys; sys.path.insert(0,sys.path[0]); from lib import *
def back(r,least=20):
    st=r.c('stick'); j=np.nonzero(st<-.05)[0]
    if not len(j): return None
    i=j[0]; n=len(r.t); s=r.seen; R0=r.round
    # the highest nose while the board points up the wave
    ok=[k for k in range(i,n) if np.isfinite(s[k]) and R0[k]>10]
    if not ok: return None
    k1=max(ok,key=lambda k:s[k]); hi=i+int(np.argmax(R0[i:])); k0=max(k1,hi)
    f=lambda lev:next((r.t[k]-r.t[k1] for k in range(k1,n) if R0[k]<=lev),None); g=lambda lev:next((r.t[k]-r.t[k1] for k in range(k1,n) if np.isfinite(s[k]) and s[k]<=lev and R0[k]<=R0[hi]-20),None)
    return dict(r=r,seen=s[k1],above=R0[hi],face=r.c('face')[k1],v=r.c('through')[k1],lean=r.c('bank')[k1],t1=r.t[k1],over=r.t[i],along=f(0),b30=f(-30),level=g(0),d45=g(-45),low=min((s[k] for k in range(k1,n) if np.isfinite(s[k])),default=0),turned=R0[hi]-R0[k0:].min(),rate=-np.nanmin(r.rate[i:]) if np.isfinite(r.rate[i:]).any() else 0,fell=None if r.fell is None else r.fell-r.t[k1])
if __name__=='__main__':
    L=[b for b in (back(r) for r in runs(sys.argv[1])) if b and b['seen']>=20]; n=int(sys.argv[2]) if len(sys.argv)>2 else 15; F=lambda x:'-' if x is None else '%.2f'%x
    print(len(L),'rides with a nose 20 up; along the wave again',sum(b['along'] is not None for b in L),'; 30 back',sum(b['b30'] is not None for b in L),'; seen level by turning',sum(b['level'] is not None for b in L),'; 45 below',sum(b['d45'] is not None for b in L))
    for b in sorted(L,key=lambda b:-b['turned'])[:n]:
        r=b['r']; print(f"{r.name:32s} {r.arm:5s} {r.sea} {r.wave} | over {b['over']:.2f} top {b['t1']:.2f}: seen {b['seen']:.0f} above {b['above']:.0f} face {b['face']:.2f} {b['v']:.1f} m/s lean {b['lean']:.0f} | along {F(b['along'])} 30 back {F(b['b30'])} level {F(b['level'])} 45 below {F(b['d45'])} lowest {b['low']:.0f} | turned {b['turned']:.0f} at most {b['rate']:.0f}/s | fell {F(b['fell'])} {r.test}")
