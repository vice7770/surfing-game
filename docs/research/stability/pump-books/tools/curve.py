"""curve.py <files>: how much does the face's own curve press the feet? From every row of rides under way (2.5 s after the stand and later, no white under the board, 0 to 14 m in front of the crest): the slope of the water toward the beach under the board by metres in front of the crest (middle of the waves' means), its change per metre = the curve, its radius; how fast the surfer crosses it (their speed toward the beach less the crest's pace) and what that presses: speed^2 / radius, in body weights. Beside it the most a deep turn presses: 1/cos(lean) - 1."""
import json,sys
from collections import defaultdict
from statistics import mean,median
from math import radians,cos
S=defaultdict(lambda:defaultdict(list)); X=defaultdict(list); LN=[]; N=set()
for f in sys.argv[1:]:
    for l in open(f):
        if '"p"' not in l and '"control"' not in l: continue
        try: d=json.loads(l)
        except ValueError: continue
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p' and d['p'][0]>=2.5:
            p=d['p']; a,sb,cs,w,v,tr=(p[I[c]] for c in('ahead','slopeBeach','crestSpeed','white','v','travel'))
            if None in(a,sb,cs,v,tr) or not 0<=a<14 or (w or 0)>.05: continue
            b=int(a//2)*2; S[b][s,d['wave']].append(sb); X[b].append(v*cos(radians(tr))-cs); N.add((s,d['wave']))
            if p[I['lean']] is not None: LN.append(abs(p[I['lean']]))
print(len(N),'waves'); m={b:median(mean(x) for x in S[b].values()) for b in sorted(S)}
ks=sorted(m)
for b in ks: 
    nxt=m.get(b+2); r=None if nxt is None else 2/max(1e-6,abs(radians(nxt)-radians(m[b])))
    c=sorted(abs(x) for x in X[b]); fast=c[int(.9*len(c))]
    print(f"{b:2} to {b+2} m in front: slope {m[b]:7.2f} ({len(S[b])} waves), "+(f"radius {r:5.0f} m, crossed at {median(c):.1f} m/s, nine in ten under {fast:.1f}: presses {median(c)**2/r/9.81:.3f} and at most {fast**2/r/9.81:.3f} body weights" if r else ''))
LN.sort(); q=lambda u:LN[int(u*len(LN))]; print(f"lean after 2.5 s: middle {q(.5):.0f} deg, nine in ten under {q(.9):.0f}: presses {1/cos(radians(q(.5)))-1:.2f} and {1/cos(radians(q(.9)))-1:.2f} body weights")
