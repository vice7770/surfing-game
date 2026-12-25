"""area20.py: how far round the first second takes the board, out of the lean alone. The only sideways push on the body is the one along the line from the feet to its middle: load * g * sin(lean to where the feet press).
So the way of travel turns by the sum of that over the speed; what the board does the wrong way at first is in it. First on the rows, against what was measured; then with other leans in place of the ridden ones."""
from base import *
g=9.81
def turned(r,A,n,lean=None,flat=False):
    """degrees round after n twentieths, from the lean (ridden, or lean(t) in degrees with the load of a held turn)"""
    s=0
    for i in range(A,A+n):
        a,b=r.get(i),r.get(i+1)
        if a is None or b is None: return None
        def push(p,t):
            if lean is None:
                th=math.radians(p[7]); return p[10]*g*math.sin(th+(-p[8]/1000/p[28] if flat else 0))/max(3,p[1])
            return g*math.tan(math.radians(lean(t)))/max(3,p[1])
        s+=(push(a,(i-A)/20)+push(b,(i+1-A)/20))/2/20
    return math.degrees(s)
if __name__=='__main__':
    for size in('big','medium'):
        R,m=load(size)
        for n,hs in(('nothing held',['none-%s']),('R2',['r2-%s']),('L2',['l2-%s+path']),('pump',STANCES['pump'])):
            for s in('0.2','0.5','1'):
                A=round(float(s)*20); W={}
                for k in R:
                    if k[2] not in [h%s for h in hs]: continue
                    r=R[k]
                    if A not in r or A+19 not in r: continue
                    x=turned(r,A,19); y=turned(r,A,19,flat=True)
                    if x is None: continue
                    W.setdefault(k[:2],[]).append((x,y,r[A+19][3]-r[A][3],r[A+19][4]-r[A][4]))
                if not W: continue
                V=[tuple(med([a[i] for a in v]) for i in range(4)) for v in W.values()]
                print('%-7s %-13s stick %-3s s: %2d waves | from the lean %3.0f, with the place of the feet %3.0f | nose %3.0f, way of travel %3.0f | wave by wave the first less the way of travel %+.0f (%+.0f to %+.0f)'%(size,n,s,len(V),*[med([v[i] for v in V]) for i in range(4)],med([v[1]-v[3] for v in V]),q([v[1]-v[3] for v in V],.25),q([v[1]-v[3] for v in V],.75)))
