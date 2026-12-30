# overtop.py FILE HAND… : what the feet carry right after the highest nose and where it comes from. By step round the highest nose (0): the feet's force in body weights, up | to the beach | along the crest; the board's speed up and to the beach; the
# water's under it; how fast each grows, g (over 5 steps); the board's own way through that water across the crest; what the feet's force would be with the board going as the water does (`carried`): |a_water + g|
import json,sys,numpy as np
f=sys.argv[1]; L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); G=9.81
for d in L[1:]:
    if d.get('name') not in sys.argv[2:]: continue
    x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t'); up=np.degrees(np.arcsin(np.clip(2*(c('qy')*c('qz')-c('qx')*c('qw')),-1,1))); k0=int(np.where(c('snap')>.05)[0][0]); up=np.abs(up) if False else -np.degrees(np.arcsin(np.clip(2*(c('qx')*c('qw')-c('qy')*c('qz')),-1,1)))
    k=k0+int(np.argmax(up[k0:k0+45])); F=np.c_[c('fx'),c('fy'),c('fz')]; mg=np.hypot(np.hypot(F[k,0],F[k,1]),F[k,2])/c('load')[k]; F=F/mg
    body=np.c_[c('bx'),c('by'),c('bz')]; vb=np.gradient(body,1/60,axis=0); dif=lambda a:np.array([(a[min(j+2,len(a)-1)]-a[max(j-2,0)])/((min(j+2,len(a)-1)-max(j-2,0))/60) for j in range(len(a))])/G
    vz,vy,wz,wy=c('vz'),c('vy'),c('flowz'),c('flowy'); az,ay,uz,uy=dif(vz),dif(vy),dif(wz),dif(wy); vx=c('vx'); ax=dif(vx)
    print(d['name'],f"highest nose {up[k]:.0f} at {t[k]:.2f} s, crest {c('crest')[k]:.1f} m/s, weight {mg:.0f} N"); print('   s     load  feet up/beach/along | board up beach along m/s | water up beach | grows, g: board up beach along, water up beach | carried | across through the water | legs ext rate | tilt bank nose | ahead')
    for j in range(k-12,min(k+25,len(t)),2):
        s=-1 if False else 1
        print(f"{t[j]-t[k]:+.2f} {c('load')[j]:6.2f}  {F[j,1]:+.2f} {F[j,2]:+.2f} {F[j,0]:+.2f} | {vy[j]:+.1f} {vz[j]:+.1f} {vx[j]:+.1f} | {wy[j]:+.1f} {wz[j]:+.1f} | {ay[j]:+.2f} {az[j]:+.2f} {ax[j]:+.2f}, {uy[j]:+.2f} {uz[j]:+.2f} | {np.hypot(1+uy[j],uz[j]):.2f} | {vz[j]-wz[j]:+.1f} {vy[j]-wy[j]:+.1f} | {c('ext')[j]:+.2f} {c('legRate')[j]:+.1f} | {c('tilt')[j]:.0f} {c('bank')[j]:.0f} {up[j]:.0f} | {c('ahead')[j]:.1f}")
