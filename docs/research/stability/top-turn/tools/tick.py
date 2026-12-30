# tick.py NAME "ride" [from to every] : one ride from the highest nose on, in both views: seen from the beach, from above (0 along the crest, + up the wave), the share of the nose that shows, the wall and the crest, the load, the speed, body and deck
import json,sys,os,glob,numpy as np
T=os.environ['TT']; lo,hi,ev=(float(x) for x in (sys.argv[3:6] or (-.4,.6,2)))
for f in sorted(glob.glob(f'{T}/seek/{sys.argv[1]}-*.jsonl')):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']
    for d in L[1:]:
        if d.get('kind')!='ride' or d['name']!=sys.argv[2]: continue
        D=np.fromfile(f[:-5]+'f32',np.float32).reshape(-1,len(C)); a=D[d['at']:d['at']+d['count']]; g=lambda k:a[:,C.index(k)]; nx=2*(g('qx')*g('qz')+g('qw')*g('qy')); ny=2*(g('qy')*g('qz')-g('qw')*g('qx')); nz=1-2*(g('qx')**2+g('qy')**2); show=np.hypot(nx,ny); se=np.degrees(np.arctan2(ny,-nx)); up=np.degrees(np.unwrap(np.arctan2(-nz,-nx))); up-=360*round(up[60]/360); w=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))); m=d['m']; k=next(i for i in range(len(a)) if abs(se[i]-m['sTop']['nose'])<.02 and show[i]>=.35 and abs(g('face')[i]-m['sTop']['face'])<.01)
        print(d['name'],{x:m.get(x) for x in('s0','s20','s45','over')},'fell',d['fell'],d['cause'],d['test'],'top at',round(float(g('t')[k]),2))
        for i in range(max(0,k+int(lo*60)),min(len(a),k+int(hi*60)+1),int(ev)): print(f"  {(i-k)/60:+.2f} seen {se[i]:5.0f} (shows {show[i]:.2f}) above {up[i]:5.0f} | wall {w[i]:3.0f} high {g('face')[i]:.2f} crest {g('ahead')[i]:4.1f} | load {g('load')[i]:.2f} v {g('through')[i]:.1f} | lean {g('bank')[i]:4.0f} deck {g('roll')[i]:4.0f} | stick {g('stick')[i]:.1f}")
