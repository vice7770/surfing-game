# keysof.py FILE.jsonl "HAND" : the hand of a stored ride in short: the stick's mean and range per half second, the nose from above and the speed there; never the whole list
import json,sys,numpy as np
f,H=sys.argv[1:3]; L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); R=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:R[:,C.index(k)]; t=c('t'); ab=-(np.degrees(np.arctan2(2*(c('qx')*c('qz')+c('qw')*c('qy')),1-2*(c('qx')**2+c('qy')**2)))+90)
for a in np.arange(0,11.5,.5):
    i=(t>=a)&(t<a+.5); print(f"{a:4.1f} stick {c('stick')[i].mean():5.2f} ({c('stick')[i].min():5.2f} to {c('stick')[i].max():5.2f}) L2 {c('l2')[i].mean():.1f} R2 {c('r2')[i].mean():.1f} | nose {ab[i].mean():4.0f} ({ab[i].min():4.0f} to {ab[i].max():4.0f}) | lean {c('bank')[i].mean():4.0f} | v {c('through')[i].mean():4.1f} | crest behind {c('ahead')[i].mean():4.1f}")
i=(t>=1.6)&(t<8.9); print('1.6 to 8.9: mean stick',round(c('stick')[i].mean(),2),'changes of sign',int((np.diff(np.sign(c('stick')[i]))!=0).sum()))
