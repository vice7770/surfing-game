# striptrack.py TAG ARM WAVE "hand" [every] : one ride of the strip, step by step
import json,os,sys,glob,numpy as np
T=os.environ['TT']+'/runs/'; tag,arm,w,name=sys.argv[1:5]; ev=int(sys.argv[5]) if len(sys.argv)>5 else 6
for f in sorted(glob.glob(f'{T}{tag}-strip?.jsonl')):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); c=C.index; M=np.memmap(f[:-5]+'f32',dtype=np.float32,mode='r')
    for d in L:
        if d.get('kind')=='ride' and d['arm']==arm and d['wave']==int(w) and d['name']==name:
            print(L[0]['starts'][d['wave']-1],{k:d[k] for k in('fell','cause','test','begins')},{k:v for k,v in d['m'].items() if k in('c20','c45','s20','s45')})
            if not d['count']: print('no rows kept'); continue
            a=np.array(M[d['at']*W:(d['at']+d['count'])*W]).reshape(-1,W).astype(float); g=lambda k:a[:,c(k)]; x,y,z,q=(g(k) for k in('qx','qy','qz','qw')); nx,ny,nz=2*(x*z+q*y),2*(y*z-q*x),1-2*(x*x+y*y); rd=np.degrees(np.unwrap(np.arctan2(-nz,-nx))); se=np.degrees(np.arctan2(ny,-nx)); sl=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ'))))
            for i in range(0,len(a),ev): print(f"  t {(i+1)/60:.2f} foam {g('foam')[i]:5.1f} front {g('ahead')[i]:5.1f} face {g('face')[i]:.2f} slope {sl[i]:3.0f} | v {g('through')[i]:.1f} | nose above {rd[i]:4.0f} seen {se[i]:4.0f} | lean {g('bank')[i]:4.0f} asked {g('ask')[i]:4.0f} rail {g('rail')[i]:4.0f} | load {g('load')[i]:.2f} reserve {g('reserve')[i]:.2f} cop {g('copx')[i]*100:4.0f} cm legs {g('ext')[i]:.2f} | stick {g('stick')[i]:4.1f} snap {g('snap')[i]:.0f}")
