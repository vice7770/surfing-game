# filmsteps.py file.ride.json [TAG "name"]: the moments of a film ride with their step numbers (0 = the ride file's first row), and the same moments of the running-sea ride its hand comes from
import json,sys; sys.path.insert(0,sys.path[0]); from lib import *
j=json.load(open(sys.argv[1])); A=np.array([[np.nan if v is None else v for v in r] for r in j['rows']],float); st=j['stand']+j['placed']; keys=j['hand']['keys']
def moments(t,rd,seen,bank,stick,face,fell):
    n=len(t) if fell is None else int(np.searchsorted(t,fell-1e-3)); w=next(i for i in range(n) if stick[i]>.3); o=next(i for i in range(w,n) if stick[i]<-.3); k=o+int(np.argmax(rd[o:min(n,o+90)]))
    f=lambda a,ok:next((i for i in range(a,n) if ok(i)),None)
    return dict(throw=o,upright=f(o,lambda i:bank[i]>=0),highest=k,along=f(k,lambda i:rd[i]<=0),below20=f(k,lambda i:rd[i]<=-20),below45=f(k,lambda i:rd[i]<=-45),fall=None if fell is None else n)
def nose(q):
    x,y,z,w=q; nx,ny,nz=2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y); return np.degrees(np.unwrap(np.arctan2(-nz,-nx))),np.where(np.hypot(nx,ny)<.3,np.nan,np.degrees(np.arctan2(ny,-nx)))
t=A[:,0]-st; ok=t>=-1e-3; rd,seen=nose(A[:,5:9].T); base=int(np.argmax(ok)); rd=rd-360*np.round(rd[base]/360)
held=np.array([next((k[1] for k in reversed(keys) if k[0]<=x+1e-6),0) for x in t]); bank=np.array(j['bank']); fell=None if j.get('fell') is None else j['fell']-j['stand']
M=moments(t[base:],rd[base:],seen[base:],bank[base:],held[base:],None,fell)
print(j['name'],'stand at step',base,f"({j['stand']:.3f} s after the placing), fell",None if fell is None else round(fell,3),j.get('cause'),'| rows',len(A),'grids',len(j['grids']))
src=next((r for r in runs(sys.argv[2],None) if r.name==sys.argv[3] and abs(r.placed-j['placed'])<=1e-3),None) if len(sys.argv)>3 else None; L={} if src is None else moments(src.t,src.round,src.seen,src.c('bank'),src.c('stick'),None,src.fell); r=src
print('' if src is None else f"the ride it comes from: fell {None if src.fell is None else round(src.fell,3)}")
for k in M:
    i,q=M[k],L.get(k)
    a='-' if i is None else (f"step {base+i:4d}, {t[base+i]:.2f} s" if base+i<len(t) else f"step {base+i}")+('' if base+i>=len(t) else f", nose {rd[base+i]:.0f} above {seen[base+i]:.0f} seen, lean {bank[base+i]:.0f}")
    b='-' if q is None or q>=len(r.t) else f"{r.t[q]:.2f} s, nose {r.round[q]:.0f} above {r.seen[q]:.0f} seen, lean {r.c('bank')[q]:.0f}"
    print(f"  {k:9s} {a:62s} | {b}")
