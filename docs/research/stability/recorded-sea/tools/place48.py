"""place48.py name=root/arm ...: section 48(d). First pair by pair over the one second turns (T1), over rides up in all arms: metres ahead of the crest, the water's slope, the speed and the nose off the beach at set times.
Then every arm pooled: who is up after 8 s by the slope, the place, the speed and the nose at 4 s, and each arm's share under and over 3 deg. Arms without the place row are left out of both. Run from the folder that holds rs/runs."""
import sys,statistics as st,os
sys.dont_write_bytecode=True
T=os.path.dirname(os.path.abspath(__file__))
src=open(T+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; __file__=T+'/harm.py'; exec(src); sys.argv=av
L=[]; NAMES=[]
for a in av[1:]:
    n,p=a.split('=',1); r,m=p.rsplit('/',1); NAMES.append((n,r,m))
    L.append((n,{(k[1],k[2],k[3].split(':')[-1]):v for k,v in load(r,m,('T1',),[1,3,5,4]).items()}))
K=sorted(set.intersection(*[set(D) for _,D in L]))
for t in (2.5,3,3.5,4,5,6):
    i=int(t*60); Q=[k for k in K if all(D[k][2] and len(D[k][2]['v'])>i for _,D in L)]
    print(f"{t} s, {len(Q)} rides up in all:",' | '.join(f"{n}: ahead {st.median(D[k][2]['ah'][i] for k in Q):.1f} m, slope {st.mean(D[k][2]['sl'][i] for k in Q):.1f}, v {st.mean(D[k][2]['v'][i] for k in Q):.1f}, nose {st.mean(abs(D[k][2]['h'][i]) for k in Q):.0f}" for n,D in L))
i=240; pool=[]
for n,r,m in NAMES:
    for k,(t,c,q) in load(r,m,('T1',),[1,3,5,4]).items():
        if q and 'sl' in q and len(q['v'])>i: pool.append((q['sl'][i],q['ah'][i],q['v'][i],abs(q['h'][i]),t is None or t>8,n))
def table(j,bins,lab):
    print(lab,' | '.join(f"{lo} to {hi}: {sum(x[4] for x in pool if lo<=x[j]<hi)}/{sum(1 for x in pool if lo<=x[j]<hi)}" for lo,hi in bins))
print(len(pool),'rides up at 4 s')
table(0,[(-10,1),(1,3),(3,5),(5,8),(8,30)],'slope at 4 s, deg:')
table(1,[(-5,6),(6,8),(8,10),(10,12),(12,40)],'ahead of the crest at 4 s, m:')
table(2,[(0,6),(6,7),(7,8),(8,9),(9,20)],'speed at 4 s, m/s:')
table(3,[(0,15),(15,25),(25,35),(35,45),(45,90)],'nose from the beach at 4 s, deg:')
names=[]; [names.append(x[5]) for x in pool if x[5] not in names]
for lo,hi in [(-10,3),(3,30)]:
    print(f'slope {lo} to {hi}:',' | '.join(f"{n} {sum(x[4] for x in pool if x[5]==n and lo<=x[0]<hi)}/{sum(1 for x in pool if x[5]==n and lo<=x[0]<hi)}" for n in names))
