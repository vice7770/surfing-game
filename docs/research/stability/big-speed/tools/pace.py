"""Speed over the ground of the straight ride and of the turn on the same wave, beside what the crest's frame says: ground speed = crest pace and own speed added as arrows."""
import sys; sys.path.insert(0,sys.argv[1])
import numpy as np, budget as B
rides,_=B.load(sys.argv[2:])
for r in rides:
    if r.name not in ('own','turn'): continue
    C,cn=r.crest(); u=np.stack([r['ux'],r['uy'],r['uz']],1); rel=np.linalg.norm(u-C,axis=1)*3.6; g=np.hypot(u[:,0],u[:,2])*3.6
    line=[]
    for t in (0.5,1,1.5,2,2.5,3,3.5):
        k=r.k0+int(t*60)
        if k<r.end: line.append(f"{g[k]:4.1f}/{rel[k]:4.1f}/{np.degrees(np.arctan2(-u[k,0],u[k,2])):4.0f}")
    print(r.sea,'w',r.wave,f'{r.name:5s}','ground / in the wave frame / degrees off the beach:',' '.join(line))
