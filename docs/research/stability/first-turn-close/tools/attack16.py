#!/usr/bin/env python3
"""attack16.py: order 16: the brake against how high the nose stands over the water it meets (attack: the board's pitch plus the water's fall along its nose), and what that angle does in the first turn."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med
from drag16 import parts,G
from math import atan,tan,cos,sin,radians,degrees
Q=rides()
def attack(r): return r['pitch']+degrees(atan(tan(radians(r['slopeBeach']))*cos(radians(r['nose']))+tan(radians(r['slopeSide']))*sin(radians(r['nose']))))
P=[]
for k,d in Q.items():
    h=k[3].replace('+path','')
    if h.endswith('t') or h.startswith(('tap','mid','rep','pb')) or (k[3].endswith('+path') and h[0]=='r'): continue
    R={r['tS']:r for r in d['rows']}
    for x in parts(d['rows']): x['a']=attack(R[x['t']]); x['k']=k; P.append(x)
F=[x for x in P if x['D']>5.5 and .5<x['load']<1.6]
print('the brake for each unit of weight on the feet (g), more than 5.5 m ahead of the crest')
for name,c in(('straight on (lean under 6)',lambda x:abs(x['lean'])<6 and abs(x['nose'])<15),('in the turn (lean 20 to 45)',lambda x:20<=abs(x['lean'])<45)):
    print(name)
    for lo,hi in((0,3),(3,5),(5,7),(7,9),(9,12),(12,16),(16,25)):
        line=f'  nose {lo:2d} to {hi:2d} deg over the water'
        for a,b in((3,5),(5,7),(7,9),(9,12)):
            S=[x for x in F if c(x) and lo<=x['a']<hi and a<=x['wt']<b]
            line+=f' | {a}-{b} m/s {len(S):5d}: {med([x["brake"]/G/x["load"] for x in S]):.2f}' if len(S)>25 else f' | {a}-{b} m/s {len(S):5d}: -   '
        print(line)
print('\nthe angle through the ride (middle), those up at 3 s: nose over the water, brake m/s^2, load, speed')
for size in 'MB':
    for h in('straight','r2-0.2','r2-1','l2-0.2+path','p3i-0.2+path'):
        K=[k for k in Q if k[0]==size and k[3]==h and Q[k]['up']>3]; line=f"{'Medium' if size=='M' else 'Big':6s} {h:13s} {len(K):2d}"
        B={k:{round(x['t'],2):x for x in parts(Q[k]['rows'])} for k in K}
        for t in(.5,1,1.5,2,2.25,2.5,2.75,2.9):
            S=[(at(Q[k],t),B[k].get(t)) for k in K]; S=[(r,x) for r,x in S if r and x]
            if S: line+=f" | {t}: {med([attack(r) for r,x in S]):4.1f} {med([x['brake'] for r,x in S]):4.1f} {med([r['load'] for r,x in S]):.2f} {med([r['throughWater'] for r,x in S]):4.1f}"
        print(line)
