"""still20.py: is there still a reason for the wait of 0.8 s with L2 at the stand on the new rise? How fast the legs move, what the feet carry and which balance holds the surfer, every 0.05 s from the stand on; and the same with the rise before."""
from base import *
for size in('big','medium'):
    R,m=load(size)
    for h in('l2-straight+path','l2-straight','p3i-1+path','p3i-1','r2-straight','none-straight'):
        K=[k for k in R if k[2]==h]
        if not K: continue
        print('%-7s %-17s %d rides'%(size,h,len(K)))
        ts=range(0,21,2)
        print('     s after the stand  '+' '.join('%5.1f'%(t/20) for t in ts))
        def row(n,g,f):
            s='     %-18s'%n
            for t in ts:
                v=[g(R[k],t) for k in K]; v=[x for x in v if x is not None]
                s+=' '+f(v) if v else '     -'
            print(s)
        sp=lambda r,t: None if t+1 not in r or t-1 not in r or r[t+1][24] is None else (r[t+1][24]-r[t-1][24])/.1
        row('legs, m/s',sp,lambda v:'%+5.2f'%med(v)); row('  9 of 10 under',lambda r,t:None if sp(r,t) is None else abs(sp(r,t)),lambda v:'%5.2f'%q(v,.9))
        row('load',lambda r,t:r[t][10] if t in r else None,lambda v:'%5.2f'%med(v)); row('  1 in 10 under',lambda r,t:r[t][10] if t in r else None,lambda v:'%5.2f'%q(v,.1)); row('  1 in 10 over',lambda r,t:r[t][10] if t in r else None,lambda v:'%5.2f'%q(v,.9))
        row('new balance',lambda r,t:r[t][29] if t in r else None,lambda v:'%5.2f'%med(v))
        row('reserve',lambda r,t:r[t][13] if t in r else None,lambda v:'%5.2f'%med(v))
