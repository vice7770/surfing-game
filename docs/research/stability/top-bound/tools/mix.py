"""Can movements be mixed? (README, "The table") For every pair of solved entries of `table.py` 0.3 to 0.6 apart: the movement half way between the two on the arrival nearest to their middle, beside each parent there and each parent at home; then a straight-line fit over the five nearest solved entries on the same arrivals. 20 rides each with the hand's and the sea's misses.
usage: mix.py <config.json of skills.py> <pool.json> <state.json> <out.json> [most pairs] [as parents count all with so many real of 16: 10, the solved ones]   The parents and every entry tried before are no arrivals of this test."""
import json,os,sys
import numpy as np
OUT=sys.argv[4]; PAIRS=int(sys.argv[5]) if len(sys.argv)>5 else 40; LEAST=int(sys.argv[6]) if len(sys.argv)>6 else 10; sys.argv=sys.argv[:4]+['0','0']
from importlib.machinery import SourceFileLoader
T=SourceFileLoader('table',os.path.join(os.path.dirname(os.path.abspath(__file__)),'table.py')).load_module(); S=T.S; rng=np.random.default_rng(606); R=20
s={n:d for n,d in T.st['done'].items() if d['real']>=LEAST}; N=sorted(s); Y={n:np.array(s[n]['y'],float) for n in N}; KEY={n:np.array(s[n]['key'],float) for n in N}; low=lambda n:n.split('@')[0]; used={low(n) for n in T.st['done']}
free=[n for n in T.st['keys'] if low(n) not in used]; P=sorted((T.far(KEY[a],KEY[b]),a,b) for i,a in enumerate(N) for b in N[i+1:] if low(a)!=low(b)); near=[p for p in P if .3<=p[0]<=.6]; pick=near if len(near)<=PAIRS else [near[i] for i in np.linspace(0,len(near)-1,PAIRS).astype(int)]
print('solved',len(N),'pairs 0.3 to 0.6 apart',len(near),'ridden',len(pick),'| all pairs: 10, 50, 90 of 100',np.round(np.percentile([p[0] for p in P],[10,50,90]),2) if P else None,flush=True)
def fit(k,five,ridge=.3):
    """A straight line from the key to the numbers through the five, drawn to their weighted middle where the five say nothing."""
    X=np.array([KEY[n]/T.SCALE/3 for n in five]); V=np.array([Y[n] for n in five]); x=np.array(k)/T.SCALE/3; m=X.mean(0); Z=X-m; return V.mean(0)+(x-m)@Z.T@np.linalg.solve(Z@Z.T+ridge*np.trace(Z@Z.T)/len(five)*np.eye(len(five))+1e-9*np.eye(len(five)),V-V.mean(0))
jobs=[]; who=[]; taken=set(); info=[]
def add(kind,i,y,n): jobs.extend((y,q) for q in T.draw(n,R,np.random.default_rng(9000+i*3+(kind=='home b')))); who.extend([(kind,i)]*R)
for i,(d,a,b) in enumerate(pick):
    mid=(KEY[a]+KEY[b])/2; c=min((T.far(T.st['keys'][n],mid),n) for n in free if n not in taken); taken.add(c[1]); k=T.st['keys'][c[1]]; five=sorted(N,key=lambda n:T.far(k,KEY[n]))[:5]; info.append(dict(solved=int(T.st['done'][a]['solved'])+int(T.st['done'][b]['solved']),a=a,b=b,apart=d,arrival=c[1],off=c[0],to_a=T.far(k,KEY[a]),to_b=T.far(k,KEY[b]),five=five))
    for kind,y,n in(('mixed',(Y[a]+Y[b])/2,c[1]),('parent a there',Y[a],c[1]),('parent b there',Y[b],c[1]),('home a',Y[a],a),('home b',Y[b],b),('fitted',fit(k,five),c[1]),('nearest there',Y[five[0]],c[1])): add(kind,i,np.array(y),n)
v=S.ride(jobs,T.PLAN,chunk=40); C={}
for w,o in zip(who,v): C.setdefault(w[0],[[] for _ in pick])[w[1]].append(int(S.real(o)))
for i,d in enumerate(info): d['real']={k:sum(C[k][i]) for k in C}; print({k:(round(x,2) if isinstance(x,float) else x) for k,x in d.items() if k!='five'},flush=True)
n=R*len(pick); t={k:sum(map(sum,C[k])) for k in C}; print('real of',n,t); home=(t['home a']+t['home b'])/2; there=(t['parent a there']+t['parent b there'])/2
print(f"mixed {t['mixed']} of {n}, parents on the same arrival {there:.0f}, parents at home {home:.0f}; fitted {t['fitted']}, nearest {t['nearest there']}"); json.dump(dict(info=info,total=t,of=n),open(OUT,'w'))
