"""pointrider.py: how far up the wave can a surfer go and still come back with it? A point on the straight, held Canyon wave: the slope the boards met by metres ahead of the crest, the water's own speed under it
(mass carried with the wave), the crest at 7 m/s; the path turns by the lean he has (g tan lean / speed); the lean changes at most LR deg/s; the way through the water loses D + 0.06 * sideways pull (the bench: 1.7 on the flat)."""
import math, itertools, sys
SL=[(-3,-15.4),(-2,-11.9),(-1,-5.3),(0,1.8),(1,8.3),(2,16.7),(3,18.7),(4,19.2),(5,17.2),(6,13.3),(7,10.3),(8,6.8),(9,4.7),(10,3.1),(11,1.6),(12,.9),(13,.5),(14,.2),(16,0),(40,0)]
def lerp(T,x):
    if x<=T[0][0]: return T[0][1]
    for (a,b),(c,d) in zip(T,T[1:]):
        if x<=c: return b+(d-b)*(x-a)/(c-a)
    return T[-1][1]
H={}; h=0; 
for i in range(400,-31,-1): x=i/10; H[i]=h; h+=0.1*math.tan(math.radians(lerp(SL,x)))
eta=lambda x: H[max(-30,min(400,round(x*10)))]
C=7.0; DEP=3.0; g=9.81
u=lambda x: C*eta(x)/(DEP+eta(x))
def ride(x,v,lean,h1,off,back,LR,hold=0.0,D=1.7,K=0.06,dt=1/60,back2=None,turnto=45,at=None):
    """from straight in at x m ahead with v m/s: lean `lean` until the nose has come to h1, then up at LR; the turn back (lean -back) ordered when the body is within 8 deg of plumb (or at x<=at), until the way is at turnto."""
    h=0.0; L=0.0; t=0.0; mode=0; top=(0,)*4; up=None; minx=99; vmin=99; wait=0
    while t<8:
        want={0:lean,1:0.0,2:-back}[mode]
        L+=max(-LR*dt,min(LR*dt,want-L))
        w=math.degrees(g*math.tan(math.radians(L))/max(2.5,v)); h+=w*dt
        s=math.radians(lerp(SL,x)); a=g*math.sin(s)*math.cos(s)*math.cos(math.radians(h))-D-K*abs(g*math.tan(math.radians(L)))*3
        v+=a*dt; x+=(v*math.cos(math.radians(h))+u(x)-C)*dt; t+=dt
        if mode==0 and h>=h1: mode=1
        if mode==1 and abs(L)<=8:
            if up is None: up=(h,x,v,t)
            wait+=dt
            if wait>=hold: mode=2
        if h>top[0]: top=(h,x,v,t)
        if t>1: minx=min(minx,x); vmin=min(vmin,v)
        if v<2.5 or x<0: return None,up,top,minx,vmin,t
        if mode==2 and h<=turnto: return (h,x,v,t),up,top,minx,vmin,t
    return None,up,top,minx,vmin,t
if __name__=='__main__':
    print('face height',round(eta(0),2),'m, water under the crest',round(u(0.5),1),'m/s')
    for LR,back,name in ((60,30,'lean changes 60 deg/s, 30 deg back (the game)'),(100,40,'100 deg/s, 40 deg back'),(160,45,'160 deg/s, 45 deg back'),(250,55,'250 deg/s, 55 deg back (a Snap)')):
        best={}
        for x0 in [6,7,8,9,10,11,12,13]:
            for v0 in (9,10,11):
                for lean in (35,40,45,50):
                    for h1 in range(20,125,5):
                        e,up,top,mx,vm,t=ride(x0,v0,lean,h1,0,back,LR)
                        if e and mx>=1 and vm>=3.5 and top[1]<=6:
                            k=round(top[0]/10)*10
                            if k not in best or top[1]<best[k][0][1]: best[k]=(top,up,e,mx,vm,(x0,v0,lean,h1))
        print(name); 
        for k in sorted(best)[-3:]:
            top,up,e,mx,vm,c=best[k]; print(f'   furthest round {top[0]:.0f} deg at {top[1]:.1f} m ahead, {top[2]:.1f} m/s; upright at {up[0]:.0f} deg, {up[1]:.1f} m; back at 45 deg {e[1]:.1f} m ahead, {e[2]:.1f} m/s after {e[3]:.1f} s (slowest {vm:.1f}); from {c}')
