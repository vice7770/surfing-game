# distinct.py FILES : the hands of a live grid without those that press at the same steps as another; what comes of them by the low turn's begin, let-go and throw as ridden
import json,sys,numpy as np,collections
seen={}
for f in sys.argv[1:]:
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r')
    for d in L[1:]:
        if 'at' not in d or ' C ' not in d['name']: continue
        x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t'); sn=np.where(c('snap')>.05)[0]
        if not len(sn): continue
        k0=sn[0]; th=[i for i in range(k0,len(x)) if c('stick')[i]<-.03]; lo=[i for i in range(len(x)) if t[i]>9.2 and c('stick')[i]>.03]
        if not th: continue
        key=(round(t[lo[0]],2),round(t[k0],2),round(t[th[0]]-t[k0],2)); 
        if key in seen: continue
        ab=-(np.degrees(np.arctan2(2*(c('qx')*c('qz')+c('qw')*c('qy')),1-2*(c('qx')**2+c('qy')**2)))+90); q=[c(k) for k in ('qx','qy','qz','qw')]; se=np.degrees(np.arctan2(2*(q[1]*q[2]-q[3]*q[0]),-2*(q[0]*q[2]+q[3]*q[1])))
        k=k0+12; e=len(t) if d.get('fell') is None else min(len(t),int(np.searchsorted(t,d['fell']))); e2=min(e,k0+80); top=k+int(np.argmax(np.where(np.abs(ab[k:e2])<100,se[k:e2],-99))); g=lambda v:next((i for i in range(top,e) if se[i]<=v),None); l0,l20,l45=g(0),g(-20),g(-45); ok=l0 is not None and np.nanmin(c('load')[top:l0+1])>=.35 and np.nanmin(c('through')[top:l0+1])>=2 and np.nanmax(np.degrees(np.arctan2(c('hz')-c('z'),c('hy')-c('y')))[k:l0+1])<=80
        seen[key]=('45' if ok and l45 is not None and t[l45]-t[top]<=.65 else '20' if ok and l20 is not None and t[l20]-t[top]<=.65 else 'level' if ok else 'no',round(se[top]),d.get('test'),round(t[l45]-t[top],2) if l45 else None)
n=collections.Counter(v[0] for v in seen.values()); print(len(seen),'different hands',dict(n))
for S in sorted({k[0] for k in seen}):
    TH=sorted({k[2] for k in seen if k[0]==S}); print(f'low turn from {S}; throw after the press:',TH)
    for L in sorted({k[1] for k in seen if k[0]==S}): print(f'   press {L:.2f}: '+'  '.join(f"{seen[(S,L,h)][0]:>5s} {seen[(S,L,h)][1]:3d} {(seen[(S,L,h)][2] or '-')[:5]:5s}" if (S,L,h) in seen else ' '*15 for h in TH))
