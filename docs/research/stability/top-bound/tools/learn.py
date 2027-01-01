"""What a hand can learn from many random ones (README, "A hand that sees the wave"): for each stretch of seconds the crest seems away, what the surfer will be as the button goes down, from what the hand sees (`eyes.ts`, `seenAt`) and the sticks still to come; straight sums over the features, their squares and products, with a price on their size.
usage: learn.py <out.json> <Crouch|Low> <full 0|1> <rides.json...>   rides: [{ st, start, key, t, path }], a row a tenth of a second as `top.ts` (do: 'sees', more) gives it."""
import json,sys,itertools
import numpy as np
SPANS=[[0,1],[1,2],[2,4],[4,7],[7,12]]; EDGES=[.55,.75,.9,1.05,1.25,1.5,1.8,2.2,2.8]; WINDOWS=[[-30,-18],[12,36],[45,200],[-50,5.2],[4.2,50]]; WHAT=[2,3,6,1,4]
def rows(o,full,lag,rng):
    p=o['a']; k=lag//6; out=[]; ea,et=(rng.normal(0,4),rng.normal(0,.08)) if lag else (0.,0.)
    for i in range(k+2,len(p)-1):
        if p[i,0]>o['t']-.02: break
        j=i-k; d,c=p[j,16],p[j,17]; x=[p[j,1]-ea,(p[j,1]-p[j-1,1])/.1,(p[j-1,1]-p[j-2,1])/.1,d+et*max(0,c),c,p[i,0],*[p[max(0,i-q),7] for q in range(4)]]
        if full: x+=[p[j,4],p[j-1,4],p[j,8],p[j-1,8],p[j,9],p[j,11],p[j-1,11],p[j,12],p[j,13],p[j,3],p[j,6],p[j,5]]
        u=[p[min(len(p)-1,i+1+q),7] for q in range(12)]; x+=[float(np.mean(u[a:b])) for a,b in SPANS]; out.append((x[3]/max(4,x[4])-lag/60,x))
    return out
def quad(Z,i,j): return np.c_[Z,Z[:,i]*Z[:,j],np.ones(len(Z))]
def fit(A,Y,lam): R=lam*np.eye(A.shape[1]); R[-1,-1]=1e-6; return np.linalg.solve(A.T@A+R,A.T@Y)
if __name__=='__main__':
    OUT,ST,FULL=sys.argv[1],sys.argv[2],int(sys.argv[3]); LAG=0 if FULL else 12; rng=np.random.default_rng(4); D=[o for f in sys.argv[4:] for o in json.load(open(f)) if o['st']==ST and o.get('key') and o.get('path')]; S=[]
    for g,o in enumerate(D):
        o['a']=np.array([[np.nan if q is None else q for q in r] for r in o['path']],float); y=[o['key'][k] for k in WHAT]
        for _ in range(1 if FULL else 2): S+=[(s,x,y,g) for s,x in rows(o,FULL,LAG,rng)]
    s=np.array([a[0] for a in S]); X=np.nan_to_num(np.array([a[1] for a in S],float)); Y=np.array([a[2] for a in S],float); g=np.array([a[3] for a in S]); Y[:,0]=Y[:,0].clip(-70,25); Y[:,1]=Y[:,1].clip(-90,120); Y[:,3]=Y[:,3].clip(0,12); bins=[]; n=X.shape[1]; i,j=np.triu_indices(n)
    print(ST,'full' if FULL else 'a player','rides',len(D),'right2',sum(1 for o in D if -30<o['key'][2]<=-18 and 12<=o['key'][3]<=36 and o['key'][6]>=45 and o['key'][4]>=4.2 and o['key'][1]<5.2))
    for lo,hi in zip(EDGES[:-1],EDGES[1:]):
        m=(s>=lo-.05)&(s<hi+.05); A,B,G=X[m],Y[m],g[m]; mu,sd=A.mean(0),A.std(0)+1e-6; Q=quad((A-mu)/sd,i,j); best=None
        for lam in(30,100,300,1000,3000):
            r=np.zeros_like(B)
            for f in range(4): tr=G%4!=f; r[~tr]=B[~tr]-Q[~tr]@fit(Q[tr],B[tr],lam)
            e=r.std(0)
            if best is None or (e/B.std(0)).sum()<(best[1]/B.std(0)).sum(): best=(lam,e)
        C=fit(Q,B,best[0]); bins.append(dict(lo=lo,hi=hi,mean=mu.round(5).tolist(),std=sd.round(5).tolist(),i=i.tolist(),j=j.tolist(),coef=C.T.round(6).tolist(),off=best[1].round(4).tolist())); print('  crest %.2f to %.2f s away: n %d, price %d, off: nose %.1f, turning %.0f, wall %.0f, comes %.1f, speed %.1f   (spread %.0f, %.0f, %.0f, %.1f, %.1f)'%(lo,hi,m.sum(),best[0],*best[1],*B.std(0)))
    sticks=[0,.33,.67,1]; plans=[list(p) for p in itertools.product(sticks,repeat=5)]; json.dump(dict(l2=int(ST=='Crouch'),r2=int(ST=='Low'),full=bool(FULL),lag=LAG,sticks=sticks,plans=plans,bins=bins,spans=SPANS,windows=WINDOWS,**{'from':.7}),open(OUT,'w'))
