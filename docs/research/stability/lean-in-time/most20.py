"""most20.py: what a quicker lean-in could give at most, by the area under the lean (area20.py): the nose 0.95 s after the stick with other leans in place of the ridden one, on the ride's own speed. All with the load of a held turn (tan), so like stands beside like.
ridden | with the quick pace from the stand on (+3, +5, +4 degrees after 0.3, 0.5, 0.8 s: pace20.py) | as quick as a body can be tipped, feet at the edge and the board carried out (bound20.py), up to the ride's own last lean | that lean at once"""
from area20 import *
import bound20 as B
ST={'nothing held':B.ST[0],'R2':B.ST[2],'L2':B.ST[1],'pump':B.ST[2]}
def between(xs,t):
    i=min(int(t*20),len(xs)-2); return xs[i]+(t*20-i)*(xs[i+1]-xs[i])
for size in('big','medium'):
    R,m=load(size)
    for n,hs in(('nothing held',['none-%s']),('R2',['r2-%s']),('L2',['l2-%s+path']),('pump',STANCES['pump'])):
        _,h,J,cap=ST[n]
        best=B.run(h,J,0.13,0.1,lambda t:2.0*min(1,t/0.1)); hard=B.run(h,J,0.13,0.1,lambda t:5.0*min(1,t/0.1))
        for s in('0.2','1'):
            A=round(float(s)*20); W={}
            for k in R:
                if k[2] not in [x%s for x in hs]: continue
                r=R[k]
                if any(A+i not in r for i in range(20)): continue
                own=[r[A+i][7] for i in range(20)]; last=max(own[14:20])
                if last<15: continue
                add=[0,0,1,1.5,2,2.5,3,3.5,4,4.5,5,5,4.7,4.3,4,4,3.6,3,2.5,2]
                f=lambda xs: turned(r,A,19,lean=lambda t:between(xs,t))
                W.setdefault(k[:2],[]).append((f(own),f([min(max(last,o),o+a) for o,a in zip(own,add)]),f([max(o,min(last,b)) for o,b in zip(own,best)]),f([max(o,min(last,b)) for o,b in zip(own,hard)]),f([last]*20),r[A+19][3]-r[A][3],last,sum(r[A+i][1] for i in range(20))/20))
            V=[tuple(med([a[i] for a in v]) for i in range(8)) for v in W.values()]
            if not V: continue
            print('%-7s %-13s stick %-3s s: %2d waves, %4.1f m/s, up to %2.0f deg of lean | nose ridden %3.0f | from the lean: ridden %3.0f, quick pace %+3.0f, as quick as a body can %+3.0f (board carried out at 5: %+3.0f), at once %+3.0f'%(size,n,s,len(V),med([v[7] for v in V]),med([v[6] for v in V]),med([v[5] for v in V]),med([v[0] for v in V]),*[med([v[i]-v[0] for v in V]) for i in(1,2,3,4)]))
print()
print('how far round in 0.96 s with a lean that is there at once, at a steady speed:')
print('lean   '+' '.join('%6d'%a for a in(30,35,38,40,45,50,55)))
for v in(7,7.3,8,9,10,11): print('%4.1f m/s'%v+' '.join('%5.0f°'%math.degrees(.96*g*math.tan(math.radians(a))/v) for a in(30,35,38,40,45,50,55)))
