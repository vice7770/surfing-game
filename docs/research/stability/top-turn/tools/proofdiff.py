# proofdiff.py : two builds on the same hands, row by row, to the last digit; every column but `reserve`
import os,sys,glob; sys.path.insert(0,'.'); OLD,NEW=sys.argv[1:3]; sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; exec(src)
WS=[('m1','4'),('b2','6')]
def rd(tag): return {(r.sea,str(r.wave),r.arm,r.name):r for r in runs(tag,['m1','b2']) if (r.sea,str(r.wave)) in WS}
a,b=rd(OLD),rd(NEW); COLS=list(next(iter(a.values())).I); assert COLS==list(next(iter(b.values())).I); same=0; rows=0; bad=[]; bar=0; low=0
for k in sorted(set(a)|set(b)):
    if k not in a or k not in b: bad.append((k,'missing')); continue
    x,y=a[k],b[k]
    if len(x.t)!=len(y.t) or x.fell!=y.fell: bad.append((k,len(x.t),len(y.t),x.fell,y.fell)); continue
    d=[c for c in COLS if c!='reserve' and not np.array_equal(np.asarray(x.c(c)),np.asarray(y.c(c)),equal_nan=True)]
    if d: bad.append((k,d)); continue
    same+=1; rows+=len(x.t)
    if 'reserve' in COLS:
        u,v=np.asarray(x.c('reserve')),np.asarray(y.c('reserve')); bar+=int((u!=v).any()); low+=int((v>u+1e-6).any())
print(len(a),'and',len(b),'rides;',same,'the same in',len(COLS)-1,'columns,',rows,'rows; the bar differs in',bar,'rides, reads higher than before in',low); print(bad[:6])
