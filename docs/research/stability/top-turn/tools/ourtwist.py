# ourtwist.py FILE HAND… : our surfer's shoulders over the hips round the highest nose (as the beach sees it), + to the turn's side, with the board's direction from above
import json,sys,numpy as np
A=sys.argv[1:]
for f,H in zip(A[::2],A[1::2]):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t'); fx=2*(c('qx')*c('qz')+c('qw')*c('qy')); fy=2*(c('qy')*c('qz')-c('qw')*c('qx')); fz=1-2*(c('qx')**2+c('qy')**2); n=np.degrees(np.arctan2(fy,-fx)); ab=np.degrees(np.unwrap(np.arctan2(-fz,-fx))); k0=int(np.where(c('snap')>.05)[0][0]); up=c('phase')==3; k=k0+int(np.argmax(np.where(up[k0:k0+50],n[k0:k0+50],-99))); th=next(j for j in range(k0,len(t)) if c('stick')[j]<-.5)
    print(H,f'highest nose {n[k]:.0f} at {t[k]:.2f}; let go and press {t[k0]-t[k]:+.2f}, throw {t[th]-t[k]:+.2f}'); print('  '+'  '.join(f"{t[j]-t[k]:+.2f}: {c('twist')[j]:.0f} ({-(ab[j]-ab[k]):+.0f})" for j in range(max(0,k-36),min(len(t),k+26),3)))
