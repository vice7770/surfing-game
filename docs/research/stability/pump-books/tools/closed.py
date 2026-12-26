"""closed.py <base> <pump> <cycle s> <from> <to> <files>: whole pump cycles that really close: the legs as long at the end as at the start (within 5 mm; the steady surfer's too, within 10 mm). For each start second in the span: the legs' work, every force and the gain, seen from the crest, pump and steady side by side. Overlapping cycles of one wave count as one: the mean per wave, then over the waves."""
import json,sys
from collections import defaultdict
from statistics import mean
base,h,cy,a,b=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]); A=['pressure','buoyancy','friction','fins','rails','froth','radiation','addedMass','suction','bed']; R=defaultdict(dict)
for f in sys.argv[6:]:
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='e' and d['style'] in(base,h): R[(s,d['wave']),d['style']][round(d['e'][0]*20)]=d['e']
MB,MR=2.54,73.0
def acc(r,k,n):
    q=[r.get(j) for j in range(k,k+n+1)]
    if None in q or any(x[I['crest']] is None for x in q): return None
    x=defaultdict(float)
    for p,o in zip(q,q[1:]):
        c=(p[I['crest']]+o[I['crest']])/2
        for f in A: x[f]+=(o[I['W.'+f]] or 0)-(p[I['W.'+f]] or 0)-c*((o[I['Z.'+f]] or 0)-(p[I['Z.'+f]] or 0))
        x['crest pace']-=(o[I['crest']]-p[I['crest']])*(MB*(p[I['vz']]+o[I['vz']])/2+MR*(p[I['bz']]+o[I['bz']])/2-(MB+MR)*c)
    d=lambda c:(q[-1][I[c]] or 0)-(q[0][I[c]] or 0)
    x['legs']=d('W.board.rider')+d('W.body.contact')+d('W.body.legDrive'); x['body in water']=d('W.body.water')
    def E(o): c=o[I['crest']]; return o[I['kBoard']]+o[I['kBody']]-c*(MB*o[I['vz']]+MR*o[I['bz']])+.5*(MB+MR)*c*c
    x['speed']=E(q[-1])-E(q[0]); x['height']=d('height'); x['gain']=x['speed']+x['height']; x['sum']=sum(x[f] for f in A)+x['legs']+x['body in water']+x['crest pace']; x['dL']=d('legs'); x['stroke']=max(o[I['legs']] for o in q)-min(o[I['legs']] for o in q); x['turned over']=sum(abs(x[f]) for f in A)+abs(x['legs']); x['v']=mean((o[I['bx']]**2+o[I['bz']]**2)**.5 for o in q); return x
n=round(cy*20); per=[]
for w in sorted({w for w,s in R}):
    P,S=R.get((w,h),{}),R.get((w,base),{}); got=[]
    for k in range(round(a*20),round(b*20)-n+1):
        x,y=acc(P,k,n),acc(S,k,n)
        if x and y and abs(x['dL'])<=.005 and abs(y['dL'])<=.01: got.append((k/20,x,y))
    if got:
        m=lambda i,f:mean(g[i][f] for g in got); per.append((w,len(got),{f:(m(1,f),m(2,f)) for f in got[0][1]})); print(w,len(got),'closed cycles, starting at',' '.join(f'{g[0]:.2f}' for g in got)[:120])
if per:
    print(f'{h} beside {base}, {cy} s a cycle, {len(per)} waves; J a cycle:   pump   steady   difference'); M=lambda f:(mean(p[2][f][0] for p in per),mean(p[2][f][1] for p in per))
    for f in['legs','pressure','friction','fins','radiation','buoyancy','addedMass','froth','body in water','crest pace','sum','gain','speed','height','turned over']:
        x,y=M(f); print(f'   {f:14}{x:8.1f} {y:8.1f} {x-y:+8.1f}')
    x,y=M('stroke'); v=M('v'); g=M('gain'); print(f"   stroke {100*x:.1f} cm (steady {100*y:.1f}); {v[0]:.2f} m/s (steady {v[1]:.2f}); gain a cycle {(g[0]-g[1])/(75.6*v[1]):+.3f} m/s at the speed of the ride")
