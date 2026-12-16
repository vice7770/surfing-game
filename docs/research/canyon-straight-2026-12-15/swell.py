# swell.py: how far the wave's line is tilted and bent on the riding side, by distance from the waterline (reads wide.jsonl and wide2.jsonl here: crest-line.ts with Z0=-385, seeds 1 and 2)
import json,sys
from look import load,lines
import statistics as st
def fit(p):
    n=len(p); mx=sum(a for a,_ in p)/n; mz=sum(b for _,b in p)/n
    sxx=sum((a-mx)**2 for a,_ in p); s=sum((a-mx)*(b-mz) for a,b in p)/sxx
    r=max(abs(b-(mz+s*(a-mx))) for a,b in p); return s,r
import math
for f in ('wide.jsonl','wide2.jsonl'):
    cfg,rows=load(f); xs=cfg['xs']
    out={}
    for r in rows:
        for L in lines(cfg,r):
            p=[(xs[i],L[i][0]) for i in L if -195<=xs[i]<=-75]
            if len(p)<20: continue
            back=min(b for _,b in p); d=-st.mean(b for _,b in p)
            left=[b for a,b in p if a<=-190]
            if not left: continue
            s,res=fit(p)
            out.setdefault(int(d//25)*25,[]).append((round(r['t'],1),max(b for _,b in p)-back,math.degrees(math.atan(s)),res))
    print(f)
    for k in sorted(out,reverse=True):
        v=out[k]
        print('  %3d-%3d m out: %2d lines; range across 120 m: median %4.1f, max %4.1f m; tilt of the fitted line: median %+4.1f, from %+4.1f to %+4.1f deg; off the straight line: median %3.1f, max %3.1f m'%(k,k+25,len(v),st.median(a[1] for a in v),max(a[1] for a in v),st.median(a[2] for a in v),min(a[2] for a in v),max(a[2] for a in v),st.median(a[3] for a in v),max(a[3] for a in v)))
