# livediff.py A.jsonl B.jsonl "HAND" : how far two stored rides of one hand are apart, by the time after the stand
import json,sys,numpy as np
def get(f,H):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); d=next(l for l in L if l.get('name')==H); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); return C,np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W),d
C,a,da=get(sys.argv[1],sys.argv[3]); _,b,db=get(sys.argv[2],sys.argv[4] if len(sys.argv)>4 else sys.argv[3]); n=min(len(a),len(b)); ix=[C.index(k) for k in 'xyz']; t=a[:n,0]; ap=1000*np.linalg.norm(a[:n,ix]-b[:n,ix],axis=1)
print('fell',da['fell'],db['fell'],'first row apart',ap[0],'mm'); 
for x in (1,3,5,8.5,9.5,10.4,10.6,10.8,11,11.3): i=np.searchsorted(t,x); print(f"{x:5.1f} s {ap[i]:9.3f} mm" if i<n else '')
