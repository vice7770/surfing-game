# look.py NAME PART WAVE "hand" [every] : one ride of a search step by step
import json,sys,os,numpy as np
T=os.environ['TT']; f=f'{T}/seek/{sys.argv[1]}-{sys.argv[2]}'; L=[json.loads(l) for l in open(f+'.jsonl')]; C=L[0]['columns']; D=np.fromfile(f+'.f32',np.float32).reshape(-1,len(C)); ev=int(sys.argv[5]) if len(sys.argv)>5 else 3
for d in L[1:]:
    if d.get('kind')=='ride' and d['wave']==int(sys.argv[3]) and d['name']==sys.argv[4]:
        a=D[d['at']:d['at']+d['count']]; g=lambda k:a[:,C.index(k)]; print(L[0]['starts'][d['wave']-1],{k:d[k] for k in('fell','cause','test')},d['m'].get('throw'),d['m'].get('sTop'),d['m'].get('did'))
        nx=2*(g('qx')*g('qz')+g('qw')*g('qy')); ny=2*(g('qy')*g('qz')-g('qw')*g('qx')); seen=np.degrees(np.arctan2(ny,-nx))
        for i in range(0,len(a),ev): print(f"  t {(i+1)/60:.2f} crest {g('ahead')[i]:5.1f} high {g('face')[i]:.2f} wall {np.degrees(np.arctan(np.hypot(g('slopeX')[i],g('slopeZ')[i]))):3.0f} | v {g('through')[i]:.1f} nose {seen[i]:4.0f} | lean {g('bank')[i]:4.0f} deck {g('roll')[i]:4.0f} water {g('tilt')[i]:4.0f} ask {g('ask')[i]:4.0f} | load {g('load')[i]:.2f} left {g('reserve')[i]:.2f} foot {100*g('copx')[i]:4.0f} along {100*g('copz')[i]:4.0f} cm | leg {g('ext')[i]:.2f} | twist {g('twist')[i]:4.0f} swing {g('swing')[i]:4.0f} | board on water {g('wetted')[i]:.2f} | stick {g('stick')[i]:.1f} snap {g('snap')[i]:.0f}")
