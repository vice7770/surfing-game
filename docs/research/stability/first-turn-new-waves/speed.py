"""speed.py: are the boards faster on the new waves, and why? From the rows of the 24 runs; read only.  python3 -I speed.py"""
import os,sys,io,json,contextlib,collections,random,statistics as st
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from importlib.machinery import SourceFileLoader
with contextlib.redirect_stdout(io.StringIO()):
    f=SourceFileLoader('front',H+'/front.py').load_module(); z=f.z; c=z.c; R=c.load(range(1,7))
F=f.fronts(); fr=lambda r,t=0,i=0:(F.get((r.run,r.wave,r.start),{}).get(t) or [None]*6)[i]
med=lambda v:st.median([x for x in v if x is not None]) if any(x is not None for x in v) else float('nan')
def near(rows,k,t,w=.06):
    v=[x[k] for x in rows if abs(x['tS']-t)<=w and x.get(k) is not None]; return st.mean(v) if v else None
def bywave(T,g):
    W=collections.defaultdict(list)
    for r in T:
        v=g(r)
        if v is not None: W[r.run,r.wave].append(v)
    return [st.mean(v) for v in W.values()]
def chance(x,y,N=20000):
    d=abs(st.median(y)-st.median(x)); g=random.Random(1); a=x+y; n=len(x); h=0
    for _ in range(N): g.shuffle(a); h+=abs(st.median(a[n:])-st.median(a[:n]))>=d-1e-12
    return h/N
pick=lambda s,m:[r for r in R if r.run[0]==s and r.m==m]
print('SPEED, m/s, riding straight on with R2, three starts, middle of the waves (old -> new, chance)')
for s in 'MB':
    o,n=pick(s,'old'),pick(s,'new'); out=[]
    for t in(0.1,0.5,1.0,1.5,2.0):
        x,y=bywave(o,lambda r:near(r.q,'v',t)),bywave(n,lambda r:near(r.q,'v',t)); out.append(f"{t} s: {st.median(x):.1f} -> {st.median(y):.1f} ({chance(x,y):.3f})")
    print(' ',s,' | '.join(out))
    for k,lab in(('crestSpeed','the crest itself'),('ahead','in front of the crest, m'),('high','height on the face, 0..1'),('flowBeach','the water under the board toward the beach'),('slopeBeach','slope under the board')):
        x,y=bywave(o,lambda r:near(r.q,k,.1)),bywave(n,lambda r:near(r.q,k,.1)); print(f"     at the stand, {lab}: {st.median(x):.2f} -> {st.median(y):.2f} ({chance(x,y):.3f})")
    x,y=bywave(o,lambda r:fr(r)),bywave(n,lambda r:fr(r)); print(f"     steepest metre of the front: {st.median(x):.1f} -> {st.median(y):.1f} ({chance(x,y):.3f})"); x,y=bywave(o,lambda r:fr(r,0,2)),bywave(n,lambda r:fr(r,0,2)); print(f"     crest height: {st.median(x):.2f} -> {st.median(y):.2f} ({chance(x,y):.3f})")
print('\nAT THE SAME STEEPNESS of the front: speed 0.1 s after the stand and 1 s after it, old / new (surfers)')
for a,b in((0,16),(16,18),(18,20),(20,22),(22,25),(25,40)):
    o,n=[[r for r in R if r.m==m and fr(r) is not None and a<=fr(r)<b] for m in('old','new')]
    print(f"  {a}-{b} deg: {med([near(r.q,'v',.1) for r in o]):.1f} / {med([near(r.q,'v',.1) for r in n]):.1f} ({len(o)}, {len(n)}) | 1 s: {med([near(r.q,'v',1.0) for r in o]):.1f} / {med([near(r.q,'v',1.0) for r in n]):.1f}")
