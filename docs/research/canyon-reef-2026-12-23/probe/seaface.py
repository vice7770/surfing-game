# seaface.py <run> <t..>: the sea's own cross-section just ahead of the white on its main wave: crest, trough, the way between, steepest slope
import sys, numpy as np
from above import frames
name=sys.argv[1]; F=frames(name)
for T in map(float,sys.argv[2:]):
    t,z0,a=min(F,key=lambda q:abs(q[0]-T)); eta=(a[...,0].astype(float)-100)/40; w=np.where(a[...,1]>=250,0,a[...,1]/200.0); rows,nx=eta.shape; dx=400/nx; zs=z0+np.arange(rows)
    m=(zs<-35)&(zs>-215); best=None
    for c in range(int(60/dx),int(255/dx)):
        r=np.where(m&(w[:,c]>0.15))[0]
        if len(r) and not (w[max(0,r[0]-6):r[0]+10,c+1:c+int(8/dx)]>0.15).any():
            k=r[0]; h=eta[max(0,k-6):k+4,c].max()
            if best is None or h>best[0]: best=(h,c,k)
    if not best: print(name,t,'no white'); continue
    _,c,k=best
    for ahead in (2,6,12):
        q=min(nx-1,c+int(ahead/dx)); lo=max(0,k-8); top=lo+int(np.argmax(eta[lo:k+6,q])); e=eta[:,q]; end=top+int(np.argmin(e[top:top+16])); H=e[top]-e[end]; s=np.degrees(np.arctan((e[top:end-1]-e[top+2:end+1])/2)).max() if end-top>2 else 0
        x5=top+np.argmax(e[top:end+1]<=e[end]+.05*H)
        print(f'{name} t {t:.1f} white at x {c*dx-200:.0f}, {-zs[k]:.0f} m out; {ahead:2d} m ahead: height {H:.2f} (crest {e[top]:+.2f}, trough {e[end]:+.2f}), foot {x5-top} m ahead of the crest, steepest {s:.0f} deg')
