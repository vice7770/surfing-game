# bend.py <files...>: how far the wave's line bends on the start peak: over x -195..-60, the line's lead at each end over its furthest-back point, and its angle to the beach
import json,sys,math,statistics as st
from look import load,lines
for f in sys.argv[1:]:
    cfg,rows=load(f); xs=cfg['xs']; by={}
    for r in rows:
        for L in lines(cfg,r):
            c=min(L,key=lambda i:abs(xs[i]+112))
            if abs(xs[c]+112)>6: continue
            span=[i for i in L if -195<=xs[i]<=-75]
            if len(span)<20: continue
            z=[L[i][0] for i in span]; z0=L[c][0]
            lag=min(z); left=L[min(span)][0]-lag
            a=[]
            for i in span:
                if i+3 in L and i-3 in L: a.append(abs(math.degrees(math.atan2(L[i-3][0]-L[i+3][0],xs[i+3]-xs[i-3]))))
            b=10*round(z0/10)
            by.setdefault(b,[]).append((left,max(a) if a else 0,st.mean(a) if a else 0))
    print(f,cfg['swell'],'seed',cfg['seed'],'bed',cfg['bedKind'],cfg['middle'],'pocket',cfg['pocket'])
    for b in sorted(by): v=by[b]; print('   crest at z %4d: %2d lines, left end ahead by %4.1f m, mean angle %4.1f, steepest angle %4.1f'%(b,len(v),st.median(x[0] for x in v),st.median(x[2] for x in v),st.median(x[1] for x in v)))
