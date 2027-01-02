# same.py <today recording> <new recording> [x]: the same waves in both recordings, matched by when they pass the surfer's place; height (crest over the lower trough in front) at several places, new over today
import sys,json,numpy as np
def load(R):
    J=json.load(open(R+'.json')); W=len(J['xs']); D=J['depthCount']; T=len(J['times']); raw=np.fromfile(R+'.bin',dtype=np.uint8).reshape(T,W*D*3)
    return J,raw[:,:W*D*2].copy().view(np.int16).reshape(T,W,D)*0.0002
x=float(sys.argv[3]) if len(sys.argv)>3 else 105
A,B=load(sys.argv[1]),load(sys.argv[2]); J=A[0]; t=np.array(J['times']); z0=J['z0']; c=J['xs'].index(x); start=J['start']['z']
def crests(H,z,least):
    h=H[:,c,int(round(z-z0))]; out=[]; lo=h[0]; hi=h[0]; ih=0; up=True
    # zero-down style: local maxima with the fall before and after
    i=1
    pk=[i for i in range(1,len(h)-1) if h[i]>=h[i-1] and h[i]>h[i+1]]
    res=[]
    for k in pk:
        a=max(0,k-int(5/(t[1]-t[0]))); b=min(len(h),k+int(5/(t[1]-t[0]))+1)
        if h[k]<h[a:b].max(): continue
        front=h[a:k+1].min(); res.append((t[k],h[k]-front,h[k]))
    return [r for r in res if r[1]>=least]
Hs=J['height']; least=0.35*Hs; zs=[start-60,start,start+25,start+50,start+75,start+100]
a0=crests(A[1],start,least); b0=crests(B[1],start,least); pairs=[]
for a in a0:
    near=[b for b in b0 if abs(b[0]-a[0])<3.0]
    if near: pairs.append((a,min(near,key=lambda b:abs(b[0]-a[0]))))
print(sys.argv[2].split('/')[-1],'x',x,'| waves at the start today',len(a0),'new',len(b0),'matched',len(pairs))
print('  at the start: '+', '.join(f'{a[0]:.0f}s {a[1]:.2f}->{b[1]:.2f}' for a,b in pairs))
for z in zs:
    g=9.81; r=[]
    ca,cb=crests(A[1],z,0.2*Hs),crests(B[1],z,0.2*Hs)
    for a,b in pairs:
        dt=(z-start)/6.8 if z>start else (z-start)/7.2
        na=[q for q in ca if abs(q[0]-(a[0]+dt))<4]; nb=[q for q in cb if abs(q[0]-(b[0]+dt))<4]
        if na and nb: r.append((max(na,key=lambda q:q[1])[1],max(nb,key=lambda q:q[1])[1]))
    if r: R=np.array(r); print(f'  z {z:.0f}: {len(r)} waves, today {R[:,0].mean():.2f} m, new {R[:,1].mean():.2f} m, new/today middle {np.median(R[:,1]/R[:,0]):.2f} (least {min(R[:,1]/R[:,0]):.2f}, most {max(R[:,1]/R[:,0]):.2f})')
