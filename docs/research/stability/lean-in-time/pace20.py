"""pace20.py: what the pace of the lean asked is worth by itself. The stick at 0.2 s (80 degrees a second) against the stick at 1 s (120 with L2, up to 160 with R2 pressed), at the same speed of the board as the stick goes over:
every wave of the first against the waves of the second whose board does the same within 0.5 m/s (middle of those), then the middle over the waves. By size and stance; one number a wave."""
from base import *
def waves(R,hs,at):
    W={}
    for k in R:
        if k[2] in hs and at in R[k] and at+19 in R[k]:
            r=R[k]; W.setdefault(k[:2],[]).append((r[at][2],r[at+6][7],r[at+10][7],r[at+16][7],r[at+19][3]-r[at][3],min(r[i][13] for i in range(at,at+13) if i in r and r[i][13] is not None)))
    return [tuple(med([a[i] for a in v]) for i in range(6)) for v in W.values()]
for size in('big','medium'):
    R,m=load(size)
    for n,a,b in(('L2',['l2-0.2+path','l2-0.2t+path'],['l2-1+path','l2-1t+path']),('pump',[h%'0.2' for h in STANCES['pump']],[h%'1' for h in STANCES['pump']]),('nothing held (both 80)',['none-0.2'],['none-1']),('R2',['r2-0.2','r2-0.2t'],['r2-1','r2-1t'])):
        A,B=waves(R,a,4),waves(R,b,20); D=[]
        for x in A:
            near=[y for y in B if abs(y[0]-x[0])<=.5]
            if len(near)>=3: D.append([med([y[i] for y in near])-x[i] for i in range(6)]+[x[0]])
        if not D: continue
        f=lambda i:'%+.0f (%+.0f to %+.0f)'%(med([d[i] for d in D]),q([d[i] for d in D],.25),q([d[i] for d in D],.75))
        print('%-7s %-23s %2d of %2d waves have a match, board %.1f m/s: lean after 0.3 s %s, 0.5 s %s, 0.8 s %s, nose after 0.95 s %s, lowest bar in 0.6 s %+.2f'%(size,n,len(D),len(A),med([d[6] for d in D]),f(1),f(2),f(3),f(4),med([d[5] for d in D])))
