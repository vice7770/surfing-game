# count.py TAG [seas]: what comes of the throw-over at the top, by what is done there (the last word of the hand's name): of all rides and of the ones that got there
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict
D=defaultdict(list)
for r in runs(sys.argv[1],sys.argv[2].split(',') if len(sys.argv)>2 else None):
    th=throw(r); q=dict(sea=r.sea,wave=r.wave,got=th is not None,fell=r.fell)
    if th is not None:
        i=at(r,th); e=min(len(r.t),i+90); T=[m for m in r.tops if m['moments'].get('T1') and -.3<m['moments']['T1']['t']-th<1.2]; m=T[0] if T else None
        s=r.seen[i:e]; rr=r.round[i:e]; hi=int(np.argmax(rr[:60])); q.update(seen=r.seen[i],face=r.c('face')[i],thr=r.c('through')[i],back=float(rr[hi]-rr[hi:].min()),rate=float(-np.nanmin(r.rate[i:e])) if np.isfinite(r.rate[i:e]).any() else None,
          nose=m['measures']['noseUp'] if m else None,level=m['measures']['T1-T3'] if m else None,below=m['measures']['T1-T5'] if m else None,b30=m['measures']['T2-T4'] if m else None,after=None if r.fell is None else r.fell-th,past=r.fell is None or r.fell-th>1)
    D[('Big' if r.sea[0]=='b' else 'Medium',r.name.split()[-1],r.arm)].append(q)
def m(Q,k):
    W=defaultdict(list)
    for q in Q:
        if q.get(k) is not None and np.isfinite(q[k]): W[(q['sea'],q['wave'])].append(q[k])
    return mid([S.median(v) for v in W.values()])
print('| Sea | at the top | rides / waves | got there | nose seen, face, m/s as the stick goes over | a turn over the top | highest nose | came to level | s | came to 45 below | s | round back, deg | quickest, deg/s | fell within 1 s | fell, s after |\n|'+'---|'*15)
for k in sorted(D):
    Q=D[k]; O=[q for q in Q if q['got']]; T=[q for q in O if q['nose'] is not None]; L=[q for q in O if q['level'] is not None]; U=[q for q in O if q['below'] is not None]
    print('| %s | %s | %d / %d | %d | %.0f, %.2f, %.1f | %d | %.0f | %d | %.2f | %d | %.2f | %.0f | %.0f | %d | %.2f |'%(k[0],' '.join(k[1:]),len(Q),len({(q['sea'],q['wave']) for q in Q}),len(O),m(O,'seen'),m(O,'face'),m(O,'thr'),len(T),m(T,'nose'),len(L),m(L,'level'),len(U),m(U,'below'),m(O,'back'),m(O,'rate'),sum(not q['past'] for q in O),m(O,'after')))
