"""edge.py: fast boards whose feet are 120 mm out or more for a tenth of a second between 1.0 and 2.0 s after the stand (the last 0.3 s before a fall left out), by LINE.md's part of 24 December, 06:35 UTC.
  python3 -I edge.py 4-6 [1-3 ...]"""
import os,sys,statistics as st,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from importlib.machinery import SourceFileLoader
c=SourceFileLoader('cause6',os.path.dirname(os.path.abspath(__file__))+'/cause6.py').load_module()
def edge(r): return sum(x['edge'] is not None and x['edge']>=120 and 1.0<=x['tS']<=min(2.0,(r.fell or 99)-0.3) for x in r.p)>=2
def m(v,f='.1f'):
    v=[x for x in v if x is not None]; return format(st.median(v),f) if v else '-'
def waves(T): return len({(r.run,r.wave) for r in T})
if __name__=='__main__':
    for part in sys.argv[1:]:
        a=part.split('-'); R=c.load(range(int(a[0]),int(a[-1])+1))
        for z in 'BM':
            for mm in('old','new'):
                F=[r for r in R if r.m==mm and not r.slow and r.run[0]==z]; E=[r for r in F if edge(r)]
                print(f"seas {part} {z} {mm}: {len(E)} of {len(F)} fast surfers, {waves(E)} of {waves(F)} waves | at the stick v {m([r.at('v',0.9,1.05) for r in F])}, through the water {m([r.at('throughWater',0.9,1.05) for r in F])}, slope {m([r.at('slopeBeach',0.9,1.05) for r in F])}, ahead {m([r.at('ahead',0.9,1.05) for r in F])} | nose at 2.0 s, still up: {m([r.at('nose',1.95,2.05) for r in F if r.life>2.05],'.0f')} | early {sum(r.early for r in F)}, own {sum(r.own for r in F)}, own with it {sum(r.own for r in E)}")
        for z in 'B':
            print('  Big, by the speed through the water at the stick (surfers with the feet at the edge / all, waves)')
            for mm in('old','new'):
                out=[]
                for lo,hi in((0,9),(9,10),(10,11),(11,12),(12,13),(13,99)):
                    T=[r for r in R if r.m==mm and not r.slow and r.run[0]==z and r.at('throughWater',0.9,1.05) is not None and lo<=r.at('throughWater',0.9,1.05)<hi]
                    out.append(f"{lo}-{hi}: {sum(edge(r) for r in T)}/{len(T)} ({waves([r for r in T if edge(r)])}/{waves(T)} w)")
                print('   ',mm,' | '.join(out))
                out=[]
                for lo,hi in((0,5),(5,10),(10,15),(15,20),(20,99)):
                    T=[r for r in R if r.m==mm and not r.slow and r.run[0]==z and r.at('slopeBeach',0.9,1.05) is not None and lo<=r.at('slopeBeach',0.9,1.05)<hi]
                    out.append(f"{lo}-{hi} deg: {sum(edge(r) for r in T)}/{len(T)}")
                print('      by the slope at the stick',' | '.join(out))
        print()
