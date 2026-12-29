# From stored rides (fin-*, the turning rule, today's foot): how far the nose goes the wrong way in the first 0.6 s of a low turn on a face, against how far from the tail the push stands, and the torque the feet's push gives the board
import sys,os; sys.path.insert(0,sys.argv[1])
from lib import *
Q=[]
for r in runs('fin',['b1','b2','b3','m1','m2','m3']):
    n=r.name.split()
    if n[0]!='count' or n[4]!='fin' or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None or i<20 or i+40>=len(r.t): continue
    way=-(r.nose-r.nose[i]); before=way[i]-way[i-12]        # + into the turn; degrees in the 0.2 s before the stick
    k=i+int(np.argmin(way[i:i+36])); psi=np.radians(r.nose)
    # the feet's push on the board (minus the push on the surfer) and its arm from the board's middle; + turns the nose into the turn (world up is +y; nose + is left)
    fx,fz=-c(r,'fx'),-c(r,'fz'); X,Z=c(r,'px')-c(r,'x'),c(r,'pz')-c(r,'z'); tq=-(Z*fx-X*fz)
    j=slice(i+3,i+21); Q.append(dict(sea=r.sea,wave=r.wave,name=r.name,st=n[1],stick=float(n[2]),T=T,v=r.vg[i],place=c(r,'copz')[i:i+24].mean()+.889,wrong=-way[k],when=(k-i)/60,before=before/.2,rail=-(c(r,'rail')[i:i+36]).max() if 0 else (r.rail[i:i+36]).max(),tq=tq[j].mean(),force=np.hypot(fx,fz)[j].mean(),d1=way[at(r,T+1)] if at(r,T+1) else None,wy0=before/.2))
print(len(Q),'turns; full stick:'); F=[q for q in Q if q['stick']==1]
def line(t,g):
    if g: print('%-34s n %3d waves %2d | wrong way %.1f deg (9 of 10 under %.1f) at %.2f s | push %.2f m | feet turn the board %+.0f N m | before the stick %+.0f deg/s | after 1 s %.0f'%(t,len(g),len({(q['sea'],q['wave']) for q in g}),bywave(g,'wrong')[0],sorted(q['wrong'] for q in g)[int(.9*len(g))],bywave(g,'when')[0],bywave(g,'place')[0],bywave(g,'tq')[0],bywave(g,'before')[0],bywave([q for q in g if q['d1'] is not None],'d1')[0]))
for k in 'bm':
    for T in (.7,1.7,2.6): line(('Big' if k=='b' else 'Medium')+' stick at %.1f'%T,[q for q in F if q['sea'][0]==k and q['T']==T])
for a,b in ((-99,-5),(-5,5),(5,15),(15,99)): line('already turning in %d to %d deg/s'%(a,b),[q for q in F if a<=q['before']<b])
S1=sorted(F,key=lambda q:q['place']); n=len(S1)//4
for i in range(4): line('push place quarter %d'%(i+1),S1[i*n:(i+1)*n])
x=np.array([[q['place'],q['v'],q['before'],q['T']] for q in F]); y=np.array([q['wrong'] for q in F]); A=np.c_[x-x.mean(0),np.ones(len(x))]; print('degrees of wrong way for each: 10 cm further back %.1f, 1 m/s %.2f, 10 deg/s of turn already %.1f'%(-.1*np.linalg.lstsq(A,y,rcond=None)[0][0],np.linalg.lstsq(A,y,rcond=None)[0][1],10*np.linalg.lstsq(A,y,rcond=None)[0][2]))
