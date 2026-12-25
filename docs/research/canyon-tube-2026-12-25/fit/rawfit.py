"""rawfit.py RUN SLANT VARIANT... : does the folded surfer fit in a run's own raw outlines? No scaling and no recorded crest line: the sections behind the surfer are older by their
distance over the pace, and the crest line slants by SLANT metres toward the sea for each metre back (the straight waves over the reef: about 0.1). Best place and tilt are searched.
VARIANT: how, e.g. full0 full5 full10 full15 (cm lower at the head), skin0 (without the hair). Room to spare in cm by time after the front stands upright."""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, sheet3 as s3, place as p
V=7.75; parts=s3.parts
FULL=np.concatenate(s3.PTS)[::60]; SKIN=np.concatenate([q for q,k in zip(s3.PTS,parts) if 'twist' not in k['name']])[::45]
BOARD=p.B[abs(p.B[:,2])<.75]
def low(P,d): Q=P.copy(); Q[:,1]-=d*np.clip((P[:,1]-.15)/.40,0,1); return Q
class Hollow:
    """the outline at an age (s after upright), across metres ahead of its crest, up metres over the low water ahead"""
    def __init__(s,n,height=None):
        s.r=s3.Raw(n); q=json.load(open(s.r.d+'_plunge.json')); s.tv=q['t_vertical']; s.T=(q['t_touchdown']-s.tv)*s3.TS; s.H=q['at_vertical']['H_m']; s.k=(height or s.H)/s.H; s.H*=s.k; s.T*=s.k**.5; s.c={}
        s.k0=min(range(len(s.r.fr)),key=lambda i:abs(s.r.fr[i][0]-s.tv)); s.dt=np.median(np.diff([f[0] for f in s.r.fr]))*s3.TS*s.k**.5
    def at(s,tau):
        k=int(np.clip(round(tau/s.dt)+s.k0,0,len(s.r.fr)-1))
        if k not in s.c:
            a=s3.read_facets(s.r.fr[k][1]); x=(a[...,0]-s.r.XF)*s3.h-150; m=(x[:,0]>-105)&(x[:,0]<-50); g=np.stack([x[m],a[m][...,1]*s3.h],-1); i=np.argmax(g[...,1].max(1)); c=g[i,0].copy(); lo=g[(g[:,0,0]>c[0]+3)&(g[:,0,0]<c[0]+9)][...,1].min(); g=(g-np.array([c[0],lo]))*s.k; s.c[k]=g[(g[:,0,0]>-1.5)&(g[:,0,0]<4.5)]
        return s.c[k]
    def gap(s,W,tau,slant):
        out=np.empty(len(W)); b=np.round((tau+W[:,0]/V)/s.dt).astype(int)
        for u in np.unique(b):
            k=b==u; g=s.at(u*s.dt); w=np.c_[W[k,2]+slant*W[k,0],W[k,1]]; g=g[(np.maximum(g[:,0,0],g[:,1,0])>w[:,0].min()-.6)&(np.minimum(g[:,0,0],g[:,1,0])<w[:,0].max()+.6)]; A,E=g[:,0],g[:,1]; d=E-A; t=np.clip(((w[:,None]-A)*d).sum(2)/((d**2).sum(1)+1e-12),0,1); D=np.sqrt((((A+t[...,None]*d)-w[:,None])**2).sum(2)).min(1)
            out[k]=np.where(s3.wet(w,A,E),-D,D)
        return out
    def floor(s,tau):
        """the face from the back of the hollow down: places (across, up) and the lip's tip"""
        g=s.at(tau); xs=np.arange(-.2,3.2,.03); F=[]; tip=None
        for x in xs:
            m=(g[:,0,0]>x)!=(g[:,1,0]>x); s_=g[m]; y=np.sort(s_[:,0,1]+(x-s_[:,0,0])*(s_[:,1,1]-s_[:,0,1])/(s_[:,1,0]-s_[:,0,0]+1e-12))
            if not len(y): continue
            if len(y)>=3 and y[-1]-y[0]>.05: tip=x
            F.append((x,y[0],len(y)))
        if tip is None: return [],None
        a=next(x for x,y,n in F if n>=3); return [(x,y) for x,y,n in F if a-.02<=x<=tip+.35],tip
