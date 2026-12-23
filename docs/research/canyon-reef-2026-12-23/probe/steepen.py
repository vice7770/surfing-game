# steepen.py <run> <t> : the sea's own water with the steep face laid on it ahead of the white, by moving the face's points across shore at their own height (offline trial; nothing in the game).
import sys, numpy as np
from above import frames
from face import section, H as H0
def own(name,T):
    t,z0,a=min(frames(name),key=lambda q:abs(q[0]-T)); eta=(a[...,0].astype(float)-100)/40; w=np.where(a[...,1]>=250,0,a[...,1]/200.0); rows,nx=eta.shape
    from PIL import Image
    k=np.ones(3)/3; eta=np.apply_along_axis(lambda v:np.convolve(np.pad(v,1,'edge'),[.25,.5,.25],'valid'),0,eta)
    return t,z0,eta,w,400/nx
def front(eta,w,z0,dx,lo=60,hi=255):
    rows,nx=eta.shape; zs=z0+np.arange(rows); m=(zs<-35)&(zs>-215); best=None
    for c in range(int(lo/dx),int(hi/dx)):
        r=np.where(m&(w[:,c]>0.15))[0]
        if len(r) and not (w[max(0,r[0]-6):r[0]+10,c+1:c+int(8/dx)]>0.15).any():
            h=eta[max(0,r[0]-6):r[0]+4,c].max()
            if best is None or h>best[0]: best=(h,c,r[0])
    return best[1],best[2]
def steep(name,T,keep=0.5):
    """keep: how much of the shape's change is taken by the crest moving toward the beach (1: the water keeps its volume; 0: the crest stays, the foot comes in)."""
    t,z0,eta,w,dx=own(name,T); rows,nx=eta.shape; c0,k0=front(eta,w,z0,dx); fx=c0*dx-200; Q=np.linspace(0,1,200); out=[]; lanes=[]; k=k0
    for c in range(nx):
        out.append((np.arange(rows)+z0,eta[:,c].copy()))
    for c in list(range(c0,min(nx,c0+int(15/dx))))+list(range(c0-1,max(0,c0-int(13/dx)),-1)):
        if c==c0-1: k=k0
        lo=max(3,k-7); e=eta[:,c]; top=lo+int(np.argmax(e[lo:k+7])); k=top; end=top+3+int(np.argmin(e[top+3:top+16])); s=c*dx-200-fx; H=e[top]-e[end]
        if H<0.7: continue
        p=e[top-1:top+2]; den=p[0]-2*p[1]+p[2]; off=0 if den==0 else 0.5*(p[0]-p[2])/den; zc=z0+top+np.clip(off,-.5,.5)
        qz=np.minimum.accumulate(np.clip((e[top:end+1]-e[end])/H,0,1)); zz=z0+np.arange(top,end+1,1.0); zz[0]=zc
        zown=np.interp(Q[::-1],qz[::-1],zz[::-1])[::-1]-zc # distance ahead of the crest at each height, own; Q rising
        zown=np.interp(-Q,-qz,zz)-zc
        y,h=section(max(s,0)); m=y>=0; ys=np.interp(-Q,-h[m][:240]/H0,y[m][:240])*(H/H0)
        x=abs(min(s,0)); g=(1-np.clip((s-10)/4,0,1))*(1-np.clip((x-6)/6,0,1)); g=g*g*(3-2*g)
        znew=(1-g)*zown+g*ys; area=np.trapezoid(zown-znew,Q)*H; shift=keep*area/H
        lanes.append((s,H,g,shift,znew[np.argmin(abs(Q-.05))],np.degrees(np.arctan(H*np.gradient(Q)/np.maximum(1e-6,-np.gradient(znew)))).max()))
        # rebuilt line: the back stretched over 12 m, the face, the flat ahead meeting the sea's own over 10 m
        zb=np.arange(rows)+z0; back=zb<zc; zb2=zb[back]+shift*np.clip(1-(zc-zb[back])/12,0,1)
        foot=zc+shift+znew[0]; af=np.arange(foot+.5,zc+zown[0]+14,1.0); src=zc+zown[0]+(af-foot)*((14)/(zc+zown[0]+14-foot)); ahead=np.interp(src,zb,e); far=zb>zc+zown[0]+14
        out[c]=(np.concatenate([zb2,zc+shift+znew[::-1],af,zb[far]]),np.concatenate([e[back],e[end]+Q[::-1]*H,ahead,e[far]]))
    return dict(t=t,z0=z0,eta=eta,w=w,dx=dx,front=fx,lines=out,lanes=lanes)
if __name__=='__main__':
    for keep in (0,.5,1):
        r=steep(sys.argv[1],float(sys.argv[2]),keep)
        print(f"{sys.argv[1]} t {r['t']:.1f}, white at x {r['front']:.0f}, share taken by the crest {keep}")
        for l in sorted(r['lanes']):
            if round(l[0])%2==0 and l[0]>=-8: print('   %4.0f m ahead: height %.2f, share of the new shape %.2f, crest moves %.1f m, foot %.1f m ahead of it, steepest %.0f deg'%l) if keep==1 else None
        print('   most the crest moves: %.1f m'%max(l[3] for l in r['lanes']))
