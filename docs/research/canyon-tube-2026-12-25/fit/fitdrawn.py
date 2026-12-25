"""fitdrawn.py HEIGHT... : the free test of the folded surfer (rawfit.py) in the hollow as it would be DRAWN on today's reef: the runs' lip on the approved wall, 1.70 m of water."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, rawfit as r
from views import lip,landing,target,B
class Drawn(r.Hollow):
    def __init__(s,H): s.H=H; s.over=H/1.70; s.T=lip(s.over,1,H)[1]; s.dt=.01; s.k0=0; s.c={}
    def at(s,tau):
        k=int(round(np.clip(tau,0,s.T*landing(s.over))/s.dt))
        if k not in s.c:
            L,_=lip(s.over,k*s.dt/s.T,s.H); q=np.linspace(0,1,160); w=np.c_[target(q,s.H),s.H*(1-q)]; w=w[w[:,1]<L[-1,1]-.005]; b=np.linspace(-6,-.05,40); P=np.r_[np.c_[b,s.H*(1-.4*np.clip(-b/6,0,1)**1.5)],L,w,[[8,0]]]; s.c[k]=np.stack([P[:-1],P[1:]],1)
        return s.c[k]
if __name__=='__main__':
    for H in map(float,sys.argv[1:]):
        h=Drawn(H); end=h.T*landing(h.over); TA=np.arange(.1,end-.012,.25/r.V); print(f'{H:.2f} m, lands after {end:.2f} s',flush=True)
        for lim in (0,-10):
            r.LEAST=lim; R=[r.fit(h,r.FULL,r.FULL,t,.1) for t in TA]; o=[None if q is None else q[0] for q in R]; k=max(range(len(o)),key=lambda i:-9 if o[i] is None else o[i])
            print(f'  tilt from {lim:3d}: holds {r.hold(o,.25/r.V):.2f} s |',' '.join('--' if g is None or g<-1 else f'{g*100:+.0f}' for g in o),'| at best turn, tilt',np.round(np.degrees(R[k][1:3])),'ahead',round(R[k][3],2),flush=True)
