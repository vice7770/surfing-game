"""3.8j: one ride on one bench, the arms side by side every STEP frames: speed, roll, bank, the lean asked, the yaw rate, the
balance reserve, the legs' water along the track and their wet share, the hull's pressure and friction along the track, the
hollow (open, the tail's path, the deck's dry share).

usage: STEP=6 FROM=0.8 TO=3.2 python3 -I trace.py <bench dir> <ride key, e.g. big:s3:w13:crouch:left>
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, standing  # noqa: E402

STEP = int(os.environ.get('STEP', 6))
FROM = float(os.environ.get('FROM', 0.8))
TO = float(os.environ.get('TO', 3.2))
ARMS = os.environ.get('ARMS', 'braced,on,dry').split(',')
bench, key = sys.argv[1], sys.argv[2]
group = key.split(':')[0]
data = {a: load_run(os.path.join(bench, a), group=group) for a in ARMS}
for a in ARMS:
    rides, labels, _ = data[a]
    lab = labels.get(key, {})
    print(f'== {a}: {key} fell {lab.get("fell")} at {lab.get("fellAt")} cause {lab.get("cause")} lowest {lab.get("lowest")}')
    fr = [f for f in standing(rides.get(key, [])) if FROM - 1e-9 <= f['tS'] <= TO + 1e-9]
    for i, f in enumerate(fr):
        if i % STEP:
            continue
        u = [f['vb'][0] - f['w'][0], f['vb'][2] - f['w'][2]] if 'vb' in f else [1, 0]
        n = math.hypot(*u) or 1
        al = lambda F: (F[0] * u[0] + F[2] * u[1]) / n  # noqa: E731
        deck = (1 - f['dW'] / f['dA']) if f.get('dA') else float('nan')
        print(f"  tS {f['tS']:5.2f} vS {f['vS']:5.2f} roll {f['roll']:6.1f} bank {f['bank']:6.1f} ask {f['ask']:6.1f} yaw {f['yaw']:6.1f} res {f.get('res', float('nan')):5.2f} "
              f"| legs {al(f['Fleg']) if 'Fleg' in f else float('nan'):6.0f} wet {((f['L5'][1] + f['L6'][1]) / 2) if 'L5' in f else float('nan'):.2f} "
              f"| Fp {al(f['Fp']) if 'Fp' in f else float('nan'):6.0f} Ffr {al(f['Ffr']) if 'Ffr' in f else float('nan'):5.0f} | hO {f.get('hO')} tO {f.get('tO')} deck {deck:.2f}")
