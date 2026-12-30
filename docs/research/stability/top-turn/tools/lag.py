# lag.py NAME [law] : where the body leans when the wall comes, every ride of a law on the arrivals: lean and deck (deg, + to the beach) as the water under the board passes 10, 25, 40 deg, the load on the way, and the turn
import json,sys,os,numpy as np,glob
T=os.environ['TT']; want=sys.argv[2] if len(sys.argv)>2 else None
def turn(m):
    t=m.get('sTop') or {}; f=lambda x:'-' if x is None else f'{x:.2f}'
    return f"up {t.get('nose') or 0:3.0f} at {f(t.get('face'))} load {f(t.get('load'))} {f(t.get('v'))} m/s; level {m.get('s0','-')} 20 {m.get('s20','-')} 45 {m.get('s45','-')} low {m.get('sLow') or 0:.0f}"
for f in sorted(glob.glob(f'{T}/seek/{sys.argv[1]}-s*.jsonl')):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; D=np.fromfile(f[:-5]+'f32',np.float32).reshape(-1,len(C))
    for d in L[1:]:
        if d.get('kind')!='ride' or (want is not None and not d['name'].endswith(f' c{want}')): continue
        a=D[d['at']:d['at']+d['count']]; g=lambda k:a[:,C.index(k)]
        w=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))); lean=g('bank'); o=np.argmax(g('snap')>.5); r=[]
        for s in (10,25,40):
            i=next((i for i in range(o,len(a)) if w[i]>=s),None); r.append('   -   ' if i is None else f"{lean[i]:4.0f} {g('load')[i]:.1f}")
        print(f"{d['entry'][5:]:7} {d['name'].split()[2]:>16} | {' | '.join(r)} | {turn(d['m'])} | falls {'-' if d['fell'] is None else round(d['fell']-d['m'].get('throw',{}).get('t',0),2)} {d['cause']}")
