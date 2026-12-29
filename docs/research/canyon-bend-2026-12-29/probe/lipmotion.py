# lipmotion.py <film.json...>: what the drawn lip does picture by picture: how much of it is seen (sum of its points' opacity), how far it lies ahead, its edge over the water; the biggest change in one picture
import json,sys,numpy as np
for p in sys.argv[1:]:
    J=json.load(open(p)); R=J['rows']; pop=None; T=np.array([r['t'] for r in R]); S=np.array([sum(l[2] for l in r['lip']) for r in R]); A=np.array([max([l[3] for l in r['lip']] or [0]) for r in R]); U=np.array([max([l[4] for l in r['lip']] or [0]) for r in R]); N=np.array([len(r['lip']) for r in R])
    print(p.split('/')[-1], len(R),'pictures'); d=np.abs(np.diff(S)); k=int(np.argmax(d)) if len(d) else 0
    print('  seen, most', S.max().round(1),' biggest step in 1/60 s', d.max().round(2), 'at picture', k+1, ' reach most', A.max(), ' biggest step', np.abs(np.diff(A)).max().round(3), ' edge over the water most', U.max())
    for i in range(0,len(R),12): print(f"  {i:4d} t {T[i]-T[0]:5.2f}  slices {N[i]:3d}  x {min([l[0] for l in R[i]['lip']] or [0]):6.1f}..{max([l[0] for l in R[i]['lip']] or [0]):6.1f}  seen {S[i]:7.2f}  ahead {A[i]:5.2f}  over {U[i]:5.2f}")
    pc=[r['pieces'] for r in R if r.get('pieces')]; print('  pieces alive', [c['alive'] for c in pc], 'births', R[-1].get('births'))
