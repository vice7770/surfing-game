"""What decides whether an arrival is turned (README, "Speed falls out, the way up stays"): the share of real turns against the speed, what the crest does in the 0.5 s before the throw, and how the board goes up the wave, every wave by itself (ranks within the wave).
usage: why.py <set.json> <tries.json of tries.py, or -> <rides of night.ts (.jsonl), or -> <runs of top.ts with the paths (do: 'arrive', path: 1)...>   The home low turns of the movements are left out. The throw is taken 0.3 s after the crest is 4.5 m behind."""
import collections,json,sys
import numpy as np
MV,TR,NI=sys.argv[1:4]; HOME={h for m in json.load(open(MV)) for h in m['home']}; L={}; rng=np.random.default_rng(3)
for f in sys.argv[4:]:
    for d in map(json.loads,filter(str.strip,open(f))):
        if d['kind']=='arrival': L[d['name']]=(d,np.array([[np.nan if x is None else x for x in q] for q in d['path']],float))
def feat(n):
    """Path columns: 1 speed over the water, 2 over the ground, 3 heading, 5 height, 6 m in front of the crest, 7 lean, 9 slope under the board, 20 the face's height in m, 21 the wall in front."""
    d,p=L[n]; t=d['t']; at=lambda s,c: float(np.interp(t+s,p[:,0],p[:,c])); up=lambda s: at(s,5)*at(s,20)
    return {'speed':d['through'],'speed at the throw':at(.3,1),'speed over the ground':at(.3,2),'crest comes, m/s, 0.5 s':(at(-.2,6)-at(.3,6))/.5,'crest comes, last 0.2 s':(at(.1,6)-at(.3,6))/.2,'crest behind, m':at(.3,6),'board rises in 0.5 s, m':up(.3)-up(-.2),'height at the throw':at(.3,5),'m still to rise':(1-at(.3,5))*at(.3,20),'face grows in 0.5 s, m':at(.3,20)-at(-.2,20),'face height, m':at(.3,20),'below the line, crest 4.5 m behind':-d['above'],'below the line at the throw':-at(.3,3),'lean':abs(at(.3,7)),'wall, crest 4.5 m behind':d['wall'],'wall in front at the throw':at(.3,21),'slope under the board':at(.3,9)}
def rk(x): _,i,c=np.unique(x,return_inverse=True,return_counts=True); return (np.cumsum(c)-(c+1)/2)[i]
def within(x,g):
    x=np.asarray(x,float); z=np.zeros(len(x))
    for q in set(g): k=g==q; r=rk(x[k]); z[k]=(r-r.mean())/k.sum()
    return z
corr=lambda a,b: float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-12))
def shuffled(y,g):
    z=y.copy()
    for q in set(g): k=np.flatnonzero(g==q); z[k]=y[rng.permutation(k)]
    return z
S=[]
if TR!='-': t=json.load(open(TR)); H=np.concatenate([np.array(v['hit'])[:,:,1] for v in t['of'].values()]); S.append(('tries',{n:float(H[:,i].mean()) for i,n in enumerate(t['lows']) if n in L and n not in HOME}))
if NI!='-':
    a=collections.Counter(); b=collections.Counter()
    for d in map(json.loads,filter(str.strip,open(NI))):
        if d['kind']=='turn' and d['name'] in L: a[d['name']]+=d['real']; b[d['name']]+=d['of']
    S.append(('night',{n:a[n]/b[n] for n in b}))
R=[]
for nm,s in S:
    n=list(s); g=np.array([x.split('|')[0] for x in n]); F=[feat(x) for x in n]; y=within([s[x] for x in n],g); X={k:within([f[k] for f in F],g) for k in F[0]}; nul=[shuffled(y,g) for _ in range(400)]
    print(f'{nm}: {len(n)} arrivals, mean share of real turns {np.mean(list(s.values())):.3f}; by chance one thing reaches {np.percentile([abs(corr(X["speed"],z)) for z in nul],95):.2f}, the best of all {np.percentile([max(abs(corr(x,z)) for x in X.values()) for z in nul],95):.2f}'); R.append((nm,s,n,g,F,{k:corr(x,y) for k,x in X.items()}))
for k in sorted(R[0][5],key=lambda k:-abs(sum(r[5][k] for r in R))): print(f'  {k:36s}',' '.join(f'{r[0]} {r[5][k]:+.2f}' for r in R))
print('share of real turns in the lowest, middle and highest third of each wave')
for k in('speed','crest comes, m/s, 0.5 s','board rises in 0.5 s, m','height at the throw','below the line at the throw'):
    for nm,s,n,g,F,_ in R:
        for w in sorted(set(g)):
            m=np.flatnonzero(g==w)
            if len(m)>8: v=np.array([F[i][k] for i in m]); q=np.array([s[n[i]] for i in m]); print(f'  {k:30s} {nm} {w:6s}',[f'{v[i].min():.2f} to {v[i].max():.2f}: {q[i].mean():.2f}' for i in np.array_split(np.argsort(v,kind="stable"),3)])
