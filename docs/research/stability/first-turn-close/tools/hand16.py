#!/usr/bin/env python3
"""hand16.py: order 16: the hand against the wave. (1) the stick at 0.2, 0.5 and 1.0 s on the same waves; (2) what being near and fast at 3 s is worth for being up at 5 s; (3) both sizes together by the wave's height."""
import sys,json,glob,os; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket,T
from where16 import one
from math import comb
Q=rides()
def chance(a,b): n=a+b; return min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1
print('1. the moment of the stick, the same waves')
for size in 'MB':
    for name,f in(('R2 alone (today)',lambda a:[f'r2-{a}']),('L2 (new rise)',lambda a:[f'l2-{a}+path']),('pump (new rise, six ways)',lambda a:[f'p{n}{b}-{a}+path' for n in '236' for b in 'ir'])):
        for a in('0.2','0.5','1'):
            H=f(a); K=[k for k in Q if k[0]==size and k[3] in H]
            if not K: continue
            F=[x for x in(one(Q[k],float(a)) for k in K) if x]
            p3=[k for k in K if at(Q[k],3) and inpocket(at(Q[k],3))]; p4=[k for k in K if at(Q[k],4) and inpocket(at(Q[k],4))]; e=[k for k in K if k in p3 or k in p4]
            print(f"{'Medium' if size=='M' else 'Big':6s} {name:26s} stick {a:3s} s: {len(K):3d} rides | farthest {med([x['dp'] for x in F]):4.1f} m at {med([x['tp'] for x in F]):.2f} s | in the pocket at 3 s {len(p3):3d} ({len({k[:3] for k in p3})} waves), 4 s {len(p4):3d} ({len({k[:3] for k in p4})}), at either {len(e):3d} ({len({k[:3] for k in e})}) | up at 5 s {sum(Q[k]['up']>=5 for k in K):3d}")
print('\n2. near and fast at 3 s, up at 5 s (early stick, today\'s R2 and the new rise)')
E=['r2-0.2','r2-0.5','l2-0.2+path','l2-0.5+path']+[f'p{n}{b}-0.2+path' for n in '236' for b in 'ir']
for size in 'MB':
    K=[k for k in Q if k[0]==size and k[3] in E and at(Q[k],3)]
    for lab,c in(('near and fast',lambda r:inpocket(r)),('near, slow',lambda r:2<=r['D']<=6 and not inpocket(r)),('farther than 6 m, fast',lambda r:r['D']>6 and r['throughWater']>=.8*r['c']),('farther than 6 m, slow',lambda r:r['D']>6 and r['throughWater']<.8*r['c']),('nearer than 2 m',lambda r:r['D']<2)):
        S=[k for k in K if c(at(Q[k],3))]; print(f"{'Medium' if size=='M' else 'Big':6s} at 3 s {lab:24s} {len(S):3d} rides on {len({k[:3] for k in S}):2d} waves; up at 5 s {sum(Q[k]['up']>=5 for k in S):3d}; at 4 s ahead {med([at(Q[k],4)['D'] for k in S if at(Q[k],4)]):.1f} m, {med([at(Q[k],4)['throughWater'] for k in S if at(Q[k],4)]):.1f} m/s, slope {med([at(Q[k],4)['slopeBeach'] for k in S if at(Q[k],4)]):.0f}")
print('\n3. by the wave\'s height at the stand, both sizes (height: crest over the trough in front, m)')
H={}
for p in sorted(glob.glob(T+'m1/*n.jsonl')+glob.glob(T+'out15/*n.jsonl')):
    n=os.path.basename(p)
    if n[2]!='n': continue
    for l in open(p):
        if l.startswith('{"kind":"w"'):
            d=json.loads(l)
            if d['style']=='straight' and not d.get('start',0) and d['tS']<=.6: H.setdefault((n[0],int(n[1]),d['wave']),[]).append(d['w'][1][2])
for lo,hi in((1.2,1.5),(1.5,1.7),(1.7,1.9),(1.9,2.3),(2.3,2.7),(2.7,3.1),(3.1,4)):
    W=[w for w in H if lo<=med(H[w])<hi]; K=[k for k in Q if k[:3] in W and k[3] in E]
    if not W: continue
    e=[k for k in K if any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4))]; F=[x for x in(one(Q[k],.2) for k in K) if x]
    v3=[at(Q[k],3) for k in K if at(Q[k],3)]
    print(f"{lo} to {hi} m: {len(W):2d} waves ({sum(w[0]=='M' for w in W)} Medium) {len(K):3d} rides | farthest {med([x['dp'] for x in F]):4.1f} m | at 3 s {med([r['D'] for r in v3]):4.1f} m, {med([r['throughWater'] for r in v3]):.1f} m/s, crest {med([r['c'] for r in v3]):.1f} | near and fast at 3 or 4 s {len(e):3d} ({len(e)/len(K):.2f}) on {len({k[:3] for k in e}):2d} waves | up at 5 s {sum(Q[k]['up']>=5 for k in K):3d} ({sum(Q[k]['up']>=5 for k in K)/len(K):.2f})")
