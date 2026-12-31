"""The best found turns beside December's `fast1` and the owner's clips on one clock: 0 = the highest nose the beach sees while the board points along or up the wave. usage: three.py <runs folder> <known/fast1.json of ../../../timing> <run:part of the ride's name> …"""
import json,sys,os
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from clock import read
R=sys.argv[1].rstrip('/')+'/'; O=[round(-.4+.1*i,1) for i in range(9)]
def lay(t,q,hy,cy,load,face,pace,snap,fell,shoulders,stick):
    nx=2*(q[0]*q[2]+q[3]*q[1]); ny=2*(q[1]*q[2]-q[3]*q[0]); nz=1-2*(q[0]**2+q[1]**2); n=np.degrees(np.arctan2(ny,-nx)); a=np.degrees(np.unwrap(np.arctan2(-nz,-nx))); a-=360*np.round(np.median(a[:5])/360); vis=np.hypot(nx,ny); e=len(t) if fell is None else min(len(t),int(np.searchsorted(t,fell)))
    b=0 if snap is None else int(np.where(snap>.5)[0][0]); al=[i for i in range(max(0,b-6),e) if vis[i]>=.35 and a[i]>-30]; T=al[int(np.argmax(n[al]))]; k=next((i for i in range(T,e) if n[i]<=0),None); d=next((i for i in range(k or e,e) if n[i]<=-45 and a[i]<=-45),None)
    w=slice(max(0,T-48),T+1); up=np.gradient(hy,t); y0=hy[w].min(); rise=hy[T:e].max()-y0; push=[load[max(0,i-5):i+6].mean() for i in range(max(6,T-36),T+1)]
    c=dict(nose=n,above=a,load=load,hips=hy-y0,up=up,face=face,pace=pace,shoulders=shoulders); at=lambda o:T+int(round(o*60))
    return dict(rows={k2:[v[at(o)] if 0<=at(o)<e else np.nan for o in O] for k2,v in c.items()},nose=n[T],high=face[T],down=None if d is None else t[d]-t[T],least=load[T:(k or e-1)+1].min(),gain=rise,push=max(push),quick=up[max(0,T-30):T+12].max(),button=None if snap is None else t[b]-t[T],throw=next((t[i]-t[T] for i in range(b,len(t)) if stick is not None and stick[i]<-.3),None),spin=max(abs(a[min(e-1,i+15)]-a[i]) for i in range(max(0,T-15),max(1,e-1))))
L=[]
for w in sys.argv[3:]:
    run,part=w.split(':'); c,Q=read(R+run); d,x=next(r for r in Q if part in r[0]['name']); g=lambda k:x[:,c[k]]
    L.append((run+' '+part,lay(g('t'),[g(k) for k in('qx','qy','qz','qw')],g('hy'),g('y'),g('load'),g('face'),np.sqrt(sum((g(a)-g(b))**2 for a,b in(('vx','flowx'),('vy','flowy'),('vz','flowz')))),g('snap'),d.get('fell'),g('twist'),g('stick'))))
f=json.load(open(sys.argv[2])); c={k:i for i,k in enumerate(f['columns'])}; x=np.array([[np.nan if v is None else v for v in r] for r in f['rows']],float); g=lambda k:x[:,c[k]]; off=np.where(g('phase')!=3)[0]
t=g('t'); L.append(('fast1',lay(t,[g(k) for k in('qx','qy','qz','qw')],g('hy'),g('y'),g('load'),g('face'),g('through'),None,t[off[0]] if len(off) else None,g('shoulders'),None)))
print('| | '+' | '.join(n for n,_ in L)+' | clips |\n|'+' --- |'*(len(L)+2)); F=lambda v,p=2:'-' if v is None or not np.isfinite(v) else f'{v:.{p}f}'
for u,k,p,cl in (('highest nose, deg','nose',0,'45 to 60'),('at so much of the height','high',2,'0.6 and more'),('45 below in both views, s after it','down',2,'0.27 / 0.40 / 0.65'),('least load until the nose is level','least',2,''),('hips rise in all, m','gain',2,'0.5 / 1.3 / 2.2'),('hardest push, body weights over 0.18 s','push',2,'1.23 / 1.45 / 1.86'),('hips up at their quickest, m/s','quick',1,'3.0'),('round in the quickest quarter second, deg','spin',0,'117'),('button, s','button',2,''),('throw, s','throw',2,'')): print(f'| {u} | '+' | '.join(F(d[k],p) for _,d in L)+f' | {cl} |')
print('\n| s from the highest nose | '+' | '.join(f'{o:+.1f}' for o in O)+' |\n|'+' --- |'*(len(O)+1))
for u,k,p in (('nose, beach','nose',0),('nose, above','above',0),('load on the feet','load',2),('hips up, m/s','up',1),('height on the wave','face',2),('over the water, m/s','pace',1),('shoulders against the hips, deg','shoulders',0)):
    for n,d in L: print(f'| {u}: {n} | '+' | '.join(F(v,p) for v in d['rows'][k])+' |')
    if k=='load': print('| load: clips 52 to 54 | - | 1.75 | 1.44 | 0.80 | 0.76 | 0.46 | 0.01 | 0.00 | - |')
