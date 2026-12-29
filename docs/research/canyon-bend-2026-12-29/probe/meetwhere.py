"""meetwhere.py <rec...> : where the surfers of meet.py ride when they fall: of the moments they stood on a face so steep and turned so far off the way to the beach, how many were followed by a fall within half a second.
Rows are record.ts's (`rowOf`): the water's slope under the board, x along the wave and z to the beach. Moments of the first 0.3 s are left out. In brackets the surfers these moments belong to."""
import json, sys
import numpy as np
STEEP, TURNED = ((0, 20), (20, 30), (30, 40), (40, 90)), ((0, 10), (10, 25), (25, 90))
for path in sys.argv[1:]:
    M = []
    for n, q in enumerate(q for q in json.load(open(path + '.json'))['surfers'] if q.get('from') and q['from']['white'] < .5):
        fell = q['fell'] or 1e9
        if fell - q['placed'] <= .3: continue
        for row in q['rows']:
            t = row[0]
            if t - q['placed'] < .3 or t >= fell or t - q['placed'] > 4: continue
            sx, sz = row[12], row[13]; M.append((n, np.degrees(np.arctan(np.hypot(sx, sz))), np.degrees(np.arctan2(abs(sx), abs(sz) + 1e-9)), fell - t <= .5))
    M = np.array(M, float); print(f"\n{path.split('/')[-1]}: {len(M)} moments; share followed by a fall within 0.5 s; face degrees down, turned off the beach across")
    print('          ' + ''.join(f'{a:>12d}-{b:<12d}' for a, b in TURNED))
    for lo, hi in STEEP:
        cells = []
        for a, b in TURNED:
            k = (M[:, 1] >= lo) & (M[:, 1] < hi) & (M[:, 2] >= a) & (M[:, 2] < b); cells.append(f'{100 * M[k, 3].mean():4.0f}% of {k.sum():5d} ({len(set(M[k, 0])):3d})' if k.sum() >= 20 else '-')
        print(f'  {lo:2d}-{hi:<2d}  ' + ' '.join(f'{c:>24}' for c in cells))
