"""closes.py <file>: do the books close? For each ride: the energy gained since the stand (kinetic + height) against the sum of all accounts but gravity's; the largest gap on the way, J and as a share of all that was turned over."""
import json,sys
from collections import defaultdict
R=defaultdict(list)
for l in open(sys.argv[1]):
    d=json.loads(l)
    if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}
    elif d['kind']=='e': R[d['wave'],d['style']].append(d['e'])
W=[c for c in I if c.startswith('W.') and not c.endswith('gravity')]; worst=0
for k,r in sorted(R.items()):
    e=lambda q:q[I['kBoard']]+q[I['kBody']]+q[I['height']]; gap=[(e(q)-e(r[0]))-(sum(q[I[c]] or 0 for c in W)-sum(r[0][I[c]] or 0 for c in W)) for q in r]
    turn=sum(abs(r[-1][I[c]]-r[0][I[c]]) for c in W); m=max(map(abs,gap)); worst=max(worst,m/max(turn,1))
    if k[1] in('st','cr','pa','pb'): print(k,f"rows {len(r)}, energy gained {e(r[-1])-e(r[0]):8.0f} J, accounts {sum(r[-1][I[c]]-r[0][I[c]] for c in W):8.0f} J, largest gap {m:6.1f} J, turned over {turn:8.0f} J")
print('largest gap as a share of what was turned over, over all',len(R),'rides:',round(worst,4))
