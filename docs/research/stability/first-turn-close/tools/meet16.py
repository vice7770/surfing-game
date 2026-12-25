#!/usr/bin/env python3
"""meet16.py: order 16: the speed with which the surfer meets the wave again: the first moment after the farthest point at which the own crest is 4.5 m behind (Medium) or 6 m (Big), whatever the clock says."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med
Q=rides(); BACK={'M':4.5,'B':6.0}
def meet(d,back):
    R=d['rows']; i=max(range(len(R)),key=lambda i:R[i]['D'])
    if R[i]['D']<=back: return R[i],R[i]      # never further out than that: met at the farthest point
    r=next((r for r in R[i:] if r['D']<=back),None); return R[i],r
if __name__=='__main__':
    hands=[('none-0.2',),('none-0.5',),('r2-0.2',),('r2-0.5',),('r2-1',),('l2-0.2',),('l2-0.2+path',),('l2-0.5+path',),('l2-1+path',),('l2-0.2t+path',),('l2-0.5t+path',),('l2-1t+path',),('r2-0.2t',),('r2-0.5t',),('p2i-0.2+path',),('p2r-0.2+path',),('p3i-0.2+path',),('p3r-0.2+path',),('p6i-0.2+path',),('p6r-0.2+path',),('p2i-1+path',),('p3i-1+path',),('p6r-1+path',)]
    for size in 'MB':
        print('\n==','Medium, the crest back at 4.5 m' if size=='M' else 'Big, the crest back at 6 m')
        for (h,) in hands:
            K=[k for k in Q if k[0]==size and k[3]==h]; A=[(k,)+meet(Q[k],BACK[size]) for k in K]; B=[(k,f,r) for k,f,r in A if r]
            if len(B)<4: continue
            fast=[k for k,f,r in B if r['throughWater']>=.8*r['c']]
            print(f"{h:13s} {len(K):3d} rides, meet it {len(B):2d} | at {med([r['tS'] for k,f,r in B]):.2f} s, {med([r['tS']-f['tS'] for k,f,r in B]):.2f} s after the farthest ({med([f['D'] for k,f,r in B]):.1f} m) | m/s {med([r['throughWater'] for k,f,r in B]):.1f} (farthest {med([f['throughWater'] for k,f,r in B]):.1f}), nose {med([r['nose'] for k,f,r in B]):.0f}, slope {med([r['slopeBeach'] for k,f,r in B]):.0f}, nose over the water+load {med([r['load'] for k,f,r in B]):.2f} | fast {len(fast):2d} of {len(K)} ({len(fast)/len(K):.2f}) | up at 5 s: fast {sum(Q[k]['up']>=5 for k in fast)}, slow {sum(Q[k]['up']>=5 for k,f,r in B if k not in fast)} of {len(B)-len(fast)}; never met {sum(1 for k,f,r in A if not r)}")
