"""along.py <look...> : the lead of each line of the wave against x 10, m, by where the crest is at x 10 (as linear.py): middle over the waves, less what it was with the crest at z -168 (Small -160)."""
import json, sys, warnings
import numpy as np
from bends import series
warnings.simplefilter('ignore')
names = dict(zd='drawn crest', z='own crest', m='half height', f='foot', md='drawn half')
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); X0 = look['x0']; lanes = [x - X0 for x in (10, 30, 40, 45, 50, 55, 60, 70, 90)]; small = 'small' in path; before = -160 if small else -168
    got = {}
    for w in look['waves']:
        F = w['frames']; at = np.array([series(f, 'z')[lanes[0]] for f in F])
        def near(z): i = int(np.nanargmin(np.abs(at - z))); return i if abs(at[i] - z) < 1 else None
        k0 = near(before)
        for b in range(-160, -105, 5):
            i = near(b)
            if i is None: continue
            for k in names:
                q, p = series(F[i], k), series(F[k0], k) if k0 is not None else None
                got.setdefault((k, b), []).append([(q[j] - q[lanes[0]]) - (p[j] - p[lanes[0]] if p is not None else 0) for j in lanes])
    print(f"\n{path.split('/')[-1]}: middle of {len(look['waves'])} waves; lead against x 10, m\n              x " + ' '.join(f'{x + X0:6d}' for x in lanes))
    for k in ('zd', 'z', 'm', 'f'):
        for b in range(-160, -105, 5):
            if (k, b) in got: print(f'  {names[k]:11s} {b:5d} ' + ' '.join(f'{q:6.1f}' for q in np.nanmedian(np.array(got[k, b]), 0)) + f'   n {len(got[k, b])}')
