# Quickness of the start beside its price: lean at +0.3,+0.5,+0.7 s, heading at +0.5,+0.75,+1.0 s, the wrong-way swing and when it ends, first 5 deg. usage: quick.py <seeds> <root/control> <root/arm> ...
import os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import load, turned
seeds=[int(x) for x in sys.argv[1].split(',')]
D=[(os.path.basename(a),load(os.path.dirname(a),os.path.basename(a),seeds,('T1',))) for a in sys.argv[2:]]
C=D[0][1]
def m(v): return st.median(v) if v else float('nan')
print('arm      n | lean toward the turn +0.3 +0.5 +0.7 | heading +0.5 +0.75 +1.0 | wrong way deepest, its time | 5 deg at | paired deeper wrong way, heading +1.0 further')
for n,A in D:
    K=[k for k,x in A.items() if k[1] in('left','right') and k in C and x.P is not None and x.P+60<len(x.h) and C[k].P is not None and C[k].P+60<len(C[k].h)]
    sgn={}
    for k in K:
        x=A[k]; b=x.b[x.P+45]; sgn[k]=1 if b>0 else -1
    L=lambda i:m([sgn[k]*(A[k].b[A[k].P+i]) for k in K])
    H=lambda i:m([turned(A[k],i) for k in K])
    ww=[min((turned(A[k],i),i) for i in range(0,60)) for k in K]; wc=[min(turned(C[k],i) for i in range(0,60)) for k in K]
    t5=[next((i/60 for i in range(181) if turned(A[k],i) is not None and turned(A[k],i)>=5),None) for k in K]
    print(f"{n:7s} {len(K):3d} | {L(18):5.1f} {L(30):5.1f} {L(42):5.1f} | {H(30):5.1f} {H(45):5.1f} {H(60):5.1f} | {-m([w[0] for w in ww]):4.1f} at {m([w[1]/60 for w in ww]):.2f} s | {m([t for t in t5 if t]):.2f} s | {m([c-w[0] for w,c in zip(ww,wc)]):+.2f}  {m([turned(A[k],60)-turned(C[k],60) for k in K]):+.1f}")
