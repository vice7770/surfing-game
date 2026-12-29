"""How high the waves are at the board at the stand (crest to trough on the line across the wave), how often they come, and the speeds: the ride `own` of each wave."""
import sys; sys.path.insert(0,sys.argv[1])
import numpy as np, budget as B
rides,seas=B.load(sys.argv[2:]); P={}
print('sea wave stand_s  height  above  slope | top board  top pair  at s | seconds over 40, over 45')
for r in rides:
    if r.name!='own': continue
    H=r['crestY']-r['footY']; b=np.hypot(r['vx'],r['vz'])*3.6; p=np.hypot(r['ux'],r['uz'])*3.6; e=min(r.end,r.k0+int(3*60)); s=slice(r.k0,e); k=r.k0+int(np.argmax(b[s]))
    lev=next(d['level'] for d in seas if d['swell'][0]+str(d['seed'])==r.sea); row=(r.stand,H[r.k0],r['crestY'][r.k0]-lev,r['slopeMost'][r.k0],b[k],p[s].max(),r.since[k],(b[s]>40).sum()/60,(b[s]>45).sum()/60)
    P.setdefault(r.sea,[]).append(row); print(r.sea,f'{r.wave:3d}',' '.join(f'{x:7.2f}' for x in row))
for sea,v in P.items():
    v=np.array(v); print(sea,'middle',np.round(np.median(v,0)[1:],2),'highest wave %.2f'%v[:,1].max(),'fastest %.1f'%v[:,4].max(),'between waves s',np.round(np.diff(np.sort(v[:,0])),1))
print('seas',[(d['swell'],d['seed'],d['hs'],d['tp']) for d in seas])
