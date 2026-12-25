"""paper.py : what a changed floor does to the game's own wave by hand: the time it gains, the turn, the height, the wall's two numbers (SteepFaceTracker.ts CLIMB, STAND)."""
import os,numpy as np
R=os.path.dirname(os.path.abspath(__file__))+'/'; F={n:np.loadtxt(R+f+'.txt').T for n,f in (('today','floor_today'),('B 3.1/1.70','floor31'),('C 3.1/1.40','floor31t14'),('D 3.1/1.20','floor31t12'))}
g=9.81; d=lambda n,z: np.interp(z,*F[n]); s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1)); T=14.
def c(h,a=0): return np.sqrt(g*(h+a))
for n in F:
    z=np.arange(-150,-60,.05); a=2.2; up=z<-87
    t=np.sum(.05/c(d(n,z[up]),a-.25)); t0=np.sum(.05/c(d('today',z[up]),a-.25))
    cl=lambda q: np.maximum((d(n,q-14)-d(n,q+4))/18,(d(n,q-11)-d(n,q+7))/18); w=s((cl(z)-1/60)/(1/28-1/60)); hi=lambda H: s((H/np.minimum(d(n,z),d(n,z+4))-.65)/.25)
    print(n,'| floor at -120,-97,-92,-80,-66:',[round(float(d(n,q)),2) for q in (-120,-97,-92,-80,-66)],'| gain to z -87:',round(t0-t,3),'s =',round((t0-t)*c(2.0,a-.25),2),'m | greatest climb 1:',round(1/cl(z).max(),1),'| climb share full from z',round(float(z[np.argmax(w>.99)]),1),'| standing full from z, by height:',{H:round(float(z[np.argmax(hi(H)>.99)]),1) for H in (1.8,2.1,2.4)},'| half:',{H:round(float(z[np.argmax(hi(H)>.5)]),1) for H in (1.8,2.1,2.4)})
for h in (2.79,3.1): print('long-wave height factor from 3.11 to',h,round((3.11/h)**.25,3)); 
print('turn across the band: c ratio at the foot',round(float(c(3.1,1.95)/c(2.79,1.95)),3)); print('rest height of a broken wave (0.4 of the depth): 1.70/1.40/1.20 ->',[round(.4*v,2) for v in (1.7,1.4,1.2)],' behind the reef 2.59 ->',round(.4*2.59,2))
