"""ctrl20.py: down within 0.5, 1 and 1.5 s of the stick, the stick at 0.2 s against 1 s, the same waves; nothing held is the control (the same pace of 80 degrees a second in both)."""
from base import *
def fell(m,k):
    x=[y for y in(m[k]['fell'],m[k]['lost']) if y is not None]; return min(x) if x else 99
for size in('big','medium'):
    R,m=load(size)
    for n,hs in(('nothing held',['none-%s']),('R2',['r2-%s']),('L2',['l2-%s+path']),('pump',STANCES['pump'])):
        both=set.intersection(*[{(k[0],k[1],h) for k in R for h in hs if k[2]==h%s} for s in('0.2','1')]); s_='%-7s %-13s'%(size,n)
        for s in('0.2','1'):
            K=[(a,b,h%s) for a,b,h in both]; T=float(s); s_+=' | stick %-3s s, %3d rides: %s'%(s,len(K),' '.join('%3d'%sum(T<=fell(m,k)<T+x for k in K) for x in(.5,1,1.5)))
        print(s_)