def fit(X,y):
    """least squares by normal equations"""
    n=len(X[0]); A=[[sum(r[i]*r[j] for r in X) for j in range(n)]+[sum(r[i]*q for r,q in zip(X,y))] for i in range(n)]
    for i in range(n):
        p=max(range(i,n),key=lambda k:abs(A[k][i])); A[i],A[p]=A[p],A[i]
        for k in range(n):
            if k!=i:
                m=A[k][i]/A[i][i]; A[k]=[a-m*b for a,b in zip(A[k],A[i])]
    return [A[i][n]/A[i][i] for i in range(n)]
for t in(.1,1.0):
    D=[(fr(r),fr(r,0,2),r.m=='new',near(r.q,'v',t)) for r in R]; D=[d for d in D if None not in d]; y=[d[3] for d in D]
    raw=fit([[1,d[2]] for d in D if True],y); one=fit([[1,d[0],d[2]] for d in D],y); two=fit([[1,d[0],d[1],d[2]] for d in D],y)
    pred=[sum(a*b for a,b in zip(one,[1,d[0],d[2]])) for d in D]; m=st.mean(y); r2=1-sum((a-b)**2 for a,b in zip(y,pred))/sum((a-m)**2 for a in y)
    print(f"fit of the speed {t} s after the stand, {len(D)} surfers: the new map adds {raw[1]:+.2f} m/s with nothing else; with the front's steepness ({one[1]:+.2f} m/s a degree) the map adds {one[2]:+.2f} (r2 {r2:.2f}); with the crest's height too {two[3]:+.2f}")
def boot(D,k,N=2000):
    """the map's share left in fit `k`, 95 of 100 draws of whole waves (rides of one wave belong together)"""
    W=collections.defaultdict(list)
    for d in D: W[d[4]].append(d)
    ks=list(W); g=random.Random(1); out=[]
    for _ in range(N):
        T=[d for w in (g.choice(ks) for _ in ks) for d in W[w]]
        try: out.append(fit([[1,d[0],d[2]] if k==1 else [1,d[2]] for d in T],[d[3] for d in T])[-1])
        except ZeroDivisionError: pass
    out.sort(); return out[int(.025*len(out))],out[int(.975*len(out))]
print('\nEACH SIZE BY ITSELF: what the new map adds to the speed, m/s, alone and beside the steepness of the front (in brackets 95 of 100 draws of whole waves)')
for s_ in 'MB':
    for t in(.1,.5,1.0,1.5):
        D=[(fr(r),fr(r,0,2),r.m=='new',near(r.q,'v',t),(r.run,r.wave)) for r in R if r.run[0]==s_]; D=[d for d in D if None not in d]; y=[d[3] for d in D]
        raw=fit([[1,d[2]] for d in D],y); one=fit([[1,d[0],d[2]] for d in D],y); two=fit([[1,d[0],d[1],d[2]] for d in D],y); b0,b1=boot(D,0),boot(D,1)
        print(f"  {s_} {t} s, {len(D)} surfers: alone {raw[1]:+.2f} ({b0[0]:+.2f} to {b0[1]:+.2f}) | with the steepness ({one[1]:+.2f} a degree) {one[2]:+.2f} ({b1[0]:+.2f} to {b1[1]:+.2f}) | with the crest's height too {two[3]:+.2f}")
print("\nTHE FALLS AT THE EDGE OF THE SOLE (the turn's own, nose never past 60) by the speed when the stick goes over, three starts, surfers: older | new")
past=lambda r:max((abs(x['nose']) for x in r.p if x['nose'] is not None and (r.fell is None or x['tS']<=r.fell-.1)),default=0)>60
edge=lambda r:bool(r.own and not past(r)); stick=lambda r:near(r.p,'v',.95)
for s in 'MB':
    for a,b in((0,8),(8,9),(9,10),(10,11),(11,20)):
        o,n=[[r for r in pick(s,m) if stick(r) is not None and a<=stick(r)<b] for m in('old','new')]
        print(f"  {s} {a}-{b} m/s: {sum(map(edge,o))} of {len(o)} | {sum(map(edge,n))} of {len(n)}")
