"""Does what is felt as the button goes down tell which of sixteen movements turns this start (README, "Practice")? Reads `found/sixteen.json` (written from `choice.py`'s rides): whole states are held out, the pay of each movement is learned from the others, the best told one is taken.
usage: chooser.py <sixteen.json>"""
import json,sys
import numpy as np
D=json.load(open(sys.argv[1]))['starts']; bits=lambda k:np.array([[int(c) for c in x[k]] for x in D],float); R,G,A=bits('real'),bits('good'),np.array([x['pay'] for x in D]); S=np.array([x['low'] for x in D]); U=sorted(set(S)); n,m=R.shape
def learned(X,Y,Z,far=1.5,noise=4.): k=lambda a,b:np.exp(-.5*((a[:,None]-b[None])**2).sum(2)/far**2); return Y.mean(0)+k(Z,X)@np.linalg.solve(k(X,X)+noise*np.eye(len(X)),Y-Y.mean(0))
def chosen(X,Y,seed):
    f=np.random.default_rng(seed).permutation(len(U))%10; fold=np.array([f[U.index(x)] for x in S]); pick=np.zeros(n,int); one=pick.copy()
    for k in range(10): a,b=fold!=k,fold==k; mu,sd=X[a].mean(0),(X[a].std(0)+1e-6)*np.sqrt(X.shape[1]); pick[b]=learned((X[a]-mu)/sd,Y[a],(X[b]-mu)/sd).argmax(1); one[b]=R[a].mean(0).argmax()
    i=np.arange(n); return [R[i,pick].mean(),G[i,pick].mean(),R[i,one].mean(),G[i,one].mean()]
print(n,'starts of',len(U),'states; real and good in 100: the fit',(100*R[:,0].mean()).round(1),(100*G[:,0].mean()).round(1),'| any of them',(100*R.max(1).mean()).round(1),(100*G.max(1).mean()).round(1)); print('each movement',(100*R.mean(0)).round().astype(int),'| starts by how many turn them',np.bincount(R.sum(1).astype(int),minlength=m+1))
for name,k in(('the nine feels','key'),('feels, changes and own parts, 0.1 s late','felt')):
    for what,Y in(('real turns',R),('pay',A)): z=100*np.mean([chosen(np.array([x[k] for x in D]),Y,s) for s in range(20)],0); print(name,'learned on',what+': chosen',z[:2].round(1),'| the best one of the other states',z[2:].round(1))
