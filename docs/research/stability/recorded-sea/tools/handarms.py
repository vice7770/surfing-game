"""handarms.py <seas+…>: section 39's reading: each balance with the hand as it is, dry (_hd), even (_he), quiet (_hq), through the body (_ht), trailing on both sides (_hb), further down at its own arm's place (_hw), the leading hand alone 7.5 cm lower (_hl), on the seas that are in."""
import os,sys,statistics as st
sys.dont_write_bytecode=True
src=open('lr/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
SEAS=[int(x) for x in av[1].split('+')]
wrap=lambda a:(a+540)%360-180
def away(t,q):
    n=min(len(q['b']),int((t or 8)*60)); b=[abs(x or 0) for x in q['b'][:n]]
    if t is None or n<31 or max(b[-30:])<50: return False
    j=n-1
    while j>0 and b[j]>=35: j-=1
    return q['v'][j]>=5
def head(q,t): i=int(round(t*60)); return q['h'][i] if i<len(q['h']) else None
def get(roots,arm,seas,gs):
    D={}
    for s in seas:
        for g in gs:
            for r in roots:
                if os.path.exists(f'rs/runs/{r}/{arm}/{g}/big_s{s}.jsonl'):
                    d={k:v for k,v in load(r,arm,(g,),[s]).items()}
                    if d: D.update(d); break
    return D
def base(arm,seas): return get(['lsm','slm','slp','slb','nvm','nvp','sl','sfx'] if any(s>100 for s in seas) else ['slb','sl','luf','cal'],arm,seas,('T1','T2','C','S'))
for b in ('zero','B0ta'):
    B=base(b,SEAS); print(f'== {b}: {len(B)} rides on seas {SEAS}')
    for t,nm in ((None,'as it is'),('_hd','dry'),('_he','even'),('_hq','quiet'),('_ht','trunk'),('_hb','back'),('_hw','down'),('_hl','level')):
        A=B if t is None else get(['hand'],b+t,SEAS,('T1','T2','C','S'))
        if not A: print('   ',nm,'not in'); continue
        ks=[k for k in A if k in B]; out=[]
        for g,names in (('T1',('rev','revR')),('T1',('left','right')),('T2',('left','right'))):
            c=[]
            for n in names:
                q=[k for k in ks if str(k[0])==g and k[3].split(':')[-1]==n]
                if q: c.append(f"{st.mean((A[k][0] or 8) for k in q):.2f} s {sum(away(A[k][0],A[k][2]) for k in q)}/{len(q)} away {sum(A[k][1]=='balance' for k in q)} bal")
            out.append(f"{g} {names[0]}/{names[1]}: "+' | '.join(c))
        m=lambda f:(lambda q: f"{st.mean((A[k][0] or 8)-(B[k][0] or 8) for k in q):+.2f}" if q else '-')([k for k in ks if f(k)])
        tb=[];t2=[];t1=[]
        for k in ks:
            a,c=A[k],B[k]; sc=k[3].split(':')[-1]
            if k[0]=='T1' and sc in('rev','revR') and (a[0] or 8)>3 and (c[0] or 8)>3: sg=-1 if sc=='rev' else 1; f=lambda q:sg*wrap(head(q,3.)-head(q,2.)); tb.append(f(a[2])-f(c[2]))
            if k[0]=='T2' and sc in('left','right') and (a[0] or 8)>3 and (c[0] or 8)>3: sg=1 if sc=='left' else -1; f=lambda q:sg*wrap(head(q,3.)-head(q,1.)); t2.append((sc,f(a[2])-f(c[2])))
            if k[0]=='T1' and sc in('left','right') and (a[0] or 8)>2.5 and (c[0] or 8)>2.5: sg=1 if sc=='left' else -1; f=lambda q:sg*wrap(head(q,2.5)-head(q,1.)); t1.append((sc,f(a[2])-f(c[2])))
        md=lambda x: f"{st.median(x):+.1f}" if x else '-'
        print(f"   {nm:8} "+'  ||  '.join(out))
        if t: print(f"            longer by: thrown across {m(lambda k:k[0]=='T1' and k[3].split(':')[-1] in('rev','revR'))}, 1 s {m(lambda k:k[0]=='T1' and k[3].split(':')[-1] in('left','right'))}, 2 s {m(lambda k:k[0]=='T2')}, climbs {m(lambda k:k[0]=='C')}, straight {m(lambda k:k[0]=='S')}  |  turned: back 1 s {md(tb)}, 1 s turn at 1.5 s left {md([v for s,v in t1 if s=='left'])} right {md([v for s,v in t1 if s=='right'])}, 2 s turn at 2 s left {md([v for s,v in t2 if s=='left'])} right {md([v for s,v in t2 if s=='right'])}")
