"""The coordinator's own reading of the wave's line from above, from the raw crest rows (written without the design's reader).
A crest is followed from x = -112 outward, column by column (5 m), to the nearest crest within 5 m across the shore, only crests whose
height above the trough is 0.6 m or more at x = -112. 'ahead' = how much closer to the beach the -195 end is than the furthest-back point."""
import json,sys,statistics as st,math
def read(p):
    cfg=None; rows=[]
    for l in open(p):
        d=json.loads(l)
        if d['kind']=='config': cfg=d
        elif d['kind']=='line': rows.append((d['t'],d['cols']))
    return cfg,rows
def follow(cols,i0,c,step,stop):
    out={i0:c[0]}; z=c[0]; i=i0
    while i!=stop:
        i+=step
        near=[k for k in cols[i] if abs(k[0]-z)<=5.0]
        if not near: return out
        k=min(near,key=lambda k:abs(k[0]-z)); z=k[0]; out[i]=z
    return out
for p in sys.argv[1:]:
    cfg,rows=read(p); xs=cfg['xs']; i0=min(range(len(xs)),key=lambda i:abs(xs[i]+112)); a=xs.index(-195); b=xs.index(-75)
    got={90:[],70:[],50:[]}; fits={90:[],70:[],50:[]}
    for t,cols in rows:
        for c in cols[i0]:
            if c[0]>-25 or c[0]<-230 or c[1]<0.6 : continue
            L=follow(cols,i0,c,-1,a); L.update(follow(cols,i0,c,1,b))
            if a not in L or b not in L: continue
            back=min(L.values())
            for D in got:
                if abs(-back-D)<=6:
                    got[D].append(L[a]-back)
                    X=[xs[i] for i in sorted(L)]; Z=[L[i] for i in sorted(L)]
                    mx,mz=st.mean(X),st.mean(Z); s=sum((x-mx)*(z-mz) for x,z in zip(X,Z))/sum((x-mx)**2 for x in X)
                    fits[D].append((abs(math.degrees(math.atan(s))),max(abs(z-mz-s*(x-mx)) for x,z in zip(X,Z))))
    name=p.split('/')[-1][:-6]
    print(f"{name:16s} {cfg['swell']:8s} seed {cfg['seed']} |",' | '.join(f"{D} m out: end ahead {st.median(v):5.1f} m ({min(v):.0f} to {max(v):.0f}, {len(v)} lines), tilt {st.median(f[0] for f in fits[D]):4.1f}, off a straight line {st.median(f[1] for f in fits[D]):3.1f}" if v else f'{D} m out: none' for D,v in got.items()))
