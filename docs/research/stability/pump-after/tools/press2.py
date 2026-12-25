"""press2.py <folder>: what goes on when the pump after the turn loses a surfer whom L2 alone keeps on the same wave and stick. Read after the count, no line hangs on it."""
import glob,json,os,re,sys
from collections import defaultdict,Counter
from statistics import mean,median
STICKS=['0.2','1','1.3']; LAST=8.0; R={}
for f in sorted(glob.glob(os.path.join(sys.argv[1],'A*.jsonl')),key=lambda f:int(re.sub(r'\D','',os.path.basename(f)))):
    sea=int(re.sub(r'\D','',os.path.basename(f))); p=defaultdict(list); tu={}; en={}
    for l in open(f):
        d=json.loads(l); k=(d.get('wave'),d.get('style'))
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; C=d['cols']
        elif d['kind']=='p': p[k].append((d['p'],d.get('r2') or 0))
        elif d['kind']=='turned': tu[k]=d
        elif d['kind']=='end': en[k]=d
    for (w,h),e in en.items():
        if e['stand'] is None: continue
        t=[x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None]; T=min(t) if t else None
        R[sea,w,h]=dict(T=T,cause=e['cause'],lost=T is not None and T==e['lost'],rows=[q for q in p[w,h] if q[0][0]<=(T or LAST)+1e-9],up=(tu.get((w,h)) or {}).get('upright'))
print('columns:',' '.join(C))
g=lambda q,k:q[0][I[k]]
def at(r,t): return next((q for q in r['rows'] if abs(q[0][0]-t)<=.026),None)
def empties(r):
    v=[(q[0][0],g(q,'reserve')) for q in r['rows'] if g(q,'reserve') is not None]; t=None
    for a,b in reversed(v):
        if b>=.1: break
        t=a
    return t
W=sorted({(s,w) for s,w,_ in R}); B=[]
for w in W:
    for s in STICKS:
        a,b=R.get((*w,'l2-'+s)),R.get((*w,f'l2-{s}-after'))
        if a and b and a['up'] is not None and b['T'] is not None and b['T']<b['up']+2.6 and (a['T'] is None or a['T']>b['T']+.5): B.append((w,s,a,b))
print(len(B),'rides down within 2.6 s of the end of the turn with the pump after it, where L2 alone is up at least half a second longer; on',len({x[0] for x in B}),'waves; causes',dict(Counter(x[3]['cause'] if not x[3]['lost'] else 'the crest went by' for x in B)))
E=[(empties(b),w,s,a,b) for w,s,a,b in B]; E=[x for x in E if x[0] is not None]
dt=[t-b['up'] for t,_,_,a,b in E]; print('the bar empties for good',f"{median(dt):.2f} s after the end of the turn in the middle ride, {median(b['T']-t for t,_,_,a,b in E):.2f} s before the fall; in the press {sum(d%1.3<1 for d in dt)}, in the let-go {sum(d%1.3>=1 for d in dt)}")
print('time after the turn, by tenths:',dict(sorted(Counter(round(d,1) for d in dt).items())))
def show(name,f):
    A=[f(at(a,round(t*20)/20)) for t,_,_,a,b in E if at(a,round(t*20)/20)]; P=[f(at(b,round(t*20)/20)) for t,_,_,a,b in E if at(b,round(t*20)/20)]
    A=[x for x in A if x is not None]; P=[x for x in P if x is not None]
    print(f'  {name:34} pump {median(P):7.2f}   L2 alone at the same moment {median(A):7.2f}')
for n,k in(('lean, deg toward the wave','lean'),('nose','nose'),('through the water','throughWater'),('knees bent, m','depth'),('weight on the feet','load'),('feet, mm','feet'),('feet wanted, mm','feetWanted'),('stick','stick'),('reserve','reserve')): show(n,lambda q,k=k:g(q,k))
print('  lean over 15 deg either way at that moment: pump',sum(abs(g(at(b,round(t*20)/20),'lean'))>15 for t,_,_,a,b in E),'L2 alone',sum(at(a,round(t*20)/20) is not None and abs(g(at(a,round(t*20)/20),'lean'))>15 for t,_,_,a,b in E),'of',len(E))
print('\nside by side from the end of the turn (middle ride): lean, knees bent, weight, feet, reserve; pump | L2 alone')
for k in range(0,27):
    t=k/10; q=[(at(a,round((a['up']+t)*20)/20),at(b,round((b['up']+t)*20)/20)) for _,_,_,a,b in E]; q=[(x,y) for x,y in q if x and y]
    if len(q)<10: break
    m=lambda i,c,n:f"{median(g(z[i],c) for z in q if g(z[i],c) is not None):.{n}f}"
    print(f"  +{t:.1f} s ({len(q):3d}) "+' '.join(m(1,c,n).rjust(6) for c,n in(('lean',0),('depth',2),('load',2),('feet',0),('reserve',2),('stick',1),('nose',0)))+'  | '+' '.join(m(0,c,n).rjust(6) for c,n in(('lean',0),('depth',2),('load',2),('feet',0),('reserve',2),('stick',1),('nose',0))))
