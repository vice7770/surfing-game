"""tables.py: the report's tables in markdown, straight from the rides. python3 -I tables.py [seas done ...]   default 4-6 1-3"""
import os,sys,collections,statistics as st
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from importlib.machinery import SourceFileLoader
L=lambda n:SourceFileLoader(n,HERE+f'/{n}.py').load_module()
k=L('kinds'); c=k.c; e=L('edge'); c6=L('count6'); told=L('told')
PARTS=sys.argv[1:] or ['4-6','1-3']
rng=lambda p:range(int(p.split('-')[0]),int(p.split('-')[-1])+1)
R={p:c.load(rng(p)) for p in PARTS}; ALL=[r for p in PARTS for r in R[p]]
def count(T,m,z='MB'): S=[r for r in T if r.m==m and r.start==0 and r.run[0] in z]; return sum(r.early for r in S),len(S)
print('\n## count (owner\'s start)')
def test(T): return c6.exact([(*count(T,'new',z),*count(T,'old',z)) for z in 'MB'])
for name,T in [(f'Seas {p[0]} to {p[-1]}',R[p]) for p in PARTS]+[('All together',ALL)]:
    o,n=count(T,'old'),count(T,'new'); a=(n[0]/n[1])/(o[0]/o[1]) if o[0] and n[1] else float('nan')
    print(f"| {name} | {o[0]} of {o[1]} | {n[0]} of {n[1]} |   times {a:.2f}, chance {test(T):.3f} | Medium {count(T,'old','M')} {count(T,'new','M')} Big {count(T,'old','B')} {count(T,'new','B')}")
print('straight on, early: '+'; '.join(f"{p}: old {sum(r.straight is not None and r.straight<3 for r in R[p] if r.m=='old' and r.start==0)}, new {sum(r.straight is not None and r.straight<3 for r in R[p] if r.m=='new' and r.start==0)}" for p in PARTS))
print("the turn's own: "+'; '.join(f"{p}: old {sum(r.own for r in R[p] if r.m=='old' and r.start==0)}, new {sum(r.own for r in R[p] if r.m=='new' and r.start==0)}" for p in PARTS))
print('median time up along the wave / straight: '+'; '.join(f"{p} {m} {z} {st.median([min(20,r.life) for r in R[p] if r.m==m and r.start==0 and r.run[0]==z]):.1f} / {st.median([min(20,r.straight) for r in R[p] if r.m==m and r.start==0 and r.run[0]==z and r.straight is not None]):.1f}" for p in PARTS for z in 'MB' for m in('old','new') if any(r.m==m and r.start==0 and r.run[0]==z for r in R[p])))
print('\n## all three starts'); 
for p in PARTS+['all']:
    T=ALL if p=='all' else R[p]; print(p,{m:(sum(r.early for r in T if r.m==m),sum(r.m==m for r in T)) for m in('old','new')})
print('\n## kinds')
cell=lambda T,m,K:(lambda E:f"{len(E)} ({len({(r.run,r.wave) for r in E})} waves)" if E else '0')([r for r in T if r.m==m and r.early and k.kind(r)==K])
for K in k.KINDS: print(f"| {K[0].upper()+K[1:]} | "+' | '.join(f"{cell(R[p],'old',K)} / {cell(R[p],'new',K)}" for p in PARTS)+' |')
print('| All early falls of all who stood | '+' | '.join(f"{sum(r.early for r in R[p] if r.m=='old')} of {sum(r.m=='old' for r in R[p])} / {sum(r.early for r in R[p] if r.m=='new')} of {sum(r.m=='new' for r in R[p])}" for p in PARTS)+' |')
print('\n## the speed at the stand, riding straight on, down within 3 s')
for p in PARTS:
    for lo,hi in((0,5.5),(5.5,99)):
        T=[r for r in R[p] if r.v0 is not None and lo<=r.v0<hi]; print(p,lo,hi,'straight',sum(r.straight is not None and r.straight<3 for r in T),'along',sum(r.early for r in T),'of',len(T),'on',len({(r.run,r.wave) for r in T}),'waves; new',sum(r.m=='new' for r in T))
print('\n## arms: gone / still / new ones')
for y,name in(('late','The stick at 1.4 s in place of 1.0'),('less','A smaller turn, about 30 degrees'),('sole','A sole 2 cm longer'),('r2-1+told','The balance told the true height'),('crouch','L2 in place of R2 (owner\'s start only)'),('tall','No button (owner\'s start only)')):
    out=[]
    for p in PARTS:
        for m in('old','new'):
            P=[r for r in R[p] if r.m==m and y in r.arm]; out.append(f"{sum(r.early and r.arm[y]>=3 for r in P)} / {sum(r.early and r.arm[y]<3 for r in P)} / {sum(not r.early and r.arm[y]<3 for r in P)}")
    print(f"| {name} | "+' | '.join(out)+' |')
print('\n## the feet at the edge, fast boards')
for p in PARTS:
    for z in 'BM':
        for m in('old','new'):
            F=[r for r in R[p] if r.m==m and not r.slow and r.run[0]==z]; E=[r for r in F if e.edge(r)]
            print(p,z,m,f"{len(E)} of {len(F)} surfers, {e.waves(E)} of {e.waves(F)} waves | through the water at the stick {e.m([r.at('throughWater',0.9,1.05) for r in F])}, over the ground {e.m([r.at('v',0.9,1.05) for r in F])}, water's flow {e.m([r.at('flowBeach',0.9,1.05) for r in F],'.2f')}, slope at the stand {e.m([k.slope0(r) for r in F],'.0f')}, ahead at the stick {e.m([r.at('ahead',0.9,1.05) for r in F])}, nose at 2.0 s {e.m([r.at('nose',1.95,2.05) for r in F if r.life>2.05],'.0f')} | own falls {sum(r.own for r in F)}, with it {sum(r.own for r in E)}, sole takes away {sum(r.own and r.arm.get('sole',0)>=3 for r in F)}")
