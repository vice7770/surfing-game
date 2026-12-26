"""worth.py <files>: what would half a metre per second be worth? Rides of today's hands that end on a slow board (through the water under 4.5 m/s in the last quarter of a second, no white): how fast they lose speed over the last three seconds, and how much later the same loss would come to the end with 0.5 m/s more (speed at the end reached later by 0.5 / loss)."""
import json,sys
from collections import defaultdict
from statistics import median,mean
X=[]; n=0; other=0; seen=set()
for f in sys.argv[1:]:
    P=defaultdict(list);T={}
    for l in open(f):
        d=json.loads(l);k=d['kind']
        if k=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif k=='p' and d.get('start',0)==0: P[d['wave'],d['style']].append(d['p'])
        elif k=='end' and d.get('start',0)==0 and d['stand'] is not None:
            t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; T[d['wave'],d['style']]=min(t) if t else 99.
    for (w,h),r in P.items():
        if h=='straight' or (s,w,h) in seen or T.get((w,h),99)>50: continue
        seen.add((s,w,h)); t=T[w,h]; r=[p for p in r if p[0]<=t]; n+=1
        end=[p[I['throughWater']] for p in r if p[0]>=t-.25 and p[I['throughWater']] is not None]; white=[p[I['white']] or 0 for p in r if p[0]>=t-.5]
        if not end or mean(end)>=4.5 or max(white or [0])>.3 or t<3.5: other+=1; continue
        at=lambda a:min(r,key=lambda p:abs(p[0]-(t-a)))
        a,b=at(3),at(.25); X.append((s[0],t,a[I['throughWater']],b[I['throughWater']],(a[I['throughWater']]-b[I['throughWater']])/2.75,at(1.5)[I['throughWater']],s,w,h))
print(n,'rides that end;',len(X),'on a slow board outside the white, later than 3.5 s')
for z in 'MB':
    x=[q for q in X if q[0]==z]
    if x: print('Medium' if z=='M' else 'Big',len(x),'rides on',len({q[6:8] for q in x}),'waves: 3 s before the end',round(median(q[2] for q in x),1),'m/s, 1.5 s before',round(median(q[5] for q in x),1),', at the end',round(median(q[3] for q in x),1),'; loss',round(median(q[4] for q in x),2),'m/s a second; half a metre per second is worth',round(median(.5/q[4] for q in x if q[4]>.05),2),'s')