W=collections.defaultdict(list)
for r in pick('B','old')+pick('B','new'):
    if stick(r) is not None: W[r.run,r.wave].append((stick(r),edge(r)))
hit=[st.mean(v for v,_ in w) for w in W.values() if any(e for _,e in w)]; rest=[st.mean(v for v,_ in w) for w in W.values() if not any(e for _,e in w)]
print(f"  Big by the wave: {len(hit)} waves with such a fall, speed at the stick {st.median(hit):.1f}; {len(rest)} waves without {st.median(rest):.1f} (chance {chance(rest,hit):.2f})")
def shares(N=20000):
    """boards at 8 to 10 m/s at the stick: waves with such a fall, Big against Medium; the sizes shuffled over the waves"""
    W=collections.defaultdict(list)
    for r in R:
        if stick(r) is not None and 8<=stick(r)<10: W[r.run[0],r.run,r.wave].append(edge(r))
    b=[any(v) for k,v in W.items() if k[0]=='B']; m=[any(v) for k,v in W.items() if k[0]=='M']; d=sum(b)/len(b)-sum(m)/len(m); g=random.Random(1); x=b+m; h=0
    for _ in range(N): g.shuffle(x); h+=abs(sum(x[:len(b)])/len(b)-sum(x[len(b):])/len(m))>=d-1e-12
    nb=[e for k,v in W.items() if k[0]=='B' for e in v]; nm=[e for k,v in W.items() if k[0]=='M' for e in v]
    print(f"  at 8 to 10 m/s: Big {sum(nb)} of {len(nb)} surfers, {sum(b)} of {len(b)} waves | Medium {sum(nm)} of {len(nm)} surfers, {sum(m)} of {len(m)} waves (chance {h/N:.4f})")
shares()
print('\nEARLY FALLS, three starts together: by the surfer and by the wave (at least one of its up to three surfers)')
for s in 'MB':
    for m in('old','new'):
        W=collections.defaultdict(list)
        for r in pick(s,m): W[r.run,r.wave].append(r.early)
        print(' ',s,m,sum(r.early for r in pick(s,m)),'of',len(pick(s,m)),'surfers |',sum(map(any,W.values())),'of',len(W),'waves')
print('\nL2 HELD (owner\'s start), down or past by 5 s, and the speed at the stick')
def life(d): return min(d['fell']-d['stand'] if d['fell'] is not None else 99,d['lost'] if d['lost'] is not None else 99)
G=collections.defaultdict(list); V=collections.defaultdict(list)
for fn in sorted(os.listdir(c.H)):
    if not fn.endswith('.jsonl'): continue
    s,m=fn[0],'old' if fn[2]=='o' else 'new'
    for l in open(c.H+fn):
        if '"kind":"end"' in l:
            d=json.loads(l)
            if d['start']==0 and d['stand'] is not None and d['style'] in('l2-0.2','l2-0.5','l2-1','l2-straight','along','tall'): G[s,m,d['style']].append(life(d)<5)
        elif '"kind":"p"' in l and ('"l2-1"' in l or '"along"' in l or '"l2-straight"' in l):
            d=json.loads(l)
            if d['start']==0 and d['style'] in('l2-1','along') and d['p'][0] is not None and abs(d['p'][0]-.95)<.03: V[s,m,d['style']].append(d['p'][1])
for s in 'MB':
    for a in('l2-0.2','l2-0.5','l2-1','l2-straight','along','tall'):
        o,n=G[s,'old',a],G[s,'new',a]; vo,vn=V.get((s,'old',a)),V.get((s,'new',a)); print(f"  {s} {a:12s} {sum(o)} of {len(o)} -> {sum(n)} of {len(n)}"+(f" | speed at the stick {st.median(vo):.1f} -> {st.median(vn):.1f}" if vo and vn else ''))
