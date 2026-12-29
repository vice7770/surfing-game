# sides.py TAG [first arm] [second arm]: the switch's lines: ordinary changes of side in pairs (the same hand, wave and sea in both games). In: a lean of 20 degrees or more at the throw, still up.
# down after 2 s and 5 s: counted from the throw. Also at 5 s after the stand. By the nose at the throw, speed, stance.
import sys; sys.path.insert(0,sys.path[0]); from loaded import *
A=sys.argv[2:4] or ['today','across']; D=defaultdict(dict); same=0; n=0; act=defaultdict(int)
R=defaultdict(dict)
for r in runs(sys.argv[1],None): R[r.sea,r.wave,r.name][r.arm]=r
P=[]
for k,v in R.items():
    if len(v)<2: continue
    a,b=v[A[0]],v[A[1]]; da,db=turn(a),turn(b); n+=1; eq=a.a.shape==b.a.shape and np.array_equal(a.a,b.a,equal_nan=True) and a.fell==b.fell; same+=eq
    if da and db and da['lean']<-20 and da['alive']>0: P.append((k,da,db,eq,a,b))
def line(name,L):
    if not L: return
    c=lambda f,j:sum(f(x[j]) for x in L); o=[]
    for j,m in((1,A[0]),(2,A[1])): o.append(f"{m}: upright {c(lambda d:d['up'] is not None,j)} ({F(mid([x[j]['up'] for x in L]))} s), down 2 s after the throw {c(lambda d:d['alive']<2,j)}, 5 s {c(lambda d:d['alive']<5,j)}, 5 s after the stand {c(lambda d:d['over']+d['alive']<5,j)}, came round {c(lambda d:(d.get('half') or 0)>=30,j)}")
    s=sum(x[2]['alive']<=x[1]['alive']-.25 for x in L); l=sum(x[2]['alive']>=x[1]['alive']+.25 for x in L)
    print(f"{name:26s} {len(L):3d} pairs, {sum(x[3] for x in L)} the same to the last digit | "+' | '.join(o)+f" | sooner {s}, later {l}")
print(f"{n} pairs ridden, {same} the same to the last digit, {len(P)} threw out of a lean of 20 or more")
line('all',P); act_=[x for x in P if not x[3]]; line('where it acted',act_)
for s in sorted({x[0][0] for x in P}): line(s,[x for x in P if x[0][0]==s])
line('nose more than 30 below',[x for x in P if x[1]['nose']<-30]); line('nose 30 below to along',[x for x in P if -30<=x[1]['nose']<0]); line('nose 30 to 10 below',[x for x in P if -30<=x[1]['nose']<-10]); line('nose up the wave',[x for x in P if x[1]['nose']>=0])
for a,b in((-100,-60),(-60,-45),(-45,-30),(-30,-20),(-20,-10),(-10,60)): line(f'  acted, nose {a}..{b}',[x for x in act_ if a<=x[1]['nose']<b])
for a,b in((0,6),(6,8),(8,10),(10,15)): line(f'  acted, speed {a}..{b}',[x for x in act_ if a<=x[1]['v0']<b])
for s in('r2','l2','tall'): line(f'  acted, {s}',[x for x in act_ if x[0][2].startswith(s)])
if 'each' in sys.argv:
    for k,da,db,_,a,b in sorted(act_,key=lambda x:x[2]['alive']-x[1]['alive']):
        if db['alive']<=da['alive']-.25 and db['alive']<5: print('  ',*k,f"nose {da['nose']:.0f} v {da['v0']:.1f} face {da['face0']:.2f} lean {da['lean']:.0f}: up {F(da['up'])}/{F(db['up'])}, falls after {F(min(9,da['alive']))}/{F(db['alive'])}, last lean {b.c('bank')[max(0,int(np.searchsorted(b.t,b.fell-1e-3))-1)]:.0f}")
