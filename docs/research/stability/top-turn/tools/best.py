# best.py TAG WORD : every hand of a word that came 45 below: its moments in the clips' columns
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
from corner import corner
for r in runs(a[0],None):
    if r.name.startswith('trunk') or not r.name.endswith(' '+a[1]): continue
    d=more(look(r),r); c=corner(r)
    if d.get('c45') is None: continue
    i=int(np.searchsorted(r.t,d['over']-1e-3)); k=i+int(round(d['topt']*60)); g=np.linalg.norm([r.c('v'+q) for q in 'xyz'],axis=0)*3.6; y=r.c('hy'); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))
    f=lambda t:float(g[min(n-1,k+int(t*60))])
    lt=f"{F(c.get('level'))}/{F(c.get('below'))}"
    print(f"{r.sea}:{r.wave} {r.name:24s} stick at {d['over']:.2f} s | highest {d['top']:.0f} above, {float(np.nanmax(r.seen[i:min(n,i+90)])):.0f} seen, {d['topt']:.2f} s after | to 20 {d['c20']:.2f} to 45 {d['c45']:.2f} s, seen: level/45 {lt} | quickest {d['rate']:.0f} deg/s | climbs {float(y[k]-y[max(0,k-60):k+1].min()):.1f} m, rise {c.get('rise',0):.1f} m/s | {g[i]:.0f} > {f(0):.0f} > {f(.5):.0f} > {f(1):.0f} km/h | up {F(min(d['alive']-d['topt']-d['c45'],9))} s after 45 | tail {float(r.c('tailUnder')[i:min(n,i+60)].max()*100):.0f} cm")
