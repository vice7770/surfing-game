# the picture against the ride (onestep.ts's rows): the miss of one tick by lean, load, speed and depth; and a new law fitted on part of the seas and tried on the others
import sys,numpy as np
C=['ride','k','t']+[f'x{i}' for i in range(10)]+['u0','u1','v','depth','rail','tilt','load','press']+[f'n{i}' for i in range(10)]+[f'w{i}' for i in range(10)]+[f'y{i}' for i in range(10)]
I={c:i for i,c in enumerate(C)}; W=len(C); D=180/np.pi; ST=[1,3,4,5]
def read(f): return np.fromfile(f,dtype=np.float32).reshape(-1,W).astype(float)
def col(a,c): return a[:,I[c]]
def terms(a,load=False):
    h=lambda v,m: np.clip(v,-m,m)
    x=[col(a,f'x{i}') for i in range(10)]; v=col(a,'v')
    p,pd,t,td,r,b=h(x[0],1.25),h(x[1],3.5),h(x[2],1.3),h(x[3],2.5),h(x[4],3),h(x[5],.5); w=h(v-10,4)/5; A=abs(p); q=abs(t)
    F=[p,p*A,p**3,pd,pd*A,pd*p*p,b,b*A,b*p*p,r,r*A,r*p*p,t,t*q*q,td,td*q,p*w,p*A*w,b*w,r*w,pd*w,b*A*w,x[6],x[7],x[8],x[9]/100]
    if load:
        L=np.clip(col(a,'load'),0,2.2)-1; F+=[L*p,L*p*A,L*t,L*r,L*b,L*x[8],L*np.sign(p)*0+L*x[6]]
    return np.stack(F,1)
def target(a): return np.stack([(col(a,f'y{i}')-col(a,f'n{i}'))*60 for i in ST],1)
def law(a): return np.stack([(col(a,f'w{i}')-col(a,f'n{i}'))*60 for i in ST],1)
def fit(X,Y,lam=1e-3):
    s=np.sqrt((X**2).mean(0))+1e-12; Z=X/s; cut=np.quantile(abs(Y),.97,axis=0); Y=np.clip(Y,-cut,cut)
    return np.linalg.solve(Z.T@Z+lam*len(X)*np.eye(X.shape[1]),Z.T@Y)/s[:,None]
def show(a,named,by,edges,names=('board roll','body lean','board turn','slide')):
    s=np.sign(col(a,'x2')); s[s==0]=1; T=target(a)*s[:,None]; b=by(a)
    print('miss (went less told, mean, and the middle size), rad/s2 (slide rad/s):',' | '.join(names))
    for lo,hi in zip(edges,edges[1:]):
        m=(b>=lo)&(b<hi)
        if m.sum()<60: continue
        o='%6.4g..%-6.4g %6d'%(lo,hi,m.sum())
        for n,P in named:
            E=T[m]-P[m]*s[m,None]; o+=' || '+n+' '+' '.join('%6.2f/%5.2f'%(E[:,k].mean(),np.median(abs(E[:,k]-E[:,k].mean()*0))) for k in range(4))
        print(o)
