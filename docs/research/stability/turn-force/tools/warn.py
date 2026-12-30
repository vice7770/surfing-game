# warn.py TAG [arms] [seas]: what could warn the player: how long before a fall each sign goes past its limit for good, and how often it does so in rides that go on for 2 s more. Turns alone, from the stick's way out to 2.5 s after
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; arms=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='all' else None; seas=sys.argv[3].split(',') if len(sys.argv)>3 else None
def over(r,ahead=0.0):   # the lean to the water by the deepest one the surfer comes up from at that speed: a circle of 4.5 m (`turn-ceiling`)
    v=c(r,'through'); slow=np.zeros(len(v)); k=12
    if ahead and len(v)>k: slow[k:]=np.minimum(0,(v[k:]-v[:-k])/(k/60))
    return np.abs(r.bank)/np.degrees(np.arctan(np.maximum(1,v+slow*ahead)**2/(G*4.5)))
signs={'lean/curve>1':lambda r:over(r)>1,'>1 in 0.25 s':lambda r:over(r,.25)>1,'>1 in 0.5 s':lambda r:over(r,.5)>1,'>1.2 in 0.5':lambda r:over(r,.5)>1.2,'bar<.3':lambda r:r.res<.3,'bar<.2':lambda r:r.res<.2,'needs>1':lambda r:c(r,'needs')>1,'needs>1.1':lambda r:c(r,'needs')>1.1,'needs>1.25':lambda r:c(r,'needs')>1.25,'needs>1.5':lambda r:c(r,'needs')>1.5,'asks>1':lambda r:c(r,'asks')>1}
D=defaultdict(lambda: defaultdict(list)); C_=defaultdict(int)
for r in runs(tag,seas):
    n=r.name.split()
    if len(n)<6 or not derive(r) or (arms and n[4] not in arms): continue
    T=float(n[3]); i=at(r,T)
    if i is None: continue
    j=min(len(r.t),i+150); fell=r.fell is not None and r.fell-T<=2.5; k=(n[4],n[2]); C_[(k,fell)]+=1
    for s,f in signs.items():
        m=f(r)[i:j]
        if fell: D[(k,s)]['fell'].append((len(m)-last_run(m))/60 if len(m) and m[-1] else 0.0)
        else:   # the longest unbroken time past it
            b=best=0
            for v in m: b=b+1 if v else 0; best=max(best,b)
            D[(k,s)]['up'].append(best/60)
print('%-14s %-13s %6s %18s %10s %6s %14s %14s'%('arm stick','sign','falls','before the fall, s','0.3 s or +','rides','past it 0.1 s+','past it 0.3 s+'))
for k in sorted({q[0] for q in C_}):
    for s in signs:
        F=D[(k,s)]['fell']; U=D[(k,s)]['up']
        print('%-14s %-13s %6d %18s %10s %6d %14s %14s'%(' '.join(k),s,len(F),'%.2f (%.2f-%.2f)'%(S.median(F),min(F),max(F)) if F else '-','%d'%sum(v>=.3 for v in F),len(U),sum(v>=.1 for v in U),sum(v>=.3 for v in U)))
