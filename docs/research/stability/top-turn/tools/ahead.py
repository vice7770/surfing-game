# ahead.py FILE "HAND" FROM TO STEP : how far in front of the crest, the nose from above, the speed and the crest's own speed along one ride
import json,sys,numpy as np
f,H,a,b,s=sys.argv[1:6]; L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t')
ab=-(np.degrees(np.arctan2(2*(c('qx')*c('qz')+c('qw')*c('qy')),1-2*(c('qx')**2+c('qy')**2)))+90); cz=c('z')-c('ahead')
for u in np.arange(float(a),float(b),float(s)):
    i=int(np.searchsorted(t,u)); j=min(len(t)-1,i+12); h=max(0,i-12); print(f"{t[i]:5.2f} ahead {c('ahead')[i]:4.1f} m nose {ab[i]:4.0f} v {c('through')[i]:4.1f} to the beach {c('vz')[i]:4.1f} crest {np.median(np.diff(cz[h:j]))*60:4.1f} m/s face height {c('faceHeight')[i]:4.2f} place {c('face')[i]:4.2f} tilt {c('tilt')[i]:3.0f} lean {c('bank')[i]:4.0f}")
