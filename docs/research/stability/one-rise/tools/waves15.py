"""waves15.py <folder>[,<folder>] [seas]: the same count wave by wave, since the rows of one wave aren't independent: on how many waves fewer surfers are down with the path, on how many more, and the chance of a split at least that uneven (sign test, both ways)."""
import runpy,sys,io,os,contextlib
from math import comb
args=sys.argv[1:]; sys.argv=['rows15.py']+args
with contextlib.redirect_stdout(io.StringIO()): G=runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rows15.py'))
pairs,life=(G[k] for k in('pairs','life')); T,Q,W=G['TWELVE'],G['PUMP'],G['TOWARD']
def sign(a,b):
    n=a+b; return min(1.,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1.
for name,rows in(('R2 alone',T[4:8]),('L2 at the stand',T[8:]),('pump, stick 0.2',Q[:6]),('pump, stick 1.0',Q[6:]),('L2 and pump together',T[8:]+Q),('R2, toward',W[0]),('L2, toward',W[1]),('pump, toward',W[2])):
    out=[]
    for x in(2.5,5):
        D={}
        for r in rows:
            for w,a,b in pairs(r): d=D.setdefault(w,[0,0,0]); d[0]+=life(a)<x; d[1]+=life(b)<x; d[2]+=1
        less=sum(b<a for a,b,_ in D.values()); more=sum(b>a for a,b,_ in D.values())
        out.append(f"by {x} s {sum(d[0] for d in D.values()):3d} -> {sum(d[1] for d in D.values()):3d} of {sum(d[2] for d in D.values()):3d}: fewer on {less:2d} waves, more on {more:2d}, chance {sign(less,more):.4f}")
    print(f'{name:22s} '+' | '.join(out))
