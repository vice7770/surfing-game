# cols.py FILE HAND FROM TO STEP COLUMN… : the named columns of one ride between two times (s after the stand)
import json,sys,numpy as np
f,H,a,b,s=sys.argv[1:6]; L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W)
print('t     ',' '.join(f'{k:>8s}' for k in sys.argv[6:]))
for j in np.where((x[:,0]>=float(a))&(x[:,0]<=float(b)))[0][::int(s)]: print(f'{x[j,0]:.3f}',' '.join(f'{x[j,C.index(k)]:8.3f}' for k in sys.argv[6:]))
