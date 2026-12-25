"""held20.py: how much of the lean turns the board. In the held part of a two-second turn (0.8 to 1.6 s after the stick): the lean, where the feet press, the lean from there, the load, the speed, how fast the way of travel turns, and what the two leans would give."""
from base import *
g=9.81
for size in('big','medium'):
    R,m=load(size)
    for n,hs in(('R2',['r2-%st']),('L2',['l2-%st+path']),('pump',['p3i-%st+path','p3r-%st+path'])):
        for s in('0.2','1'):
            A=round(float(s)*20); W={}
            for k in R:
                if k[2] not in [h%s for h in hs]: continue
                r=R[k]; X=[r[i] for i in range(A+16,A+33) if i in r and r[i][10]>.3]
                if len(X)<12: continue
                a,b=X[0],X[-1]; dt=b[0]-a[0]
                W.setdefault(k[:2],[]).append((med([p[7] for p in X]),med([p[8] for p in X]),med([p[7]-math.degrees(p[8]/1000/p[28]) for p in X]),med([p[10] for p in X]),med([p[1] for p in X]),(b[4]-a[4])/dt,med([math.degrees(g*math.tan(math.radians(p[7]))/p[1]) for p in X]),med([math.degrees(p[10]*g*math.sin(math.radians(p[7])-p[8]/1000/p[28])/p[1]) for p in X]),med([p[5] for p in X])))
            V=[tuple(med([a[i] for a in v]) for i in range(9)) for v in W.values()]
            if V: print('%-7s %-5s stick %-3s s: %2d waves | lean %2.0f, rail %2.0f, feet %3.0f mm inside, so the lean that turns %2.0f, load %.2f, %4.1f m/s | way of travel %2.0f deg a second; the whole lean would give %2.0f, the lean from the feet gives %2.0f'%(size,n,s,len(V),*[med([v[i] for v in V]) for i in(0,8,1,2,3,4,5,6,7)]))
