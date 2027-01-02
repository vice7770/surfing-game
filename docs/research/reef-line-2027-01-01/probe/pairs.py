"""pairs.py <file a> <file b> [<a2> <b2> ...]: the same rides on two forms as pairs. Written before the rides of the joined game were in.
End of a ride = seconds from the stand to the fall, 15 if still up. Same = within 0.25 s. Chance: today / 50 m shuffled 2,000 times,
once within each pair (surfers) and once for all pairs of a wave together (waves), since surfers on one wave share its fate.
Fixed on 2 January at 03:03 UTC, before those rides: a wave "carries somebody" = a surfer is still up 8 s after the stand (5 s is shown beside it, it does not decide).
Pass = the sum of seconds, the falls by 5 s and by 8 s all inside the 90 % of chance, by pair and by wave, and no wave that today carries and 50 m does not."""
import json,sys,random
from collections import defaultdict
def rows(f): return {(d['wave'],d['place'],d['hand']):d for d in map(json.loads,open(f)) if d['kind']=='ride' and d['stand'] is not None}
e=lambda d: 15.0 if d['fell'] is None else min(15.0,d['fell'])
P=[]
for i in range(1,len(sys.argv),2):
    a,b=rows(sys.argv[i]),rows(sys.argv[i+1]); both=sorted(set(a)&set(b))
    print(sys.argv[i].split('/')[-1],'rides',len(a),len(b),'pairs',len(both),'| only in one:',sorted(set(a)^set(b)))
    P+=[((i,k[0]),e(a[k]),e(b[k])) for k in both]
def stats(Q):
    d=[b-a for _,a,b in Q]
    return dict(sum=sum(d),sooner=sum(x<=-.25 for x in d),later=sum(x>=.25 for x in d),same=sum(abs(x)<.25 for x in d),
      down5=sum(b<=5 for _,_,b in Q)-sum(a<=5 for _,a,_ in Q),down8=sum(b<=8 for _,_,b in Q)-sum(a<=8 for _,a,_ in Q))
S=stats(P); print('pairs',len(P),'waves',len({w for w,_,_ in P})); print('50 m against today:',{k:round(v,1) for k,v in S.items()})
for t in(3,5,8,12,14.99): print('still up at',t,'| today',sum(a>t for _,a,_ in P),'| 50 m',sum(b>t for _,_,b in P))
rnd=random.Random(1)
for name,key in(('pair',lambda n,w:n),('wave',lambda n,w:w)):
    R=defaultdict(list)
    for _ in range(2000):
        flip=defaultdict(lambda:rnd.random()<.5); q=stats([(w,b,a) if flip[key(n,w)] else (w,a,b) for n,(w,a,b) in enumerate(P)])
        for k in('sum','down5','down8'): R[k].append(q[k])
        R['net'].append(q['sooner']-q['later'])
    out={}
    for k,v in R.items():
        v.sort(); real=S['sooner']-S['later'] if k=='net' else S[k]; bad=sum(x<=real for x in v) if k=='sum' else sum(x>=real for x in v)
        out[k]=f"{real:.1f}, chance 90 % within {v[100]:.1f}..{v[1899]:.1f}, as bad or worse by chance {bad/20:.1f} %"
    print('shuffled by',name); [print('  ',k,x) for k,x in out.items()]
W=defaultdict(list)
for w,a,b in P: W[w].append((a,b))
print('waves by sum: sooner',sum(sum(b-a for a,b in v)<=-.25 for v in W.values()),'later',sum(sum(b-a for a,b in v)>=.25 for v in W.values()),'same',sum(abs(sum(b-a for a,b in v))<.25 for v in W.values()))
for t in(5,8): print(f'waves where today carries somebody past {t} s and 50 m nobody:',[w for w,v in W.items() if any(a>t for a,_ in v) and not any(b>t for _,b in v)],'| the other way:',[w for w,v in W.items() if any(b>t for _,b in v) and not any(a>t for a,_ in v)])
