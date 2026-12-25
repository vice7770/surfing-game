"""why.py <folder>: read after the count (after.py). When the falls come, what the board and the feet do after the first turn, and what the first presses of the pump after the turn bring. No line hangs on it."""
import glob,json,os,re,sys
from collections import defaultdict,Counter
from statistics import mean,median
STICKS=['0.2','1','1.3']; H={'L2 alone':'l2-{}','pump all the way':'p3i-{}','pump after the turn':'l2-{}-after','pump from the let-go':'l2-{}-round','R2 alone':'r2-{}'}; LAST=8.0
R={}; W=[]
for f in sorted(glob.glob(os.path.join(sys.argv[1],'A*.jsonl')),key=lambda f:int(re.sub(r'\D','',os.path.basename(f)))):
    sea=int(re.sub(r'\D','',os.path.basename(f))); p=defaultdict(list); tu={}; en={}
    for l in open(f):
        d=json.loads(l); k=(d.get('wave'),d.get('style'))
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}
        elif d['kind']=='p': p[k].append((d['p'],d.get('r2') or 0))
        elif d['kind']=='turned': tu[k]=d
        elif d['kind']=='end': en[k]=d
    for w in sorted({w for w,_ in en}):
        if en.get((w,'l2-1')) is None or en[w,'l2-1']['stand'] is None: continue
        W.append((sea,w))
        for h,n in H.items():
            for s in STICKS:
                e=en[w,n.format(s)]; t=[x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None]; T=min(t) if t else None
                R[(sea,w),h,s]=dict(T=T,lost=T is not None and T==e['lost'],cause=e['cause'],rows=[q for q in p[w,n.format(s)] if q[0][0]<=(T or LAST)+1e-9],up=(tu.get((w,n.format(s))) or {}).get('upright'),rd=(tu.get((w,n.format(s))) or {}).get('round'))
g=lambda q,k:q[0][I[k]]
def at(r,t): return next((q for q in r['rows'] if abs(q[0][0]-t)<=.026),None)
print(len(W),'waves')
print('\nWhen it ends (8 s watched): before the stick | in the first turn (before the body is upright again) | in the next second | second 1 to 2 | later | still up')
for h in H:
    c=Counter()
    for w in W:
        for s in STICKS:
            r=R[w,h,s]; T,u=r['T'],r['up']
            c['up' if T is None else 'before' if T<float(s) else 'turn' if u is None or T<u else 'a' if T<u+1 else 'b' if T<u+2 else 'later']+=1
    print(f"  {h:22}",' | '.join(str(c[k]) for k in('before','turn','a','b','later','up')))
print('\nHow it ends, of those down within 8 s: under 6 m/s through the water a third of a second before | in the white | faster | the crest went by; speed there, lean, reserve')
for h in H:
    c=Counter(); V=[]
    for w in W:
        for s in STICKS:
            r=R[w,h,s]
            if r['T'] is None: continue
            q=at(r,round((r['T']-.3)*20)/20) or (r['rows'][0] if r['rows'] else None)
            if q is None: continue
            k='crest' if r['lost'] else 'white' if (g(q,'white') or 0)>=.15 else 'slow' if g(q,'throughWater')<6 else 'fast'; c[k]+=1; V.append(g(q,'throughWater'))
    print(f"  {h:22}",' | '.join(f'{k} {c[k]}' for k in('slow','white','fast','crest')),f'| middle speed {median(V):.1f} m/s' if V else '')
print('\nAfter the end of the turn, the middle of all rides still up then: speed over the ground, through the water, nose, metres ahead of the crest, weight on the feet, knees bent (m)')
for h in H:
    o=[]
    for dt in(0,.5,1,1.5,2,3):
        q=[at(R[w,h,s],round((R[w,h,s]['up']+dt)*20)/20) for w in W for s in STICKS if R[w,h,s]['up'] is not None]; q=[x for x in q if x]
        if q: o.append(f"+{dt:g} s ({len(q)}): "+' '.join(f"{median([g(x,k) for x in q if g(x,k) is not None]):.{n}f}" for k,n in(('v',1),('throughWater',1),('nose',0),('ahead',1),('load',2),('depth',2))))
    print(f"  {h:22}",' | '.join(o))
print('\nThe same waves and sticks with L2 alone and the pump after the turn, both turns ended')
B=[(R[w,'L2 alone',s],R[w,'pump after the turn',s]) for w in W for s in STICKS if R[w,'L2 alone',s]['up'] is not None]
print('  pairs',len(B),'| the pump goes down sooner, later, the same',sum((b['T'] or 9)<(a['T'] or 9)-1e-9 for a,b in B),sum((b['T'] or 9)>(a['T'] or 9)+1e-9 for a,b in B),sum((b['T'] or 9)==(a['T'] or 9) for a,b in B))
C=Counter()
for a,b in B:
    if b['T'] is not None and (a['T'] is None or a['T']>b['T']+1e-9):
        dt=b['T']-b['up']; k=dt%1.3; C[('press' if k<1 else 'let-go')+f' {int(dt//1.3)+1}']+=1
print('  where in the pump the sooner falls come:',dict(sorted(C.items())))
sw=lambda r,lo,hi:(lambda v:max(v)-min(v) if v else None)([g(q,'load') for q in r['rows'] if r['up']+lo<=q[0][0]<=r['up']+hi and g(q,'load') is not None])
lo=lambda r,x,y:(lambda v:min(v) if v else None)([g(q,'load') for q in r['rows'] if r['up']+x<=q[0][0]<=r['up']+y and g(q,'load') is not None])
for x,y in((0,1.3),(1.3,2.6)):
    P=[(sw(a,x,y),sw(b,x,y),lo(a,x,y),lo(b,x,y)) for a,b in B]; P=[p for p in P if None not in p]
    if P: print(f'  weight on the feet, {x} to {y} s after the turn: swing {median(p[0] for p in P):.2f} with L2 alone, {median(p[1] for p in P):.2f} with the pump; lightest {median(p[2] for p in P):.2f}, {median(p[3] for p in P):.2f} ({len(P)} pairs)')
for k,n in(('v',2),('throughWater',2),('nose',0),('high',2),('slopeBeach',1),('ahead',1)):
    o=[]
    for dt in(.5,1,1.5,2,3):
        d=[(at(a,round((a['up']+dt)*20)/20),at(b,round((b['up']+dt)*20)/20)) for a,b in B]; d=[g(y,k)-g(x,k) for x,y in d if x and y and g(x,k) is not None and g(y,k) is not None]
        if d: o.append(f'+{dt:g} s {mean(d):+.{n}f} ({len(d)})')
    print(f'  {k}: the pump less L2 alone, both up:',', '.join(o))
print('\nBy how fast the board is at the end of the turn (through the water): down within the next 2 s, L2 alone and the pump after the turn')
for a0,b0 in((0,5),(5,6),(6,7),(7,8),(8,20)):
    q=[(a,b) for a,b in B if at(a,round(a['up']*20)/20) and a0<=g(at(a,round(a['up']*20)/20),'throughWater')<b0]
    if q: print(f'  {a0} to {b0} m/s: {len(q)} turns,',sum(a['T'] is not None and a['T']<a['up']+2 for a,b in q),'and',sum(b['T'] is not None and b['T']<b['up']+2 for a,b in q))
