# ridestep.py FILE.jsonl "HAND" FROM TO STEP : one ride of live.ts step by step from the button
import json,sys,numpy as np
f,H,a,b,st=sys.argv[1:6]; a,b,st=float(a),float(b),int(st); L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); R=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:R[:,C.index(k)]; tt=c('t'); k0=int(np.argmax(c('snap')>.05)); t0=tt[k0]
rate=np.gradient(c('bank'),tt); up=np.degrees(np.arcsin(np.clip(2*(c('qy')*c('qz')-c('qx')*c('qw')),-1,1))); ab=-(np.degrees(np.arctan2(2*(c('qx')*c('qz')+c('qw')*c('qy')),1-2*(c('qx')**2+c('qy')**2)))+90)
print('==',H,'fell',d['fell'],d.get('test'),'button at',round(t0,3)); print('    t stick snap | nose seen above | tilt roll bank rate | copx  ank | load  ext  v    spin ahead face shld trunk rail grip wetted')
for i in range(0,len(tt),st):
    t=tt[i]-t0
    if a<=t<=b: print(f"{t:5.2f} {c('stick')[i]:5.2f} {c('snap')[i]:4.1f} | {-up[i]:4.0f} {ab[i]:5.0f} | {c('tilt')[i]:4.0f} {c('roll')[i]:4.0f} {c('bank')[i]:4.0f} {rate[i]:4.0f} | {c('copx')[i]*100:5.1f} {c('rawAnkle')[i]:5.1f} | {c('load')[i]:4.2f} {c('ext')[i]:5.2f} {c('through')[i]:4.1f} {c('spin')[i]:5.0f} {c('ahead')[i]:4.1f} {c('face')[i]:4.2f} {c('shoulders')[i]:4.0f} {c('swing')[i]:4.0f} {c('rail')[i]:5.1f} {c('grip')[i]:4.2f} {c('wetted')[i]:4.2f}")
