"""first20.py: which limit each ride meets first after the stick goes over, and when. Until 30 degrees of lean, or 0.8 s."""
from split20 import *
import collections
def first(r,A):
    """[(what, seconds, lean then)] in the order they come, up to 30 degrees of lean or 0.8 s"""
    out=[]; seen=set(); reach={}
    capped=None
    for i in range(0,17):
        p=r.get(A+i)
        if p is None: break
        def hit(n):
            if n not in seen: seen.add(n); out.append((n,i/20,p[7]))
        if i>=1:
            if p[8]>=100: hit('feet at the inside edge')
            if p[8]<=-100: hit('feet at the outside edge')
            if p[10]<0.3: hit('light feet')
            if p[13] is not None and p[13]<0.1: hit('balance nearly gone')
            if p[26] is not None and p[26]==1: hit('grip')
        for L in(10,20,30):
            if p[7]>=L and L not in reach: reach[L]=i/20
        if p[7]>=30: break
    return out,reach
for size in('big','medium'):
    R,m=load(size)
    print('=====',size)
    for s0 in('0.2','0.5','1'):
        A=round(float(s0)*20)
        for st_ in('nothing held','R2','L2','pump'):
            K=[k for h in STANCES[st_] for k in R if k[2]==h%s0 and A in R[k]]
            if not K: continue
            c=collections.Counter(); tm={}; L30=[]; none_=0; L20=[]
            older=0; ramp=[]
            for k in K:
                o,reach=first(R[k],A); r=R[k]
                n=o[0][0] if o else 'none by 30 degrees or 0.8 s'; c[n]+=1; tm.setdefault(n,[]).append((o[0][1],o[0][2]) if o else (reach.get(30,.8),30))
                L30.append(reach.get(30)); L20.append(reach.get(20))
                sh=[r[A+i][29] for i in range(0,5) if A+i in r]; older+=med(sh)<0.5
                full=max(r[A+i][30] for i in range(0,17) if A+i in r); ramp.append(next(i/20 for i in range(0,17) if A+i in r and r[A+i][30]>=.9*full))
            g=lambda v:'%.2f s (%d of %d)'%(med([x for x in v if x is not None]),len([x for x in v if x is not None]),len(v)) if [x for x in v if x is not None] else '-'
            print('%-13s stick %s s, %3d rides: '%(st_,s0,len(K))+'; '.join('%s %d (%.2f s, lean %.0f)'%(n,x,med([t[0] for t in tm[n]]),med([t[1] for t in tm[n]])) for n,x in c.most_common())+' || lean 20 after '+g(L20)+', 30 after '+g(L30)+' | the ask at nine tenths after %.2f s | the older balance holds more than half in the first 0.2 s: %d'%(med(ramp),older))
