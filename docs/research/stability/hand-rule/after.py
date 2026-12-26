"""after.py <folder>: read after the look, so it decides nothing. The 20 seas of hand-rule once more: each stance by itself, the waves by their face at the stand, what ends the rides, and what the best of all hands does."""
import glob,json,sys
from fractions import Fraction
from math import factorial,hypot,degrees,atan
def chance(a,b):
    n=a+b; k=min(a,b); return 1.0 if n==0 else float(min(1,2*sum(Fraction(factorial(n),factorial(i)*factorial(n-i)) for i in range(k+1))/2**n))
W={}
for p in sorted(glob.glob(sys.argv[1]+'/P-*.jsonl')):
    cols=None
    for l in open(p,encoding='utf-8'):
        r=json.loads(l); k=r['kind']
        if k=='control': size,sea,cols=r['swell'],r['seed'],{c:i for i,c in enumerate(r['cols'])}; continue
        if k not in('stand','p','end'): continue
        q=W.setdefault((size,sea,r['wave']),{}).setdefault(r['style'],{'p':[]})
        if k=='p': q['p'].append(r['p'])
        else: q[k]=r
C=cols; T={}
for w,hands in W.items():
    for h,q in hands.items():
        if 'stand' not in q or 'end' not in q: continue
        e=q['end']; up=10.0
        if e['fell'] is not None: up=min(up,e['fell']-e['stand'])
        if e['lost'] is not None: up=min(up,e['lost'])
        last=next((r for r in reversed(q['p']) if r[0]<=up-0.25),None); early=[r for r in q['p'] if r[0]<=0.3]
        T[(w,h)]=dict(up=up,along=e['along'],cause='up at 10 s' if up>=10 else ('left behind' if e['fell'] is None or (e['lost'] is not None and e['lost']<=e['fell']-e['stand']) else str(e['cause'])),v=last and last[C['v']],white=last and last[C['white']],ahead=last and last[C['ahead']],slope=max((r[C['slopeBeach']] for r in early),default=None),green=sum(0.05 for r in q['p'] if 0<r[0]<=up+1e-9 and (r[C['white']] or 0)<0.5),round45=max((r[C['nose']] for r in q['p'] if 0<r[0]<=min(5,up)),default=0)>=45,round60=max((r[C['nose']] for r in q['p'] if 0<r[0]<=min(5,up)),default=0)>=60,green6=next((r[0] for r in q['p'] if r[0]>0 and (r[C['white']] or 0)>=0.5),None),at5=(lambda r: r is not None and up>=5 and (r[C['white']] or 0)<0.5)(min((r for r in q['p'] if abs(r[0]-5)<0.03),key=lambda r:abs(r[0]-5),default=None)))
def pair(size,a,b,keep=lambda w:True):
    ws=[w for w in W if w[0]==size and (w,a) in T and (w,b) in T and keep(w)]; A=[T[(w,a)] for w in ws]; B=[T[(w,b)] for w in ws]; n=len(ws)
    if not n: return 'none'
    d=lambda k:sum(x[k]-y[k] for x,y in zip(A,B))/n; da=sum(x['up']<5 for x in A); db=sum(y['up']<5 for y in B); fewer=sum(x['up']>=5>y['up'] for x,y in zip(A,B)); more=sum(y['up']>=5>x['up'] for x,y in zip(A,B)); lo=sum(x['up']>y['up']+1e-9 for x,y in zip(A,B)); sh=sum(x['up']<y['up']-1e-9 for x,y in zip(A,B))
    return f"{n} waves, down by 5 s {db} -> {da} (saved {fewer}, new {more}, chance {chance(fewer,more):.3f}); up {d('up'):+.2f} s (longer {lo}, shorter {sh}, chance {chance(lo,sh):.4f}); along {d('along'):+.1f} m; on the green face {d('green'):+.2f} s"
