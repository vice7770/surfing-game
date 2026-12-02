"""3.8h: one ride's trace from the b rows, every STEP s from T0 to the fall or the hold.

usage: T0=1.0 STEP=0.1 python3 -I trace.py <run dir> <ride key> [<ride key> ...]

Columns: tS; vS, vW (m/s); u (|v_board - w| 3D); sy (the surface over the board's centre, m; + the board's centre under
it); wet (the board's wetted area, m^2); brk, vfr (breaking, void fraction at the board); ff, aoc, cd (the wave frame:
height on the face, metres ahead of the crest, the curl's distance along the crest, m, -1 none); vSh/cs (the board's
shoreward speed over ground against the crest's); along the level track e (N): the hull's pressure Fp, friction Ffr,
froth Ffro, fins Ffin, the rider's water force Frw, and |Frw| (N); the slope sigma along e (+ uphill); the roll and bank
toward the steer (deg); the body's height (the rider's centre of mass over the surface below it is not printed: vr only).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, standing  # noqa: E402

T0 = float(os.environ.get('T0', 1.0))
STEP = float(os.environ.get('STEP', 0.1))

rides, labels, _ = load_run(sys.argv[1])
for key in sys.argv[2:]:
    fr_ = rides.get(key)
    lab = labels.get(key, {})
    if not fr_:
        print(key, 'not found')
        continue
    side = side_of(key) or 1
    s = [fr for fr in standing(fr_) if 'vb' in fr]
    print(f'== {key}: fell {lab.get("fellAt")} cause {lab.get("cause")} frothMin {lab.get("frothMin")}')
    print('   tS    vS    vW     u     sy   wet   brk  vfr   ff   aoc    cd  vSh/cs |    Fp    Ffr   Ffro   Ffin    Frw  |Frw|   sig | roll  bank')
    t = T0
    while True:
        c = [fr for fr in s if abs(fr['tS'] - t) < 0.009]
        if not c:
            if t > s[-1]['tS'] + 0.01:
                break
            t += STEP
            continue
        fr = c[0]
        u = [fr['vb'][i] - fr['w'][i] for i in range(3)]
        n = math.hypot(u[0], u[2])
        e = [u[0] / n, 0, u[2] / n] if n > 1e-9 else [0, 0, 0]
        sig = fr['sl'][0] * e[0] + fr['sl'][1] * e[2]
        along = lambda F: F[0] * e[0] + F[2] * e[2] + sig * F[1]
        print(f"  {fr['tS']:4.2f} {fr['vS']:5.2f} {fr['vW']:5.2f} {math.sqrt(sum(x * x for x in u)):5.2f} {fr['sy']:+6.3f} {fr['wet']:5.3f} {fr['brk']:5.2f} {fr['vfr']:4.2f}"
              f" {fr.get('ff', float('nan')):4.2f} {fr.get('aoc', float('nan')):5.1f} {fr.get('cd', float('nan')):5.1f} {fr.get('vSh', float('nan')):4.1f}/{fr.get('cs', float('nan')):3.1f} |"
              f" {along(fr['Fp']):+6.1f} {along(fr['Ffr']):+6.1f} {along(fr['Ffro']):+6.1f} {along(fr['Ffin']):+6.1f} {along(fr['Frw']):+6.1f} {math.sqrt(sum(x * x for x in fr['Frw'])):6.1f} {sig:+5.2f} |"
              f" {side * fr['roll']:5.1f} {side * fr['bank']:5.1f}")
        t += STEP
