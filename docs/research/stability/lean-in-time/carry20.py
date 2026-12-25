"""carry20.py: how the board is carried out from under the body: its sideways push (m/s2, + out of the turn) worked out from the body's own movement, and beside it what the board's path says."""
from split20 import *
S=['nothing held','R2','L2','pump']
for size in('big','medium'):
    R,m=load(size)
    for at in('0.2','0.5','1'):
        A=round(float(at)*20)
        for st_ in S:
            W={}
            for h in STANCES[st_]:
                for k in R:
                    r=R[k]
                    if k[2]!=h%at: continue
                    for i in range(0,17):
                        a,b,c=r.get(A+i-1),r.get(A+i),r.get(A+i+1)
                        if a is None or b is None or c is None or None in(a[28],b[28],c[28],b[8],b[10]): continue
                        y=[p[28]*math.sin(math.radians(p[7])) for p in(a,b,c)]
                        acc=(y[0]-2*y[1]+y[2])/0.0025
                        lam=b[10]*G/(b[28]*math.cos(math.radians(b[7])))
                        push=-(lam*(y[1]-b[8]/1000)-acc)              # out of the turn
                        path=-(a[1]+c[1])/2*math.radians(c[4]-a[4])/0.1
                        nose=(c[3]-a[3])/0.1
                        for n,v in(('push',push),('path',path),('nose/s',nose),('press out mm',-b[8])): W.setdefault((n,i),{}).setdefault(k[:2],[]).append(v)
            if not W: continue
            print('%-7s %-13s stick %s s'%(size,st_,at))
            for n,f in(('push','%+5.1f'),('path','%+5.1f'),('nose/s','%+5.0f'),('press out mm','%+5.0f')):
                print('   %-13s'%n+' '.join(f%med([med(x) for x in W[(n,i)].values()]) if (n,i) in W else '    -' for i in range(0,17)))
