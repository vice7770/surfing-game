# warnbar.py TAG seas arms: bars put together from what the ride knows: how long before a fall within 2.5 s of the stick the last unbroken red begins, and how many other rides turn red for 0.1 s and more; ">0.25 s back" = a bar that falls at once and comes back over that time
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag,seas,arms=sys.argv[1],None if sys.argv[2]=='all' else sys.argv[2].split(','),sys.argv[3].split(',')
R=[]
for r in runs(tag,seas):
    n=r.name.split()
    if len(n)<6 or n[4] not in arms or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None: continue
    r.T=T; r.i=i; r.j=min(len(r.t),i+150); r.early=r.fell is not None and r.fell-T<=2.5; r.arm=n[4]; r.stick=n[2]; R.append(r)
def now(r): return np.clip(np.minimum(np.minimum(c(r,'margin'),1-c(r,'grip')),1-c(r,'knee')),0,1)
def nok(r): return np.clip(np.minimum(c(r,'margin'),1-c(r,'grip')),0,1)
def lean(r): return np.clip(1-.7*np.abs(r.bank)/np.degrees(np.arctan(np.maximum(1,c(r,'through'))**2/(G*4.5))),0,1)
def rail(r): return np.clip((52-np.abs(r.rail))/20,0,1)
def feet(r,most=1.0): return np.clip(1-.7*np.abs(r.cop)*r.load/130/most,0,1)
def press(r): return np.clip(1-.7*np.abs(r.cop)/124,0,1)
def ask(r): return np.clip(1-.7*c(r,'asks'),0,1)   # the stick's share of what can be held
def back(x,s):
    y=x.copy()
    for k in range(1,len(y)): y[k]=min(x[k],y[k-1]+1/60/s) if s else x[k]
    return y
B_={'today':now,'today+lean+rail':lambda r:np.minimum(np.minimum(now(r),lean(r)),rail(r)),'no knee +lean+rail':lambda r:np.minimum(np.minimum(nok(r),lean(r)),rail(r)),
 '+the ask':lambda r:np.minimum.reduce([now(r),lean(r),rail(r),ask(r)]),'the ask alone':ask,'+feet 1.0':lambda r:np.minimum.reduce([now(r),lean(r),rail(r),feet(r)]),'+feet 0.9':lambda r:np.minimum.reduce([now(r),lean(r),rail(r),feet(r,.9)]),'no knee +feet 1.0':lambda r:np.minimum.reduce([nok(r),lean(r),rail(r),feet(r)]),
 '+feet 1.0+press':lambda r:np.minimum.reduce([now(r),lean(r),rail(r),feet(r),press(r)]),'no knee +feet+press':lambda r:np.minimum.reduce([nok(r),lean(r),rail(r),feet(r),press(r)])}
def run(m):
    b=best=0
    for v in m: b=b+1 if v else 0; best=max(best,b)
    return best/60
for big in ('m','b'):
    X=[r for r in R if r.sea[0]==big]; F=[r for r in X if r.early]; U=[r for r in X if not r.early]
    if not X: continue
    print(f'\n{"Medium" if big=="m" else "Big"}: {len(F)} falls within 2.5 s, {len(U)} other rides')
    for s,f in B_.items():
        for hold in (0,1.0,2.0):
            L=[]
            for r in F:
                m=back(f(r),hold)[r.i:r.j]<.3; L.append((len(m)-last_run(m))/60 if len(m) and m[-1] else 0)
            O=[run(back(f(r),hold)[r.i:r.j]<.3) for r in U]
            print('%-22s back in %.1f s   red %.2f s before (least %.2f), 0.3 s+ %3d of %d   others red 0.1 s+ %3d, 0.3 s+ %3d of %d'%(s,hold,S.median(L) if L else 0,min(L) if L else 0,sum(x>=.3 for x in L),len(F),sum(x>=.1 for x in O),sum(x>=.3 for x in O),len(U)))
