"""floors.py : the floors of the runs, each from today's line (floor_today.txt) by one change. From the step's middle on seaward the step's own 0.14 goes
down to a flat approach of D metres. A higher reef top T: the step goes on up at 0.14 to T, the top keeps its length and the back of the reef its 0.125, so
the top moves toward the beach by (1.70 - T)/0.14."""
import os,numpy as np
R=os.path.dirname(os.path.abspath(__file__))+'/'; Z,S=np.loadtxt(R+'floor_today.txt').T; i=int(np.argmin(abs(Z+92)))
def floor(D,T=None):
    z=np.arange(-238,-14.01,.25); y=np.interp(z,Z,S); up=S[i]+.14*(Z[i]-z)
    if T:
        m=(1.70-T)/.14; w=z-m; shape=lambda v: np.where(v<-67.5,np.interp(v,Z,S),np.interp(-67.5,Z,S)+.125*(v+67.5))-(1.70-T)
        y=np.where(w<-81,np.maximum(up,T),np.minimum(np.maximum(shape(w),T),y))   # from the middle of its top on: today's reef moved in by m and raised to T, down at 0.125 to today's floor
    k=np.where(z<Z[i],np.minimum(up,D),y); q=np.hanning(9); q/=q.sum(); k2=np.convolve(np.pad(k,4,'edge'),q,'valid')
    return z,(k2 if T else np.where(z<Z[i]-2,k2,k)),Z[i]-(D-S[i])/.14
if __name__=='__main__':
    print('today, every 3 m from -114:',[round(float(np.interp(v,Z,S)),2) for v in range(-114,-48,3)])
    for n,D,T in (('floor36',3.6,None),('floor44',4.4,None),('floor31',3.1,None),('floor31t14',3.1,1.4),('floor31t12',3.1,1.2)):
        z,k,f=floor(D,T); new=np.c_[z,k]; p=R+n+'.txt'
        if os.path.exists(p): print(n,'as the file there, largest difference',np.abs(np.loadtxt(p)-new).max())
        np.savetxt(p,new,fmt='%.4f'); print(n,'foot at z',round(float(f),1),[round(float(np.interp(v,z,k)),2) for v in range(-114,-48,3)])
