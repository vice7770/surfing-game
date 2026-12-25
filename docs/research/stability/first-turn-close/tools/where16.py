#!/usr/bin/env python3
"""where16.py: order 16, question 2: where the distance is made. Per hand, the middle over the waves: ahead at the stand, when the stick goes over, when it is let go, at the farthest; when that is, how fast and at what angle; the angle from which the wave comes back (travel's angle at which the speed toward the beach equals the crest's)."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med
from math import acos,degrees,cos,radians
Q=rides()
def one(d,stick):
    """what a ride shows; None if it ends before the crest gains on it for good (0.3 s of it)"""
    R=d['rows']; i=max(range(len(R)),key=lambda i:R[i]['D'])
    if i>=len(R)-6: return None
    p=R[i]; s=R[min(len(R)-1,round(stick/.05))]; go=next((r for r in R if r['tS']>stick+.1 and abs(r['stick'])<.5),None)
    return dict(d0=R[0]['D'],ds=s['D'],dg=go['D'] if go and go['tS']<=p['tS'] else p['D'],dp=p['D'],tp=p['tS'],tg=go['tS'] if go else None,v=p['v'],w=p['throughWater'],c=p['c'],travel=p['travel'],nose=p['nose'],lean=p['lean'],
        t20=next((r['tS'] for r in R if r['travel']>=20),None),t45=next((r['tS'] for r in R if r['travel']>=45),None),v0=R[0]['v'],c0=R[0]['c'],vs=s['v'],slope=p['slopeBeach'],way=degrees(acos(min(1,p['c']/max(p['v'],.1)))))
if __name__=='__main__':
    hands=[('none-0.2',.2),('none-0.5',.5),('r2-0.2',.2),('r2-0.5',.5),('r2-1',1),('l2-0.2',.2),('l2-0.2+path',.2),('l2-0.5',.5),('l2-0.5+path',.5),('l2-1',1),('l2-1+path',1),('p2i-0.2',.2),('p2i-0.2+path',.2),('p3i-0.2',.2),('p3i-0.2+path',.2),('p6i-0.2',.2),('p6i-0.2+path',.2),('p3i-1',1),('p3i-1+path',1)]
    for size in 'MB':
        print('\n==','Medium' if size=='M' else 'Big','| ahead of the crest, m: at the stand, stick over, let go, farthest | at s, its speed over ground, crest speed, travel deg, nose deg, slope deg, lean | travel reaches 20, 45 deg at s')
        for h,a in hands:
            K=[k for k in Q if k[0]==size and k[3]==h]; A=[x for x in(one(Q[k],a) for k in K) if x]
            if not A: continue
            m=lambda n:med([x[n] for x in A if x[n] is not None])
            print(f"{h:14s} {len(A):2d} of {len(K):2d} | {m('d0'):.1f} {m('ds'):.1f} {m('dg'):.1f} {m('dp'):.1f} | {m('tp'):.2f} s, {m('v'):.1f}, {m('c'):.1f}, {m('travel'):.0f}, {m('nose'):.0f}, {m('slope'):.1f}, {m('lean'):.0f} | {m('t20'):.2f} {m('t45'):.2f} | let go {m('tg'):.2f} | v at the stand {m('v0'):.1f}, crest {m('c0'):.1f} | parts: before the stick {med([x['ds']-x['d0'] for x in A]):+.1f}, stick over until farthest or let go {med([x['dg']-x['ds'] for x in A]):+.1f}, after {med([x['dp']-x['dg'] for x in A]):+.1f}")
