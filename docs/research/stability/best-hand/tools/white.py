"""white.py <files...>: today's 18 hands in the search's files (or in stored seas): where the white was while they rode, on the waves nobody lasts on and on the others. Stored rides; nothing registered.
white at the board: the rows' `white` of 0.15 or more. beside: white within 3 m of the surfer's place for half a second (`end.white`)."""
import json,re,sys
from collections import defaultdict
from statistics import median,mean
fs=sys.argv[1:]
W=defaultdict(dict); A={}
for f in fs:
    P=defaultdict(list); E={}; SD={}; F=defaultdict(list)
    for l in open(f):
        d=json.loads(l)
        if d['kind']!='control' and d.get('start',0)!=0: continue
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p': P[d['wave'],d['style']].append(d['p'])
        elif d['kind']=='end' and d['stand'] is not None: E[d['wave'],d['style']]=d
        elif d['kind']=='stand': SD[d['wave'],d['style']]=d
        elif d['kind']=='f' and d['style']=='straight': F[d['wave']].append((d['tS'],d['white'],d.get('front'),d['ahead']))
    for (w,h),e in E.items():
        if h=='straight': A[f'{s}/{w}']=dict(d0=SD[w,h]['white'],ahead=SD[w,h].get('ahead'),f=F[w]); continue
        m=re.fullmatch(r'(r2|l2|p[236][ir])-([\d.]+)(\+path)?',h)
        if not m or (m[1]=='r2' and m[3]) or (m[1]!='r2' and not m[3] and (w,h+'+path') in E): continue
        r=P[w,h]; t=[x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None]; T=min(t) if t else 99; at=float(m[2])
        tw=next((q[0] for q in r if q[0]<=T and (q[I['white']] or 0)>=.15),None); t45=next((q[0] for q in r if q[I['nose']]>=45),None)
        end=[q for q in r if T-.5<=q[0]<=T]; W[f'{s}/{w}'][h]=dict(T=T,at=at,tw=tw,beside=e['white'] if e['white'] is not None and e['white']<=T else None,t45=t45,endwhite=any((q[I['white']] or 0)>=.15 for q in end),vend=median(q[I['throughWater']] for q in end) if end else None)
def share(L,f): return f"{sum(map(bool,map(f,L)))} of {len(L)}"
for z in 'MB':
    for kind,test in(('nobody of the 18 up at 5.1 s',lambda H:max(x['T'] for x in H.values())<5.1),('somebody up at 5.1 s',lambda H:max(x['T'] for x in H.values())>=5.1)):
        K=[k for k in W if k[0]==z and len(W[k])==18 and test(W[k])]; L=[x for k in K for x in W[k].values() if x['T']<5.1]
        if not K: continue
        d0=[A[k]['d0'] for k in K if k in A]; print(f"\n{'Medium' if z=='M' else 'Big'}, {kind}: {len(K)} waves, {len(L)} rides down by 5.1 s")
        print('  the white along the wave at the stand (straight on), m:',sorted((99 if x is None else round(x)) for x in d0),'middle',median(99 if x is None else x for x in d0))
        print('  white at the board before the end:',share(L,lambda x:x['tw'] is not None),'| in the last half second:',share(L,lambda x:x['endwhite']),'| beside for half a second before the end:',share(L,lambda x:x['beside'] is not None))
        turn=lambda x:(x['t45'] if x['t45'] is not None else x['T'])
        print('  the first turn (stick to 45 deg, or to the end) with white at the board:',share(L,lambda x:x['tw'] is not None and x['tw']<=turn(x)),'| beside:',share(L,lambda x:x['beside'] is not None and x['beside']-.5<=turn(x)))
        t=[x['tw'] for x in L if x['tw'] is not None]; print('  first white at the board, s after the stand: middle',median(t) if t else None,'| waves on which it reaches at least half of the rides that end:',sum(sum(x['tw'] is not None for x in W[k].values() if x['T']<5.1)*2>=sum(x['T']<5.1 for x in W[k].values()) for k in K),'of',len(K))
print('\nwave   up of 18 at 5.1 s | white along the wave at the stand | of the rides down: white at the board before the end, first at | first turn in or beside it | speed through the water in the last half second')
for k in sorted(W,key=lambda k:(k[0],int(k[1:].split('/')[0]),int(k.split('/')[1]))):
    H=list(W[k].values()); L=[x for x in H if x['T']<5.1]; tw=[x['tw'] for x in L if x['tw'] is not None]; turn=lambda x:(x['t45'] if x['t45'] is not None else x['T']); v=[x['vend'] for x in L if x['vend'] is not None]
    print(f"{k:6} {sum(x['T']>=5.1 for x in H):2d} | {A[k]['d0'] if k in A else None} m | {len(tw):2d} of {len(L):2d}, {median(tw) if tw else '-'} s | {sum((x['tw'] is not None and x['tw']<=turn(x)) or (x['beside'] is not None and x['beside']-.5<=turn(x)) for x in L):2d} | {median(v) if v else '-'} m/s")
