# loaded.py TAG [seas] [n]: top turns counted from the board seen from above, on loaded feet: a stick thrown straight over out of the low turn, the highest nose after it (10 up or more), and how far the nose came back while the feet carried 0.35 body weights or more on average.
# The clips' moments (brief): stick over or bottom -> highest nose, highest -> level, 20 up -> 20 below, how fast at the quickest, speed left.
import sys; sys.path.insert(0,sys.path[0]); from cross import *
def turn(r):
    st=r.c('stick'); w=np.nonzero(st>.3)[0]
    if not len(w): return None
    j=[i for i in np.nonzero(st<-.3)[0] if i>w[0]]
    if not j: return None
    o=j[0]; n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); n=min(n,len(r.t)); rd=r.round; bk=r.c('bank')
    d=dict(over=r.t[o],nose=float(rd[o]),lean=float(bk[o]),face0=float(r.c('face')[o]),v0=float(r.c('through')[o]),alive=(r.fell or 99)-r.t[o],up=next((r.t[i]-r.t[o] for i in range(o,n) if bk[i]>=0),None),top=None)
    if o+3>=n or d['v0']<3: return d if o+3<n else None
    e=min(n,o+90); k=o+int(np.argmax(rd[o:e]))
    if rd[k]<10: return d
    ld=r.c('load'); good_=[i for i in range(k,min(n,k+91)) if ld[k:i+1].mean()>=.35]; last=max(good_,default=k); seg=rd[k:last+1]
    first=lambda v:next((r.t[i]-r.t[k] for i in range(k,last+1) if rd[i]<=v),None)
    t20u=next((r.t[i] for i in range(last,k-1,-1) if rd[i]>=20),None) if rd[k]>=20 else None; t20d=first(-20)
    m=min(last,k+30)
    d.update(top=r.t[k]-r.t[o],hi=float(rd[k]),seen=float(r.seen[k]),face=float(r.c('face')[k]),v=float(r.c('through')[k]),level=first(0),b45=first(-45),pm20=None if t20u is None or t20d is None else r.t[k]+t20d-t20u,
        half=float(rd[k]-rd[k:m+1].min()),all=float(rd[k]-seg.min()),quick=float(-np.nanmin(r.rate[k:last+1])) if np.isfinite(r.rate[k:last+1]).any() else 0,ve=float(r.c('through')[last]),pitch=float(r.up[k]))
    return d
if __name__=='__main__':
    a=sys.argv[2:]; n=next((int(x) for x in a if x.isdigit()),8); seas=[x for x in a if not x.isdigit()] or None; D=defaultdict(list)
    for r in runs(sys.argv[1],seas):
        if not r.name.startswith('to-'): D[r.arm].append((r,turn(r)))
    for arm,L in D.items():
        T=[(r,d) for r,d in L if d and d['lean']<-20]; U=[(r,d) for r,d in T if d['top'] is not None]; B=[x for x in U if x[1]['half']>=30]
        q=lambda k,X=U:F(mid([d[k] for _,d in X])); print(f"{arm}: {len(L)} rides, {len(T)} threw out of the low turn, {len(U)} brought the nose 10 up or more; {len(B)} of them back 30 or more within 0.5 s, {sum(d['level'] is not None for _,d in U)} back along the wave; the {len(B)}: stick over -> highest {q('top',B)} s, {q('hi',B)} above {q('seen',B)} seen, highest -> along {q('level',B)} s, 20 up -> 20 below {q('pm20',B)} s ({sum(d['pm20'] is not None for _,d in B)}), quickest {q('quick',B)}/s, speed {q('v0',B)} -> {q('v',B)} -> {q('ve',B)}, fell after {F(mid([min(9,d['alive']) for _,d in B]))} s")
        for r,d in sorted(U,key=lambda x:-x[1]['half'])[:n]: print(f"   {r.sea} {r.wave} {r.name}: over {d['over']:.2f} nose {d['nose']:.0f} lean {d['lean']:.0f} face {d['face0']:.2f} v {d['v0']:.1f} | upright {F(d['up'])} | highest {d['hi']:.0f} above {d['seen']:.0f} seen after {d['top']:.2f} at {d['face']:.2f} v {d['v']:.1f} | back {d['half']:.0f} in 0.5 s, {d['all']:.0f} in all, along {F(d['level'])}, 20/-20 {F(d['pm20'])}, 45 below {F(d['b45'])}, quickest {d['quick']:.0f}/s, v {d['ve']:.1f} | fell after {F(d['alive'])}")
