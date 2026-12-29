# over.py TAG [seas] [each]: a stick thrown straight over in ordinary riding (plansO.py), pair by pair: the same hand on the same wave in every arm. Only pairs whose surfer still stands at the throw in all arms.
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict
a=sys.argv[2:]; each='each' in a; seas=[x for x in a if x!='each'] or None; D=defaultdict(dict); arms=[]
def read(r):
    st=r.c('stick'); w=np.nonzero(st>.3)[0]
    if not len(w): return None
    j=[i for i in np.nonzero(st<-.3)[0] if i>w[0]]
    if not j: return None
    o=j[0]; t0=r.t[o]; n=len(r.t); bk=r.c('bank'); f=99 if r.fell is None else r.fell; end=n if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); at=lambda d:int(np.argmin(abs(r.t-t0-d)))
    up=next((r.t[i]-t0 for i in range(o,end) if bk[i]>=0),None); k=at(.8)
    # how far the nose has come back toward the beach 0.8 s after the throw, and the balance left at the least in the 1.5 s after it
    return dict(lean0=bk[o],up=up,fell=f,alive=f-t0,low=float(r.c('reserve')[o:min(end,at(1.5)+1)].min()) if end>o else 0,back=float(r.round[o:k+1].max()-r.round[k]) if t0+.8<=min(f,r.t[-1]) else None,face=r.c('face')[o])
for r in runs(sys.argv[1],seas):
    b=read(r)
    if r.arm not in arms: arms.append(r.arm)
    D[r.sea,r.wave,r.name][r.arm]=b
P={k:v for k,v in D.items() if len(v)==len(arms) and all(v.values()) and all(b['alive']>0 for b in v.values())}
T=[(k,v) for k,v in P.items() if v[arms[0]]['lean0']<-20]
def table(name,L):
    if not L: return
    print(name,'pairs',len(L))
    for m in arms:
        B=[v[m] for _,v in L]; q=lambda k:mid([b[k] for b in B if b[k] is not None])
        print(f"   {m:8s} upright {sum(b['up'] is not None for b in B)}, {q('up'):.2f} s | back in 0.8 s {q('back'):.0f} deg | falls within 1 s {sum(b['alive']<1 for b in B)}, 1.5 s {sum(b['alive']<1.5 for b in B)}, 3 s {sum(b['alive']<3 for b in B)} | up at 5 s {sum(b['fell']>5 for b in B)}, at 7 s {sum(b['fell']>7 for b in B)} | least balance, middle {q('low'):.2f}")
    if len(arms)==2:
        d=[v[arms[1]]['alive']-v[arms[0]]['alive'] for _,v in L]; e=[min(9,v[arms[1]]['fell'])-min(9,v[arms[0]]['fell']) for _,v in L]
        print(f"   {arms[1]} against {arms[0]}: falls 0.25 s or more sooner {sum(x<=-.25 for x in e)}, later {sum(x>=.25 for x in e)}, the same {sum(abs(x)<.25 for x in e)}")
table('all, leaning 20 or more at the throw:',T)
for g in('b','m'): table({'b':'Big:','m':'Medium:'}[g],[x for x in T if x[0][0][0]==g])
if each:
    for w in('r2','l2','tall'): table(w,[x for x in T if x[0][2].startswith(w)])
    for t in('1.2','1.7','2.3','3.0'): table('thrown at '+t,[x for x in T if x[0][2].split()[2]==t])
