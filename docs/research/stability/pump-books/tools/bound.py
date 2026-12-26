"""bound.py <base> <from s> <to s> <files...>: the most a pump could ever put in on this ride. The load on the feet of the ride without a pump, 20 times a second; the legs shorten and stretch by a stroke, each time over 0.2 s, at the best moments there are (every moment tried, the whole ride known beforehand). Work = stroke x load at the stretch - stroke x load when they shorten. The body's own up and down is not in it: it raises and lowers the load by itself and gives back what it takes.
Printed: J, and what that would be in m/s at the speed of the ride."""
import json,sys
from collections import defaultdict
from statistics import mean,median
base,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); R=defaultdict(dict)
for f in sys.argv[4:]:
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='e' and d['style']==base and a<=d['e'][0]<=b: R[s,d['wave']][round(d['e'][0]*20)]=d['e']
G=73*9.81; LEN=4; T=defaultdict(list)
for w,r in sorted(R.items()):
    ks=sorted(r)
    if len(ks)<(b-a)*20-1: continue
    N=[r[k][I['load']]*G for k in ks]; v=mean((r[k][I['bx']]**2+r[k][I['bz']]**2)**.5 for k in ks); w4=[mean(N[i:i+LEN]) for i in range(len(N)-LEN)]
    # best timing: up[i], down[i] = most work per metre of stroke with the legs long or short from i on backwards
    for part in ('best',):
        long_,short=[0.]*(len(N)+1),[-1e9]*(len(N)+1); cnt=[[0]*(len(N)+1),[0]*(len(N)+1)]
        for i in range(1,len(N)+1):
            long_[i],short[i]=long_[i-1],short[i-1]; cnt[0][i],cnt[1][i]=cnt[0][i-1],cnt[1][i-1]; j=i-LEN
            if j>=0 and j<len(w4):
                if long_[j]-w4[j]>short[i]: short[i]=long_[j]-w4[j]; cnt[1][i]=cnt[0][j]
                if short[j]+w4[j]>long_[i]: long_[i]=short[j]+w4[j]; cnt[0][i]=cnt[1][j]+1
        n=cnt[0][-1]; W=long_[-1]; T['W'].append(W); T['n'].append(n); T['v'].append(v); T['swing'].append((sorted(N)[int(.9*len(N))]-sorted(N)[int(.1*len(N))])/G)
        print(w,f"load: middle {median(N)/G:.2f}, a tenth under {sorted(N)[int(.1*len(N))]/G:.2f}, a tenth over {sorted(N)[int(.9*len(N))]/G:.2f} body weights; best {n} pumps in {b-a:.1f} s; "+'; '.join(f"stroke {s*100:.1f} cm: {W*s:4.0f} J = {W*s/(75.6*v):.2f} m/s" for s in(.105,.30)))
if T['W']: print(f"mean of {len(T['W'])} waves: "+'; '.join(f"stroke {s*100:.1f} cm {mean(T['W'])*s:.0f} J, {mean(W*s/(75.6*v) for W,v in zip(T['W'],T['v'])):.2f} m/s in {b-a:.1f} s, {mean(W*s/max(n,1) for W,n in zip(T['W'],T['n'])):.0f} J a pump" for s in(.105,.30)))
