# toldreached.py FILE HAND… -- … : what the wall's turn asks of the body in its three parts and what the body does: shoulders over hips, upper body over hips, where the feet press across the board, legs; at the end of each part and the most in it
import json,sys,numpy as np
A=sys.argv[1:]; it=iter(A)
for f,H in zip(it,it):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t')
    b=int(np.where(c('snap')>.05)[0][0]); th=next(j for j in range(b,len(t)) if c('stick')[j]<-.5); fx=2*(c('qx')*c('qz')+c('qw')*c('qy')); fy=2*(c('qy')*c('qz')-c('qw')*c('qx')); n=np.degrees(np.arctan2(fy,-fx)); best=-99
    for j in range(th,len(t)):
        best=max(best,n[j])
        if (t[j]-t[th]>.08 and n[j]<best-3) or t[j]-t[th]>.44: break
    p3=j; up=np.where(c('phase')==3)[0][-1]; e=min(up,p3+24)
    print(H,f"button {t[b]:.2f}, throw {t[th]:.2f}, nose turned {t[p3]:.2f}, to {t[e]:.2f}")
    for nm,a,z in (('wound up',b,th),('thrown',th,p3),('after',p3,e)):
        print(f"  {nm:9s} "+'; '.join(f"{k} end {c(k)[z]:+.2f}, {c(k)[a:z+1].min():+.2f} to {c(k)[a:z+1].max():+.2f}" for k in ('twist','swing','copx','ext','rest','sentAnkle')))
