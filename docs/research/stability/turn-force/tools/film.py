# film.py TAG arm [seas]: which rides to show: every wave, stance and moment with today's full stick beside three quarters and full of the new one: pull (best 0.3 s), degrees round 1.5 s after the stick, when it fell after the stick
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag,arm=sys.argv[1:3]; D={}
for r in runs(tag,sys.argv[3].split(',') if len(sys.argv)>3 else None):
    n=r.name.split()
    if len(n)<6 or n[4] not in('today',arm) or not derive(r): continue
    T=float(n[3]); q=turn(r,T,-1)
    if q is None: continue
    k=at(r,T+1.5); D[(r.sea,r.wave,n[1],n[3]),n[4],n[2]]='%4.2f g %3s deg %s'%(q['pull'] or 0,'%.0f'%-(r.nose[k]-r.nose[at(r,T)]) if k else '-','up  ' if r.fell is None else 'f%.1f'%(r.fell-T)),q['v0']*3.6
print('%-26s %5s   %-22s %-22s %-22s'%('sea wave stance wait','km/h','today, full','new, three quarters','new, full'))
for k in sorted({x[0] for x in D}):
    v=[D.get((k,a,s)) for a,s in(('today','1'),(arm,'0.75'),(arm,'1'))]
    if all(v): print('%-26s %5.0f   %-22s %-22s %-22s'%(' '.join(map(str,k)),v[0][1],*[x[0] for x in v]))
