"""worth20.py: what a quicker lean would be worth. On the same wave, the drives with two seconds of stick: when is the nose 45 degrees round, how far ahead of the crest is the surfer then, how fast is the board, and who is up later.
Then, wave by wave: for every tenth of a second sooner at 45 degrees, how many metres nearer the crest and how much faster."""
from split20 import *
def when(r,A,deg):
    n0=r[A][3]
    for i in range(1,60):
        a,b=r.get(A+i-1),r.get(A+i)
        if b is None or a is None: return None
        if b[3]-n0>=deg: 
            f=(deg-(a[3]-n0))/((b[3]-a[3]) or 1); return (i-1+f)/20,a,b,f
    return None
val=lambda a,b,f,c: None if a[c] is None or b[c] is None else a[c]+(b[c]-a[c])*f
for size in('medium','big'):
    R,m=load(size); rows={}
    for s0 in('0.2','0.5','1'):
        A=round(float(s0)*20)
        for n,h in(('R2',f'r2-{s0}t'),('L2',f'l2-{s0}t+path'),('pump',f'p3i-{s0}t+path'),('pump, slow',f'p3r-{s0}t+path')):
            X=[]; K=[k for k in R if k[2]==h]
            for k in K:
                w=when(R[k],A,45) if A in R[k] else None
                if w is None: continue
                t,a,b,f=w; X.append((t,val(a,b,f,16),val(a,b,f,2),val(a,b,f,18),k)); rows[k[:2],s0,n]=(A/20+t,val(a,b,f,16),val(a,b,f,2))
            if not K: continue
            down=lambda k,t: min([x for x in(m[k]['fell'],m[k]['lost']) if x is not None] or [99])<t
            print('%-7s %-10s stick %s s: %d rides, %d come 45 degrees round, %.2f s after the stick; then %.1f m ahead of the crest, %.1f m/s, at %.2f of the height | down by 5 s %d'%(size,n,s0,len(K),len(X),med([x[0] for x in X]),med([x[1] for x in X if x[1] is not None]),med([x[2] for x in X]),med([x[3] for x in X if x[3] is not None]),sum(down(k,5) for k in K)))
    # the same wave and stick time: the drive that is 45 degrees round sooner
    P=[]
    for (w,s0,n),v in rows.items():
        for (w2,s2,n2),u in rows.items():
            if w==w2 and s0==s2 and n<n2 and None not in v and None not in u and abs(v[0]-u[0])>=.05: P.append(((u[1]-v[1])/(u[0]-v[0])/10,(u[2]-v[2])/(u[0]-v[0])/10))
    if P: print('   %s: a tenth of a second later at 45 degrees, on the same wave with the same stick time (%d pairs): %+.2f m further ahead of the crest, %+.2f m/s'%(size,len(P),med([p[0] for p in P]),med([p[1] for p in P])))
