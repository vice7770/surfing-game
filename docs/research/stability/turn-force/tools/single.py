# single.py TAG sea wave "name of the new ride" "name of today's": two rides from the same stand side by side, every 0.2 s from the stick's way out
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag,sea,wave,a,b=sys.argv[1:6]; R={r.name:r for r in runs(tag,[sea]) if r.wave==int(wave)}
T=float(a.split()[3]); sg=1 if a.startswith('back') else -1; X=[R[a],R[b]]
for r in X: derive(r); r.i=at(r,T); print('%-40s fell %s s after the stick (%s)'%(r.name,'-' if r.fell is None else '%.2f'%(r.fell-T),r.cause))
print('        '+'   |   '.join(['stick km/h round lean rail  pull load   bar']*2))
for k in range(0,16):
    o='%5.1f  '%(k*.2)
    for r in X:
        j=at(r,T+k*.2)
        o+=' '*47+'  |   ' if j is None else '%5.2f %4.0f %5.0f %4.0f %4.0f %5.2f %4.2f %5.2f   |   '%(abs(c(r,'stick')[j]),r.vg[j]*3.6,sg*(r.nose[j]-r.nose[r.i]),sg*r.bank[j],sg*r.rail[j],sg*r.pull[j],r.load[j],r.res[j])
    print(o)
