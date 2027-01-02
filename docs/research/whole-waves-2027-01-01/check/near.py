# near.py <recording of scripts/wave-map.ts, without its ending> …: the good waves at several places, and how many of them have a smaller crest close by (within half a period, a fifth of their height or more).
# A wave's height here is its fall: from the crest to the higher one of the two hollows beside it. Good = a fall of 0.6 Hs or more at that place (0.45 on the shelf further in, where waves are lower).
import os,sys,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib
for R in sys.argv[1:]:
    sys.argv=['look',R]; look=importlib.reload(importlib.import_module('look')) if 'look' in sys.modules else importlib.import_module('look')
    J=look.J; Hs,Tp=J['height'],J['period']; z0=J['start']['z']; print(f"{os.path.basename(R)}: {J['swell']}, seed {J['seed']}, {look.t[-1]:.0f} s")
    for x in (105,80,50,20):
        Q=look.tracks(J['xs'].index(x),0.08*Hs); out=[]
        for at in (z0-75,z0-35,z0,z0+25,z0+55,z0+80,z0+105):
            P=sorted((float(np.interp(at,[p[1] for p in q],[p[0] for p in q])),float(np.interp(at,[p[1] for p in q],[p[3] for p in q]))) for q in Q if q[0][1]<=at<=q[-1][1])
            lim=(0.6 if at<=z0 else 0.45)*Hs; good=[p for p in P if p[1]>=lim]; hit=behind=0
            for a,h in good:
                near=[b for b,g in P if 0<abs(b-a)<Tp/2 and 0.2*h<=g<0.8*h]; hit+=bool(near); behind+=any(b>a for b in near)
            out.append(f"{at:.0f}: {hit}/{len(good)}"+(f" ({behind} behind)" if hit else '')+f" {np.median([h for _,h in good]) if good else 0:.2f} m")
        print(f"  x {x}: "+' | '.join(out))
