"""pershare21.py: from the fastest moment to the lost one (or 4.5 s after the stand): what the slope gave along the way, and what the water took, each second"""
from class21 import *
G=9.81; X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle')
def part(r):
    P=R[r['key']]['p']; end=r['tl'] if r['T'] is not None else 4.5; I=[i for i in sorted(P) if .1<=P[i][0]<=end+1e-6 and P[i][15] is not None]
    if len(I)<8: return None
    a=max(I,key=lambda i:P[i][2]); I=[i for i in I if i>=a]
    if P[I[-1]][0]-P[a][0]<.4: return None
    give=sum((P[j][0]-P[i][0])*G*(sin(radians(under(P[i])))+sin(radians(under(P[j]))))/2 for i,j in zip(I,I[1:])); dt=P[I[-1]][0]-P[a][0]; dv=P[I[-1]][2]-P[a][2]
    st_=sum((P[j][0]-P[i][0])*steep(P[i]) for i,j in zip(I,I[1:]))/dt; ln=sum((P[j][0]-P[i][0])*abs(P[i][7]) for i,j in zip(I,I[1:]))/dt
    return dt,P[a][2],P[I[-1]][2],give/dt,(give-dv)/dt,st_,ln,med([R[r['key']]['own'][i][0] for i in I])
for z in 'BM':
    for name,f in(('still up',lambda r:r['T'] is None),('slow, had the speed',lambda r:r['T'] is not None and r['cls']=='slow'),('white',lambda r:r['T'] is not None and r['cls']=='white')):
        q=[(r['wave'],part(r)) for r in X if r['size']==z and f(r)]; q=[(w,p) for w,p in q if p and p[1]>=6]
        if len(q)<4: continue
        c=lambda j: med([p[j] for w,p in q]); byw=collections.defaultdict(list); [byw[w].append(p) for w,p in q]
        print(f"{z} {name:20s} {len(q):3d} rides, {len(byw):2d} waves | {c(0):.1f} s from {c(1):.1f} to {c(2):.1f} m/s through the water | each second the slope gave {c(3):+.1f} and the water took {c(4):.1f} | by wave {med([med([p[3] for p in v]) for v in byw.values()]):+.1f} and {med([med([p[4] for p in v]) for v in byw.values()]):.1f} | steepest slope under the board {c(5):.0f} deg, lean {c(6):.0f}, {c(7):.1f} m ahead of the own crest")
