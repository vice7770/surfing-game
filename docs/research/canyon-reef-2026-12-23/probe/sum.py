# sum.py <run> ...: one line per sea: waves, those with one clean run of 80 m or more, the clean runs' lengths, height and power along them
import sys
from rides import waves,run,M
for p in sys.argv[1:]:
    cfg,W,en=waves(p); xs=cfg['xs']; W=[w for w in W if w[-1][0]-w[0][0]>=6 and max(M([c[1] for c in L.values()]) for _,L in w)>=0.55*cfg['hs']]
    R=[]; 
    for w in W:
        r=max((run(w,xs,1),1),(run(w,xs,-1),-1),key=lambda q:q[0][0]); (d,pts),way=r
        if not pts: R.append((0,)); continue
        v=d/max(.1,pts[-1][0]-pts[0][0]); at=lambda s,k:next((q[k] for q in pts if way*(q[1]-pts[0][1])>=s),float('nan')); R.append((d,v,way,[round(at(s,2),2) for s in (5,40,80,120)],[round(at(s,4),1) for s in (0,40,80,120)],pts[0][1]))
    good=[r for r in R if r[0]>=80]; print(f"{p:5s} {cfg['swell']:8s} seed {cfg['seed']}: {len(W)} waves, {len(good)} with a clean run of 80 m or more"+(f" ({', '.join(f'{r[0]:.0f}' for r in good)} m at {', '.join(f'{r[1]:.1f}' for r in good)} m/s)" if good else '')+f"; longest {max(r[0] for r in R):.0f} m")
    for r in good: print('        from x',r[5],'height ahead of the white',r[3],'power',r[4])
