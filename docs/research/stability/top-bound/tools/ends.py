"""What ended each ride of `running.ts`, and how far below the board pointed then. usage: ends.py <run without ending> … ; the last tick on the feet, angles deg, + up the wave; the last column: of the time from the highest nose to the end, how much the feet held less than 0.35 of the weight."""
import sys,os,json
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from clock import read
HERE=os.path.dirname(os.path.abspath(__file__))
print('| ride | highest nose, at height | s to the end | ended by | nose, beach and above, then | 45 below in both views? | body from upright, deg | deck, deg | load then | light, s |'); print('| --- '*10+'|')
for p in sys.argv[1:]:
    c,R=read(p); n0=os.path.basename(p).split('-x')[0].split('-z')[0].split('-t')[0]; bench=json.load(open(f'{HERE}/../found/turns/{n0}.json'))['on_the_bench']['nose']
    for d,x in R:
        if d.get('shift') is None: continue
        g=lambda k:x[:,c[k]]; q=[g(k) for k in('qx','qy','qz','qw')]; nx=2*(q[0]*q[2]+q[3]*q[1]); ny=2*(q[1]*q[2]-q[3]*q[0]); nz=1-2*(q[0]**2+q[1]**2); n=np.degrees(np.arctan2(ny,-nx)); a=np.degrees(np.unwrap(np.arctan2(-nz,-nx))); a-=360*np.round(np.median(a[:5])/360); t=g('t')
        e=(int(np.searchsorted(t,d['fell']-1e-4)) if d['fell'] else len(t))-1; T=int(np.argmin(abs(t-d['v']['at']))); w=slice(T,e+1); k=min(range(T,e+1),key=lambda i:max(n[i],a[i])); body=np.degrees(np.arctan2(g('hz')-g('z'),g('hy')-g('y')))
        kind='whole' if d['v'].get('whole') else ''; both=d['v'].get('both45'); 
        print(f"| {d['name']} | {d['v']['nose']:.0f} at {d['v']['high']:.2f}{' (higher than the bench)' if d['v']['nose']>bench+.05 else ''} | {t[e]-t[T]:.2f} | {d['cause']}{', '+str(d['test']) if d['test'] else ''} | {n[e]:.0f}, {a[e]:.0f} | {'yes, after %.2f s'%both if both else 'no, nearest %.0f, %.0f'%(n[k],a[k])} {kind} | {body[e]:.0f} | {g('roll')[e]:.0f} | {g('load')[e]:.2f} | {np.sum(g('load')[w]<.35)/60:.2f} |")
