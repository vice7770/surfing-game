# m4read.py FILE… : rides of ride.ts/live.ts whose hand presses the Snap: both views, the body and the load, a line each; ALL=1 all rides, else those that come below level
import json,sys,os,numpy as np
D=57.29578
for f in sys.argv[1:]:
    L=[json.loads(l) for l in open(f)]; C={c:i for i,c in enumerate(L[0]['columns'])}; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r'); n=0; out=[]
    for l in L:
        if l.get('kind')!='ride' or not l['count']: continue
        a=np.array(M[l['at']*W:(l['at']+l['count'])*W],float).reshape(-1,W); g=lambda k:a[:,C[k]]
        sn=np.where(g('snap')>.05)[0]
        if not len(sn): continue
        n+=1; k0=sn[0]; th=[i for i in range(k0,len(a)) if g('stick')[i]<-.5]; o=th[0] if th else None
        if o is None: out.append((2000,f"{l['name']:44s} falls before the throw {l['fell']}")); continue
        qx,qy,qz,qw=(g(k) for k in('qx','qy','qz','qw')); fx=2*(qx*qz+qw*qy); fy=2*(qy*qz-qw*qx); fz=1-2*(qx*qx+qy*qy)
        # as the beach sees it: up the picture and along the wave; from above: + up the wave
        seen=np.degrees(np.unwrap(np.arctan2(fy,-fx))); above=np.degrees(np.unwrap(np.arctan2(-fz,-fx))); t=g('t'); ph=g('phase'); end=min(len(a),o+60); up=[i for i in range(o,end) if ph[i]==3]
        if len(up)<3: out.append((2000,f"{l['name']:44s} falls at once")); continue
        seen-=360*np.round(seen[o]/360); above-=360*np.round(above[o]/360); top=max(up,key=lambda i:seen[i] if i<=o+40 else -999); hang=np.degrees(np.arctan2(g('hz')-g('z'),g('hy')-g('y')))
        def when(x,v): return next((round((i-top)/60,2) for i in up if i>top and v[i]<=x),None)
        s0,s20,s45=(when(x,seen) for x in(0,-20,-45)); a45=when(-45,above); e=next((i for i in up if i>top and seen[i]<=(-45 if s45 else -20 if s20 else 0)),up[-1]); lv=next((i for i in up if i>top and seen[i]<=0),e)
        sg=l.get('sight') or [[0]*12]; opened=max(x[1] for x in sg)
        out.append((-(seen[top]) if s45 else 500-seen[top] if s20 else 900,f"{l['name']:44s} press {t[k0]-t[0]:.2f} throw +{t[o]-t[k0]:.2f} | wall steepest {sg[0][8] if len(sg[0])>8 else 0:.0f}, gate {'open' if opened else 'shut'} | highest {seen[top]:.0f} ({above[top]:.0f} from above) at {g('face')[top]:.2f}, +{t[top]-t[o]:.2f} s | level {s0} 20 {s20} 45 {s45}, above 45 {a45} | hips {hang[top]:.0f}, most {np.max(hang[o:e+1]):.0f} | load {g('load')[top]:.2f}, least {np.min(g('load')[top:lv+1]):.2f} | tilt {np.max(np.abs(g('tilt')[o:e+1])):.0f} | falls {l['fell'] and round(l['fell']-(t[o]-t[0]),2)}"))
    out.sort(key=lambda x:x[0]); print(f.split('/')[-1],n,'hands, 45 below',sum(x[0]<0 for x in out),', 20 below',sum(x[0]<=520 for x in out)-sum(x[0]<0 for x in out)); [print('  ',x[1]) for x in out if os.environ.get('ALL') or x[0]<=520]
