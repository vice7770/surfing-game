"""medium9.py: Medium's lead on all nine seas: `along` from the owner's start and the two places beside it (starts 0 to 2), read exactly as in medium7.py. Seas 1 to 6 alone have to give the numbers of the README again."""
import json,sys,collections,statistics as st
from math import comb
sys.argv=['x','m9']; src=open('medium7.py').read().split("print('runs'")[0]
exec(src)
def tail(a,n,b,m):
    k=a+b; return sum(comb(m,x)*comb(n,k-x) for x in range(b,min(k,m)+1) if 0<=k-x<=n)/comb(n+m,k) if k else 1.
sea=lambda r:int(r.run[1])
for name,lo,hi in(('seas 1 to 6',1,6),('seas 7 to 9',7,9),('all nine',1,9)):
    T={}
    for m in('old','new'):
        a=[r for r in of('along',m) if r.start<=2 and lo<=sea(r)<=hi]; low=[r for r in a if r.front is not None and r.front<16]; e=[r for r in a if r.life<3]; el=[r for r in e if r in low]; o=[r for r in a if r.start==0]; eo=[r for r in o if r.life<3]
        s={r.key:r for r in of('straight',m)}; es=[r for r in a if r.key in s and s[r.key].life<3]
        W=collections.defaultdict(list)
        for r in a: W[r.wave].append(r)
        ew=sum(any(r.life<3 for r in v) for v in W.values()); share=st.mean([st.mean([r.life<3 for r in v]) for v in W.values()])
        T[m]=(len(low),len(a),len(e),len(el),len(eo),len(o),ew,len(W))
        print(f"{name:12s} {m}: front under 16 deg {len(low)} of {len(a)}, middle {st.median([r.front for r in a if r.front is not None]):.1f} (owner's start {st.median([r.front for r in o if r.front is not None]):.1f}); early {len(e)} of {len(a)} (by the wave {100*share:.0f} %, on {ew} of {len(W)} waves), on a flat front {len(el)}; straight on too {len(es)}; owner's start: early {len(eo)} of {len(o)}")
    o,n=T['old'],T['new']; print(f"      chance: flat fronts by the surfer {tail(o[0],o[1],n[0],n[1]):.4f}; early falls, owner's start {tail(o[4],o[5],n[4],n[5]):.4f}; waves with an early fall {tail(o[6],o[7],n[6],n[7]):.4f}; early on a steeper front {n[2]-n[3]} of {n[1]-n[0]}, on a flat one {n[3]} of {n[0]}")
