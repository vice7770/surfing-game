"""pressrisk.py <files...>: when does a press of R2 on top of L2 throw the surfer? Part A's rides (order 22) on Big: `l2-<t>-after`, L2 alone through the first turn and then pumped (1.0 s down, 0.3 s up), beside `l2-<t>`, the same surfer who never presses.
Every press after the turn: how far the body leans when it begins, whether the stick is over in the second that follows (the hand steers back when the nose is past 67 deg), and whether the surfer falls before the next press would come (1.3 s). Beside it the surfer without the press over the same 1.3 s, if still up and in about the same state (lean within 8 deg)."""
import glob,json,re,sys
from collections import defaultdict
from statistics import mean,median
X=[]
for f in sys.argv[1:]:
    P=defaultdict(dict); R2=defaultdict(dict); E={}
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['seed']
        elif d['kind']=='p' and d['start']==0:
            k=round(d['p'][0]*20); P[d['wave'],d['style']][k]=d['p']
            if 'r2' in d: R2[d['wave'],d['style']][k]=d['r2']
        elif d['kind']=='end' and d['stand'] is not None: E[d['wave'],d['style']]=None if d['fell'] is None else d['fell']-d['stand']
    for (w,h),r in P.items():
        if not h.endswith('-after'): continue
        b=P.get((w,h[:-6])); q=R2[w,h]
        if not b: continue
        ks=sorted(q); on=[k for a,k in zip(ks,ks[1:]) if not q[a] and q[k]]; turned=next((k for k in sorted(b) if (b[k][I['nose']] or 0)>=47),None)
        for n,k in enumerate(on):
            if k not in r: continue
            a=r[k]; fell=E[w,h]; fb=E[w,h[:-6]]; t=k/20
            X.append(dict(w=(s,w),h=h,n=n,t=t,since=None if turned is None else t-turned/20,lean=abs(a[I['lean']] or 0),v=a[I['v']],ahead=a[I['ahead']],low=min(r[j][I['reserve']] for j in range(k,k+27) if j in r and r[j][I['reserve']] is not None),most=max(abs(r[j][I['lean']] or 0) for j in range(k,k+27) if j in r),stick=max(abs(r[j][I['stick']] or 0) for j in range(k,k+21) if j in r),fell=fell is not None and t<=fell<t+1.35,
                same=k in b and abs((b[k][I['lean']] or 0)-(a[I['lean']] or 0))<=8,bfell=fb is not None and t<=fb<t+1.35,blow=min([b[j][I['reserve']] for j in range(k,k+27) if j in b and b[j][I['reserve']] is not None] or [9])))
print(len(X),'presses after the turn on',len({x['w'] for x in X}),'waves; the surfer falls before the next one in',sum(x['fell'] for x in X))
def line(lab,Y):
    if not Y: return
    Z=[x for x in Y if x['same']]
    print(f"  {lab:34} {len(Y):4} presses, falls {sum(x['fell'] for x in Y):3} ({100*mean(x['fell'] for x in Y):3.0f} in 100), lowest reserve {median(x['low'] for x in Y):.2f} | without a press, same state: {len(Z):4}, falls {sum(x['bfell'] for x in Z):3} ({100*mean(x['bfell'] for x in Z) if Z else float('nan'):3.0f}), {median(x['blow'] for x in Z) if Z else float('nan'):.2f}")
print('how far the body leans when the press begins'); 
for a,b in((0,5),(5,10),(10,15),(15,20),(20,30),(30,90)): line(f'{a} to {b} deg',[x for x in X if a<=x['lean']<b])
print('and the stick in the second after it')
for a,b in((0,10),(10,20),(20,90)):
    line(f'{a} to {b} deg, stick in the middle',[x for x in X if a<=x['lean']<b and x['stick']<.5]); line(f'{a} to {b} deg, stick over',[x for x in X if a<=x['lean']<b and x['stick']>=.5])
print('seconds since the stick was let go')
for a,b in((0,.5),(.5,1),(1,1.5),(1.5,2),(2,3),(3,4),(4,6),(6,9)): line(f'{a} to {b} s',[x for x in X if x['since'] is not None and a<=x['since']<b])
print('how fast'); 
for a,b in((0,4),(4,5),(5,6),(6,8),(8,20)): line(f'{a} to {b} m/s',[x for x in X if a<=x['v']<b])
print('how fast, body within 10 deg of upright and the stick in the middle')
for a,b in((0,4),(4,5),(5,6),(6,8),(8,20)): line(f'{a} to {b} m/s',[x for x in X if a<=x['v']<b and x['lean']<10 and x['stick']<.5])
