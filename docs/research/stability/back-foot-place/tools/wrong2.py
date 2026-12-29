import sys,os; sys.path.insert(0,sys.argv[1])
from lib import *
A=[]
for r in runs('fin',['b1','b2','m1','m2']):
    n=r.name.split()
    if n[0]!='count' or n[4]!='fin' or n[2]!='1' or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None or i<20 or i+66>=len(r.t): continue
    fx,fz=-c(r,'fx'),-c(r,'fz'); X,Z=c(r,'px')-c(r,'x'),c(r,'pz')-c(r,'z'); tq=-(Z*fx-X*fz); roll=-r.roll; rail=-r.rail; bank=-r.bank; way=-(r.nose-r.nose[i]); w=-c(r,'wy')*57.3
    A.append([np.array([g[i+k] for k in(0,6,12,18,24,36,60)]) for g in(tq,roll-roll[i],rail,bank,way,w)])
A=np.array(A); print(len(A),'turns; at 0, 0.1, 0.2, 0.3, 0.4, 0.6, 1.0 s, middle; + into the turn')
for k,t in enumerate(('feet torque N m','roll since stick','rail','body lean','nose','nose rate deg/s')): print('%-18s'%t,' '.join('%6.1f'%v for v in np.median(A[:,k],0)))
ro=A[:,1].min(1); wr=-A[:,4].min(1); print('rolled the other way, middle %.1f; with the wrong way of the nose: r = %.2f'%(np.median(ro),np.corrcoef(-ro,wr)[0,1]))
