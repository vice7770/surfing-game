# hang.py NAME ["ride part"] : the hips from the board in the plane across the wave (+ toward the beach, deg from plumb), beside the wall and the deck there, from the throw to 45 below
import json,sys,os,glob,numpy as np
T=os.environ['TT']; want=sys.argv[2] if len(sys.argv)>2 else ''
for f in sorted(glob.glob(f'{T}/seek/{sys.argv[1]}-s*.jsonl')):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; D=np.fromfile(f[:-6]+'.f32',np.float32).reshape(-1,len(C))
    for d in L[1:]:
        if d.get('kind')!='ride' or not d['count'] or want not in d['name'] or (not want and d['m'].get('s45',9)>.65): continue
        a=D[d['at']:d['at']+d['count']]; g=lambda k:a[:,C.index(k)].astype(float); i=C.index('vz')+1 if 'vz' in C else C.index('hipX')
        h=np.degrees(np.arctan2(a[:,i+2]-g('z'),a[:,i+1]-g('y'))); b=np.degrees(np.arctan2(g('bz')-g('z'),g('by')-g('y')))
        ny=2*(g('qy')*g('qz')-g('qw')*g('qx')); nx=2*(g('qx')*g('qz')+g('qw')*g('qy')); seen=np.degrees(np.arctan2(ny,-nx)); th=np.where(g('stick')<-.05)[0]
        if not len(th): continue
        j=th[0]; k=j+int(np.argmax(np.where(np.abs(seen[j:])<90,seen[j:],-99)[:70])); wall=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))); e=min(len(a)-1,k+30)
        print(d['name'],'45 below',d['m'].get('s45'),'| most to 45 below',round(np.max(h[j:min(len(a),k+int(round((d['m'].get('s45') or .4)*60))+1)])),'|',' '.join(f"{(n-k)/60:+.2f}:{seen[n]:.0f}/hips {h[n]:.0f} body {b[n]:.0f} wall {wall[n]:.0f} load {g('load')[n]:.1f}" for n in range(max(j,k-18),e,3)))
