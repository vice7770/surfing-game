# a whole ride with the switch: second by second the most the lip reaches ahead (m), and over how many metres of the wave it is more than 5 cm
import json,sys,numpy as np
for p in sys.argv[1:]:
    J=json.load(open(p)); R=J['rows']; t0=R[0]['t']; print(p.split('/')[-1],len(R),'steps'); sec={}
    for r in R:
        k=int(r['t']-t0); a=max([l[3] for l in r['lip']] or [0]); m=sum(l[3]>.05 for l in r['lip']); b=sec.setdefault(k,[0,0]); b[0]=max(b[0],a); b[1]=max(b[1],m)
    print('  s: reach m / metres long  '+'  '.join(f'{k}: {v[0]:.2f}/{v[1]}' for k,v in sec.items()))
    a=np.array([max([l[3] for l in r['lip']] or [0]) for r in R]); print('  steps with a lip over 5 cm:', int((a>.05).sum()), 'of', len(R), '; biggest change of reach in one step', np.abs(np.diff(a)).max().round(3))
