"""weavealong.py <steady> <hand:period s,...> <file> [from s]: does steering up and down the face bring a surfer farther along the wave? The plain measure: after whole periods from <from> on, metres along the wave more or less than the surfer on the steady line, the speed along it then, the place in front of the crest, and how long both stay up. For a fair look the course has to be the same again: it is printed."""
import json,sys
from collections import defaultdict
from statistics import mean
base,H,f=sys.argv[1],[x.split(':') for x in sys.argv[2].split(',')],sys.argv[3]; A=float(sys.argv[4]) if len(sys.argv)>4 else 4.; R=defaultdict(dict);P=defaultdict(dict);END={}
for l in open(f):
    d=json.loads(l)
    if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; J={c:i for i,c in enumerate(d['cols'])}
    elif d['kind']=='e': R[d['wave'],d['style']][round(d['e'][0]*20)]=d['e']
    elif d['kind']=='p': P[d['wave'],d['style']][round(d['p'][0]*20)]=d['p']
    elif d['kind']=='end' and d['stand'] is not None: t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; END[d['wave'],d['style']]=(min(t) if t else 10.,d['along'])
a=round(A*20)
for h,T in H:
    n=round(float(T)*20); W=[w for w in sorted({w for w,s in R}) if END.get((w,h),(0,))[0]>A+float(T) and END.get((w,base),(0,))[0]>A]
    print(f"{h:9} "+' || '.join(f"wave {w}: up {END[w,h][0]:.1f} s (steady {END[w,base][0]:.1f}), {END[w,h][1]:.0f} m along in all ({END[w,base][1]:.0f}); "+'; '.join((lambda b,o,s,p,q:f"after {i}: {(-o[I['x']]+R[w,h][a][I['x']])-(-s[I['x']]+R[w,base][a][I['x']]):+.1f} m, {-o[I['vx']]:.1f} m/s along ({-s[I['vx']]:.1f}), {p[J['throughWater']]:.1f} through water ({q[J['throughWater']]:.1f}), course {p[J['travel']]:.0f} ({q[J['travel']]:.0f}), {p[J['ahead']]:.1f} m in front ({q[J['ahead']]:.1f})")(a+i*n,R[w,h][a+i*n],R[w,base][a+i*n],P[w,h][a+i*n],P[w,base][a+i*n]) for i in range(1,8) if all(a+i*n in X[w,k] for X in(R,P) for k in(h,base)) and a+i*n<=20*min(END[w,h][0],END[w,base][0])) for w in W))
