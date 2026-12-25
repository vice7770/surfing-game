"""split20.py: where each ride's lean comes from. The body over its feet is a weight on a leg (the game's own: a point at `tall` over the feet), so its place across, y = tall*sin(lean), goes by
y'' = load*g/(tall*cos lean) * (y - feet) - a, a = how the feet (the board) are carried toward the inside. The equation is linear: y = (how it stood) + (what the feet pressed) + (what the board did, the rest)."""
from base import *
G=9.81; N=10
def parts(r,A,upto):
    """from the row A on: a list of (y, own, feet, board) in metres and the leg, every 0.05 s"""
    ps=[r.get(A+i) for i in range(-1,upto+2)]
    if any(p is None or p[C['tall']] is None or p[C['feet']] is None or p[C['load']] is None for p in ps[1:upto+1]): return None
    Y=[None if p is None else p[C['tall']]*math.sin(math.radians(p[7])) for p in ps]
    y0=Y[1]; v0=(Y[2]-Y[0])/0.1 if Y[0] is not None else (Y[2]-Y[1])/0.05
    own=[y0,v0]; ft=[0.0,0.0]; out=[(Y[1],y0,0.0,0.0,ps[1][C['tall']])]
    for i in range(1,upto):
        a,b=ps[i],ps[i+1]; h=0.05/N
        for j in range(N):
            f=(j+0.5)/N
            lam=(a[10]*(1-f)+b[10]*f)*G/((a[28]*(1-f)+b[28]*f)*math.cos(math.radians(a[7]*(1-f)+b[7]*f)))
            press=(a[8]*(1-f)+b[8]*f)/1000
            for s,u in((own,0.0),(ft,press)):
                s[1]+=h*lam*(s[0]-u); s[0]+=h*s[1]
        out.append((Y[i+1],own[0],ft[0],Y[i+1]-own[0]-ft[0],b[C['tall']]))
    return out
def board_push(r,A,i):
    """how fast the board's own path bends: metres a second squared toward the inside, from the way it travels (turned about the course)"""
    a,b=r.get(A+i-1),r.get(A+i+1)
    if a is None or b is None: return None
    return (a[1]+b[1])/2*math.radians(b[4]-a[4])/0.1
if __name__=='__main__':
    S=['nothing held','R2','L2','pump']
    for size in('big','medium'):
        R,m=load(size)
        for at in('0.2','0.5','1'):
            A=round(float(at)*20)
            for st_ in S:
                rows={}
                for h in STANCES[st_]:
                    for k in R:
                        if k[2]!=h%at: continue
                        o=parts(R[k],A,18)
                        if o is None: 
                            o=parts(R[k],A,12)
                            if o is None: continue
                        for i,d in enumerate(o):
                            deg=lambda x:math.degrees(math.asin(max(-1,min(1,x/d[4]))))
                            rows.setdefault(i,{}).setdefault(k[:2],[]).append((deg(d[0]),deg(d[1]),deg(d[2]),deg(d[3]),board_push(R[k],A,i)))
                if not rows: continue
                s='%-7s %-13s stick %s s (%d waves)'%(size,st_,at,len(rows[0]))
                for i in(4,6,8,10,12,16):
                    if i not in rows: continue
                    v=[[med([x[c] for x in w if x[c] is not None]) for w in rows[i].values()] for c in range(5)]
                    s+='  | +%.1f: %3.0f = %+3.0f %+4.0f %+4.0f'%(i/20,med(v[0]),med(v[1]),med(v[2]),med(v[3]))
                print(s)
