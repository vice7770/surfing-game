#!/usr/bin/env python3
"""last16.py: order 16: on how many waves any hand ends near and fast, stick by 0.5 s and at 1.0 s; the slowest Medium waves with every hand and straight on."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket
Q=rides(); near=lambda k:any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4))
new=['r2-{}','l2-{}+path']+[f'p{n}{b}-{{}}+path' for n in '236' for b in 'ir']; W=sorted({k[:3] for k in Q})
for size in 'MB':
    V=[w for w in W if w[0]==size]
    for lab,T in(('by 0.5 s',('0.2','0.5')),('at 1.0 s',('1',))):
        K={w:[(*w,h.format(t)) for h in new for t in T if (*w,h.format(t)) in Q] for w in V}
        print('Medium' if size=='M' else 'Big',lab,': near and fast on',sum(any(map(near,K[w])) for w in V),'of',len(V),'waves;',sum(map(near,sum(K.values(),[]))),'of',len(sum(K.values(),[])),'rides')
c=lambda w:med([r['c'] for r in Q[(*w,'straight')]['rows'] if r['tS']<=2])
for size,edges in(('M',((0,5.2),(5.2,5.8),(5.8,9))),('B',((0,6.2),(6.2,6.9),(6.9,9)))):
    for lo,hi in edges:
        V=[w for w in W if w[0]==size and lo<=c(w)<hi]
        for lab,H in(('stick at 0.2 s',[h.format('0.2') for h in new]),('stick at 1.0 s',[h.format('1') for h in new]),('nobody turns',['straight'])):
            K=[(*w,h) for w in V for h in H]; print(f"{'Medium' if size=='M' else 'Big'} crest {lo} to {hi} m/s, {len(V)} waves, {lab}: up at 5 s {sum(Q[k]['up']>=5 for k in K)} of {len(K)}, near and fast {sum(map(near,K))}")