for size in('medium','big'):
    print(f'\n{size}: each stance by itself, against today\'s hand')
    for a,b in(('one-l2','l2-0.2'),('one-r2','r2-0.2'),('one-pump','p3i-0.2'),('one12-l2','l2-0.2'),('pace-l2','l2-0.2'),('pace-r2','r2-0.2'),('pace-pump','p3i-0.2'),('quick-l2','l2-0.2'),('line0.8-50-4-l2','l2-0.2'),('pace-l2','pace-r2'),('pace-l2','one-l2'),('quick-l2','pace-l2')): print(f'  {a:16s} for {b:9s}',pair(size,a,b))
slope={w:T[(w,'l2-0.2')]['slope'] for w in W if (w,'l2-0.2') in T}
print('\nMedium by the face under the board in the first 0.3 s (degrees)')
for name,keep in(('under 14',lambda w:slope.get(w) is not None and slope[w]<14),('14 and more',lambda w:slope.get(w) is not None and slope[w]>=14)):
    for a,b in(('one-l2','l2-0.2'),('pace-l2','l2-0.2'),('quick-l2','l2-0.2')): print(f'  {name:12s} {a:9s}',pair('medium',a,b,keep))
print('\nwhat ends the rides (last row a quarter second before): cause, how many, middle speed, in the white (share over a half)')
mid=lambda x:sorted(x)[len(x)//2] if x else None
for size in('medium','big'):
    for h in('l2-0.2','one-l2','pace-l2','quick-l2','line0.8-50-4-l2'):
        rows=[t for (w,x),t in T.items() if x==h and w[0]==size]; G={}
        for t in rows: G.setdefault(t['cause'],[]).append(t)
        print(f'  {size:6s} {h:16s}',' | '.join(f"{c} {len(g)}, {mid([t['v'] for t in g if t['v'] is not None])} m/s, white {sum((t['white'] or 0)>0.5 for t in g)}" for c,g in sorted(G.items(),key=lambda x:-len(x[1]))))
        slow=[t for t in rows if t['up']<10 and t['v'] is not None and t['v']<4]; print(f"         under 4 m/s a quarter second before the end: {len(slow)} of {sum(t['up']<10 for t in rows)}")
print('\nthe best of all hands that turn, by the wave')
for size in('medium','big'):
    ws=[w for w in W if w[0]==size and any((w,h) in T for h in W[w])]; best=[max((T[(w,h)]['up'] for h in W[w] if h!='straight' and (w,h) in T),default=0) for w in ws]; three=[max((T[(w,h)]['up'] for h in('l2-0.2','r2-0.2','p3i-0.2') if (w,h) in T),default=0) for w in ws]
    print(f'  {size}: {len(ws)} waves; somebody up at 5 s on {sum(b>=5 for b in best)}, at 8 s on {sum(b>=8 for b in best)}; one of today\'s three hands up at 5 s on {sum(b>=5 for b in three)}, at 8 s on {sum(b>=8 for b in three)}')

print('\nthe time on the green face (white under a half where the board is), and where those up at 10 s are then; mean over the waves')
for size in('medium','big'):
    ws=[w for w in W if w[0]==size and (w,'l2-0.2') in T]
    for h in('straight','l2-0.2','r2-0.2','p3i-0.2','one-l2','one-r2','one-pump','pace-l2','pace-r2','pace-pump','quick-l2','line0.8-50-4-l2'):
        R=[T[(w,h)] for w in ws if (w,h) in T]; full=[r for r in R if r['up']>=10]
        print(f"  {size:6s} {h:16s} up {sum(r['up'] for r in R)/len(R):.2f} s, of it green {sum(r['green'] for r in R)/len(R):.2f} s; up at 10 s {len(full)} of {len(R)}, in the white then {sum((r['white'] or 0)>=0.5 for r in full)}; reached the white at all {sum(r['green6'] is not None and r['green6']<=r['up'] for r in R)}")

print('\nstill on the green face five seconds after the stand, against today\'s hand in the same stance')
for size in('medium','big'):
    for a,b in(('one-l2','l2-0.2'),('one-r2','r2-0.2'),('one-pump','p3i-0.2'),('one12-l2','l2-0.2'),('pace-l2','l2-0.2'),('pace-r2','r2-0.2'),('pace-pump','p3i-0.2'),('quick-l2','l2-0.2'),('line0.8-50-4-l2','l2-0.2')):
        ws=[w for w in W if w[0]==size and (w,a) in T and (w,b) in T]; x=sum(T[(w,a)]['at5'] for w in ws); y=sum(T[(w,b)]['at5'] for w in ws); g=sum(T[(w,a)]['at5'] and not T[(w,b)]['at5'] for w in ws); l=sum(T[(w,b)]['at5'] and not T[(w,a)]['at5'] for w in ws)
        print(f"  {size:6s} {a:16s} {x} of {len(ws)}, {b} {y}: gained {g}, lost {l}, chance {chance(g,l):.3f}")

print('\na turn that works: the nose came 45 deg round (60 deg) and the surfer is on the green face five seconds after the stand')
for size in('medium','big'):
    n=len([w for w in W if w[0]==size and (w,'l2-0.2') in T])
    for h in('l2-0.2','r2-0.2','p3i-0.2','one-l2','one-r2','one-pump','one08-l2','one12-l2','oneearly-l2','onelate-l2','pace-l2','pace-r2','pace-pump','quick-l2','line0.8-50-4-l2','one-p2','one-p3','l2-p3','l2-p4'):
        R=[T[(w,h)] for w in W if w[0]==size and (w,h) in T]; print(f"  {size:6s} {h:16s} green at 5 s {sum(r['at5'] for r in R):2d}, with 45 deg {sum(r['at5'] and r['round45'] for r in R):2d}, with 60 deg {sum(r['at5'] and r['round60'] for r in R):2d} of {len(R)}")

print('\nthe moment of the push, and what the waves allow')
for a,b in(('onelate-l2','one-l2'),('oneearly-l2','one-l2'),('one08-l2','one-l2'),('one12-l2','one-l2')):
    print(f'  medium {a:12s} for {b}',pair('medium',a,b)); ws=[w for w in W if w[0]=='medium' and (w,a) in T and (w,b) in T]; g=sum(T[(w,a)]['at5'] and not T[(w,b)]['at5'] for w in ws); l=sum(T[(w,b)]['at5'] and not T[(w,a)]['at5'] for w in ws); print(f"         green at 5 s {sum(T[(w,a)]['at5'] for w in ws)} for {sum(T[(w,b)]['at5'] for w in ws)}, gained {g}, lost {l}, chance {chance(g,l):.3f}")
for size in('medium','big'):
    ws=[w for w in W if w[0]==size and any((w,h) in T for h in W[w])]; f=lambda hs:sum(any((w,h) in T and T[(w,h)]['at5'] and T[(w,h)]['round45'] for h in hs) for w in ws); every=sorted({h for w in ws for h in W[w]}-{'straight'})
    print(f"  {size}: a turn that works on {f(every)} of {len(ws)} waves with one of {len(every)} hands, with one of today's three on {f(['l2-0.2','r2-0.2','p3i-0.2'])}, with perfect eyes alone on {f(['line0.8-50-4-l2'])}")
    for a,b in(('line0.8-50-4-l2','l2-0.2'),('pace-l2','l2-0.2'),('one-l2','l2-0.2')):
        k=lambda w,h:T[(w,h)]['at5'] and T[(w,h)]['round45']; vs=[w for w in ws if (w,a) in T and (w,b) in T]; g=sum(k(w,a) and not k(w,b) for w in vs); l=sum(k(w,b) and not k(w,a) for w in vs); print(f'      turns that work, {a} for {b}: {sum(k(w,a) for w in vs)} for {sum(k(w,b) for w in vs)}, gained {g}, lost {l}, chance {chance(g,l):.3f}')
