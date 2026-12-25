"""rate20.py: is the lean what the turn waits for? The nose 0.96 s after the stick and 0.96 s after the turn's own start (the nose going the right way at 0.5 rad/s or more), and how fast it goes round beside the
pace a leaning body allows: g*tan(lean)/speed. The turns with two seconds of stick, so the stick is held all the way."""
from split20 import *
H={'R2':['r2-%st'],'L2':['l2-%st+path'],'pump':['p3i-%st+path','p3r-%st+path']}
def at(r,A,t,c):
    a=A+int(t*20); f=t*20-int(t*20); p,q_=r.get(a),r.get(a+1)
    if p is None or q_ is None: return None
    return p[c]+(q_[c]-p[c])*f
for size in('big','medium'):
    R,m=load(size)
    for s0 in('0.2','1'):
        A=round(float(s0)*20)
        for st_,hs in H.items():
            W={}; 
            for h in hs:
                for k in R:
                    if k[2]!=h%s0: continue
                    r=R[k]; fell=m[k]['fell']; alive=lambda t: fell is None or fell>A/20+t
                    if A not in r: continue
                    d=dict()
                    if alive(1.0): 
                        v=at(r,A,.96,3); d['nose +0.96']=None if v is None else v-r[A][3]
                    s=next((i for i in range(2,40) if A+i+1 in r and (r[A+i+1][3]-r[A+i-1][3])/0.1>=28.65),None)
                    if s is None: 
                        W.setdefault('never starts',{}).setdefault(k[:2],[]).append(1); continue
                    d['start']=s/20
                    if alive(s/20+1.0) and A+s+20 in r:
                        d['nose 0.96 after start']=at(r,A+s,.96,3)-r[A+s][3]
                        ii=range(s,s+20)
                        d['rate rad/s']=math.radians(d['nose 0.96 after start'])/.96
                        d['speed in']=r[A+s][2]; d['speed out']=r[A+s+19][2]
                        d['lean mid']=med([r[A+i][7] for i in ii]); d['roll mid']=med([r[A+i][5] for i in ii]); d['load']=med([r[A+i][10] for i in ii])
                        d['side g']=med([r[A+i][1]*math.radians(r[A+i+1][4]-r[A+i-1][4])/.1/G for i in ii])
                        d['rate/lean pace']=med([math.radians(r[A+i+1][3]-r[A+i-1][3])/.1/(G*math.tan(math.radians(r[A+i][7]))/r[A+i][1]) for i in range(s+4,s+20) if r[A+i][7]>10])
                    for n,v in d.items():
                        if v is not None: W.setdefault(n,{}).setdefault(k[:2],[]).append(v)
            if 'start' not in W: continue
            print('%-7s %-5s stick %s s (2 s held): '%(size,st_,s0)+' | '.join('%s %.2f (%d)'%(n,med([med(x) for x in W[n].values()]),len(W[n])) for n in ('nose +0.96','start','nose 0.96 after start','rate rad/s','speed in','speed out','lean mid','roll mid','side g','load','rate/lean pace') if n in W))
print('\nthe real surfers (Forsyth 2024, 835 bottom turns): 99 degrees in 0.96 s, 1.9 rad/s, 7.3 m/s in, rail 42 degrees; g*tan(42)/7.3 =',round(9.81*math.tan(math.radians(42))/7.3,2),'rad/s')
for v in(6,7,8,9,10,11):
    print('at',v,'m/s: 90 degrees in 0.96 s asks for a lean of',round(math.degrees(math.atan(v*math.radians(90)/.96/G))),'degrees; a lean of 38, 45 degrees held from the first moment gives',round(math.degrees(G*math.tan(math.radians(38))/v)*.96),round(math.degrees(G/v)*.96),'degrees')
