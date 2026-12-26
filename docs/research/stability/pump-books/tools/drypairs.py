"""drypairs.py <files>: the inside hand in the water as the game does it, and kept out (`-dry`), the same surfer, the same wave. For every hand that holds or presses R2: down by 5 s, time up (at most 10 s), metres along, wave by wave; the mean difference, longer/shorter on so many waves, the chance (two-sided sign test)."""
import json,sys
from collections import defaultdict
from statistics import mean
from math import comb
R=defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f):
        if '"end"' not in l and '"control"' not in l: continue
        try: d=json.loads(l)
        except ValueError: continue
        if d['kind']=='control': s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='end' and d['stand'] is not None:
            t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; R[d['style']][s,d['wave']]=(min(min(t),10.) if t else 10.,d['along'],d['far'],bool(t) and min(t)<5)
sign=lambda a,b:min(1.,2*sum(comb(a+b,k) for k in range(max(a,b),a+b+1))/2**(a+b)) if a+b else 1.
A=[]
for h in sorted(R):
    if h.endswith('-dry') or h+'-dry' not in R: continue
    W=sorted(set(R[h])&set(R[h+'-dry'])); D=[(R[h][w],R[h+'-dry'][w]) for w in W]; A+=[(w,h,a,b) for w,(a,b) in zip(W,D)] if not h.startswith('l2') else []
    lo,hi=sum(b[0]<a[0]-.04 for a,b in D),sum(b[0]>a[0]+.04 for a,b in D)
    print(f"{h:12} {len(W)} waves: down by 5 s {sum(a[3] for a,b in D)} -> {sum(b[3] for a,b in D)}; up {mean(a[0] for a,b in D):.2f} -> {mean(b[0] for a,b in D):.2f} s (longer on {hi}, shorter on {lo}, {sign(lo,hi):.2f}); along {mean(a[1] for a,b in D):.1f} -> {mean(b[1] for a,b in D):.1f} m | "+' '.join(f"{w[0]}/{w[1]}:{a[0]:.1f}>{b[0]:.1f}" for w,(a,b) in zip(W,D)))
if A:
    W=sorted({x[0] for x in A}); d=[mean(b[0]-a[0] for w,h,a,b in A if w==v) for v in W]; g=[mean(b[1]-a[1] for w,h,a,b in A if w==v) for v in W]; lo,hi=sum(x<-.02 for x in d),sum(x>.02 for x in d)
    print(f"all hands with R2, {len(A)} pairs on {len(W)} waves: down by 5 s {sum(a[3] for _,_,a,b in A)} -> {sum(b[3] for _,_,a,b in A)}; time up {mean(d):+.2f} s by wave (longer on {hi}, shorter on {lo}, {sign(lo,hi):.2f}); along {mean(g):+.1f} m (farther on {sum(x>.1 for x in g)}, less on {sum(x<-.1 for x in g)})")
