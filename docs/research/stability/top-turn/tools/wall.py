# wall.py TAG [seas] [each]: the same hands at the top in several games (plansW2.py, plansW1), pair by pair. In: the stick went over with the surfer leaning 20 or more to the wave, on water of 30 degrees or more, the nose along the wave or up it.
import sys; sys.path.insert(0,sys.path[0]); from cross import *
a=sys.argv[2:]; each='each' in a; seas=[x for x in a if x!='each'] or None; D=defaultdict(dict); arms=[]
def slope(r,o): return float(np.degrees(np.arctan(np.hypot(r.c('slopeX')[o],r.c('slopeZ')[o])))) if 'slopeX' in r.I else float(r.c('slope')[o]) if 'slope' in r.I else float('nan')
for r in runs(sys.argv[1],seas):
    if r.name.startswith('to-'): continue
    if r.arm not in arms: arms.append(r.arm)
    b=read(r)
    if b: o=int(np.argmin(abs(r.t-b['over']))); b.update(slope=slope(r,o),nose=r.round[o],face0=r.c('face')[o],speed=r.c('through')[o]); i=None if b['up0'] is None else int(np.argmin(abs(r.t-b['over']-b['up0']))); b['faceUp']=None if i is None else r.c('face')[i]
    D[r.sea,r.wave,r.name][r.arm]=b
P=[(k,v) for k,v in sorted(D.items()) if len(v)==len(arms) and all(v.values())]
IN=[(k,v) for k,v in P if v[arms[0]]['from_']<-20 and v[arms[0]]['nose']>=-35 and not v[arms[0]]['slope']<30 and v[arms[0]]['alive']>.05]
print(f"{len(D)} hands, {len(P)} threw, {len(IN)} threw from a low turn on the steep part; waves {sorted({k[:2] for k,_ in IN})}")
for m in arms:
    B=[v[m] for _,v in IN]; U=[b for b in B if b['up0'] is not None]; T=[b for b in B if good(b)]; t3=[b['A'][0]-b['A'][3] for b in T if b['A'][3] is not None]
    print(f"{m:8s} body upright {len(U)} of {len(B)}, {F(mid([b['up0'] for b in U]))} s, at {F(mid([b['faceUp'] for b in U]))} of the face (by half of it: {sum(b['faceUp']<=.5 for b in U)}) | falls after {F(mid([min(b['alive'],9) for b in B]))} s | nose 20 up seen {len(T)}, highest {F(max([b['seen'] for b in T],default=np.nan),0)} | back 0.3 s after the highest, on the water: {len(t3)} rides, {F(mid(t3),0)} deg, best {F(max(t3,default=np.nan),0)} | back along the wave {sum(b['along'] is not None for b in T)}, 45 below {sum(b['d45'] is not None for b in T)}")
if each:
    for k,v in sorted(IN,key=lambda x:-max((b['turned'] if good(b) else -1) for b in x[1].values()))[:14]:
        for m in arms:
            b=v[m]; print('  ',*k,m,f"over {b['over']:.2f} nose {b['nose']:.0f} face {b['face0']:.2f} slope {b['slope']:.0f} v {b['speed']:.1f} | upright {F(b['up0'])} fell after {F(b['alive'])}",'' if not good(b) else f"| highest {b['seen']:.0f} seen, {b['above']:.0f} above, at {b['face']:.2f}, {b['top']-b['over']:.2f} s | above {[F(x,0) for x in b['A']]} load {[F(x,1) for x in b['LO']]}")
