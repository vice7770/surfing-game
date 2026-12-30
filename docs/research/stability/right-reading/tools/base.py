# base.py: is "error first" more than "the nose was up"? the same crossing in windows without a fall, matched by the highest nose
import os,sys,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.argv=['x',os.environ['RUNS'],'P-b1,P-b2,P-m1,P-m2']
import clock as C; D=np.pi/180; W=2.0
for arm in('on','newsnap','today'):
    F=[];U=[];diff=[]
    for run in sys.argv[2].split(','):
        for d,x,c in C.rides(run):
            if d['arm']!=arm: continue
            t=x[:,c['t']]; f=d.get('fell'); e=len(t) if f is None else min(len(t),int(np.searchsorted(t,f-1e-6)))
            if e<10: continue
            nose,true,read=C.reading(x,c); err=C.wrap(read-true); ld=x[:,c['load']]; s=np.where(ld>.35,800*np.abs(err)/(.13*np.maximum(ld,.2)*716),0); diff+=list(np.abs(np.abs(read[:e]/D)-np.abs(x[:e,c['roll']])))
            if f is not None:
                w=slice(int(np.searchsorted(t,t[e-1]-W)),e); F.append((nose[w].max(),s[w].max()>.25,s[w].max()))
            # windows that end 2 s or more before the fall, or anywhere in a ride that stays up, every .5 s
            last=t[e-1]-(2.0 if f is not None else 0); a=t[0]+W
            while a<=last:
                w=slice(int(np.searchsorted(t,a-W)),int(np.searchsorted(t,a))); U.append((nose[w].max(),s[w].max()>.25,s[w].max())); a+=.5
    F=np.array(F,float);U=np.array(U,float); diff=np.array(diff)
    print(arm,f'| rebuilt reading against the stored one: 99 of 100 within {np.percentile(diff,99):.2f} deg, 99.9 within {np.percentile(diff,99.9):.2f}')
    for lo,hi in((-90,10),(10,20),(20,30),(30,40),(40,60),(60,91)):
        a=(F[:,0]>=lo)&(F[:,0]<hi); b=(U[:,0]>=lo)&(U[:,0]<hi); print(f'   highest nose {lo:3d} to {hi:2d}: falls {a.sum():3d}, error over a quarter in {100*F[a,1].mean() if a.any() else float("nan"):3.0f} % | windows without a fall {b.sum():4d}, over a quarter in {100*U[b,1].mean() if b.any() else float("nan"):3.0f} %')
