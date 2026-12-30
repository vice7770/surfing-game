# firstdiff.py A.jsonl HAND_A B.jsonl HAND_B [ROWS] : the first rows of two stored rides that are not the same to the last bit, and in what
import json,sys,numpy as np
def get(f,H):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); return C,np.array(M[d['at']*W:(d['at']+d['count'])*W]).reshape(-1,W)
C,a=get(*sys.argv[1:3]); D,b=get(*sys.argv[3:5]); assert C==D; n=min(len(a),len(b)); d=(a[:n]!=b[:n])&~(np.isnan(a[:n])&np.isnan(b[:n])); r=np.where(d.any(axis=1))[0]
if not len(r): print('the same to the last bit,',n,'rows'); sys.exit()
for i in range(r[0],min(n,r[0]+int(sys.argv[5]) if len(sys.argv)>5 else r[0]+4)):
    j=np.where(d[i])[0]; print(f"row {i} t {a[i,0]:.4f} stick {a[i,C.index('stick')]:.3f}: {len(j)} columns:",' '.join(f"{C[k]} {a[i,k]:.7g}|{b[i,k]:.7g}" for k in j[:40]))
