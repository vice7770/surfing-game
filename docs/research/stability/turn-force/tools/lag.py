# lag.py TAG [NAMEPART...]: how far the body is behind the lean asked for, 1.0 and 1.4 s after the stick, one line a ride: asked, the plan, the body; the deck the plan wants and has; the ankle sent; the water's tilt
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G=defaultdict(list)
for r in runs(sys.argv[1]):
    if not all(w in r.name for w in sys.argv[2:]) or not derive(r): continue
    n=r.name.split()
    if n[0] not in('low','lift','force'): continue
    T=float(n[3])
    for d in (.6,1.0,1.4):
        k=at(r,T+d)
        if k is None: continue
        G[(n[1],n[2],d)+tuple(n[4:])].append([-x[k] for x in (np.clip(c(r,'ask'),-90,90),c(r,'planLean'),r.bank,c(r,'planRoll'),r.roll,c(r,'sentAnkle'),c(r,'tilt'),r.rail,r.cop)]+[c(r,'through')[k],c(r,'share')[k]])
print('stance stick s after | rides | asked plan body | deck planned, had | ankle sent | tilt | rail | press | through share')
for k in sorted(G,key=str): print(*k,'|',len(G[k]),'| %4.0f %4.0f %4.0f | %4.0f %4.0f | %4.1f | %4.0f | %4.0f | %4.0f | %.1f %.1f'%tuple(np.nanmedian(np.array(G[k]),axis=0)))
