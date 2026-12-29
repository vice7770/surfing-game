# warnbig.py TAG seas arms [ticks]: what could warn before the feet lose the board at speed: for each sign the time from its first 0.05 s past the limit to the fall, and how often it passes in rides that go on. With "ticks": the last 0.8 s of every such fall
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag,seas,arms=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(',')
R=[]
for r in runs(tag,seas):
    n=r.name.split()
    if len(n)<6 or n[4] not in arms or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None: continue
    r.T=T; r.i=i; r.j=min(len(r.t),i+150); r.early=r.fell is not None and r.fell-T<=2.5; r.arm=n[4]; R.append(r)
def soon(x,s,k=9):
    d=np.zeros(len(x)); d[k:]=(x[k:]-x[:-k])/(k/60); return x+d*s
cop=lambda r:np.abs(r.cop)
bump=lambda r:cop(r)*r.load/130     # the least load the feet still hold the board with, at the moment they press with now
v=lambda r:c(r,'through')
signs={'bar<.3':lambda r:r.res<.3,'bar<.4':lambda r:r.res<.4,'press>100':lambda r:cop(r)>100,'press>110':lambda r:cop(r)>110,'press>115':lambda r:cop(r)>115,'press>120':lambda r:cop(r)>120,
 'press in .15>120':lambda r:soon(cop(r),.15)>120,'press in .15>130':lambda r:soon(cop(r),.15)>130,'press in .25>140':lambda r:soon(cop(r),.25)>140,
 'bump>.8':lambda r:bump(r)>.8,'bump>.9':lambda r:bump(r)>.9,'bump>1':lambda r:bump(r)>1,'bump>1.1':lambda r:bump(r)>1.1,'load<.8':lambda r:r.load<.8,'load<.7':lambda r:r.load<.7,'falls>.5':lambda r:c(r,'vy')<-.5,'asks>1':lambda r:c(r,'asks')>1,
 'load<.8,press>90':lambda r:(r.load<.8)&(cop(r)>90),'margin<.4':lambda r:c(r,'margin')<.4,'margin in .15<.2':lambda r:soon(c(r,'margin'),.15)<.2,
 'rail lags ask 15':lambda r:np.abs(c(r,'ask'))-np.abs(r.bank)>15}
def first(m,n=3):
    k=0
    for a,x in enumerate(m):
        k=k+1 if x else 0
        if k>=n: return a-n+1
    return None
F=[r for r in R if r.early]; U=[r for r in R if not r.early]
print(f'{len(F)} falls within 2.5 s of {len(R)}')
for s,f in signs.items():
    L=[]; 
    for r in F:
        k=first(f(r)[r.i:r.j]); L.append(0 if k is None else r.fell-r.t[r.i+k])
    W=sum(first(f(r)[r.i:r.j]) is not None for r in U)
    print('%-18s first %.2f s before (%s)   0.3 s+ %d of %d   other rides past it %d of %d'%(s,S.median(L) if L else 0,' '.join('%.2f'%x for x in sorted(L)),sum(x>=.3 for x in L),len(F),W,len(U)))
if 'ticks' in sys.argv:
    for r in F:
        print(f'\n{r.sea} w{r.wave} {r.name}: fell {r.fell-r.T:.2f} s after the stick, {r.cause}\n   to fall  ask lean rail tilt load press margin grip  bar  thr   vy  faceH ahead')
        for k in range(max(0,len(r.t)-49),len(r.t),4):
            g=lambda x:c(r,x)[k]
            print('   %5.2f  %4.0f %4.0f %4.0f %4.0f %4.2f %5.0f  %5.2f %5.2f %5.2f %4.1f %5.2f %5.1f %5.1f'%(r.t[k]-r.fell,-g('ask'),-r.bank[k],-r.rail[k],-g('tilt'),r.load[k],-r.cop[k],g('margin'),g('grip'),r.res[k],g('through'),g('vy'),g('faceHeight'),g('ahead')))
