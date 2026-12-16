"""small.py <arms root> <arms>: section 37's lines for the small waves. Base B0ta (slm on Medium 101+103, slp on Practice 201+202)."""
import sys,statistics as st
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
root,arms=av[1],av[2].split(',')
SEAS={'Medium':(101,103),'Practice':(201,202)}; BR={'Medium':'slm','Practice':'slp'}
wrap=lambda a:(a+540)%360-180
def away(t,q):
    n=min(len(q['b']),int((t or 8)*60)); b=[abs(x or 0) for x in q['b'][:n]]
    if t is None or n<31 or max(b[-30:])<50: return False
    j=n-1
    while j>0 and b[j]>=35: j-=1
    return q['v'][j]>=5
def head(q,t): i=int(round(t*60)); return q['h'][i] if i<len(q['h']) else None
S=('T1','T2','C','S','U')
base={w:load(BR[w],'B0ta',S,list(SEAS[w])) for w in SEAS}
for arm in arms:
    print('==',arm); A={w:load(root,arm,S,list(SEAS[w])) for w in SEAS}
    na=nb=0; dt=[]; n=0
    for w in SEAS:
        ks=[k for k in A[w] if k in base[w] and k[0]=='T1' and k[3].split(':')[-1] in('rev','revR')]
        ra=[away(A[w][k][0],A[w][k][2]) for k in ks]; rb=[away(base[w][k][0],base[w][k][2]) for k in ks]
        d=[(A[w][k][0] or 8)-(base[w][k][0] or 8) for k in ks]; na+=sum(ra); nb+=sum(rb); dt+=d; n+=len(ks)
        print(f"   thrown across {w}: {len(ks)} rides, run away {sum(rb)} -> {sum(ra)}, mean {st.mean((base[w][k][0] or 8) for k in ks):.2f} -> {st.mean((A[w][k][0] or 8) for k in ks):.2f} s")
    print(f"   LINE 1: run away {nb} -> {na} of {n} (9 or fewer), mean {st.mean(dt):+.2f} s (+0.30 or more): {'MET' if na<=9 and st.mean(dt)>=.3 else 'missed'}")
    bad=[]
    for w in SEAS:
        for nm,f in (('1 s turns',lambda k:k[0]=='T1' and k[3].split(':')[-1] in('left','right')),('2 s turns',lambda k:k[0]=='T2'),('climbs',lambda k:k[0]=='C'),('straight',lambda k:k[0]=='S'),('steering',lambda k:k[0]=='U')):
            ks=[k for k in A[w] if k in base[w] and f(k)]
            if not ks: continue
            d=st.mean((A[w][k][0] or 8)-(base[w][k][0] or 8) for k in ks); print(f"      {w:8} {nm:9} {len(ks):3} rides {st.mean((base[w][k][0] or 8) for k in ks):.2f} s {d:+.2f}")
            if d<-.05: bad.append(f'{w} {nm} {d:+.2f}')
    print('   LINE 2:','MET' if not bad else 'missed: '+', '.join(bad))
    tb=[]; t2=[]
    for w in SEAS:
        for k in A[w]:
            if k not in base[w]: continue
            a,b=A[w][k],base[w][k]; sc=k[3].split(':')[-1]
            if k[0]=='T1' and sc in('rev','revR') and (a[0] or 8)>3.0 and (b[0] or 8)>3.0:
                sg=-1 if sc=='rev' else 1; f=lambda q: sg*wrap(head(q,3.0)-head(q,2.0)); tb.append(f(a[2])-f(b[2]))
            if k[0]=='T2' and sc in('left','right') and (a[0] or 8)>3.0 and (b[0] or 8)>3.0:
                sg=1 if sc=='left' else -1; f=lambda q: sg*wrap(head(q,3.0)-head(q,1.0)); t2.append(f(a[2])-f(b[2]))
    m1,m2=st.median(tb),st.median(t2)
    print(f"   LINE 3: the turn back 1 s after the throw {m1:+.1f} deg ({len(tb)} pairs, -3 allowed), the 2 s turn at 2 s {m2:+.1f} deg ({len(t2)} pairs, -5 allowed): {'MET' if m1>=-3 and m2>=-5 else 'missed'}")
