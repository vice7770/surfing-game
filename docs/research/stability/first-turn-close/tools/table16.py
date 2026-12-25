#!/usr/bin/env python3
"""table16.py: order 16: the README's table: each hand at 3 s, near and fast at 3 and 4 s, the speed when the own crest is back at 4.5 m (Medium) or 6 m (Big), up at 5 s. A ride that never ran farther out than that, or fell before 1.2 s, has no such moment."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket
from meet16 import BACK
Q=rides()
def back(d,size):
    R=d['rows']; i=max(range(len(R)),key=lambda i:R[i]['D'])
    if R[i]['D']<=BACK[size]: return None
    return next((r for r in R[i:] if r['D']<=BACK[size] and r['tS']>1.2),None)
def line(size,h):
    K=[k for k in Q if k[0]==size and k[3]==h]; T=[at(Q[k],3) for k in K]; T=[r for r in T if r]; n3=sum(inpocket(r) for r in T); F=[at(Q[k],4) for k in K]; n4=sum(bool(r and inpocket(r)) for r in F); B=[(k,back(Q[k],size)) for k in K]; B=[(k,r) for k,r in B if r]
    f=sum(r['throughWater']>=.8*r['c'] for k,r in B)
    return dict(n=len(K),up3=len(T),D=med([r['D'] for r in T]),w=med([r['throughWater'] for r in T]),n3=n3,n4=n4,back=len(B),wb=med([r['throughWater'] for k,r in B]) if B else float('nan'),fast=f,up5=sum(Q[k]['up']>=5 for k in K))
if __name__=='__main__':
    H=[('R2 from 0.2 s','r2-0.2'),('R2 from 0.2 s','r2-0.5'),('R2 from 0.2 s','r2-1'),('L2 from the stand, today','l2-0.2'),('L2 from the stand, new rise','l2-0.2+path'),('L2 from the stand, new rise','l2-0.5+path'),('L2 from the stand, new rise','l2-1+path'),('pump, R2 at 0.6 s, today','p6i-0.2'),('pump, R2 at 0.6 s, new rise','p6i-0.2+path'),('pump, R2 at 0.6 s, new rise','p6i-1+path'),('L2, new rise, stick held on','l2-0.2t+path'),('L2, new rise, stick held on','l2-0.5t+path'),('nobody turns','straight')]
    for size in 'MB':
        print(f"\n| {'Medium' if size=='M' else 'Big'}: hand | Stick at | Up at 3 s | Ahead then | Through the water | Near and fast at 3 s, 4 s | When the wave is back | Of them fast | Up at 5 s |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
        for lab,h in H:
            r=line(size,h); s='-' if h=='straight' else h.replace('+path','').split('-')[1].rstrip('t')+' s'
            print(f"| {lab} | {s} | {r['up3']} of {r['n']} | {r['D']:.1f} m | {r['w']:.1f} m/s | {r['n3']}, {r['n4']} | {r['wb']:.1f} m/s ({r['back']} rides) | {r['fast']} | {r['up5']} |")
