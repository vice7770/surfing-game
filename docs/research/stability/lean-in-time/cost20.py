"""cost20.py: does a first turn that leans in quicker cost falls? The same waves, L2 or the pump from the stand on with the new rise, the stick at 0.2, 0.5 and 1 s after the stand (80, 80 then 120, and 120 degrees a second asked).
Down within 1, 2 and 3 s of the stick, by 5 s after the stand, and the nose 45 degrees round and still up half a second later."""
from base import *
def fell(m,k):
    x=[m[k]['fell'],m[k]['lost']]; x=[y for y in x if y is not None]; return min(x) if x else 99
def turned(r,A,m,k):
    if A not in r: return False
    n0=r[A][3]
    for i in sorted(r):
        if i>A and r[i][3]-n0>=45: return fell(m,k)>i/20+.5
    return None
for size in('big','medium'):
    R,m=load(size)
    for n,hs in(('L2, 1 s of stick',['l2-%s+path']),('L2, 2 s',['l2-%st+path']),('pump, 1 s',STANCES['pump']),('pump, 2 s',['p3i-%st+path','p3r-%st+path']),('R2, 1 s',['r2-%s']),('R2, 2 s',['r2-%st'])):
        sets={s:{(k[0],k[1],h%'X') for k in R for h in hs if k[2]==h%s} for s in('0.2','0.5','1')}
        use=[s for s in sets if sets[s]]; both=set.intersection(*[sets[s] for s in use]) if use else set()
        for s in use:
            K=[(a,b,h.replace('X',s)) for a,b,h in both]; T=float(s)
            d=[sum(fell(m,k)<T+x for k in K) for x in(1,2,3)]
            print('%-7s %-18s stick %-3s s: of %3d down within 1, 2, 3 s of the stick %3d %3d %3d | by 5 s after the stand %3d'%(size,n,s,len(K),*d,sum(fell(m,k)<5 for k in K)))
# the lean-in at the quick pace against the board's speed as the stick goes over
print()
for size in('big','medium'):
    R,m=load(size)
    for n,hs,at in(('L2, stick 1 s',['l2-1+path','l2-1t+path'],20),('L2, stick 0.2 s',['l2-0.2+path','l2-0.2t+path'],4),('pump, stick 1 s',[h%'1' for h in STANCES['pump']],20),('pump, stick 0.2 s',[h%'0.2' for h in STANCES['pump']],4)):
        W={}
        for k in R:
            if k[2] in hs and at in R[k] and at+19 in R[k]: W.setdefault(k[:2],[]).append((R[k][at][2],R[k][at+6][7],R[k][at+10][7],R[k][at+16][7],R[k][at+19][3]-R[k][at][3]))
        X=sorted(tuple(med([a[i] for a in v]) for i in range(5)) for v in W.values()); t=len(X)//3
        for i,part in enumerate((X[:t],X[t:-t],X[-t:])):
            print('%-7s %-18s %-7s third of the waves: board %4.1f m/s as the stick goes over, lean %2.0f %2.0f %2.0f after 0.3, 0.5, 0.8 s, nose %2.0f after 0.95 s'%(size,n,('slowest','middle','fastest')[i],*[med([x[j] for x in part]) for j in range(5)]))
