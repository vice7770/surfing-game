# meet.py <run> ...: does the white meet the reef's edge? For each wave: where its crest stands against the edge (m, + already over the reef) when the white passes x -40, 0 and 30 of the reef, the height ahead of the white, the wave's pace in and the white's pace along
import sys, statistics as st
from rides import waves,run,M
for p in sys.argv[1:]:
    cfg,W,en=waves(p); xs=cfg['xs']; way=-1 if 'MIRROR' in str(cfg) and False else 1; hit=tot=0; rows=[]
    for w in W:
        for wy in (1,-1):
            (d,pts)=run(w,xs,wy)
            if not pts or d<50: continue
            if wy!=1 and not p.startswith('r'): continue
            if wy!=-1 and p.startswith('r'): continue
            s=wy; q=[(t,s*x,h,z) for t,x,h,z,*_ in pts]; on=[r for r in q if -55<=r[1]<=45]
            if len(on)<4: continue
            lag=[(r[1], r[3]+(150-0.9*(r[1]+55))) for r in on]; near=lambda X:min(lag,key=lambda v:abs(v[0]-X)); L=[near(X)[1] if abs(near(X)[0]-X)<12 else float('nan') for X in (-40,0,30)]
            H=M([r[2] for r in on if r[2]==r[2]] or [float('nan')]); T=on[-1][0]-on[0][0]; vin=(on[-1][3]-on[0][3])/max(.1,T); al=(on[-1][1]-on[0][1])/max(.1,T)
            rows.append((H,L,vin,al,on[0][0])); 
    rows.sort(key=lambda r:-r[0]); good=[r for r in rows if all(-4<=v<=14 for v in r[1] if v==v)]
    print(f"{p} {cfg['swell']} seed {cfg['seed']}: {len(rows)} waves whose white crosses the reef, {len(good)} within -4 to +14 m of its edge all along")
    for H,L,vin,al,t in rows: print(f"   {t:5.0f} s  H {H:.2f}  crest past the edge {L[0]:+.0f} / {L[1]:+.0f} / {L[2]:+.0f} m   in {vin:.1f}  along {al:.1f} m/s")
