import sys,os; sys.path.insert(0,sys.argv[1])
from lib import *
A=[]
for r in runs('fin',['b1','b2','b3','m1','m2','m3']):
    n=r.name.split()
    if n[0]!='count' or n[4]!='fin' or n[2]!='1' or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None or i<20 or i+40>=len(r.t): continue
    psi=np.radians(r.nose); ax,az=np.cos(psi),-np.sin(psi)            # the board's left, level
    slip=np.degrees(np.arctan2(c(r,'side'),np.maximum(1,c(r,'through')))) # + sideways to the board's left
    push=-(c(r,'fx')*ax+c(r,'fz')*az)                                  # the feet's push on the board to its left, N
    f=lambda g:-np.array([g[i+k]-(g[i] if 0 else 0) for k in(0,3,6,9,12,18,24,36)])   # + into the turn (right)
    A.append([f(push),f(push)-f(push)[0],f(slip)-f(slip)[0],f(c(r,'wy')*57.3)])
A=np.array(A); print(len(A),'turns; at 0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.6 s; middle; + into the turn')
for k,t in enumerate(('feet push N','.. since stick','slip since stick','nose rate')): print('%-18s'%t,' '.join('%7.1f'%v for v in np.median(A[:,k],0)))
