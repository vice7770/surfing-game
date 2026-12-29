# steady.py TAG...: every held moment of the turns (lean changing under 25 deg/s, stick out): the pull against the force line, and what the stance adds. pull = k x tan(force line) + the rest, by stance; the feet's place by speed
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
P=defaultdict(list)
for tag in sys.argv[1:]:
    for r in runs(tag):
        n=r.name.split()
        if n[0] not in('low','lift','force') or n[1] not in('tall','crouch','compress') or not derive(r): continue
        T=float(n[3]); b=-r.bank; d=np.gradient(b)*60; e=held_until(r,T); t=r.t
        ok=(abs(c(r,'stick'))>.45)&(t>T+.3)&np.isfinite(r.pull)&(abs(d)<25)&(b>12)&(np.arange(len(t))<e)
        k='Big' if r.sea[0]=='b' else 'Medium'
        for i in np.nonzero(ok)[0][::6]:
            P[(k,n[1])].append((r.sea+str(r.wave),b[i],-r.force[i],-r.cop[i],r.load[i],c(r,'through')[i],-r.pull[i],-r.rail[i],np.hypot(0,0)))
print('sea stance moments | body-force gap deg at 7, 9, 11 m/s (feet mm) | pull / tan(force) | pull / tan(body) | load x sin(force) g')
for k in sorted(P):
    x=np.array([p[1:] for p in P[k]]); b,f,cop,load,v,pull,rail,_=x.T; o='%-6s %-8s %5d |'%(*k,len(x))
    for lo,hi in ((6,8),(8,10),(10,12.5)):
        m=(v>=lo)&(v<hi)&(b>20); o+=' %s'%('%.0f (%.0f)'%(np.median((b-f)[m]),np.median(cop[m])) if m.sum()>20 else '   -   ')
    m=b>20; print(o,'| %.2f | %.2f | %.2f'%(np.median(pull[m]/np.tan(np.radians(f[m]))),np.median(pull[m]/np.tan(np.radians(b[m]))),np.median(load[m]*np.sin(np.radians(f[m])))))