LEAST=-10; DEEP=.25
def fit(H,P0,P,tau,slant,grid=False):
    """grid: rule 8's own turns and tilts; otherwise turn, tilt (from LEAST degrees, + toward the beach) and place move freely with the board's edge DEEP m under at most"""
    up=P0[:,1]>.35; leg=(P0[:,1]>.18)&~up; F,tip=H.floor(tau)
    if not F: return None
    FX=np.array([f[0] for f in F]); FY=np.array([f[1] for f in F]); thin=np.zeros(len(P),bool); thin[::5]=True
    def f(v,quick=False):
        yaw,roll,x=v; M=p.rot(yaw,roll,0); W=P@M.T+np.array([0,np.interp(x,FX,FY)+.05,x]); rel=W[:,2]+slant*W[:,0]
        if np.median(rel[up])>tip-.1: return -9.
        if not grid and H.gap(BOARD@M.T+np.array([0,np.interp(x,FX,FY)+.05,x]),tau,slant).min()<-DEEP: return -5.
        q=thin if quick else np.ones(len(P),bool); a=H.gap(W[up&q],tau,slant).min(); b=H.gap(W[leg&q],tau,slant).min()+.15 if (leg&q).any() else 9; return float(min(a,b))
    G=sorted(((f((yaw,roll,x),True),yaw,roll,x) for yaw in ((.2,.45) if grid else (0,.15,.3,.45)) for roll in ((0,.15,.3,.5) if grid else (np.radians(LEAST),0,.15,.3,.5)) for x in FX[::1 if grid else 2]),reverse=True)
    if grid: return max((f(g[1:]),)+g[1:] for g in G[:12])
    best=None
    for g0 in (G[0],G[min(len(G)-1,10)]):
        w=np.array(g0[1:],float); c=f(w); st=np.array([.1,.12,.05])
        while st[2]>.008:
            moved=False
            for k in range(3):
                for sg in (1,-1):
                    n=w.copy(); n[k]+=sg*st[k]
                    if not(-.2<=n[0]<=.6 and np.radians(LEAST)-1e-6<=n[1]<=.9 and FX[0]<=n[2]<=FX[-1]): continue
                    e=f(n)
                    if e>c+1e-4: w,c,moved=n,e,True
            if not moved: st=st/2
        if best is None or c>best[0]: best=(c,)+tuple(w)
    return best
def hold(o,step):
    run=b=0
    for g in o: run=run+1 if g is not None and g>=0 else 0; b=max(b,run)
    return b*step
if __name__=='__main__':
    # RUN[:HEIGHT[,HEIGHT]] LEAST[,LEAST] VARIANT...
    name,_,hs=sys.argv[1].partition(':'); step=.25/V
    for ht in ([float(x) for x in hs.split(',')] if hs else [None]):
        H=Hollow(name,ht); TA=np.arange(.10,H.T-.012,step); print(name,'wave',round(H.H,2),'m, falls',round(H.T,2),'s; seconds:',' '.join(f'{t:.2f}' for t in TA),flush=True)
        for lim in sys.argv[2].split(','):
            for v in sys.argv[3:]:
                LEAST=0 if lim=='rule' else float(lim); P0=FULL if v.startswith('full') else SKIN; P=low(P0,int(v[4:])/100); R=[fit(H,P0,P,t,.1,lim=='rule') for t in TA]; o=[None if r is None else r[0] for r in R]; k=max(range(len(o)),key=lambda i:-9 if o[i] is None else o[i])
                print(f'  tilt from {lim:>4s} {v:7s} {P[:,1].max():.2f} m holds {hold(o,step):.2f} s |',' '.join('--' if g is None or g<-1 else f'{g*100:+.0f}' for g in o),'| at best: turn, tilt',np.round(np.degrees(R[k][1:3])),'ahead of crest',round(R[k][3],2),flush=True)
