# spin.py TAG [arm] [each]: who turns the board about its deck's upright in the Snap (rides of a `spinbench.py` bench): N·m, + the way of the turn back, over windows of the turn back
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict
tag=sys.argv[1]; arm=sys.argv[2] if len(sys.argv)>2 else None; each='each' in sys.argv
SRC=['sFins','sRails','sPressure','sAddedMass','sRadiation','sFriction','sBuoyancy','sFroth','sGyro','sRider']; ALL=SRC+['sTwist','sTotal']
def cut(r):
    s=r.c('stick'); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); w=next((i for i in range(n) if s[i]>.3),None)
    if w is None: return None
    o=next((i for i in range(w,n) if s[i]<-.3),None)
    if o is None: return None
    k=o+int(np.argmax(r.round[o:min(n,o+90)])); return o,k,n
W=defaultdict(list); I=[]
for r in runs(tag,None):
    if r.name.startswith('trunk') or (arm and r.arm!=arm): continue
    c=cut(r)
    if c is None or c[2]-c[1]<12: continue
    o,k,n=c; q=r.c('spin'); D=1 if np.mean(q[k:min(n,k+15)])>0 else -1; dq=np.gradient(np.radians(q),1/60); tot=r.c('sTotal'); ok=np.abs(dq[o:n])>5
    if ok.any(): I.append(float(np.median(tot[o:n][ok]/dq[o:n][ok])))
    down=next((i for i in range(k,n) if r.round[k]-r.round[i]>=45),None)
    if r.round[k]<10: continue
    for name,a,b in (('throw to highest',o,k),('first 0.1 s after it',k,k+6),('0.1 to 0.2 s',k+6,k+12),('0.2 to 0.3 s',k+12,k+18),('0.3 to 0.5 s',k+18,k+30)):
        if b>n or b-a<2: continue
        W[name].append((D,r,a,b,down is not None))
    if each: print(r.sea,r.wave,r.name,r.arm,'highest',round(float(r.round[k])),'quickest',round(float(max(D*q[k:n]))),'45 back in',None if down is None else round(float(r.t[down]-r.t[k]),2))
print('turning inertia of the board',np.round(np.median(I),2),'kg m2 from',len(I),'rides')
print(f"{'window':22s} rides  spin deg/s, its change deg/s2 | "+' '.join(f'{x[1:9]:>8s}' for x in ALL)+' | slip deg, water m/s, load, lean')
for name,L in W.items():
    for g,M in (('all',L),('came 45 back',[x for x in L if x[4]]),('did not',[x for x in L if not x[4]])):
        if not M: continue
        m=lambda c: np.median([D*np.mean(r.c(c)[a:b]) for D,r,a,b,_ in M]); u=lambda f: np.median([f(r,a,b) for D,r,a,b,_ in M])
        ch=np.median([D*(r.c('spin')[min(b,len(r.t)-1)]-r.c('spin')[a])/((b-a)/60) for D,r,a,b,_ in M])
        print(f"{name:22s} {g:13s} {len(M):3d} {m('spin'):6.0f} {ch:7.0f} | "+' '.join(f'{m(x):8.0f}' for x in ALL)+f" | {u(lambda r,a,b:np.mean(np.abs(r.c('slip')[a:b]))):4.0f} {u(lambda r,a,b:np.mean(r.c('through')[a:b])):5.1f} {u(lambda r,a,b:np.mean(r.c('load')[a:b])):5.2f} {m('bank'):5.0f}")
