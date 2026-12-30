# kicks.py arms TAG [each]            : the arms of a trial, by the last word of the hand's name (plansk3.py to plansk10.py), all games of the tag
# kicks.py pair TAG A B [each]          : two games on the same hands, in all, by wave and by the hand's parts (plansz2.py)
# kicks.py hands TAG A B sea:wave,...    : the same, hand by hand
# Count: the nose from above, 10 up or more after the throw, then 20 and 45 below on loaded feet before the fall (round.py). "quickest": the nose over 0.15 s.
import os,sys; a=list(sys.argv); sys.path.insert(0,sys.path[0]); sys.argv=['x']
from joint import *
def load(tag):
    S=defaultdict(dict)
    for r in runs(tag,None):
        if not r.name.startswith('trunk'): S[r.sea,r.wave,r.name][r.arm]=(look(r),r)
    # A hand whose trunk fell before it branched off counts as fallen before the throw.
    import os,json
    f=os.environ['TT']+f'/plans/{tag}.json'; P=json.load(open(f)) if os.path.exists(f) else []; of={p['name']:p['from']['of'] for p in P if p.get('from')}
    if of:
        for r in runs(tag,None):
            if r.name.startswith('trunk') and r.fell is not None:
                for h,t in of.items():
                    if t==r.name and r.arm not in S[r.sea,r.wave,h]: S[r.sea,r.wave,h][r.arm]=(dict(fell=r.fell,thrown=False,why='fell before',odd=[]),r)
    return S
def more(d,r):
    if not d['thrown']: return d
    o=int(np.searchsorted(r.t,d['over']-1e-3)); n=len(r.t) if r.fell is None else min(len(r.t),int(np.searchsorted(r.t,r.fell-1e-3))); e=min(n,o+90)
    if e<=o+2: d['rate']=0.; return d
    k=o+int(np.argmax(r.round[o:e])); d['top']=float(r.round[k]); d['topt']=float(r.t[k]-r.t[o]); w=[float(r.round[i]-r.round[i+9]) for i in range(o,n-9)]; d['rate']=max(w)/.15 if w else 0.
    d['back']=float(r.round[k]-r.round[k:min(n,k+31)].min()); d['fall']=d['alive']
    # 30 up to 30 below, or from the highest: how long until 40 back
    i=next((i for i in range(k,n) if r.round[k]-r.round[i]>=40),None); d['b40']=float(r.t[i]-r.t[k]) if i is not None else None
    return d
def table(tag,arms=None,group=None):
    G=defaultdict(list)
    for r in runs(tag,None):
        if r.name.startswith('trunk'): continue
        w=r.name.split(' '); a=w[-1]; g=' '.join(w[:-1]) if group is None else group(w); G[(r.arm,a)].append((more(look(r),r),r)); G[(r.arm,a,g)].append(G[(r.arm,a)][-1])
    return G
def show(a,L):
    D=[d for d,_ in L if d['thrown']]; q=lambda k,n=2:F(mid([d[k] for d in D if d.get(k) is not None]),n)
    print(f"  {a:14s} {len(D):3d}/{len(L):3d} | nose {q('nose',0):>4s} top {q('top',0):>3s} at {q('topt')} | back in 0.5 s {q('back',0):>3s}, quickest {q('rate',0):>3s} deg/s | 20 {sum(d['c20'] is not None for d in D):2d} in {q('c20')}, 45 {sum(d['c45'] is not None for d in D):2d} in {q('c45')}, up after 20 {q('stay')} | upright {sum(d['up'] is not None for d in D):2d} {q('up')} | down 1 s {sum(d['alive']<1 for d in D):2d}, 2 s {sum(d['alive']<2 for d in D):2d} | v {q('v0',1)}>{q('v6',1)} | face {q('height')} seen {q('seen',0)}")

if a[1]=='arms':
    G=table(a[2])
    for g in sorted({k[0] for k in G}):
        print(g); [show(k[1],G[k]) for k in G if len(k)==2 and k[0]==g]
        if 'each' in a: [show(' '.join(k[1:]),G[k]) for k in sorted(k for k in G if len(k)==3 and k[0]==g)]
elif a[1]=='pair':
    S=load(a[2]); X=a[3:5]; K=[k for k in S if all(x in S[k] for x in X)]
    def one(name,L):
        B=sum(not d['thrown'] for d,_ in L); D=[more(dict(d),r) for d,r in L if d['thrown']]; q=lambda k,D=D:F(mid([d[k] for d in D if d.get(k) is not None]),2); q0=lambda k,D=D:F(mid([d[k] for d in D if d.get(k) is not None]),0)
        R=[d for d in D if d['c45'] is not None]
        print(f"  {name:9s} {len(L):3d}: not thrown {B:3d}, thrown {len(D):3d} | round 20/45 {sum(d['c20'] is not None for d in D):3d}/{len(R):3d} | down 1 s {sum(d['alive']<1 for d in D):3d}, 2 s {sum(d['alive']<2 for d in D):3d} | throw to highest {q('topt')}, highest {q0('top')} above {q0('seen')} seen | 45 below after {q('c45')}, up after 20 {q('stay')} | upright {sum(d['up'] is not None for d in D):3d} in {q('up')} | quickest {q0('rate')} (45ers {q0('rate',R)}) | wave {q('height')}")
    W=sorted({(k[0],k[1]) for k in K})
    G=[('all',lambda k:True)]+[(f'{s}:{w}',lambda k,s=s,w=w:(k[0],k[1])==(s,w)) for s,w in W]+[(x,lambda k,x=x:k[2].split(' ')[0]==x) for x in('time','nose')]+[(f'press {n}',lambda k,n=n:k[2].split(' ')[2].split('/')[0]==n) for n in('-40','-25','-15')]+[(f'throw {m}',lambda k,m=m:k[2].split('/')[1]==m) for m in('0.35','0.5','0.65','0.8','0','15','30')]+[(l,lambda k,l=l:k[2].split(' ')[1]==l) for l in 'CL']
    for g,f in G:
        M=[k for k in K if f(k)]; print(g); [one(x,[S[k][x] for k in M]) for x in X]
    if 'each' in a:
        for k in K: print(k,' | '.join(f"{x} 20/45 {F(S[k][x][0].get('c20'))}/{F(S[k][x][0].get('c45'))} up {F(S[k][x][0].get('alive'))}" for x in X))
elif a[1]=='hands':
    S=load(a[2])
    for k in sorted(S):
        if f'{k[0]}:{k[1]}' not in a[5].split(',') or not all(x in S[k] for x in a[3:5]): continue
        o=[]
        for x in a[3:5]:
            d,r=S[k][x]
            if not d['thrown']: o.append(f"{x}: {d.get('why')}"); continue
            d=more(dict(d),r); o.append(f"{x}: thrown {float(d['over']):.2f} nose {F(d['nose'],0)} highest {F(d.get('top'),0)} after {F(d.get('topt'))}, seen {F(d.get('seen'),0)}; 20/45 {F(d['c20'])}/{F(d['c45'])}, up {F(d['alive'])}, quickest {F(d.get('rate'),0)}")
        print(f'{k[0]}:{k[1]}',k[2],' | '.join(o))
