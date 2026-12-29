# the rides of ride.ts: runs(tag, seas) gives every ride with its rows (r.c('through')), its lines and the moments the time map's rules found (r.tops)
import json,glob,os,math,statistics as S
import numpy as np
B=os.environ.get('TT','.')+'/'; G=9.81
class Ride:
    def c(s,k): return s.a[:,s.I[k]].astype(float)
def runs(tag,seas=None):
    out=[]
    for f in sorted(glob.glob(B+'runs/'+tag+'-*.jsonl')):
        sea=f[:-6].split('-')[-1].split('_')[0]
        if seas and sea not in seas: continue
        L=[json.loads(l) for l in open(f)]; I={c:i for i,c in enumerate(L[0]['columns'])}; W=len(I)
        M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r') if os.path.getsize(f[:-6]+'.f32') else None
        for l in L:
            if l['kind']!='ride' or not l['count']: continue
            r=Ride(); r.__dict__.update(l); r.sea=sea; r.I=I; r.a=np.array(M[l['at']*W:(l['at']+l['count'])*W]).reshape(-1,W); r.a=r.a[r.c('phase')==3]
            if len(r.a)<5: continue
            lines(r); out.append(r)
    return out
def lines(r):
    x,y,z,w=(r.c(k) for k in('qx','qy','qz','qw')); nx,ny,nz=2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)
    r.t=r.c('t'); r.seen=np.where(np.hypot(nx,ny)<.3,np.nan,np.degrees(np.arctan2(ny,-nx))); r.round=np.degrees(np.unwrap(np.arctan2(-nz,-nx))); r.up=np.degrees(np.arcsin(np.clip(ny,-1,1)))
    r.vg=np.hypot(r.c('vx'),r.c('vz')); n=len(r.t); k=min(6,(n-1)//2); r.rate=np.full(n,np.nan)
    if k>0: r.rate[k:n-k]=(r.round[2*k:]-r.round[:n-2*k])/(2*k/60)   # nose from above over 0.2 s, deg/s, + toward the wave
    r.pull=np.radians(r.rate)*r.vg/G
def at(r,t): i=int(np.searchsorted(r.t,t-1e-3)); return i if i<len(r.t) else None
def mid(x): x=[v for v in x if v is not None and np.isfinite(v)]; return S.median(x) if x else float('nan')
def throw(r):
    """s after the stand at which the stick first goes over to the beach's side"""
    j=np.nonzero(r.c('stick')<-.05)[0]; return r.t[j[0]] if len(j) else None
