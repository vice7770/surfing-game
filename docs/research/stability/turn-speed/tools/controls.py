"""3.9u phase 1: the controls.

usage: R39U=<scratch>/39u python3 -I controls.py [runs folder, default p1]
1. One sea: T2's `hisway:left|right` rides (the 2 s stick) equal T1's (the 1 s stick) row for row, on the f, o, w and b
   rows, before the 1 s stick's release (tS < 1.99 s), on every ride both files hold.
2. The pair's momentum closes: R = M dV/dt - sum F - M g over every standing step of T1 (V the pair's centre-of-mass
   velocity between consecutive rows, F the step's mean water forces on the board and the body), as |R| / (M g).
3. The energy budget's residual (`rows.budget`'s `res`, the rider's own work and the sampling error) over every standing
   step of T1, m/s^2: its mean, and its mean size.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rows as R  # noqa: E402

A = os.environ['R39U'].rstrip('/')
RUN = sys.argv[1] if len(sys.argv) > 1 else 'p1'
ROOT = f'{A}/runs/{RUN}'
print(f'# Controls (`tools/controls.py`, run `{RUN}`)\n')

# 1
tot = eq = rides = 0
for s in range(1, 6):
    keep = {}
    for var in ('T1', 'T2'):
        path = f'{ROOT}/{var}/big_s{s}.jsonl'
        if not os.path.exists(path):
            continue
        for line in open(path):
            if not line.startswith('{"kind":"') or line[9] not in 'fowb' or line[10] != '"':
                continue
            if '"script":"hisway:left"' not in line and '"script":"hisway:right"' not in line:
                continue
            d = json.loads(line)
            if d.get('tS') is None or d['tS'] >= 1.99:
                continue
            keep.setdefault((d['script'], d['wave']), {}).setdefault(var, []).append(line)
    for k, v in keep.items():
        if 'T1' in v and 'T2' in v:
            rides += 1
            tot += max(len(v['T1']), len(v['T2']))
            eq += sum(1 for x, y in zip(v['T1'], v['T2']) if x == y)
print(f'1. One sea: {rides} rides in both T1 and T2; {eq} of {tot} rows equal before tS 1.99 s: {"HOLDS" if rides and eq == tot else "FAILS"}\n')

# 2 and 3
t1 = R.load(ROOT, 'T1')
Rs, res, n = [], [], 0
for key, r in t1.items():
    if not R.stood(r):
        continue
    frs = R.frames(r)
    bud = R.budget(frs)
    for a, c in zip(frs, frs[1:]):
        if c['n'] - a['n'] != 1:
            continue
        b0, b1 = a['b'], c['b']
        mb, mr = b1['mb'], b1['mr']
        M = mb + mr
        V0 = [(mb * b0['vb'][i] + mr * b0['vr'][i]) / M for i in range(3)]
        V1 = [(mb * b1['vb'][i] + mr * b1['vr'][i]) / M for i in range(3)]
        F = [sum(b1[p][i] for p in R.PARTS + R.BODY) for i in range(3)]
        F[1] -= M * R.G
        Rv = [M * (V1[i] - V0[i]) * 60 - F[i] for i in range(3)]
        Rs.append(math.sqrt(sum(x * x for x in Rv)) / (M * R.G))
        if c['n'] in bud:
            res.append(bud[c['n']]['res'])
print(f'2. The momentum: |R| / (M g) median {R.med(Rs):.4f}, q90 {R.q(Rs, 0.9):.4f}, over {len(Rs)} steps\n')
print(f'3. The energy residual: mean {R.mean(res):+.3f} m/s^2, mean size {R.mean([abs(x) for x in res]):.3f}, q90 of the size {R.q([abs(x) for x in res], 0.9):.3f}, over {len(res)} steps')
