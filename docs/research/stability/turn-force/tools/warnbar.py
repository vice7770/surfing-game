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
def share(r): return np.abs(r.bank)/np.degrees(np.arctan(np.maximum(1,c(r,'through'))**2/(G*4.5)))
def alone(at): return lambda r:np.where(share(r)<at,1-.7*share(r)/at,np.clip(.3*(1-share(r))/max(1e-6,1-at),0,.299))
def both(at): return lambda r:np.minimum(alone(at)(r),ask(r))
def held(x,n):   # true only once it has been so for n steps
    y=np.zeros(len(x),bool); k=0
    for a,v in enumerate(x): k=k+1 if v else 0; y[a]=k>n
    return y
# the lean that the hardest pull that can be held needs (turnForce.ts: HOLD, PRESS, leanFor), degrees
AT=[6,7,8,9,10.5,12]; HOLD=[1.02,1.1,1.1,1.05,.86,.8]; PRESS=[.022,.042,.063,.092,.117,.132]
def most(r,share=1.0):
    v=np.maximum(1,c(r,'through')); L=c(r,'length'); tilt=np.radians(c(r,'tilt'))*np.sign(c(r,'ask')); p=np.interp(v,AT,HOLD); h=np.minimum(v*v/(G*3.2),p*np.tan(np.clip(np.radians(48)+tilt,.2,1.1))/np.tan(np.radians(48)))*share
    lean=np.arctan(h); press=np.interp(v,AT,PRESS)*np.minimum(1,h/p)
    for _ in range(12): lean=lean+.5*(np.arctan(h*np.maximum(.3,1-L*np.sin(lean)*G*h/(v*v)))+press/L-lean)
    return np.degrees(np.minimum(lean,np.radians(68)))
eased=lambda r:np.abs(c(r,'ask'))/most(r)
def withit(at,sign): return lambda r:np.where(sign(r),0,alone(at)(r))
B_={'today':now,'lean alone, red at 0.8':alone(.8),'+ the stick, raw':both(.8),'+ the stick, after 0.1 s':withit(.8,lambda r:held(c(r,'asks')>=1,6)),
 '+ the ask eased, by what holds':withit(.8,lambda r:eased(r)>=1),'+ the ask eased, 0.95':withit(.8,lambda r:eased(r)>=.95),'+ the ask eased, 1.05':withit(.8,lambda r:eased(r)>=1.05),
 '+ the ask eased, by the curve .8':withit(.8,lambda r:share(r)*np.abs(c(r,'ask'))/np.maximum(1e-3,np.abs(r.bank))>=.8)}
def run(m):
    b=best=0
    for v in m: b=b+1 if v else 0; best=max(best,b)
    return best/60
for big in ('m','b'):
    X=[r for r in R if r.sea[0]==big]; F=[r for r in X if r.early]; U=[r for r in X if not r.early]
    if not X: continue
    print(f'\n{"Medium" if big=="m" else "Big"}: {len(F)} falls within 2.5 s, {len(U)} other rides')
    for s,f in B_.items():
        for hold in (0,):
            L=[]
            for r in F:
                m=back(f(r),hold)[r.i:r.j]<.3; L.append((len(m)-last_run(m))/60 if len(m) and m[-1] else 0)
            O=[run(back(f(r),hold)[r.i:r.j]<.3) for r in U]
            print('%-30s red %.2f s before (least %.2f), 0.3 s+ %3d of %d   others red 0.1 s+ %3d, 0.3 s+ %3d of %d'%(s,S.median(L) if L else 0,min(L) if L else 0,sum(x>=.3 for x in L),len(F),sum(x>=.1 for x in O),sum(x>=.3 for x in O),len(U)))
