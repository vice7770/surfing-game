# cross.py TAG [seas] [each]: the crossing at the top, arm by arm (names "trunk arm T"). A ride counts at the top when the nose comes 20 up or more after the stick went over, the board on the water (0.05 or more of it wet, or the feet carry 0.15 of the body's weight) and above 0.3 of the face.
# The way back counts on the water alone: a ride whose board has been off the water for 0.1 s is over from there on.
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict
W0=.05; L0=.15
def read(r):
    st=r.c('stick'); j=np.nonzero(st<-.3)[0]
    if not len(j): return None
    o=j[0]; n=len(r.t); wet=(r.c('wetted')>=W0)|(r.c('load')>=L0); s=r.seen; rd=r.round; end=n if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))
    off=n; k=0
    for i in range(o,n):
        k=0 if wet[i] else k+1
        if k>=6: off=i-5; break
    last=min(end,off)
    bk=r.c('bank'); lean=lambda d:next((r.t[i]-r.t[o] for i in range(o,end) if bk[i]>=d),None)
    C=dict(from_=bk[o],up0=lean(0),up30=lean(30),alive=(r.fell or 99)-r.t[o])
    ok=[i for i in range(o,last) if np.isfinite(s[i]) and rd[i]>10]
    if not ok: return dict(r=r,over=r.t[o],top=None,fell=r.fell,**C)
    k1=max(ok,key=lambda i:s[i]); hi=float(rd[max(o,k1-6):k1+13].max())
    first=lambda f:next((r.t[i]-r.t[k1] for i in range(k1,last) if f(i)),None)
    turned=lambda i:hi-rd[i]
    up30=next((r.t[i]-r.t[k1] for i in range(last-1,k1-1,-1) if np.isfinite(s[i]) and s[i]>=30),None) if s[k1]>=30 else None
    below=first(lambda i:np.isfinite(s[i]) and s[i]<=-30 and turned(i)>=40)
    at=lambda c,d:(lambda i:float(c[i]) if i<min(last+0,n) else None)(int(np.argmin(abs(r.t-(r.t[k1]+d)))) if r.t[k1]+d<=r.t[-1]+.01 else n)
    return dict(**C,r=r,over=r.t[o],top=r.t[k1],seen=s[k1],above=rd[k1],face=r.c('face')[k1],face40=r.c('faceHeight')[k1],v=r.c('through')[k1],lean=r.c('bank')[k1],
        along=first(lambda i:rd[i]<=0),b30=first(lambda i:rd[i]<=-30),level=first(lambda i:np.isfinite(s[i]) and s[i]<=0 and turned(i)>=20),d45=first(lambda i:np.isfinite(s[i]) and s[i]<=-45 and turned(i)>=50),
        cross=None if up30 is None or below is None else below-up30,S=[at(s,d/10) for d in range(6)],A=[at(rd,d/10) for d in range(6)],LO=[at(r.c('load'),d/10) for d in range(6)],WE=[at(r.c('wetted'),d/10) for d in range(6)],LE=[at(r.c('bank'),d/10) for d in range(6)],
        fell=r.fell,turned=hi-float(rd[k1:last].min()) if last>k1 else 0,rate=float(-np.nanmin(r.rate[k1:max(last-3,k1+1)])) if np.isfinite(r.rate[k1:max(last-3,k1+1)]).any() else 0,off=None if off==n else r.t[off])
F=lambda x,d=2:'-' if x is None or not np.isfinite(x) else f'%.{d}f'%x
def good(b): return b and b['top'] is not None and b['seen']>=20 and b['face']>=.3
if __name__=='__main__':
    a=sys.argv[2:]; each='each' in a; seas=[x for x in a if x!='each'] or None; D=defaultdict(list)
    for r in runs(sys.argv[1],seas):
        w=r.name.split()
        if r.name.startswith('to-') or len(w)<3: continue
        D[w[1]].append((w[0],float(w[-1]),read(r)))
    print('arm | rides | body upright: rides, s after the stick, soonest; leaning 30 to the beach: rides, s; fell s after the stick | nose 20 up on the water | s from the stick over to the highest nose | seen, above, face, speed, lean there | turned back 0.3 s later, middle, best | along again | level by turning | 30 below | 45 below | quickest deg/s | fell s after the top')
    for arm,L in D.items():
        U=[b['up0'] for _,_,b in L if b and b['up0'] is not None]; V=[b['up30'] for _,_,b in L if b and b['up30'] is not None]
        B=[b for _,_,b in L if good(b)]; q=lambda k:mid([b[k] for b in B]); t3=[b['A'][0]-b['A'][3] for b in B if b['A'][3] is not None]
        print(f"{arm:12s}| {len(L)} | {len(U)} ({F(mid(U))}, {F(min(U,default=np.nan))}); {len(V)} ({F(mid(V))}); {F(mid([min(b['alive'],9) for _,_,b in L if b]))} | {len(B)} | {F(mid([b['top']-b['over'] for b in B]))} | {F(q('seen'),0)} {F(q('above'),0)} {F(q('face'))} {F(q('v'),1)} {F(q('lean'),0)} | {F(mid(t3),0)} {F(max(t3),0) if t3 else '-'} of {len(t3)} | "+' | '.join(f"{sum(b[k] is not None for b in B)} ({F(mid([b[k] for b in B]))})" for k in('along','level','b30','d45'))+f" | {F(q('rate'),0)} to {F(max([b['rate'] for b in B],default=np.nan),0)} | {F(mid([b['fell']-b['top'] for b in B if b['fell'] is not None]))}")
        if each:
            for tr,T,b in sorted(L,key=lambda x:-(x[2]['turned'] if good(x[2]) else -1))[:3]:
                if good(b): print(f"      {b['r'].name:26s} over {T} top {b['top']:.2f} face {b['face']:.2f} | seen {[F(x,0) for x in b['S']]} above {[F(x,0) for x in b['A']]} load {[F(x,1) for x in b['LO']]} wet {[F(x,1) for x in b['WE']]} lean {[F(x,0) for x in b['LE']]} | level {F(b['level'])} 45 {F(b['d45'])} fell {F(b['fell'] and b['fell']-b['top'])} {b['r'].test} off the water {F(b['off'] and b['off']-b['top'])}")
