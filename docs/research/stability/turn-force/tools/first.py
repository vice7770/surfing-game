# first.py TAG [within s] [words...]: of the held turns that fall within so many seconds of the stick: which limit was reached first, and how long before the fall; by Medium and Big
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; within=float(sys.argv[2]) if len(sys.argv)>2 else 2.0; want=sys.argv[3:]
C=defaultdict(lambda: defaultdict(list)); N=defaultdict(int); A=defaultdict(int); seen=set()
for r in runs(tag):
    n=r.name.split()
    if len(n)<4 or n[0]=='straight' or not all(w in r.name for w in want) or not derive(r): continue
    T=float(n[3]); i=at(r,T)
    if i is None: continue
    k='Big' if r.sea[0]=='b' else 'Medium'; A[k]+=1
    if r.fell is None or r.fell-T>within: continue
    key=(r.sea,r.wave,round(r.fell,3),round(float(r.roll[-1]),2))
    if key in seen: continue      # the same ride under another name
    seen.add(key); N[k]+=1
    w=slice(i,len(r.t)); sg=np.sign(np.median(r.bank[w])) or 1; best=None
    for nm,x in (('rail past its bite (48)',abs(r.rail[w])>48),('feet past 120 mm',abs(r.cop[w])>120),('margin under 0.1',c(r,'margin')[w]<.1),('knees over 0.85',c(r,'knee')[w]>.85),('under 4 m/s',c(r,'through')[w]<4),('feet light, under 0.6',r.load[w]<.6)):
        if x.any():
            b=r.fell-r.t[w][np.argmax(x)]
            if best is None or b>best[0]: best=(b,nm)
    C[k][best[1] if best else 'none'].append(best[0] if best else 0)
for k in C:
    print(k,': turns',A[k],', different falls within',within,'s:',N[k])
    for nm,v in sorted(C[k].items(),key=lambda q:-len(q[1])): print('   first: %-26s %3d   %.2f s before the fall'%(nm,len(v),S.median(v)))
