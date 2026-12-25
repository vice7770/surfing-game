"""Where the folded surfer sits in the drawn tube without touching: the game's own mesh against the drawn sections."""
import json,numpy as np,sys
import os; D=os.environ.get('TUBE_DATA',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../data'))+'/'
m=np.load(D+'mesh.npz'); NB=int(m['NB']); A=m['a']; S=m['s']; Y=m['y']
parts=json.load(open(D+'tuck.json')); P=np.concatenate([np.array(p['points']).reshape(-1,3) for p in parts])[::60]
b=json.load(open(D+'board.json')); com=b['com']
B=np.array([[u*w/2,ro+(th if dk else 0)-com['y'],z-com['z']] for z,w,ro,th in b['rows'] for u in(-1,-.5,0,.5,1) for dk in (0,1)])
def rot(yaw,roll,pitch):
    # board frame (x to the beach side, y up, z nose) to the world (x along the beach, y up, s to the beach); nose to -x, turned to the beach by yaw
    n=np.array([-np.cos(yaw),0,np.sin(yaw)]); u=np.array([0,1.,0]); r=np.cross(u,n)
    n=n*np.cos(pitch)+u*np.sin(pitch); u=np.cross(n,r); r2=r*np.cos(roll)-u*np.sin(roll); u2=u*np.cos(roll)+r*np.sin(roll); return np.stack([r2,u2,n],1)
def gap(Q,a0):
    """least distance of the points to the water, negative inside it. Q in world, x = -a."""
    out=np.empty(len(Q)); idx=np.clip(np.round((A[0]--Q[:,0])/(A[0]-A[1])).astype(int),0,len(A)-1)
    for i in np.unique(idx):
        k=idx==i; q=Q[k][:,[2,1]]; X=S[i][NB-4:NB+136]; V=Y[i][NB-4:NB+136]; a=np.c_[X,V][:-1]; e=np.c_[X,V][1:]; d=e-a
        t=np.clip(((q[:,None]-a)*d).sum(2)/((d**2).sum(1)+1e-12),0,1); dist=np.sqrt((((a+t[...,None]*d)-q[:,None])**2).sum(2)).min(1)
        poly=np.r_[np.c_[X,V],[[X[-1],-60],[X[0],-60]]]; f=np.roll(poly,-1,0); x,y=q[:,:1],q[:,1:]
        c=((poly[:,1]>y)!=(f[:,1]>y))&(x<(f[:,0]-poly[:,0])*(y-poly[:,1])/(f[:,1]-poly[:,1]+1e-12)+poly[:,0]); out[k]=np.where(c.sum(1)%2==1,-dist,dist)
    return out
if __name__=='__main__':
    print('lip: a, tip ahead of the crest, tip height, room under the lip at its middle')
    for a in np.arange(-1,-8.1,-1):
        i=int(np.argmin(abs(A-a))); k=NB+32+int(np.argmax(S[i][NB+32:NB+88])); X=S[i][NB+64:NB+113]; V=Y[i][NB+64:NB+113]; top=V[:30].max(); print(round(a,1),round(float(S[i][k]-m['zd'][i]),2),round(float(Y[i][NB+64]-m['low'][i]),2),'ceiling',round(float(top-m['low'][i]),2))
    for a in np.arange(-2,-7.6,-.5):
        i=int(np.argmin(abs(A-a))); X=S[i][NB+88:NB+122]; V=Y[i][NB+88:NB+122]; tip=S[i][NB+32:NB+88].max(); best=None
        for yaw in (.2,.45):
          for j in range(4,34):
            for roll in (0,.15,.3,.5,.7):
              R=rot(yaw,roll,0); o=np.array([-a,V[j]+.05,X[j]]); W=P@R.T+o; up=P[:,1]>.35
              if np.median(W[up,2])>tip-.1: continue
              g=gap(W[up],a).min(); gl=gap(W[(P[:,1]>.18)&~up],a).min(); gb=gap(B@R.T+o,a).min()
              if best is None or min(g,gl+.15)>best[0]: best=(round(float(min(g,gl+.15)),2),round(float(g),2),round(float(gl),2),yaw,roll,j,round(float(V[j]-m['low'][i]),2),round(float(X[j]-m['zd'][i]),2),round(float(gb),2))
        print('a',round(a,1),'room above',best[1],'room at the legs',best[2],'yaw',best[3],'roll',best[4],'place',best[5],'height up',best[6],'ahead of crest',best[7],'board',best[8])
