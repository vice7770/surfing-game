"""dryread.py <files...>: the same surfer with the inside hand in the water, as the game does it with R2, and with the hand kept out (`-dry`). Pairs on the same wave with the same stick.
At 2, 3, 4 s while both are up: speed through the water, speed past the crest at the same height (energy in the crest's frame: ((v-c)^2 + 2 g (h - h of the wet one))^0.5 is not used when it isn't real; the plain energy difference is given, J), how far round, lean. Then: time up, metres along, lowest reserve, which side they fall to (+ = into the turn).
What the water took from the body (hand and all other parts: W.body.water) by then, wet and dry: the difference is the hand."""
import json,sys,math
from collections import defaultdict
from statistics import mean,median
from math import comb
sign=lambda a,b:min(1.,2*sum(comb(a+b,k) for k in range(max(a,b),a+b+1))/2**(a+b)) if a+b else 1.
P=defaultdict(dict);E=defaultdict(dict);T={};END={};LAST={}
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l);k=d['kind']
        if k=='control': I={c:i for i,c in enumerate(d['cols'])}; J={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif k in 'pe' and k in d: (P if k=='p' else E)[(s,d['wave']),d['style']][round(d[k][0]*20)]=d[k]
        elif k=='last': LAST[(s,d['wave']),d['style']]=d['rows'][-1]
        elif k=='end' and d['stand'] is not None:
            t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; T[(s,d['wave']),d['style']]=min(t) if t else 99.; END[(s,d['wave']),d['style']]=d
wet=sorted({h[:-4] for _,h in T if h.endswith('-dry')}); size=lambda w:w[0][0]
en=lambda e:.5*(e[J['kBody']]*0+0) if 0 else None
def head(e):
    """energy per kg in the crest's frame, as a speed at the height of nought: (v-c)^2/2 + g h, of body and board together (mass 100 percent)"""
    c=e[J['crest']]; return .5*((e[J['vx']])**2+(e[J['vz']]-c)**2+e[J['vy']]**2)+9.81*e[J['yBody']]
for z in 'MB':
    for h in wet:
        W=[w for (w,x) in T if x==h and size(w)==z and (w,h+'-dry') in T]
        if not W: continue
        print(f"\n{'Medium' if z=='M' else 'Big'}, {h}: {len(W)} waves")
        for t in(1.5,2,3,4,5):
            k=round(t*20); K=[w for w in W if T[w,h]>t and T[w,h+'-dry']>t and k in P[w,h] and k in P[w,h+'-dry']]
            if not K: continue
            g=lambda c:[P[w,h+'-dry'][k][I[c]]-P[w,h][k][I[c]] for w in K]; b=[(E[w,x].get(k) or E[w,x].get(k-1)) for w in K for x in(h,h+'-dry')]
            took=[(b[2*i][J['W.body.water']],b[2*i+1][J['W.body.water']]) for i in range(len(K)) if b[2*i] and b[2*i+1]]; hd=[head(b[2*i+1])-head(b[2*i]) for i in range(len(K)) if b[2*i] and b[2*i+1]]
            v=g('throughWater'); print(f"  {t} s, {len(K)} waves: dry is {mean(v):+.2f} m/s through the water (faster on {sum(x>0 for x in v)}), over the ground {mean(g('v')):+.2f}; energy past the crest {mean(hd):+.2f} J/kg; nose {mean(g('nose')):+.0f} deg round, lean {mean(g('lean')):+.0f}, reserve {mean(g('reserve')):+.2f}; the water took from the body {mean(a for a,_ in took):.0f} J wet, {mean(b for _,b in took):.0f} dry")
        up=[min(T[w,h+'-dry'],10)-min(T[w,h],10) for w in W]; al=[END[w,h+'-dry']['along']-END[w,h]['along'] for w in W]; a,c=sum(x>1e-9 for x in up),sum(x<-1e-9 for x in up)
        print(f"  time up: wet {mean(min(T[w,h],10) for w in W):.2f} s, dry {mean(min(T[w,h+'-dry'],10) for w in W):.2f}; longer on {a}, shorter on {c} (chance {sign(a,c):.2f}); along {mean(END[w,h]['along'] for w in W):.1f} -> {mean(END[w,h+'-dry']['along'] for w in W):.1f} m; down by 5 s {sum(T[w,h]<5 for w in W)} -> {sum(T[w,h+'-dry']<5 for w in W)}")
        side=lambda x:[LAST[w,x][I['lean']] for w in W if (w,x) in LAST and T[w,x]<99]; print('  lean at the fall: wet',[round(x) for x in side(h)],'dry',[round(x) for x in side(h+'-dry')],'; by wave, s:',' '.join(f"{w[0]}/{w[1]} {T[w,h] if T[w,h]<99 else 10:.1f}->{T[w,h+'-dry'] if T[w,h+'-dry']<99 else 10:.1f}" for w in W))
