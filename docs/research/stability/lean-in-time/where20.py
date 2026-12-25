"""where20.py: where the surfer is on the wave as the stick goes over, 0.95 s later and once the nose is 45 degrees round (two seconds of stick): metres ahead of the crest, the share of the wave's height, the speed of the board and of the crest."""
from base import *
for size in('medium','big'):
    R,m=load(size)
    for n,h0 in(('R2','r2-%st'),('L2','l2-%st+path'),('pump','p3i-%st+path')):
        for s in('0.2','1'):
            A=round(float(s)*20); X={'stick':[],'0.95':[],'45':[]}
            for k in R:
                if k[2]!=h0%s or A not in R[k]: continue
                r=R[k]; X['stick'].append(r[A])
                if A+19 in r: X['0.95'].append(r[A+19])
                e=next((r[i] for i in sorted(r) if i>A and r[i][3]-r[A][3]>=45),None)
                if e: X['45'].append(e)
            f=lambda v:'%4.1f m ahead, %.2f of the height, board %.1f, crest %.1f m/s (%d)'%(med([p[16] for p in v if p[16] is not None]),med([p[18] for p in v if p[18] is not None]),med([p[2] for p in v]),med([p[17] for p in v if p[17] is not None]),len(v))
            print('%-7s %-5s stick %-3s s | as it goes over: %s | 0.95 s later: %s | 45 degrees round: %s'%(size,n,s,*[f(X[q_]) for q_ in('stick','0.95','45')]))
