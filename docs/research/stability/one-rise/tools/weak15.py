"""weak15.py <later-ends.jsonl.gz>: the weak spot of the new rise by the wave: the slow pump on Big and Medium with the stick at 1.0 to 1.3 s and from 1.4 s on; and L2 alone over all sticks."""
import sys,json,gzip
from math import comb
E={}
for l in gzip.open(sys.argv[1],'rt'):
    o=json.loads(l)
    if o['stand'] is None: continue
    x=[v for v in((o['fell']-o['stand']) if o['fell'] is not None else None,o['lost']) if v is not None]; E[(o['form'],o['size'],o['sea'],o['wave'],o['hand'])]=min(x) if x else 99
def c(a,b): n=a+b; return min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1
for size in('big','medium'):
    for name,way,sticks in(('slow pump, stick 1.0 to 1.3 s','p6r',('1','1.1','1.2','1.3')),('slow pump, 1.4 to 2.0 s','p6r',('1.4','1.5','1.6','2')),('pump from 0.3 s, 1.0 to 2.0 s','p3i',('1','1.1','1.2','1.3','1.4','1.5','1.6','2')),('L2 alone, 1.0 to 2.0 s','l2',('1','1.1','1.2','1.3','1.4','1.5','1.6','2'))):
        W={}; a=b=n=s=l=0
        for k,v in E.items():
            if k[0]!='today' or k[1]!=size or k[4] not in {f'{way}-{t}' for t in sticks}: continue
            o=E[('final',)+k[1:]]; n+=1; a+=v<5; b+=o<5; s+=v<5<=o; l+=o<5<=v; W[k[2:4]]=W.get(k[2:4],0)+(o<5)-(v<5)
        f=sum(x<0 for x in W.values()); m=sum(x>0 for x in W.values()); print(f'{size:6s} {name:32s} {a:3d} -> {b:3d} of {n}; saved {s}, lost {l}; fewer on {f} waves, more on {m} of {len(W)}, chance {c(f,m):.3f}')
