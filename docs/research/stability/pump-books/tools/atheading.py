"""atheading.py <base> <others,comma> <files>: the first turn compared at the same angle, not at the same second. When the travel has first come 20, 30 ... 80 degrees round: how fast over the ground and through the water, how high above the start (the board; its vertical speed, column `up`, summed from the stand on), how far in front of the crest, at what second. The differences other - base, wave by wave (both must come that far), their mean, on how many waves less, and the chance of a two-sided sign test. energy: speed and height together, as speed (v2/2 + g h)."""
import json,sys
from collections import defaultdict
from statistics import mean
from math import comb
base,oth=sys.argv[1],sys.argv[2].split(','); P=defaultdict(list)
for f in sys.argv[3:]:
    try: L=open(f)
    except OSError: continue
    for l in L:
        if '"p"' not in l and '"control"' not in l: continue
        try: d=json.loads(l)
        except ValueError: continue
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p' and d['style'] in [base]+oth and d['p'][0]<=4: P[(s,d['wave']),d['style']].append(d['p'])
sign=lambda a,b:min(1.,2*sum(comb(a+b,k) for k in range(max(a,b),a+b+1))/2**(a+b)) if a+b else 1.
def at(r,deg):
    y=0.
    for p,q in zip(r,r[1:]):
        a,b=p[I['travel']],q[I['travel']]; y0=y; y+=.5*((p[I['up']] or 0)+(q[I['up']] or 0))*(q[0]-p[0])
        if a is None or b is None: continue
        if a<deg<=b:
            u=(deg-a)/(b-a); g=lambda c:(p[I[c]]+(q[I[c]]-p[I[c]])*u) if p[I[c]] is not None and q[I[c]] is not None else None
            return dict(t=p[0]+(q[0]-p[0])*u,v=g('v'),w=g('throughWater'),up=y0+(y-y0)*u,ahead=g('ahead'),lean=g('lean'),load=g('load'),nose=g('nose'))
W=sorted({w for w,h in P}); print(len(W),'waves in the files')
for h in oth:
    print(f'{h} against {base}\n angle  waves | base: at s, m/s over ground, through water, up, lean | difference: s, over ground (less on), through water (less on), up m, in front m, speed and height together m/s (less on, chance)')
    for deg in range(20,90,10):
        x=[(at(P[w,base],deg),at(P[w,h],deg)) for w in W if (w,base) in P and (w,h) in P]; x=[(a,b) for a,b in x if a and b and None not in (a['v'],b['v'],a['w'],b['w'],a['up'],b['up'])]
        if len(x)<3: continue
        m=lambda k:mean(b[k]-a[k] for a,b in x); less=lambda k:sum(b[k]<a[k]-.005 for a,b in x)
        e=[(max(0,b['v']**2+2*9.81*(b['up']-a['up'])))**.5-a['v'] for a,b in x]; lo,hi=sum(y<-.005 for y in e),sum(y>.005 for y in e)
        print(f" {deg:4}  {len(x):5} | {mean(a['t'] for a,b in x):5.2f} {mean(a['v'] for a,b in x):6.2f} {mean(a['w'] for a,b in x):6.2f} {mean(a['up'] for a,b in x):+6.2f} {mean(a['lean'] for a,b in x):4.0f} | {m('t'):+5.2f}  {m('v'):+5.2f} ({less('v')})  {m('w'):+5.2f} ({less('w')})  {m('up'):+5.2f}  {m('ahead'):+5.1f}  {mean(e):+5.2f} ({lo} of {len(e)}, {sign(lo,hi):.3f})")
