"""How far the running sea and the recorded sea bring the same surfer apart on the same low turn. usage: apart.py <bench run without ending> <part of the ride's name> <running run without ending> <part of the ride's name>"""
import sys,os
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from clock import read
def nose(c,x): q=[x[:,c[k]] for k in('qx','qy','qz','qw')]; nx=2*(q[0]*q[2]+q[3]*q[1]); ny=2*(q[1]*q[2]-q[3]*q[0]); nz=1-2*(q[0]**2+q[1]**2); return np.degrees(np.arctan2(ny,-nx)),np.degrees(np.unwrap(np.arctan2(-nz,-nx)))
c,A=read(sys.argv[1]); a=next(x for d,x in A if sys.argv[2] in d['name']); e,L=read(sys.argv[3]); d,b=next(r for r in L if sys.argv[4] in r[0]['name']); n=min(len(a),len(b)); (na,aa),(nb,ab)=nose(c,a),nose(e,b)
print(d['name'],'fell',d['fell'],d['cause']); print('s after the stand | board apart along, up, in, cm | nose beach, above apart, deg | load | speed apart, m/s | m in front of the crest, bench and running')
for s in np.arange(0,n/60,.25):
    i=int(round(s*60))
    if i<n: g=lambda k:b[i,e[k]]-a[i,c[k]]; print(f"{s:4.2f} | {100*g('x'):6.1f} {100*g('y'):6.1f} {100*g('z'):6.1f} | {nb[i]-na[i]:5.1f} {(ab[i]-aa[i]+180)%360-180:5.1f} | {g('load'):5.2f} | {np.hypot(g('vx'),g('vz')):4.2f} | {a[i,c['ahead']]:5.2f} {b[i,e['ahead']]:5.2f}")
