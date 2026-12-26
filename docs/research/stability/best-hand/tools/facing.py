"""facing.py <files...>: where the nose points when the face comes back under a surfer after the first turn, and what follows. All hands that ride beside the search (rows to 10 s) and the search's longest rides. Exploration on seas already ridden.
the face is back: after the nose has been 45 deg round and the water under the board flatter than 6 deg, the first moment it's 10 deg steep again."""
import json,sys
from collections import defaultdict
from statistics import median
R=[]
for f in sys.argv[1:]:
    P=defaultdict(list); E={}; B=[]
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p' and d.get('start',0)==0: P[d['wave'],d['style']].append(d['p'])
        elif d['kind']=='end' and d.get('start',0)==0 and d['stand'] is not None: E[d['wave'],d['style']]=d
        elif d['kind']=='best': B.append(d)
    X=[]
    for (w,h),e in E.items():
        if h in('straight','search','along'): continue
        t=[x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None]; X.append((w,h,min(t) if t else 10.0,P[w,h]))
    for b in B: X.append((b['wave'],'best',b['T'] if b['T'] is not None else 10.0,b['rows']))
    for w,h,T,r in X:
        g=lambda q,c:q[I[c]]; steep=lambda q:max(abs(g(q,'slopeBeach') or 0),abs(g(q,'slopeSide') or 0))
        r=[q for q in r if q[0]<=T]; k=next((i for i,q in enumerate(r) if (g(q,'nose') or 0)>=45),None)
        if k is None: continue
        flat=next((i for i in range(max(0,k-16),len(r)) if steep(r[i])<6),None)
        if flat is None: continue
        b=next((i for i in range(max(flat,k),len(r)) if steep(r[i])>=10),None)
        if b is None: R.append((s,w,h,T,None)); continue
        q=r[b]; p=r[min(len(r)-1,b+12)]; z=[x for x in r if x[0]>=q[0]+1.5]
        R.append((s,w,h,T,q[0],g(q,'nose'),g(q,'throughWater'),g(p,'nose'),g(z[0],'throughWater') if z else None,g(q,'crestSpeed')))
for name,test in(('Medium',lambda x:x[0][0]=='M'),('Big',lambda x:x[0][0]=='B')):
    L=[x for x in R if test(x)]; Q=[x for x in L if x[4] is not None]
    print(f'\n{name}: {len(L)} rides turned and ran out on the flat; the face comes back under {len(Q)}, at {median(x[4] for x in Q):.1f} s (middle), at {median(x[6] for x in Q):.1f} m/s, the crest at {median(x[9] for x in Q):.1f}')
    for what,i in(('the nose when it is back',5),('the nose 0.6 s later',7)):
        print('  by',what)
        for a,b in((-90,30),(30,45),(45,60),(60,75),(75,90),(90,300)):
            K=[x for x in Q if a<=x[i]<b]
            if len(K)>3:
                v=[x[8] for x in K if x[8] is not None]
                print(f"    {a:4d} to {b:3d} deg: {len(K):4d} rides on {len({x[:2] for x in K}):2d} waves | up 1.5 s later {sum(x[3]>x[4]+1.5 for x in K)/len(K):4.2f}, 3 s later {sum(x[3]>x[4]+3 for x in K)/len(K):4.2f} | speed when it is back {median(x[6] for x in K):4.1f}, 1.5 s later {median(v) if v else float('nan'):4.1f} m/s")
    G=defaultdict(list)
    for x in Q: G[x[:2]].append(x)
    win=lose=0
    for K in G.values():
        for i,a in enumerate(K):
            for b in K[i+1:]:
                if abs(a[7]-b[7])>=20 and abs(a[6]-b[6])<=.7 and abs((a[3]-a[4])-(b[3]-b[4]))>=.4:
                    lo,hi=(a,b) if a[7]<b[7] else (b,a); win+=(lo[3]-lo[4])>(hi[3]-hi[4]); lose+=(lo[3]-lo[4])<(hi[3]-hi[4])
    print(f'  pairs on one wave, as fast to 0.7 m/s when the face is back, noses 20 deg apart 0.6 s later: the one that points further down lasts longer in {win} of {win+lose}')
