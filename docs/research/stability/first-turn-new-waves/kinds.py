"""kinds.py: the early falls along the wave sorted into three kinds, by LINE.md's part of 24 December, 06:31 UTC .
  python3 -I kinds.py 4-6 [1-3 ...]"""
import os,sys,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from importlib.machinery import SourceFileLoader
c=SourceFileLoader('cause6',os.path.dirname(os.path.abspath(__file__))+'/cause6.py').load_module()
KINDS=("the turn's own",'white water','the stand')
def kind(r):
    if r.own: return KINDS[0]
    end=r.fell if r.fell is not None else r.life
    rows=r.last+r.p
    return KINDS[1] if any((x['white'] or 0)>0.15 and end-0.5<=x['tS']<=end+0.01 for x in rows) else KINDS[2]
def slope0(r): return r.at('slopeBeach',0.05,0.16)
if __name__=='__main__':
    for part in sys.argv[1:]:
        a=part.split('-'); R=c.load(range(int(a[0]),int(a[-1])+1))
        for who,f in (("the owner's start",lambda r:r.start==0),('all three starts',lambda r:True)):
            print(f'seas {part}, {who}')
            for m in ('old','new'):
                S=[r for r in R if r.m==m and f(r)]; E=[r for r in S if r.early]; n=collections.Counter(kind(r) for r in E); sl=collections.Counter(kind(r) for r in E if r.slow)
                w=collections.defaultdict(set); [w[kind(r)].add((r.run,r.wave)) for r in E]
                st=sum(r.straight is not None and r.straight<c.EARLY for r in S)
                print(f"  {m}: {len(S):3d} stood, {len(E):2d} early along, {st:2d} early straight | "+', '.join(f"{k} {n[k]} ({sl[k]} slow, {len(w[k])} waves)" for k in KINDS))
        print('  one by one: map run wave start | kind | up for, straight | speed, slope and m ahead of the crest at the stand')
        for r in sorted((r for r in R if r.early),key=lambda r:(r.m,KINDS.index(kind(r)),r.run,r.wave,r.start)):
            g=lambda v,d=1:'-' if v is None else f'{v:.{d}f}'
            print(f"   {r.m} {r.run} w{r.wave} s{r.start} | {kind(r):15s} | {g(r.life)}, {g(r.straight)} | {g(r.v0)}, {g(slope0(r),0)}, {g(r.at('ahead',0,0.15))}")
        print()
        # who stands on what: every surfer of the three starts by the slope and the speed at the stand
        for m in ('old','new'):
            S=[r for r in R if r.m==m and slope0(r) is not None]
            for name,key,bins in (('slope, deg',slope0,((0,8),(8,12),(12,16),(16,20),(20,99))),('speed, m/s',lambda r:r.v0,((0,5.5),(5.5,6.5),(6.5,7.6),(7.6,9),(9,99))),('m ahead of the crest',lambda r:r.at('ahead',0,0.15),((-99,1),(1,2),(2,3),(3,4),(4,99)))):
                print(f"  {m} by {name:21s} "+' | '.join(f"{a}-{b}: {sum(r.straight is not None and r.straight<c.EARLY for r in T)} straight, {sum(r.early for r in T)} along of {len(T)}" for a,b in bins for T in [[r for r in S if key(r) is not None and a<=key(r)<b]]))
        print()
