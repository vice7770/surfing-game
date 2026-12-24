"""kinds.py <folder> <arm> <folder> <arm> [t]: the falls of the rows with L2 held by t s after the stand (5), on two kinds of wave (`risesq` is `crouch` with L2 held): what each fall is, and how many of each kind the new legs save or add.
white water: the froth brake at -0.10 weights or more before the fall. First turn: the lean not once back under 12 degrees after the stick went back. Else slow board: under 6 m/s 0.2 s before the fall. Else the rest."""
import json,glob,re,sys
from collections import Counter
from statistics import median
D1,A1,D2,A2=sys.argv[1:5]; T=float(sys.argv[5]) if len(sys.argv)>5 else 5
H=('he2to2','he2to4','he2to8','pump3i','pump3iP13','to12','on10')
def read(files,new):
    F={};S={}
    for f in files:
        s=int(re.search(r's(\d+)\.',f)[1])
        for l in open(f):
            if not l.endswith('\n') or not l.startswith(('{"kind":"f"','{"kind":"summary"')): continue
            i=l.index('"script":"')+10; c=l[i:l.index('"',i)].split(':')
            if c[0]!='crouch' or c[2] not in H or c[3] not in ('sq',new): continue
            d=json.loads(l); k=(s,d['wave'],c[1],c[2],'today' if c[3]=='sq' else 'new')
            if d['kind']=='summary':
                if d['stand'] is not None: S[k]=(d['fellAfterStand'],d['cause'])
            elif d['at']: F.setdefault(k,{})[round(d['tS']*60)]=d
            elif k not in S: S[k]=(d['tS'],'?')
    for k in F:
        if k not in S and max(F[k])>=479: S[k]=(None,None)
    return F,S
def kind(F,S,k):
    t=S[k][0]
    if t is None or t>T: return 'up'
    R=F.get(k)
    if not R: return 'first turn'
    n=max(R); end=72 if 'e2' in k[3] else 120
    if any((R[q].get('fr') or 0)<=-.10 for q in R): return 'white water'
    if next((q for q in R if q>=end and abs(R[q]['b'])<12),None) is None: return 'first turn'
    v=R[max((q for q in R if q<=n-12),default=n)]['vW']
    return 'slow board' if v<6 else 'the rest'
ALL={}
for name,files,new in ((D1,sorted(glob.glob(f'{D1}/big_s*.jsonl')),A1),(D2,sorted(glob.glob(f'{D2}/big_s*.jsonl')),A2)):
    F,S=read(files,new); P=[k for k in S if k[4]=='today' and k[:4]+('new',) in S]
    print(f'== {name}: {len(P)} pairs with L2 held, down by {T:g} s {sum(kind(F,S,k)!="up" for k in P)} -> {sum(kind(F,S,k[:4]+("new",))!="up" for k in P)}')
    for part,Q in [('all',P),('without he2to4',[k for k in P if k[3]!='he2to4']),('without he2to4, he2to2, on10',[k for k in P if k[3] not in('he2to4','he2to2','on10')])]+[(h,[k for k in P if k[3]==h]) for h in H]:
        a=Counter(kind(F,S,k) for k in Q); b=Counter(kind(F,S,k[:4]+('new',)) for k in Q); sv=Counter(kind(F,S,k) for k in Q if kind(F,S,k)!='up' and kind(F,S,k[:4]+('new',))=='up'); ls=Counter(kind(F,S,k[:4]+('new',)) for k in Q if kind(F,S,k)=='up' and kind(F,S,k[:4]+('new',))!='up')
        n=len(Q)
        if n: print(f'{part:32s} n {n:3d} | '+' | '.join(f'{w} {a[w]}->{b[w]} (saved {sv[w]}, lost {ls[w]})' for w in ('first turn','slow board','white water','the rest') if a[w] or b[w])+f' | first turns {100*a["first turn"]/n:.0f} % -> {100*b["first turn"]/n:.0f} %')
    # first-turn falls by speed at the start of the turn
    for lo,hi in ((0,7),(7,9),(9,11),(11,99)):
        Q=[]
        for k in P:
            if k[3] in ('he2to2','on10'): continue
            q=12 if 'e2' in k[3] else 60
            r=F.get(k,{}).get(q)
            if r and lo<=r['vW']<hi: Q.append(k)
        if Q: print(f'   the stick goes out at {lo} to {hi} m/s: {len(Q)} pairs, first-turn falls {sum(kind(F,S,k)=="first turn" for k in Q)} -> {sum(kind(F,S,k[:4]+("new",))=="first turn" for k in Q)}, all falls {sum(kind(F,S,k)!="up" for k in Q)} -> {sum(kind(F,S,k[:4]+("new",))!="up" for k in Q)}')
    ALL[name]=(F,S,P)
