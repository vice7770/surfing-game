"""Ground speed in the crest's frame, over a ride: crest pace, own speed on the wave, the angle between them, ahead of the crest, height over the foot. python ride.py TOOLS FILE wave name"""
import sys; sys.path.insert(0,sys.argv[1])
import numpy as np, budget as B
for r in B.load([sys.argv[2]])[0]:
    if r.wave!=int(sys.argv[3]) or r.name!=sys.argv[4]: continue
    C,cn=r.crest(); u=np.stack([r['ux'],r['uy'],r['uz']],1); own=u-C; o=np.linalg.norm(own,axis=1); g=np.hypot(u[:,0],u[:,2]); ang=np.degrees(np.arctan2(-own[:,0],own[:,2]))
    print(' s   ground  crest  own   way(0=beach,90=along)  ahead  up the face  wall')
    for k in range(r.k0,r.end,30): print('%4.1f  %5.1f  %5.1f  %5.1f   %4.0f   %5.1f   %4.2f   %.2f'%(r.since[k],3.6*g[k],3.6*cn[k],3.6*o[k],ang[k],r['ahead'][k],(r['cy'][k]-r['footY'][k])/(r['crestY'][k]-r['footY'][k]),r['wall'][k]))
