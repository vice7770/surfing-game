"""python3 owner.py <arm A> <arm B> [rides=<hands>,...] <files of rows>...: two arms by what the hands do, for the owner's table, by seas (1 to 3 together, the others each).
Every pair starts alike, and that is checked: equal in every field up to the moment R2 is first let go with the stick out. The nose: the middle change of heading from the start of the stick, and the
middle difference of the pairs that both still ride. `rides=`: instead of the table every pair of those hands, to pick from."""
import json,re,sys
from statistics import median
A,B,*files=sys.argv[1:]
rides=[a[6:].split(',') for a in files if a.startswith('rides=')]; files=[a for a in files if '=' not in a]
wrap=lambda d:(d+180)%360-180
P=['pump2i','pump2r','pump3i','pump3r','pump6i','pump6r']
G=[('First turn, R2 let go in it, stick 0.2 s',['he2to2','he2to4','he2to8'],.2,1),('First turn, R2 let go in it, stick 1.0 s',['to10','to12','to16'],1.0,1),
("The owner's pump, stick 1.0 s",P,1.0,1),("The owner's pump, stick 0.2 s",['e2'+p for p in P],.2,1),('First turn, R2 pressed and held',['on8','on10','he2on2'],None,1),
('Second turn, R2 let go in it',['mto35','mto38','mgap37'],3.5,-1),("Second turn, the owner's pump",['mpump3i'],3.5,-1),('Second turn, R2 pressed with it',['mon35'],3.5,-1),
('Straight on, the pump',['S pump3i','S pump3r','N pump3i'],1.0,1),('Out of standing tall, R2 let go',['N to10','N to12','N to16'],1.0,1),
("Back foot at 1.0 s",['plainF10'],1.0,1),("Back foot at 1.0 s in the owner's pump",['pump3iF10'],1.0,1),('Front pump at 1.3 s',['plainP13'],1.0,1),("Front pump at 1.3 s in the owner's pump",['pump3iP13'],1.0,1)]
def rel(h):
    """The first moment R2 begins to come up with the stick out, s."""
    h=h.split()[-1]
    if h.startswith('m'): return 1.2 if 'pump' in h else 3.5
    m=re.search(r'to(\d+)',h)
    return int(m[1])/10 if m else 1.2 if 'pump' in h else 9
F={};S={}
for f in files:
    s=re.search(r's(\d+)\.',f)[1]
    for l in open(f):
        if not l.startswith(('{"kind":"f"','{"kind":"summary"')): continue
        i=l.index('"script":"')+10; c=l[i:l.index('"',i)].split(':')
        if len(c)<4 or c[3] not in (A,B): continue
        if c[1]=='straight' or c[0]=='none': c[2]=('S ' if c[0]=='crouch' else 'N ')+c[2]
        d=json.loads(l); k=(s,d['wave'],c[1],c[2],c[3])
        if d['kind']=='summary':
            if d['stand'] is not None: S[k]=d
        elif d['at']: F.setdefault(k,{})[round(d['tS']*60)]=d
fell=lambda k:99 if S[k]['fellAfterStand'] is None else S[k]['fellAfterStand']
def pair(h,seas): return [(k,k[:4]+(B,)) for k in sorted(S) if k[4]==A and k[3]==h and k[0] in seas and k[:4]+(B,) in S]
def nose(x,y,m,at,s):
    X,Y=F.get(x,{}),F.get(y,{}); a=round(at*60); b=a+m
    return (s*wrap(X[b]['hd']-X[a]['hd']),s*wrap(Y[b]['hd']-Y[a]['hd'])) if all(q in Z for q in (a,b) for Z in (X,Y)) else None
seas=sorted({k[0] for k in S},key=int)
if rides:
    for h in rides[0]:
        for x,y in pair(h,seas):
            t=lambda k:'lasts' if S[k]['fellAfterStand'] is None else f"{S[k]['fellAfterStand']:.2f} {S[k]['cause']}"
            at=.2 if 'e2' in h else 3.5 if h[0]=='m' else 1.0; s=(1 if x[2]=='left' else -1)*(-1 if at==3.5 else 1)
            n=[nose(x,y,m,at,s) for m in (60,90,120)]
            print(f"sea {x[0]} wave {x[1]} {x[2]} {h}: placed {S[x]['placed']}, stood {S[x]['stand']} (sea {S[x]['standSea']}) | {t(x)} -> {t(y)} | nose "+', '.join('-' if v is None else f'{v[0]:.0f} -> {v[1]:.0f}' for v in n))
    sys.exit()
for group in ([q for q in seas if int(q)<=3],*[[q] for q in seas if int(q)>3]):
    if not group: continue
    print('| seas '+', '.join(group)+' | pairs | alike to the let-go | down | lost / saved | nose 1.0 s | nose 1.5 s |\n| --- | --- | --- | --- | --- | --- | --- |')
    for g,hs,at,sg in G:
        n=a=b=lo=sa=same=0; no={60:[],90:[]}; end=7 if at==3.5 else 5
        for h in hs:
            st=at or (.2 if 'e2' in h else 1.0)
            for x,y in pair(h,group):
                n+=1; fx,fy=fell(x)<=end,fell(y)<=end; a+=fx; b+=fy; lo+=fy and not fx; sa+=fx and not fy
                t=round(min(rel(h),8)*60)-1; X,Y=F.get(x,{}),F.get(y,{}); strip=lambda d:{q:v for q,v in d.items() if q!='script'}
                same+=all(strip(X[q])==strip(Y[q]) for q in X if q<=t and q in Y)
                for m in no:
                    v=nose(x,y,m,st,sg*(1 if x[2]=='left' else -1))
                    if v: no[m].append(v)
        if n: print(f"| {g} | {n} | {same} | {a} -> {b} by {end} s | {lo} / {sa} | "+' | '.join(f"{median(p[0] for p in L):.0f}°, {median(p[1]-p[0] for p in L):+.1f}° ({len(L)})" if L else '-' for L in no.values())+' |')
