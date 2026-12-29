import sys,os; sys.path.insert(0,sys.argv[1])
from lib import *
A=[];P=[]
for r in runs('fin',['b1','b2','b3','m1','m2','m3']):
    n=r.name.split()
    if n[0]!='count' or n[4]!='fin' or n[2]!='1' or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None or i<20 or i+40>=len(r.t): continue
    y,p=c(r,'qy'),None
    qx,qy,qz,qw=(c(r,k) for k in('qx','qy','qz','qw')); pitch=np.degrees(np.arcsin(2*(qw*qx-qy*qz)*-1))  # nose up +
    way=-(r.nose-r.nose[i]); w=-c(r,'wy')*57.3
    A.append([np.array([g[i+k] for k in(0,3,6,9,12,18,24,36)]) for g in(-c(r,'active'),-c(r,'sentTwist'),-c(r,'sentAnkle'),-c(r,'copx')*1000,-c(r,'twist'),pitch,w,way,-(r.roll-r.roll[i]))])
A=np.array(A); print(len(A),'turns; at 0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.6 s, middle; + into the turn')
for k,t in enumerate(('hips: active','hips: sent','ankle sent','press across mm','trunk twist','nose up deg','nose rate','nose','roll')): print('%-16s'%t,' '.join('%7.2f'%v for v in np.median(A[:,k],0)))
wr=-A[:,7].min(1)
for k,t in((0,'active mean 0-0.2 s'),(3,'press across mean 0-0.2'),(5,'nose up at the stick')): v=A[:,k,:5].mean(1); print(t,'r with the wrong way = %.2f'%np.corrcoef(v,wr)[0,1])
q=np.argsort(A[:,5,0]); m=len(q)//3
for g in range(3): s=q[g*m:(g+1)*m]; print('nose up %.0f deg: wrong way %.1f, hips %.0f N m at 0.1 s, press %.0f mm'%(np.median(A[s,5,0]),np.median(wr[s]),np.median(A[s,0,2]),np.median(A[s,3,2])))
