"""The straight ride beside the real numbers: top over the ground / Dally 2001; through the water / Paine 1974; seconds over Dally's line; the speed 3 s after the stand."""
import sys; sys.path.insert(0,sys.argv[1])
import numpy as np, budget as B
rides,_=B.load(sys.argv[2:]); T={}
for r in rides:
    if r.name!='own': continue
    H=(r['crestY']-r['footY']); b=np.hypot(r['vx'],r['vz'])*3.6; e=min(r.end,r.k0+180); s=slice(r.k0,e); k=r.k0+int(np.argmax(b[s])); D=3.6*1.93*np.sqrt(9.81*H[r.k0])
    f=r.vec('flow'); w=np.sqrt((r['vx']-f[:,0])**2+(r['vy']-f[:,1])**2+(r['vz']-f[:,2])**2)*3.6
    T.setdefault(r.sea[0],[]).append((H[r.k0],D,b[k],b[k]/D,(b[s]>D).sum()/60,np.nanmax(w[s]),b[min(e,len(b)-1)],b[s].mean(),r['cy'][0]-r['cy'][k]))
for k,v in T.items():
    v=np.array(v); print(k,len(v),'waves; height, Dally, top, top/Dally, s over Dally, top through water, at 3 s, mean 0-3 s, fall from getting up'); print('  middle',np.round(np.median(v,0),2)); print('  least ',np.round(v.min(0),2)); print('  most  ',np.round(v.max(0),2))
