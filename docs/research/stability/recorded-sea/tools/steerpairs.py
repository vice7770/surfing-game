import sys,statistics as st
sys.dont_write_bytecode=True
src=open('lr/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
ra,aa=av[1].split('/'); rb,ab=av[2].split('/'); seas=[int(x) for x in av[3].split('+')]
A,B=load(ra,aa,('U',),seas),load(rb,ab,('U',),seas)
rows=[]
for k in A:
    if k in B:
        ta,ca,qa=A[k]; tb,cb,qb=B[k]; d=(ta or 8)-(tb or 8)
        if abs(d)>.3: rows.append((d,k,ta,ca,tb,cb,qa,qb))
for d,k,ta,ca,tb,cb,qa,qb in sorted(rows,key=lambda r:r[0]):
    f=lambda q,t:(lambda i:f"v {q['v'][i]:.1f} lean {q['b'][i]:+.0f} roll {q['r'][i]:+.0f} head {q['h'][i]:+.0f} stick {q['st'][i]:+.1f}")(max(0,int((t or 8)*60)-45))
    print(f"{d:+.2f} {k[1:]}  arm {ta} {ca} [{f(qa,ta)}]   base {tb} {cb} [{f(qb,tb)}]")
print('mean',st.mean((A[k][0] or 8)-(B[k][0] or 8) for k in A if k in B),'up',sum(A[k][0] is None for k in A),sum(B[k][0] is None for k in A))
