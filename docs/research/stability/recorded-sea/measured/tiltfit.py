"""tiltfit.py <file,…>: is the water's own roll moment on the board a matter of its roll from the vertical, or of its roll against the water? Least squares in each speed bin on the near-level part, and the curve over the whole range."""
import json,math,statistics as st,sys,glob
W=75*9.81  # the rider's weight, N (only a scale)
rows=[]
for pat in sys.argv[1].split(','):
    for f in glob.glob(pat):
        for l in open(f):
            if '"ride"' not in l[:20]: continue
            d=json.loads(l)
            if not d.get('phys'): continue
            n=min(len(d['phys']),len(d['v']))
            for i in range(30,n-12,2):
                p=d['phys'][i]
                if p is None or d['v'][i] is None: continue
                rows.append((d['v'][i],d['r'][i],p[9],p[0]+p[3],p[6],p[7],p[8],p[0],p[3]))
print(len(rows),'samples')
def solve(A,b):
    n=len(b); M=[A[i][:]+[b[i]] for i in range(n)]
    for i in range(n):
        k=max(range(i,n),key=lambda q:abs(M[q][i])); M[i],M[k]=M[k],M[i]
        for j in range(n):
            if j!=i:
                w=M[j][i]/M[i][i]; M[j]=[a-w*c for a,c in zip(M[j],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
def fit(X,y):
    n=len(X[0]); A=[[sum(x[i]*x[j] for x in X) for j in range(n)] for i in range(n)]; b=[sum(x[i]*z for x,z in zip(X,y)) for i in range(n)]
    c=solve(A,b); e=[z-sum(a*b for a,b in zip(c,x)) for x,z in zip(X,y)]; m=sum(y)/len(y)
    return c,1-sum(v*v for v in e)/max(1e-9,sum((z-m)**2 for z in y))
corr=sum(r*t for _,r,t,*_ in rows)
for v0 in (5,6,7,8,9,10,11):
    S=[q for q in rows if v0-0.5<=q[0]<v0+0.5]
    if len(S)<300: continue
    out=[]
    for sg in (1,-1):
        N=[q for q in S if abs(q[1]-sg*q[2])<8]
        if len(N)>200:
            c,r2=fit([(q[1],q[2],q[4]/10,q[5]/10,q[6],1) for q in N],[q[3] for q in N]); out.append(f"sign {sg:+d} n{len(N)}: per deg of roll {c[0]:.1f} N·m, per deg of the water's tilt {c[1]:.1f}, R2 {r2:.2f}")
    print(v0,'m/s |',' | '.join(out))
