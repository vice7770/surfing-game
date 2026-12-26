"""harm.py <files...>: what one press of R2 (0.55 s) costs the balance, against the same surfer without it. For every single press s<T>: the lowest balance reserve from the press to 0.75 s after the let-go, with it and without; how far the body leans at the press and at most meanwhile; whether the surfer falls within 2 s of it."""
import json,sys
from collections import defaultdict
from statistics import mean,median
P=defaultdict(dict); E={}; I=None; X=[]
for f in sys.argv[1:]:
    if f.startswith('--'): continue
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p': P[(s,d['wave']),d['style']][round(d['p'][0]*20)]=d['p']
        elif d['kind']=='end' and d['stand'] is not None: E[(s,d['wave']),d['style']]=(None if d['fell'] is None else d['fell']-d['stand'],d['lost'])
for (w,h),r in P.items():
    if not h.startswith('s') or not h[1:2].isdigit(): continue
    T=float(h[1:]); k=round(T*20); b=P[w,'st']
    if k not in b or k not in r: continue
    win=range(k,k+27); a=[r[j][I['reserve']] for j in win if j in r and r[j][I['reserve']] is not None]; c=[b[j][I['reserve']] for j in win if j in b and b[j][I['reserve']] is not None]
    if not a or not c: continue
    fell=E[w,h][0]; bf=E[w,'st'][0]
    X.append(dict(w=w,T=T,low=min(a),was=min(c),lean=abs(b[k][I['lean']] or 0),most=max(abs(b[j][I['lean']] or 0) for j in win if j in b),stick=max(abs(b[j][I['stick']] or 0) for j in win if j in b),fell=fell is not None and T<=fell<=T+2 and not(bf is not None and bf<=T+2),v=b[k][I['v']],ahead=b[k][I['ahead']]))
if '--all' in sys.argv:
    for x in sorted(X,key=lambda x:(str(x['w']),x['T'])): print(x['w'],f"{x['T']:4.1f} s  reserve {x['was']:.2f} -> {x['low']:.2f}  lean {x['lean']:4.0f}, at most {x['most']:4.0f}, stick {x['stick']:.2f}, ahead {x['ahead']}, {x['v']} m/s {'FALLS' if x['fell'] else ''}")
print(len(X),'presses on',len({x['w'] for x in X}),'waves')
for lab,key,cuts in (('the most the body leans while it lasts, deg','most',(0,5,10,15,20,25,35,90)),('s after the stand','T',(0,1,2,3,4,5,6,7,8,9))):
    print(lab)
    for lo,hi in zip(cuts,cuts[1:]):
        Y=[x for x in X if lo<=x[key]<hi]
        if Y: print(f"  {lo:2} to {hi:2}: {len(Y):3} presses; lowest reserve without {median(x['was'] for x in Y):.2f}, with {median(x['low'] for x in Y):.2f}, middle change {median(x['low']-x['was'] for x in Y):+.2f}; more than 0.10 lower on {sum(x['low']-x['was']<-.1 for x in Y)}; falls within 2 s {sum(x['fell'] for x in Y)}")
