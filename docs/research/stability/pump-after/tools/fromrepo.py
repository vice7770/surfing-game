"""fromrepo.py [ends.json]: the three lines counted from the committed ends alone."""
import json,os,sys
from math import comb
J=json.load(open(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ends.json')))['rides']; S=('0.2','1','1.3')
H={'L2 alone':'l2-{}','the pump all the way':'p3i-{}','the pump after the turn':'l2-{}-after','the pump from the let-go':'l2-{}-round','R2 alone':'r2-{}'}; A,P,T,O,R=H
m=lambda v:sum(v)/len(v); chance=lambda a,b:min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
get=lambda w,h,s:J[w][H[h].format(s)]; down=lambda r:r[0] is not None and r[0]<5; up=lambda r:8 if r[0] is None else min(8,r[0]); done=lambda r:r[1] is not None and up(r)>=r[1]+.5
for h in H: print(f'{h:26} down by 5 s {sum(down(get(w,h,s)) for w in J for s in S):3d} of {3*len(J)}',[sum(down(get(w,h,s)) for w in J) for s in S],f'time up {m([up(get(w,h,s)) for w in J for s in S]):.2f} s, first turn finished {sum(done(get(w,h,s)) for w in J for s in S)}, up at 8 s {sum(get(w,h,s)[0] is None for w in J for s in S)}')
def line(name,a,b,f):
    d=[]
    for w in J:
        v=[(f(get(w,a,s)),f(get(w,b,s))) for s in S]; v=[x-y for x,y in v if x is not None and y is not None]
        if v: d.append(m(v))
    lo,hi=sum(x<-1e-9 for x in d),sum(x>1e-9 for x in d); print(f'{name}: {a} less {b} {m(d):+.2f}; lower on {lo} waves, higher on {hi}, chance {chance(lo,hi):.5f}')
hundred=lambda r:100*down(r)
line('1. down by 5 s, in 100',A,P,hundred); line('1. nose after a second, deg',A,P,lambda r:r[4])
line('2. down by 5 s, in 100',T,A,hundred); line('2. down by 5 s, in 100',T,P,hundred); line('2. and 3. time up to 8 s',T,A,up); line('3. over the ground after the turn, m/s',T,A,lambda r:r[5])
line('told: down by 5 s, in 100',R,A,hundred); line('told: time up to 8 s',R,A,up)
